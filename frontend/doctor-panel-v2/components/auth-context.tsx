"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { API_URL } from "@/lib/api"

export interface Doctor {
  _id: string
  id?: string
  name: string
  email?: string
  phone: string
  gender?: string
  dob?: string
  speciality: string
  qualifications?: string[]
  experience?: number
  licenseNumber: string
  bio?: string
  verified: boolean
  status: "online" | "busy" | "offline"
  languages?: string[]
  location?: string
  availability?: Array<{
    day: string
    enabled: boolean
    startTime: string
    endTime: string
  }>
  profilePicture?: string
}

interface AuthContextType {
  doctor: Doctor | null
  token: string | null
  isLoading: boolean
  setSession: (token: string, doctor: Doctor) => void
  logout: () => void
  refreshProfile: () => Promise<void>
  updateStatus: (status: "online" | "busy" | "offline") => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem("authToken")
        const storedProfile = localStorage.getItem("doctorProfile")
        if (storedToken && storedProfile && storedProfile !== "undefined") {
          const parsed = JSON.parse(storedProfile)
          setToken(storedToken)
          setDoctor(parsed)
        } else {
          localStorage.removeItem("authToken")
          localStorage.removeItem("doctorProfile")
        }
      } catch {
        localStorage.removeItem("authToken")
        localStorage.removeItem("doctorProfile")
      } finally {
        setIsLoading(false)
      }
    }

    initAuth()
  }, [])

  const setSession = (newToken: string, doctorProfile: Doctor) => {
    localStorage.setItem("authToken", newToken)
    localStorage.setItem("doctorProfile", JSON.stringify(doctorProfile))
    setToken(newToken)
    setDoctor(doctorProfile)
  }

  const refreshProfile = async () => {
    const activeToken = token || localStorage.getItem("authToken")
    if (!activeToken) return
    try {
      const res = await fetch(`${API_URL}/profile`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      })
      if (res.ok) {
        const fresh = await res.json()
        localStorage.setItem("doctorProfile", JSON.stringify(fresh))
        setDoctor(fresh)
      }
    } catch {
      // keep existing profile
    }
  }

  const logout = () => {
    localStorage.removeItem("authToken")
    localStorage.removeItem("doctorProfile")
    setToken(null)
    setDoctor(null)
  }

  const updateStatus = async (status: "online" | "busy" | "offline") => {
    if (!doctor) return
    const updated = { ...doctor, status }
    setDoctor(updated)
    localStorage.setItem("doctorProfile", JSON.stringify(updated))

    const activeToken = token || localStorage.getItem("authToken")
    if (activeToken) {
      try {
        await fetch(`${API_URL}/profile`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${activeToken}`,
          },
          body: JSON.stringify({ status }),
        })
      } catch {
        // ignore transient network failure
      }
    }
  }

  return (
    <AuthContext.Provider
      value={{ doctor, token, isLoading, setSession, logout, refreshProfile, updateStatus }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
