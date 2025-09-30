"use client"

import { useState, useEffect } from "react"

interface User {
  phone: string
  name?: string
  email?: string
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    const phone = localStorage.getItem("userPhone")
    const profile = localStorage.getItem("userProfile")

    if (token && phone) {
      const userData: User = { phone }
      if (profile) {
        const parsedProfile = JSON.parse(profile)
        userData.name = parsedProfile.name
        userData.email = parsedProfile.email
      }
      setUser(userData)
    }

    setLoading(false)
  }, [])

  const logout = () => {
    localStorage.removeItem("authToken")
    localStorage.removeItem("userPhone")
    localStorage.removeItem("userProfile")
    setUser(null)
    window.location.href = "/"
  }

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData }
      setUser(updatedUser)

      // Update localStorage
      if (userData.name || userData.email) {
        const profile = {
          name: updatedUser.name,
          email: updatedUser.email,
        }
        localStorage.setItem("userProfile", JSON.stringify(profile))
      }
    }
  }

  return {
    user,
    loading,
    isAuthenticated: !!user,
    logout,
    updateUser,
  }
}
