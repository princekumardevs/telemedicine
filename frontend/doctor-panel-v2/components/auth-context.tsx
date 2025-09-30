"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"

interface Doctor {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  specialization: string
  medicalLicenseNumber: string
  isVerified: boolean
  status: "online" | "busy" | "offline"
}

interface AuthContextType {
  doctor: Doctor | null
  isLoading: boolean
  login: (phone: string, otp: string) => Promise<boolean>
  logout: () => void
  updateStatus: (status: "online" | "busy" | "offline") => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing session on mount
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem("doctor_token")
        if (token) {
          // Mock API call to verify token and get doctor data
          const mockDoctor: Doctor = {
            id: "1",
            firstName: "Dr. Rajesh",
            lastName: "Sharma",
            email: "dr.sharma@example.com",
            phone: "9876543210",
            specialization: "General Medicine",
            medicalLicenseNumber: "MH12345",
            isVerified: true,
            status: "online",
          }
          setDoctor(mockDoctor)
        }
      } catch (error) {
        console.error("Auth check failed:", error)
        localStorage.removeItem("doctor_token")
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = async (phone: string, otp: string): Promise<boolean> => {
    try {
      // Mock API call
      if (otp === "123456") {
        const mockDoctor: Doctor = {
          id: "1",
          firstName: "Dr. Rajesh",
          lastName: "Sharma",
          email: "dr.sharma@example.com",
          phone,
          specialization: "General Medicine",
          medicalLicenseNumber: "MH12345",
          isVerified: true,
          status: "online",
        }

        localStorage.setItem("doctor_token", "mock_jwt_token")
        setDoctor(mockDoctor)
        return true
      }
      return false
    } catch (error) {
      console.error("Login failed:", error)
      return false
    }
  }

  const logout = () => {
    localStorage.removeItem("doctor_token")
    setDoctor(null)
  }

  const updateStatus = (status: "online" | "busy" | "offline") => {
    if (doctor) {
      setDoctor({ ...doctor, status })
    }
  }

  return (
    <AuthContext.Provider value={{ doctor, isLoading, login, logout, updateStatus }}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
