"use client"

import { useEffect, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { useAuth } from "@/components/auth-context"

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { doctor, token, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && (!doctor || !token)) {
      router.replace("/login")
    }
  }, [isLoading, doctor, token, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">{"Loading..."}</p>
        </div>
      </div>
    )
  }

  if (!doctor || !token) return null

  return <>{children}</>
}
