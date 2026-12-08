"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { GovernmentHeader } from "@/components/ui/government-header"
import { AuthGuard } from "@/components/auth/auth-guard"
import { Stethoscope, Star, Clock, ArrowLeft, Calendar, Search } from "lucide-react"
import Link from "next/link"
import { API_BASE_URL } from "@/lib/api"
import { useLanguage } from "@/components/language-context"

interface Doctor {
  id: string
  name: string
  speciality: string
  experience: number
  rating?: number
  availability: "online" | "busy" | "offline"
  nextAvailable?: string
  languages?: string[]
  verified: boolean
  profilePicture?: string
}

export default function SuggestedDoctorsPage() {
  const { t } = useLanguage()
  const [symptomData, setSymptomData] = useState<any>(null)
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const storedSymptoms = localStorage.getItem("currentSymptoms")
    const parsedSymptoms = storedSymptoms ? JSON.parse(storedSymptoms) : null
    setSymptomData(parsedSymptoms)

    const hasSymptoms = Array.isArray(parsedSymptoms?.symptoms) && parsedSymptoms.symptoms.length > 0
    const hasAdditional = Boolean(parsedSymptoms?.additionalInfo?.trim())

    if (hasSymptoms || hasAdditional) {
      fetchSuggestedDoctors(parsedSymptoms.symptoms || [], parsedSymptoms.additionalInfo || "")
    }
  }, [])

  const fetchSuggestedDoctors = async (symptoms: string[], additionalInfo = "") => {
    setLoading(true)
    setError(null)
    try {
      const token = localStorage.getItem("authToken")
      const res = await fetch(`${API_BASE_URL}/patient/suggested-doctors`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ symptoms, additionalInfo }),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data?.error || "Failed to load doctors.")
        setDoctors([])
        setLoading(false)
        return
      }
      const data = await res.json()
      setDoctors(data.doctors || [])
    } catch (err) {
      setError("Failed to load doctors.")
      setDoctors([])
    } finally {
      setLoading(false)
    }
  }

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case "online":
        return "bg-green-100 text-green-800 border-green-200"
      case "busy":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "offline":
        return "bg-gray-100 text-gray-800 border-gray-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getAvailabilityText = (availability: string) => {
    switch (availability) {
      case "online":
        return "Online Now"
      case "busy":
        return "Busy"
      case "offline":
        return "Offline"
      default:
        return "Unknown"
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-b from-white to-blue-50">
        <GovernmentHeader />

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <Link href="/symptoms" className="inline-flex items-center text-blue-900 hover:text-blue-700 mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Symptoms
              </Link>
              <h2 className="text-3xl font-bold text-blue-900 mb-2">{t("recommendedDoctors")}</h2>
              <p className="text-gray-600">{t("recommendedDoctorsSubtitle")}</p>
            </div>

            {/* Symptom Summary */}
            {symptomData && (
              <Card className="border-2 border-blue-100 mb-8">
                <CardHeader>
                  <CardTitle className="text-blue-900 text-lg">Your Symptoms</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {symptomData.symptoms?.map((symptomId: string) => (
                      <Badge key={symptomId} variant="secondary" className="bg-blue-100 text-blue-800">
                        {symptomId.replace("_", " ").replace(/\b\w/g, (l: string) => l.toUpperCase())}
                      </Badge>
                    ))}
                  </div>
                  {symptomData.additionalInfo && (
                    <p className="text-sm text-gray-600 mt-3">
                      <span className="font-medium">Additional info:</span> {symptomData.additionalInfo}
                    </p>
                  )}
                  <div className="flex gap-4 mt-3 text-sm text-gray-600">
                    <span>
                      <span className="font-medium">Duration:</span> {symptomData.duration}
                    </span>
                    <span>
                      <span className="font-medium">Severity:</span> {symptomData.severity}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 mb-8">
              <Link href="/search">
                <Button variant="outline" className="border-blue-300 text-blue-900 hover:bg-blue-50 bg-transparent">
                  <Search className="w-4 h-4 mr-2" />
                  Search All Doctors
                </Button>
              </Link>
            </div>

            {/* Doctors List */}
            <div className="space-y-6">
              {loading && (
                <div className="text-center text-blue-900 font-semibold">Loading doctors...</div>
              )}
              {error && (
                <div className="text-center text-red-600 font-semibold">{error}</div>
              )}
              {!loading && !error && doctors.length === 0 && (
                <div className="text-center text-gray-700">No doctors found for your symptoms.</div>
              )}
              {doctors.map((doctor) => (
                <Card key={doctor.id} className="border-2 border-blue-100 hover:border-orange-200 transition-colors">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center">
                          {doctor.profilePicture ? (
                            <img
                              src={doctor.profilePicture}
                              alt={doctor.name}
                              className="w-16 h-16 rounded-full object-cover"
                            />
                          ) : (
                            <Stethoscope className="w-8 h-8 text-white" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="text-xl font-semibold text-blue-900">{doctor.name}</h3>
                            {doctor.verified && (
                              <Badge className="bg-green-100 text-green-800 border-green-200">Verified</Badge>
                            )}
                          </div>
                          <p className="text-gray-600 mb-2">{doctor.speciality}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                            <span>{doctor.experience} years experience</span>
                            {doctor.rating && (
                              <div className="flex items-center">
                                <Star className="w-4 h-4 text-yellow-500 mr-1" />
                                <span>{doctor.rating}</span>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center space-x-4 mb-3">
                            <Badge className={getAvailabilityColor(doctor.availability)}>
                              {getAvailabilityText(doctor.availability)}
                            </Badge>
                            <div className="flex items-center text-sm text-gray-600">
                              <Clock className="w-4 h-4 mr-1" />
                              {doctor.nextAvailable ? doctor.nextAvailable : "Check schedule"}
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {(doctor.languages || []).map((language) => (
                              <Badge key={language} variant="outline" className="text-xs">
                                {language}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col space-y-2">
                        {doctor.availability === "online" ? (
                          <Link href={`/appointment/${doctor.id}`}>
                            <Button className="bg-green-600 hover:bg-green-700 text-white">
                              <Calendar className="w-4 h-4 mr-2" />
                              Book Now
                            </Button>
                          </Link>
                        ) : (
                          <Link href={`/appointment/${doctor.id}`}>
                            <Button className="bg-orange-500 hover:bg-orange-600 text-white">
                              <Calendar className="w-4 h-4 mr-2" />
                              Schedule
                            </Button>
                          </Link>
                        )}
                        <Link href={`/appointment/${doctor.id}`}>
                          <Button
                            variant="outline"
                            className="w-full border-blue-300 text-blue-900 hover:bg-blue-50 bg-transparent"
                          >
                            View Profile
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Emergency Notice */}
            <Card className="border-2 border-red-200 bg-red-50 mt-8">
              <CardContent className="p-6">
                <div className="text-center">
                  <h4 className="font-semibold text-red-800 mb-2">Emergency Situations</h4>
                  <p className="text-sm text-red-700">
                    If you&apos;re experiencing severe symptoms, chest pain, difficulty breathing, or any life-threatening
                    condition, please call <strong>108</strong> (Emergency Services) immediately or visit the nearest
                    hospital.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}