"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { GovernmentHeader } from "@/components/ui/government-header"
import { AuthGuard } from "@/components/auth/auth-guard"
import { MapPin, Search, Phone, Clock, ArrowLeft, Navigation, Star } from "lucide-react"
import Link from "next/link"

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

const mockCSCCenters: CSCCenter[] = [
  {
    id: "1",
    name: "Jan Aushadhi Common Service Center",
    address: "123 Main Street, Sector 15, New Delhi",
    pincode: "110001",
    phone: "+91-11-2345-6789",
    distance: "2.3 km",
    openHours: "9:00 AM - 6:00 PM",
    services: ["Telemedicine", "Digital Services", "Medicine", "Health Checkup"],
    rating: 4.5,
    isOpen: true,
  },
  {
    id: "2",
    name: "Digital India CSC Center",
    address: "456 Gandhi Road, Central Delhi",
    pincode: "110002",
    phone: "+91-11-3456-7890",
    distance: "3.7 km",
    openHours: "8:00 AM - 8:00 PM",
    services: ["Telemedicine", "Digital Services", "Document Services"],
    rating: 4.2,
    isOpen: true,
  },
  {
    id: "3",
    name: "Bharat Sanchar CSC",
    address: "789 Nehru Place, South Delhi",
    pincode: "110019",
    phone: "+91-11-4567-8901",
    distance: "5.1 km",
    openHours: "10:00 AM - 5:00 PM",
    services: ["Telemedicine", "Banking", "Insurance"],
    rating: 4.0,
    isOpen: false,
  },
  {
    id: "4",
    name: "Seva Kendra CSC Center",
    address: "321 Lajpat Nagar, East Delhi",
    pincode: "110024",
    phone: "+91-11-5678-9012",
    distance: "6.8 km",
    openHours: "9:00 AM - 7:00 PM",
    services: ["Telemedicine", "Health Services", "Government Schemes"],
    rating: 4.3,
    isOpen: true,
  },
]

export default function CSCFinderPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [centers, setCenters] = useState<CSCCenter[]>(mockCSCCenters)
  const [filteredCenters, setFilteredCenters] = useState<CSCCenter[]>(mockCSCCenters)
  const [userLocation, setUserLocation] = useState<string>("")

  useEffect(() => {
    // Get user's location (simplified)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation("Current Location")
        },
        (error) => {
          console.error("Error getting location:", error)
        },
      )
    }
  }, [])

  useEffect(() => {
    // Filter centers based on search query
    if (searchQuery) {
      const filtered = centers.filter(
        (center) =>
          center.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          center.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
          center.pincode.includes(searchQuery),
      )
      setFilteredCenters(filtered)
    } else {
      setFilteredCenters(centers)
    }
  }, [searchQuery, centers])

  const handleSearch = () => {
    // In a real app, this would make an API call to search CSC centers
    console.log("Searching for CSC centers near:", searchQuery)
  }

  const getDirections = (center: CSCCenter) => {
    // In a real app, this would open maps with directions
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
                Back to Dashboard
              </Link>
              <h2 className="text-3xl font-bold text-blue-900 mb-2">Find CSC Centers</h2>
              <p className="text-gray-600">Locate nearest Common Service Centers for assisted healthcare services</p>
            </div>

            {/* Search Section */}
            <Card className="border-2 border-blue-100 mb-8">
              <CardHeader>
                <CardTitle className="text-blue-900">Search CSC Centers</CardTitle>
                <CardDescription>Enter your location, PIN code, or area name to find nearby centers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex space-x-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Enter PIN code, area name, or address..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="py-3"
                      onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                    />
                  </div>
                  <Button onClick={handleSearch} className="bg-orange-500 hover:bg-orange-600 text-white px-6">
                    <Search className="w-4 h-4 mr-2" />
                    Search
                  </Button>
                </div>

                {userLocation && (
                  <div className="mt-4 flex items-center text-sm text-gray-600">
                    <Navigation className="w-4 h-4 mr-2" />
                    <span>Using your current location for better results</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Results Summary */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                Found {filteredCenters.length} CSC center{filteredCenters.length !== 1 ? "s" : ""}
                {searchQuery && ` near "${searchQuery}"`}
              </p>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>Sorted by distance</span>
              </div>
            </div>

            {/* CSC Centers List */}
            <div className="space-y-6">
              {filteredCenters.map((center) => (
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
                            <span>{center.address}</span>
                          </div>
                          <div className="flex items-center space-x-4">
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

                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h4 className="font-semibold text-blue-900 mb-2">Available Services</h4>
                      <div className="grid md:grid-cols-2 gap-2 text-sm text-blue-700">
                        <div>• Telemedicine consultations</div>
                        <div>• Digital health records</div>
                        <div>• Medicine procurement</div>
                        <div>• Health insurance services</div>
                        <div>• Government health schemes</div>
                        <div>• Emergency medical assistance</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredCenters.length === 0 && (
              <Card className="border-2 border-blue-100">
                <CardContent className="p-12 text-center">
                  <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">No CSC centers found</h3>
                  <p className="text-gray-600 mb-4">
                    Try searching with a different location or PIN code, or contact our helpline for assistance.
                  </p>
                  <Button onClick={() => setSearchQuery("")} className="bg-orange-500 hover:bg-orange-600 text-white">
                    Clear Search
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Help Section */}
            <Card className="border-2 border-blue-100 mt-8">
              <CardHeader>
                <CardTitle className="text-blue-900">Need Help?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-blue-900 mb-2">CSC Helpline</h4>
                    <p className="text-sm text-gray-600 mb-2">
                      Call our 24/7 helpline for assistance in finding the nearest CSC center
                    </p>
                    <Button
                      onClick={() => callCenter("1800-123-4567")}
                      variant="outline"
                      className="border-green-300 text-green-700 bg-transparent"
                    >
                      <Phone className="w-4 h-4 mr-2" />
                      1800-123-4567
                    </Button>
                  </div>
                  <div>
                    <h4 className="font-semibold text-blue-900 mb-2">What is a CSC?</h4>
                    <p className="text-sm text-gray-600">
                      Common Service Centers provide digital services including telemedicine, government schemes, and
                      healthcare assistance in rural and urban areas across India.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
