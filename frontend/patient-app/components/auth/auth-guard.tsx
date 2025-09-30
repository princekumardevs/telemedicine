"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

interface AuthGuardProps {
  children: React.ReactNode
  requireAuth?: boolean
}

export function AuthGuard({ children, requireAuth = true }: AuthGuardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    const authenticated = !!token

    setIsAuthenticated(authenticated)

    if (requireAuth && !authenticated) {
      router.push("/login")
    } else if (!requireAuth && authenticated) {
      // If user is authenticated and trying to access login page, redirect to dashboard
      const currentPath = window.location.pathname
      if (currentPath === "/login") {
        router.push("/dashboard")
      }
    }
  }, [requireAuth, router])

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-blue-50">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (requireAuth && !isAuthenticated) {
    return null
  }

  if (!requireAuth && isAuthenticated && window.location.pathname === "/login") {
    return null
  }

  return <>{children}</>
}
