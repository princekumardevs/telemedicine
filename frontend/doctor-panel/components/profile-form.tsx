"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Camera, Save, Upload, X, Plus } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { AuthService } from "@/lib/auth"

interface ProfileFormProps {
  onSave: (profileData: any) => void
}

export function ProfileForm({ onSave }: ProfileFormProps) {
  const { doctor, refreshDoctor } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [profileData, setProfileData] = useState({
    name: doctor?.name || "",
    email: doctor?.email || "",
    phone: doctor?.phone || "",
    license: doctor?.license || "",
    specialization: doctor?.specialization || "",
    qualifications: doctor?.qualifications || "",
    bio: doctor?.bio || "",
    photo: doctor?.photo || "",
    languages: [] as string[],
    experience: "",
    consultationFee: "",
    availableHours: {
      monday: { start: "09:00", end: "17:00", available: true },
      tuesday: { start: "09:00", end: "17:00", available: true },
      wednesday: { start: "09:00", end: "17:00", available: true },
      thursday: { start: "09:00", end: "17:00", available: true },
      friday: { start: "09:00", end: "17:00", available: true },
      saturday: { start: "09:00", end: "13:00", available: false },
      sunday: { start: "09:00", end: "13:00", available: false },
    },
  })

  const [newLanguage, setNewLanguage] = useState("")

  const specializations = [
    "General Medicine",
    "Cardiology",
    "Dermatology",
    "Endocrinology",
    "Gastroenterology",
    "Neurology",
    "Orthopedics",
    "Pediatrics",
    "Psychiatry",
    "Pulmonology",
    "Radiology",
    "Surgery",
    "Urology",
    "Gynecology",
    "Ophthalmology",
    "ENT",
    "Oncology",
    "Nephrology",
    "Rheumatology",
    "Anesthesiology",
  ]

  const handleInputChange = (field: string, value: string) => {
    setProfileData((prev) => ({ ...prev, [field]: value }))
  }

  const handleAvailabilityChange = (day: string, field: string, value: string | boolean) => {
    setProfileData((prev) => ({
      ...prev,
      availableHours: {
        ...prev.availableHours,
        [day]: {
          ...prev.availableHours[day as keyof typeof prev.availableHours],
          [field]: value,
        },
      },
    }))
  }

  const addLanguage = () => {
    if (newLanguage.trim() && !profileData.languages.includes(newLanguage.trim())) {
      setProfileData((prev) => ({
        ...prev,
        languages: [...prev.languages, newLanguage.trim()],
      }))
      setNewLanguage("")
    }
  }

  const removeLanguage = (language: string) => {
    setProfileData((prev) => ({
      ...prev,
      languages: prev.languages.filter((lang) => lang !== language),
    }))
  }

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setProfileData((prev) => ({ ...prev, photo: e.target?.result as string }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      const authService = AuthService.getInstance()
      const response = await authService.makeAuthenticatedRequest("/api/profile", {
        method: "PUT",
        body: JSON.stringify(profileData),
      })

      if (response.ok) {
        await refreshDoctor()
        onSave(profileData)
      } else {
        throw new Error("Failed to update profile")
      }
    } catch (error) {
      console.error("Failed to save profile:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const dayNames = {
    monday: "Monday",
    tuesday: "Tuesday",
    wednesday: "Wednesday",
    thursday: "Thursday",
    friday: "Friday",
    saturday: "Saturday",
    sunday: "Sunday",
  }

  return (
    <div className="space-y-6">
      {/* Profile Photo */}
      <Card>
        <CardHeader>
          <CardTitle>Profile Photo</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center space-x-6">
          <div className="relative">
            <Avatar className="h-24 w-24">
              <AvatarImage src={profileData.photo || "/placeholder.svg"} />
              <AvatarFallback className="text-lg">
                {profileData.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <label
              htmlFor="photo-upload"
              className="absolute bottom-0 right-0 p-1 bg-primary text-primary-foreground rounded-full cursor-pointer hover:bg-primary/90"
            >
              <Camera className="h-4 w-4" />
            </label>
            <input id="photo-upload" type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
          </div>
          <div>
            <h3 className="font-semibold">{profileData.name || "Doctor Name"}</h3>
            <p className="text-sm text-muted-foreground">{profileData.specialization || "Specialization"}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2 bg-transparent"
              onClick={() => document.getElementById("photo-upload")?.click()}
            >
              <Upload className="mr-2 h-4 w-4" />
              Change Photo
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={profileData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Dr. John Doe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={profileData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="doctor@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={profileData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                placeholder="+91 9876543210"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="license">Medical License Number</Label>
              <Input
                id="license"
                value={profileData.license}
                onChange={(e) => handleInputChange("license", e.target.value)}
                placeholder="MCI-12345"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Professional Information */}
      <Card>
        <CardHeader>
          <CardTitle>Professional Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="specialization">Specialization</Label>
              <Select
                value={profileData.specialization}
                onValueChange={(value) => handleInputChange("specialization", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select specialization" />
                </SelectTrigger>
                <SelectContent>
                  {specializations.map((spec) => (
                    <SelectItem key={spec} value={spec}>
                      {spec}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="experience">Years of Experience</Label>
              <Input
                id="experience"
                value={profileData.experience}
                onChange={(e) => handleInputChange("experience", e.target.value)}
                placeholder="10"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="qualifications">Qualifications</Label>
            <Input
              id="qualifications"
              value={profileData.qualifications}
              onChange={(e) => handleInputChange("qualifications", e.target.value)}
              placeholder="MBBS, MD (Internal Medicine)"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio">Professional Bio</Label>
            <Textarea
              id="bio"
              value={profileData.bio}
              onChange={(e) => handleInputChange("bio", e.target.value)}
              placeholder="Brief description of your medical practice and expertise..."
              rows={4}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="consultation-fee">Consultation Fee (₹)</Label>
            <Input
              id="consultation-fee"
              value={profileData.consultationFee}
              onChange={(e) => handleInputChange("consultationFee", e.target.value)}
              placeholder="500"
            />
          </div>
        </CardContent>
      </Card>

      {/* Languages */}
      <Card>
        <CardHeader>
          <CardTitle>Languages Spoken</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-2">
            <Input
              placeholder="Add language..."
              value={newLanguage}
              onChange={(e) => setNewLanguage(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addLanguage()}
            />
            <Button onClick={addLanguage}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {profileData.languages.map((language) => (
              <Badge key={language} variant="secondary" className="flex items-center gap-1">
                {language}
                <button onClick={() => removeLanguage(language)}>
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Availability Schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Availability Schedule</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(dayNames).map(([day, displayName]) => {
            const daySchedule = profileData.availableHours[day as keyof typeof profileData.availableHours]
            return (
              <div key={day} className="flex items-center space-x-4 p-3 border rounded-lg">
                <div className="w-24">
                  <Label className="font-medium">{displayName}</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={daySchedule.available}
                    onChange={(e) => handleAvailabilityChange(day, "available", e.target.checked)}
                    className="rounded"
                  />
                  <Label className="text-sm">Available</Label>
                </div>
                {daySchedule.available && (
                  <>
                    <div className="flex items-center space-x-2">
                      <Label className="text-sm">From:</Label>
                      <Input
                        type="time"
                        value={daySchedule.start}
                        onChange={(e) => handleAvailabilityChange(day, "start", e.target.value)}
                        className="w-32"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Label className="text-sm">To:</Label>
                      <Input
                        type="time"
                        value={daySchedule.end}
                        onChange={(e) => handleAvailabilityChange(day, "end", e.target.value)}
                        className="w-32"
                      />
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </CardContent>
      </Card>

      <Separator />

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isLoading} className="w-full md:w-auto">
          <Save className="mr-2 h-4 w-4" />
          {isLoading ? "Saving..." : "Save Profile"}
        </Button>
      </div>
    </div>
  )
}
