"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { ReactNode } from "react";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [doctor, setDoctor] = useState(null)
  const router = useRouter()

  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem("doctorProfile") : null
    if (!stored || stored === "undefined") {
      router.replace("/login")
    } else {
      try {
        setDoctor(JSON.parse(stored))
      } catch {
        router.replace("/login")
      }
      setLoading(false)
    }
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">{"Loading..."}</p>
        </div>
      </div>
    )
  }

  if (!doctor) return null

  return <>{children}</>
}