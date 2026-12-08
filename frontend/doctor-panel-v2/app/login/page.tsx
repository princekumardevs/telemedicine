"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Phone, Shield } from "lucide-react"
import { useAuth } from "@/components/auth-context"
import { useLanguage } from "@/components/language-context"
import { API_URL } from "@/lib/api"

export default function LoginPage() {
  const { t } = useLanguage()
  const [step, setStep] = useState<"phone" | "otp">("phone")
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const { setSession } = useAuth()
  const router = useRouter()

  // Step 1: Send OTP by calling /auth/doctor/send-otp
  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    if (phone.length !== 10) {
      setError("Please enter a valid 10-digit phone number")
      setIsLoading(false)
      return
    }
    const newPhone = `+91${phone}`
    try {
      const res = await fetch(`${API_URL}/auth/doctor/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: newPhone }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to send OTP")
      setStep("otp")
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send OTP")
    }
    setIsLoading(false)
  }

  // Step 2: Verify OTP by calling /auth/doctor/verify-otp, then login
  const handleVerifyOTP = async (e: React.FormEvent) => {
  e.preventDefault()
  setIsLoading(true)
  setError("")
  if (otp.length !== 6) {
    setError("Please enter a valid 6-digit OTP")
    setIsLoading(false)
    return
  }
  const newPhone = `+91${phone}` // or just phone, depending on your backend
  try {
    const res = await fetch(`${API_URL}/auth/doctor/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: newPhone, otp }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || "OTP verification failed")

    const doctorProfile = data.user || data.doctor
    if (!data.token || !doctorProfile) {
      throw new Error("Invalid response from authentication server")
    }

    setSession(data.token, doctorProfile)
    router.push("/dashboard")
  } catch (err: unknown) {
    setError(err instanceof Error ? err.message : "OTP verification failed")
  }
  setIsLoading(false)
}

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-primary">{t("doctorLogin")}</h1>
          <p className="text-muted-foreground mt-2">{"Secure access to your telemedicine portal"}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{step === "phone" ? "Enter Phone Number" : "Verify OTP"}</CardTitle>
            <CardDescription>
              {step === "phone"
                ? "We'll send you a secure OTP to verify your identity"
                : `OTP sent to +91 ${phone}. Enter the 6-digit code below.`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert className="mb-4" variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {step === "phone" ? (
              <form onSubmit={handleSendOTP} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">{"Phone Number"}</Label>
                  <div className="flex">
                    <div className="flex items-center px-3 bg-muted border border-r-0 rounded-l-md">
                      <Phone className="h-4 w-4 text-muted-foreground mr-1" />
                      <span className="text-sm">+91</span>
                    </div>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="Enter 10-digit phone number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      className="rounded-l-none"
                      required
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={isLoading || phone.length !== 10}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {"Sending OTP..."}
                    </>
                  ) : (
                    "Send OTP"
                  )}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOTP} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="otp">{"Enter OTP"}</Label>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    className="text-center text-lg tracking-widest"
                    maxLength={6}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading || otp.length !== 6}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {"Verifying..."}
                    </>
                  ) : (
                    "Verify & Sign In"
                  )}
                </Button>
                <Button type="button" variant="ghost" className="w-full" onClick={() => setStep("phone")}>
                  {"Change Phone Number"}
                </Button>
              </form>
            )}

            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                {"Don't have an account? "}
                <Link href="/register" className="text-primary hover:underline font-medium">
                  {"Register here"}
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-xs text-muted-foreground">
          <p>{"Protected by Government of India security protocols"}</p>
        </div>
      </div>
    </div>
  )
}