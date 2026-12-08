"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { GovernmentHeader } from "@/components/ui/government-header"
import { AuthGuard } from "@/components/auth/auth-guard"
import { MapPin, Search, Phone, Clock, ArrowLeft, Navigation, Star } from "lucide-react"
import Link from "next/link"
import { API_BASE_URL } from "@/lib/api"
import { useLanguage } from "@/components/language-context"

interface CSCCenter {
  id: string
  name: string
  address: string
  pincode: string
  phone: string
  distance: string
  openHours: string
  services: string[]
  rating: number
  isOpen: boolean
}

export default function CSCFinderPage() {
  const { t } = useLanguage()
  const [searchQuery, setSearchQuery] = useState("")
  const [centers, setCenters] = useState<CSCCenter[]>([])
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCenters = useCallback(async (query: string, location: { lat: number; lng: number } | null) => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (query.trim()) params.set("q", query.trim())
      if (location) {
        params.set("lat", String(location.lat))
        params.set("lng", String(location.lng))
      }
      const res = await fetch(`${API_BASE_URL}/csc?${params.toString()}`)
      if (!res.ok) {
        setError("Failed to load CSC centers.")
        setCenters([])
        return
      }
      const data = await res.json()
      setCenters(data.centers || [])
    } catch {
      setError("Network error while loading CSC centers.")
      setCenters([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let resolved = false
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolved = true
          const loc = { lat: position.coords.latitude, lng: position.coords.longitude }
          setCoords(loc)
          fetchCenters("", loc)
        },
        () => {
          if (!resolved) fetchCenters("", null)
        },
        { timeout: 4000 },
      )
    } else {
      fetchCenters("", null)
    }
  }, [fetchCenters])

  const handleSearch = () => {
    fetchCenters(searchQuery, coords)
  }

  const getDirections = (center: CSCCenter) => {
    const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(center.address)}`
    window.open(mapsUrl, "_blank")
  }

  const callCenter = (phone: string) => {
    window.location.href = `tel:${phone}`
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-b from-white to-blue-50">
        <GovernmentHeader />

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <Link href="/dashboard" className="inline-flex items-center text-blue-900 hover:text-blue-700 mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t("backToDashboard")}
              </Link>
              <h2 className="text-3xl font-bold text-blue-900 mb-2">{t("findCscTitle")}</h2>
              <p className="text-gray-600">{t("findCscSubtitle")}</p>
            </div>

            <Card className="border-2 border-blue-100 mb-8">
              <CardHeader>
                <CardTitle className="text-blue-900">Search CSC Centers</CardTitle>
                <CardDescription>Enter your city, state, PIN code, or area name to find nearby centers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex space-x-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Enter PIN code, city, state, or address..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="py-3"
                      onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    />
                  </div>
                  <Button onClick={handleSearch} className="bg-orange-500 hover:bg-orange-600 text-white px-6">
                    <Search className="w-4 h-4 mr-2" />
                    Search
                  </Button>
                </div>

                {coords && (
                  <div className="mt-4 flex items-center text-sm text-green-700">
                    <Navigation className="w-4 h-4 mr-2" />
                    <span>Sorted by real-time distance from your current location</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {error && (
              <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                Found {centers.length} CSC center{centers.length !== 1 ? "s" : ""}
                {searchQuery && ` matching "${searchQuery}"`}
              </p>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>{coords ? "Sorted by distance" : "All centers"}</span>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8 text-blue-800">Loading CSC centers...</div>
            ) : (
              <div className="space-y-6">
                {centers.map((center) => (
                  <Card key={center.id} className="border-2 border-blue-100 hover:border-orange-200 transition-colors">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-xl font-semibold text-blue-900">{center.name}</h3>
                            <Badge className={center.isOpen ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                              {center.isOpen ? "Open" : "Closed"}
                            </Badge>
                          </div>

                          <div className="space-y-2 text-sm text-gray-600 mb-4">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-2" />
                              <span>{center.address} ({center.pincode})</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-4">
                              <div className="flex items-center">
                                <Phone className="w-4 h-4 mr-2" />
                                <span>{center.phone}</span>
                              </div>
                              <div className="flex items-center">
                                <Clock className="w-4 h-4 mr-2" />
                                <span>{center.openHours}</span>
                              </div>
                              <div className="flex items-center">
                                <Star className="w-4 h-4 mr-1 text-yellow-500" />
                                <span>{center.rating}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {center.services.map((service) => (
                              <Badge key={service} variant="outline" className="text-xs">
                                {service}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-col items-end space-y-2">
                          <Badge className="bg-blue-100 text-blue-800 border-blue-200">{center.distance}</Badge>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              onClick={() => getDirections(center)}
                              className="bg-green-600 hover:bg-green-700 text-white"
                            >
                              <Navigation className="w-4 h-4 mr-1" />
                              Directions
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => callCenter(center.phone)}
                              variant="outline"
                              className="border-blue-300 text-blue-900 bg-transparent"
                            >
                              <Phone className="w-4 h-4 mr-1" />
                              Call
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {!loading && centers.length === 0 && (
              <Card className="border-2 border-blue-100">
                <CardContent className="p-12 text-center">
                  <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">No CSC centers found</h3>
                  <p className="text-gray-600 mb-4">
                    Try searching with a different city, state, or PIN code.
                  </p>
                  <Button
                    onClick={() => {
                      setSearchQuery("")
                      fetchCenters("", coords)
                    }}
                    className="bg-orange-500 hover:bg-orange-600 text-white"
                  >
                    Reset Search
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
