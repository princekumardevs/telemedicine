"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { GovernmentHeader } from "@/components/ui/government-header"
import { Phone, Shield, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { API_BASE_URL } from "@/lib/api"
import { useLanguage } from "@/components/language-context"

export default function LoginPage() {
  const { t } = useLanguage()
  const [step, setStep] = useState<"phone" | "otp">("phone")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (phoneNumber.length !== 10) {
      setError("Please enter a valid 10-digit phone number")
      return
    }

    setLoading(true)

    try {
      const res = await fetch(`${API_BASE_URL}/auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: `+91${phoneNumber}` }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data?.error || data?.message || "Failed to send OTP. Please try again.")
      } else {
        setStep("otp")
      }
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP")
      return
    }

    setLoading(true)

    try {
      const res = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: `+91${phoneNumber}`, otp }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data?.error || data?.message || "Invalid OTP. Please try again.")
        return
      }

      const patientProfile = data.patient || data.user
      localStorage.setItem("authToken", data.token)
      localStorage.setItem("userPhone", phoneNumber)
      if (patientProfile) {
        localStorage.setItem("userProfile", JSON.stringify(patientProfile))
      }

      // If profile is incomplete, go to /profile; else, /dashboard
      if (!patientProfile?.name || (!patientProfile?.dob && !patientProfile?.age) || !patientProfile?.gender) {
        router.push("/profile")
      } else {
        router.push("/dashboard")
      }
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-blue-50">
      <GovernmentHeader />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center text-blue-900 hover:text-blue-700 mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
            <h2 className="text-3xl font-bold text-blue-900 mb-2">{t("welcomeBack")}</h2>
            <p className="text-gray-600">{t("signInSubtitle")}</p>
          </div>

          <Card className="border-2 border-blue-100 shadow-lg">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                {step === "phone" ? (
                  <Phone className="w-8 h-8 text-white" />
                ) : (
                  <Shield className="w-8 h-8 text-white" />
                )}
              </div>
              <CardTitle className="text-xl text-blue-900">
                {step === "phone" ? t("enterPhone") : t("verifyOtp")}
              </CardTitle>
              <CardDescription className="text-gray-600">
                {step === "phone"
                  ? "We'll send you a secure OTP to verify your identity"
                  : `Enter the 6-digit code sent to +91 ${phoneNumber}`}
              </CardDescription>
            </CardHeader>

            <CardContent>
              {step === "phone" ? (
                <form onSubmit={handleSendOTP} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-blue-900 font-medium">
                      Mobile Number
                    </Label>
                    <div className="flex">
                      <div className="flex items-center px-3 bg-gray-100 border border-r-0 border-gray-300 rounded-l-md">
                        <span className="text-gray-600 font-medium">+91</span>
                      </div>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="Enter 10-digit number"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                        className="rounded-l-none border-l-0 text-lg py-3"
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md border border-red-200">{error}</div>
                  )}

                  <Button
                    type="submit"
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 text-lg font-semibold"
                    disabled={loading || phoneNumber.length !== 10}
                  >
                    {loading ? "Sending OTP..." : t("sendOtp")}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOTP} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="otp" className="text-blue-900 font-medium">
                      Enter OTP
                    </Label>
                    <Input
                      id="otp"
                      type="text"
                      placeholder="6-digit code"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      className="text-center text-2xl tracking-widest py-3"
                      maxLength={6}
                      required
                    />
                  </div>

                  {error && (
                    <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md border border-red-200">{error}</div>
                  )}

                  <div className="space-y-3">
                    <Button
                      type="submit"
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 text-lg font-semibold"
                      disabled={loading || otp.length !== 6}
                    >
                      {loading ? "Verifying..." : t("verifyOtp")}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-blue-300 text-blue-900 hover:bg-blue-50 bg-transparent"
                      onClick={() => setStep("phone")}
                    >
                      Change Phone Number
                    </Button>
                  </div>

                  <div className="text-center">
                    <button
                      type="button"
                      className="text-sm text-blue-600 hover:text-blue-800 underline"
                      onClick={async () => {
                        setError("")
                        setLoading(true)
                        try {
                          const res = await fetch(`${API_BASE_URL}/auth/send-otp`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ phone: `+91${phoneNumber}` }),
                          })
                          const data = await res.json()
                          if (!res.ok) setError(data?.error || data?.message || "Failed to resend OTP. Please try again.")
                        } catch {
                          setError("Network error. Please try again.")
                        } finally {
                          setLoading(false)
                        }
                      }}
                      disabled={loading}
                    >
                      Didn&apos;t receive OTP? Resend
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                  <Shield className="w-4 h-4" />
                  <span>Secured by Government of India</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="mt-6 text-center text-sm text-gray-600">
            <p>By continuing, you agree to our Terms of Service and Privacy Policy</p>
          </div>
        </div>
      </div>
    </div>
  )
}