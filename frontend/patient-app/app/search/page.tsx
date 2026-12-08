"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { GovernmentHeader } from "@/components/ui/government-header"
import { AuthGuard } from "@/components/auth/auth-guard"
import { Search, Stethoscope, Star, Clock, ArrowLeft, Calendar, Filter } from "lucide-react"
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
  location?: string
  profilePicture?: string
}

const specialities = [
  "All Specialities",
  "General Medicine",
  "Cardiology",
  "Dermatology",
  "Orthopedics",
  "Pediatrics",
  "Psychiatry",
  "Gynecology",
  "Neurology",
  "Ophthalmology",
]

export default function SearchPage() {
  const { t } = useLanguage()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSpeciality, setSelectedSpeciality] = useState("All Specialities")
  const [availabilityFilter, setAvailabilityFilter] = useState("all")
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAllDoctors()
  }, [])

  useEffect(() => {
    let filtered = doctors

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (doctor) =>
          doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          doctor.speciality.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (doctor.location?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false),
      )
    }

    // Filter by speciality
    if (selectedSpeciality !== "All Specialities") {
      filtered = filtered.filter((doctor) => doctor.speciality === selectedSpeciality)
    }

    // Filter by availability
    if (availabilityFilter !== "all") {
      filtered = filtered.filter((doctor) => doctor.availability === availabilityFilter)
    }

    setFilteredDoctors(filtered)
  }, [searchQuery, selectedSpeciality, availabilityFilter, doctors])

  const fetchAllDoctors = async () => {
    setLoading(true)
    setError(null)
    try {
      const token = localStorage.getItem("authToken")
      const res = await fetch(`${API_BASE_URL}/doctor/all`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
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
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <Link href="/dashboard" className="inline-flex items-center text-blue-900 hover:text-blue-700 mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t("backToDashboard")}
              </Link>
              <h2 className="text-3xl font-bold text-blue-900 mb-2">{t("findDoctors")}</h2>
              <p className="text-gray-600">{t("findDoctorsSubtitle")}</p>
            </div>

            {/* Search and Filters */}
            <Card className="border-2 border-blue-100 mb-8">
              <CardContent className="p-6">
                <div className="grid md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Search by doctor name, speciality, or location..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 py-3"
                      />
                    </div>
                  </div>
                  <div>
                    <Select value={selectedSpeciality} onValueChange={setSelectedSpeciality}>
                      <SelectTrigger className="py-3">
                        <SelectValue placeholder="Select speciality" />
                      </SelectTrigger>
                      <SelectContent>
                        {specialities.map((speciality) => (
                          <SelectItem key={speciality} value={speciality}>
                            {speciality}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
                      <SelectTrigger className="py-3">
                        <SelectValue placeholder="Availability" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Doctors</SelectItem>
                        <SelectItem value="online">Online Now</SelectItem>
                        <SelectItem value="busy">Busy</SelectItem>
                        <SelectItem value="offline">Offline</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Results Summary */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                Showing {filteredDoctors.length} doctor{filteredDoctors.length !== 1 ? "s" : ""}
                {searchQuery && ` for "${searchQuery}"`}
                {selectedSpeciality !== "All Specialities" && ` in ${selectedSpeciality}`}
              </p>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Filter className="w-4 h-4" />
                <span>Sort by: Availability</span>
              </div>
            </div>

            {/* Doctors List */}
            <div className="space-y-6">
              {loading && (
                <div className="text-center text-blue-900 font-semibold">Loading doctors...</div>
              )}
              {error && (
                <div className="text-center text-red-600 font-semibold">{error}</div>
              )}
              {!loading && !error && filteredDoctors.length === 0 && (
                <Card className="border-2 border-blue-100">
                  <CardContent className="p-12 text-center">
                    <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">No doctors found</h3>
                    <p className="text-gray-600 mb-4">
                      Try adjusting your search criteria or browse all available doctors.
                    </p>
                    <Button
                      onClick={() => {
                        setSearchQuery("")
                        setSelectedSpeciality("All Specialities")
                        setAvailabilityFilter("all")
                      }}
                      className="bg-orange-500 hover:bg-orange-600 text-white"
                    >
                      Clear Filters
                    </Button>
                  </CardContent>
                </Card>
              )}
              {filteredDoctors.map((doctor) => (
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
                            {doctor.rating !== undefined && (
                              <div className="flex items-center">
                                <Star className="w-4 h-4 text-yellow-500 mr-1" />
                                <span>{doctor.rating}</span>
                              </div>
                            )}
                            {doctor.location && <span>{doctor.location}</span>}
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
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}