"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { GovernmentHeader } from "@/components/ui/government-header"
import { AuthGuard } from "@/components/auth/auth-guard"
import { useAuth } from "@/hooks/use-auth"
import { User, Phone } from "lucide-react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/components/language-context"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"

// Allowed fields for patient update (per your backend controller)
const allowedFields = [
  "name",
  "gender",
  "dob",
  "email",
  "bloodGroup",
  "allergies",
  "emergencyContact",
  "history",
  // "healthRecords" // for future file upload
]

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const { t } = useLanguage()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    gender: "",
    dob: "",
    email: "",
    bloodGroup: "",
    allergies: "",
    emergencyContact: "",
    history: "",
    // healthRecords: [], // for future file upload
  })

  // Get profile on mount (prefill)
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("authToken")
        const res = await fetch(`${API_BASE_URL}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (res.ok) {
          setFormData({
            name: data.name || "",
            gender: data.gender || "",
            dob: data.dob ? data.dob.slice(0, 10) : "", // ensure yyyy-mm-dd
            email: data.email || "",
            bloodGroup: data.bloodGroup || "",
            allergies: data.allergies || "",
            emergencyContact: data.emergencyContact || "",
            history: data.history || "",
            // healthRecords: data.healthRecords || [],
          })
        }
      } catch (err) {
        // ignore error, user can fill manually
      }
    }
    fetchProfile()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      // Only send allowed fields
      const sendData: Record<string, any> = {}
      for (const k of allowedFields) {
        if (formData[k as keyof typeof formData] !== undefined) {
          sendData[k] = formData[k as keyof typeof formData]
        }
      }
      const res = await fetch(`${API_BASE_URL}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(sendData),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data?.error || "Failed to save profile. Please try again.")
        setLoading(false)
        return
      }
      updateUser(data)
      localStorage.setItem("userProfile", JSON.stringify(data))
      router.push("/dashboard")
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-b from-white to-blue-50">
        <GovernmentHeader />

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-blue-900 mb-2">{t("completeProfile")}</h2>
              <p className="text-gray-600">{t("completeProfileSubtitle")}</p>
            </div>

            <Card className="border-2 border-blue-100 shadow-lg">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-xl text-blue-900">Patient Information</CardTitle>
                <CardDescription className="text-gray-600">
                  Please provide accurate information for better medical care
                </CardDescription>
              </CardHeader>

              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Personal Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-blue-900 border-b border-blue-100 pb-2">
                      Personal Information
                    </h3>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="text-blue-900 font-medium">
                          Full Name *
                        </Label>
                        <Input
                          id="name"
                          type="text"
                          placeholder="Enter your full name"
                          value={formData.name}
                          onChange={(e) => handleInputChange("name", e.target.value)}
                          className="py-3"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-blue-900 font-medium">
                          Email Address
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="your.email@example.com"
                          value={formData.email}
                          onChange={(e) => handleInputChange("email", e.target.value)}
                          className="py-3"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="gender" className="text-blue-900 font-medium">
                          Gender *
                        </Label>
                        <Select value={formData.gender} onValueChange={(value) => handleInputChange("gender", value)}>
                          <SelectTrigger className="py-3">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="dob" className="text-blue-900 font-medium">
                          Date of Birth *
                        </Label>
                        <Input
                          id="dob"
                          type="date"
                          placeholder="YYYY-MM-DD"
                          value={formData.dob}
                          onChange={(e) => handleInputChange("dob", e.target.value)}
                          className="py-3"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="bloodGroup" className="text-blue-900 font-medium">
                          Blood Group
                        </Label>
                        <Select value={formData.bloodGroup} onValueChange={(value) => handleInputChange("bloodGroup", value)}>
                          <SelectTrigger className="py-3">
                            <SelectValue placeholder="Select blood group" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="A+">A+</SelectItem>
                            <SelectItem value="A-">A-</SelectItem>
                            <SelectItem value="B+">B+</SelectItem>
                            <SelectItem value="B-">B-</SelectItem>
                            <SelectItem value="O+">O+</SelectItem>
                            <SelectItem value="O-">O-</SelectItem>
                            <SelectItem value="AB+">AB+</SelectItem>
                            <SelectItem value="AB-">AB-</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="allergies" className="text-blue-900 font-medium">
                          Allergies
                        </Label>
                        <Input
                          id="allergies"
                          type="text"
                          placeholder="e.g. Penicillin, peanuts"
                          value={formData.allergies}
                          onChange={(e) => handleInputChange("allergies", e.target.value)}
                          className="py-3"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-blue-900 font-medium">
                        Phone Number
                      </Label>
                      <div className="flex">
                        <div className="flex items-center px-3 bg-gray-100 border border-r-0 border-gray-300 rounded-l-md">
                          <Phone className="w-4 h-4 text-gray-600 mr-2" />
                          <span className="text-gray-600 font-medium">+91</span>
                        </div>
                        <Input
                          value={user?.phone || ""}
                          className="rounded-l-none border-l-0 py-3 bg-gray-50"
                          disabled
                        />
                      </div>
                    </div>
                  </div>

                  {/* Emergency Contact */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-blue-900 border-b border-blue-100 pb-2">
                      Emergency Contact
                    </h3>

                    <div className="space-y-2">
                      <Label htmlFor="emergencyContact" className="text-blue-900 font-medium">
                        Emergency Contact Number *
                      </Label>
                      <Input
                        id="emergencyContact"
                        type="tel"
                        placeholder="Enter emergency contact number"
                        value={formData.emergencyContact}
                        onChange={(e) =>
                          handleInputChange("emergencyContact", e.target.value.replace(/\D/g, "").slice(0, 10))
                        }
                        className="py-3"
                        required
                      />
                    </div>
                  </div>

                  {/* Medical History */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-blue-900 border-b border-blue-100 pb-2">
                      Medical History (Optional)
                    </h3>

                    <div className="space-y-2">
                      <Label htmlFor="history" className="text-blue-900 font-medium">
                        Any chronic conditions, allergies, or ongoing medications?
                      </Label>
                      <Textarea
                        id="history"
                        placeholder="Please describe any medical conditions, allergies, or medications you're currently taking..."
                        value={formData.history}
                        onChange={(e) => handleInputChange("history", e.target.value)}
                        className="min-h-24"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md border border-red-200">
                      {error}
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 text-lg font-semibold"
                    disabled={
                      loading ||
                      !formData.name ||
                      !formData.gender ||
                      !formData.dob ||
                      !formData.emergencyContact
                    }
                  >
                    {loading ? "Saving Profile..." : "Complete Profile"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}