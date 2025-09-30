"use client"

import type React from "react"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Search, User, Calendar, Phone } from "lucide-react"

interface Patient {
  id: string
  name: string
  age: number
  gender: string
  phone: string
  email: string
  photo?: string
  lastVisit: string
  totalVisits: number
  conditions: string[]
}

interface PatientSearchProps {
  onPatientSelect: (patient: Patient) => void
}

export function PatientSearch({ onPatientSelect }: PatientSearchProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Patient[]>([])
  const [isSearching, setIsSearching] = useState(false)

  // Mock patients data
  const mockPatients: Patient[] = [
    {
      id: "1",
      name: "Priya Sharma",
      age: 34,
      gender: "Female",
      phone: "+91 9876543210",
      email: "priya.sharma@email.com",
      lastVisit: "2024-01-10",
      totalVisits: 8,
      conditions: ["Diabetes", "Hypertension"],
    },
    {
      id: "2",
      name: "Rajesh Kumar",
      age: 45,
      gender: "Male",
      phone: "+91 9876543211",
      email: "rajesh.kumar@email.com",
      lastVisit: "2024-01-08",
      totalVisits: 12,
      conditions: ["Hypertension"],
    },
    {
      id: "3",
      name: "Anita Patel",
      age: 28,
      gender: "Female",
      phone: "+91 9876543212",
      email: "anita.patel@email.com",
      lastVisit: "2024-01-05",
      totalVisits: 3,
      conditions: ["Asthma"],
    },
  ]

  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    setIsSearching(true)
    // Simulate API call
    setTimeout(() => {
      const results = mockPatients.filter(
        (patient) =>
          patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          patient.phone.includes(searchQuery) ||
          patient.email.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      setSearchResults(results)
      setIsSearching(false)
    }, 500)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch()
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            className="pl-10"
          />
        </div>
        <Button onClick={handleSearch} disabled={isSearching}>
          {isSearching ? "Searching..." : "Search"}
        </Button>
      </div>

      {searchResults.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium">Search Results ({searchResults.length})</h3>
          {searchResults.map((patient) => (
            <Card
              key={patient.id}
              className="cursor-pointer hover:bg-accent/50"
              onClick={() => onPatientSelect(patient)}
            >
              <CardContent className="p-4">
                <div className="flex items-center space-x-4">
                  <Avatar>
                    <AvatarImage src={patient.photo || "/placeholder.svg"} />
                    <AvatarFallback>
                      {patient.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">{patient.name}</h4>
                      <div className="flex space-x-2">
                        {patient.conditions.map((condition) => (
                          <Badge key={condition} variant="outline" className="text-xs">
                            {condition}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
                      <div className="flex items-center space-x-1">
                        <User className="h-3 w-3" />
                        <span>
                          {patient.age}y, {patient.gender}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Phone className="h-3 w-3" />
                        <span>{patient.phone}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>Last visit: {patient.lastVisit}</span>
                      </div>
                      <span>{patient.totalVisits} visits</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {searchQuery && searchResults.length === 0 && !isSearching && (
        <div className="text-center py-8">
          <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No patients found</h3>
          <p className="text-muted-foreground">Try searching with a different name, phone, or email.</p>
        </div>
      )}
    </div>
  )
}
