"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Shield, User, FileText, MapPin, Phone } from "lucide-react"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"

const specializations = [
  "General Medicine",
  "Cardiology",
  "Dermatology",
  "Pediatrics",
  "Orthopedics",
  "Gynecology",
  "Neurology",
  "Psychiatry",
  "ENT",
  "Ophthalmology",
  "Dentistry",
  "Other",
]

const indianStates = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu and Kashmir", "Ladakh"
]

const languages = [
  "Hindi", "English", "Bengali", "Telugu", "Marathi", "Tamil", "Gujarati", "Urdu", "Kannada",
  "Odia", "Malayalam", "Punjabi", "Assamese", "Maithili", "Sanskrit",
]

interface DoctorFormData {
  phone: string
  name: string
  gender: string
  dob: string
  email: string
  speciality: string
  qualifications: string[]
  newQualification: string
  experience: string
  licenseNumber: string
  bio: string
  profilePicture: string
  languages: string[]
  location: string
  address: string
  state: string
  city: string
  pincode: string
  acceptTerms: boolean
  acceptPrivacy: boolean
}

const initialFormData: DoctorFormData = {
  phone: "",
  name: "",
  gender: "",
  dob: "",
  email: "",
  speciality: "",
  qualifications: [],
  newQualification: "",
  experience: "",
  licenseNumber: "",
  bio: "",
  profilePicture: "",
  languages: [],
  location: "",
  address: "",
  state: "",
  city: "",
  pincode: "",
  acceptTerms: false,
  acceptPrivacy: false,
}

export default function RegisterPage() {
  const [formData, setFormData] = useState<DoctorFormData>(initialFormData)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  // Qualification add/remove
  const addQualification = () => {
    if (formData.newQualification.trim()) {
      setFormData((prev) => ({
        ...prev,
        qualifications: [...prev.qualifications, prev.newQualification.trim()],
        newQualification: "",
      }))
    }
  }
  const removeQualification = (q: string) => {
    setFormData((prev) => ({
      ...prev,
      qualifications: prev.qualifications.filter((qual) => qual !== q),
    }))
  }

  const handleInputChange = (field: keyof DoctorFormData, value: string | boolean | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleLanguageToggle = (language: string) => {
    setFormData((prev) => ({
      ...prev,
      languages: prev.languages.includes(language)
        ? prev.languages.filter((l) => l !== language)
        : [...prev.languages, language],
    }))
  }

  // Validate only backend-required fields
  const validateForm = () => {
    if (!formData.phone || formData.phone.length !== 10) {
      setError("Please enter a valid 10-digit phone number")
      return false
    }
    if (!formData.name) {
      setError("Name is required")
      return false
    }
    if (!formData.licenseNumber) {
      setError("Medical License Number is required")
      return false
    }
    if (!formData.speciality) {
      setError("Speciality is required")
      return false
    }
    if (!formData.experience) {
      setError("Experience is required")
      return false
    }
    if (formData.qualifications.length === 0) {
      setError("At least one qualification is required")
      return false
    }
    if (!formData.acceptTerms || !formData.acceptPrivacy) {
      setError("Please accept the terms and privacy policy")
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!validateForm()) return
    setIsLoading(true)
    try {
      const body = {
        phone: formData.phone,
        name: formData.name,
        gender: formData.gender,
        dob: formData.dob,
        email: formData.email,
        speciality: formData.speciality,
        qualifications: formData.qualifications,
        experience: formData.experience,
        licenseNumber: formData.licenseNumber,
        bio: formData.bio,
        profilePicture: formData.profilePicture || undefined,
        location: [formData.address, formData.city, formData.state, formData.pincode].filter(Boolean).join(", "),
        languages: formData.languages,
      }
      const rres = await fetch(`${API_URL}/doctor/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const rdata = await rres.json()
      if (!rres.ok) throw new Error(rdata.error || "Registration failed")
      setSuccess(true)
    } catch (err: any) {
      setError(err.message || "Registration failed")
    }
    setIsLoading(false)
  }

  // --- Render ---
  if (success) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="h-8 w-8 text-green-600" />
            </div>
            <CardTitle className="text-green-600">{"Registration Successful!"}</CardTitle>
            <CardDescription>
              {"Your doctor account has been created. Awaiting admin verification. You can now sign in."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/login">
              <Button className="w-full">{"Sign In to Your Account"}</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-primary">{"Doctor Registration"}</h1>
          <p className="text-muted-foreground mt-2">{"Join the Sehat Sarathi Network"}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{"Professional Registration Form"}</CardTitle>
            <CardDescription>
              {"Please provide accurate information for verification. Fields with * are required."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert className="mb-6" variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Personal Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <User className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">{"Personal Information"}</h3>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">{"Full Name *"}</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="Enter full name"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">{"Phone Number *"}</Label>
                    <div className="flex">
                      <div className="flex items-center px-3 bg-muted border border-r-0 rounded-l-md">
                        <Phone className="h-4 w-4 text-muted-foreground mr-1" />
                        <span className="text-sm">+91</span>
                      </div>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
                        placeholder="10-digit phone number"
                        className="rounded-l-none"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">{"Email"}</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      placeholder="Enter email address"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dob">{"Date of Birth"}</Label>
                    <Input
                      id="dob"
                      type="date"
                      value={formData.dob}
                      onChange={(e) => handleInputChange("dob", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">{"Gender"}</Label>
                    <Select value={formData.gender} onValueChange={(value) => handleInputChange("gender", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">{"Male"}</SelectItem>
                        <SelectItem value="female">{"Female"}</SelectItem>
                        <SelectItem value="other">{"Other"}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Professional Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">{"Professional Information"}</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="licenseNumber">{"Medical License Number *"}</Label>
                    <Input
                      id="licenseNumber"
                      value={formData.licenseNumber}
                      onChange={(e) => handleInputChange("licenseNumber", e.target.value)}
                      placeholder="Enter license number"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="speciality">{"Speciality *"}</Label>
                    <Select
                      value={formData.speciality}
                      onValueChange={(value) => handleInputChange("speciality", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select speciality" />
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
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="experience">{"Years of Experience *"}</Label>
                    <Input
                      id="experience"
                      type="number"
                      value={formData.experience}
                      onChange={(e) => handleInputChange("experience", e.target.value)}
                      placeholder="Enter years of experience"
                      required
                    />
                  </div>
                  {/* Qualifications Array */}
                  <div className="space-y-2">
                    <Label htmlFor="qualification">{"Qualifications *"}</Label>
                    <div className="flex space-x-2">
                      <Input
                        id="qualification"
                        value={formData.newQualification}
                        onChange={(e) => handleInputChange("newQualification", e.target.value)}
                        placeholder="Add qualification (e.g., MBBS, MD)"
                      />
                      <Button type="button" onClick={addQualification} variant="secondary">
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {formData.qualifications.map((q) => (
                        <span
                          key={q}
                          className="bg-blue-50 border border-blue-200 rounded-full px-3 py-1 text-xs flex items-center"
                        >
                          {q}
                          <button
                            type="button"
                            onClick={() => removeQualification(q)}
                            className="ml-2 text-red-500 hover:text-red-700"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">{"Professional Bio"}</Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => handleInputChange("bio", e.target.value)}
                    placeholder="Brief description of your practice and expertise"
                    rows={4}
                  />
                </div>
                {/* Profile Picture (Optional, just URL for now) */}
                <div className="space-y-2">
                  <Label htmlFor="profilePicture">{"Profile Picture (URL, optional)"}</Label>
                  <Input
                    id="profilePicture"
                    value={formData.profilePicture}
                    onChange={(e) => handleInputChange("profilePicture", e.target.value)}
                    placeholder="https://example.com/photo.jpg"
                  />
                </div>
              </div>

              {/* Address & Location */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">{"Address Information"}</h3>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">{"Address"}</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleInputChange("address", e.target.value)}
                    placeholder="Enter complete address"
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">{"City"}</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => handleInputChange("city", e.target.value)}
                      placeholder="Enter city"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">{"State"}</Label>
                    <Select value={formData.state} onValueChange={(value) => handleInputChange("state", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {indianStates.map((state) => (
                          <SelectItem key={state} value={state}>
                            {state}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pincode">{"PIN Code"}</Label>
                    <Input
                      id="pincode"
                      value={formData.pincode}
                      onChange={(e) => handleInputChange("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="6-digit PIN"
                    />
                  </div>
                </div>
              </div>

              {/* Languages */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>{"Languages Spoken"}</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {languages.map((language) => (
                      <div key={language} className="flex items-center space-x-2">
                        <Checkbox
                          id={language}
                          checked={formData.languages.includes(language)}
                          onCheckedChange={() => handleLanguageToggle(language)}
                        />
                        <Label htmlFor={language} className="text-sm font-normal">
                          {language}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Terms and Conditions */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="acceptTerms"
                    checked={formData.acceptTerms}
                    onCheckedChange={(checked) => handleInputChange("acceptTerms", checked as boolean)}
                  />
                  <Label htmlFor="acceptTerms" className="text-sm">
                    {"I accept the "}
                    <Link href="/terms" className="text-primary hover:underline">
                      {"Terms and Conditions"}
                    </Link>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="acceptPrivacy"
                    checked={formData.acceptPrivacy}
                    onCheckedChange={(checked) => handleInputChange("acceptPrivacy", checked as boolean)}
                  />
                  <Label htmlFor="acceptPrivacy" className="text-sm">
                    {"I accept the "}
                    <Link href="/privacy" className="text-primary hover:underline">
                      {"Privacy Policy"}
                    </Link>
                  </Label>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {"Creating Account..."}
                  </>
                ) : (
                  "Create Doctor Account"
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                {"Already have an account? "}
                <Link href="/login" className="text-primary hover:underline font-medium">
                  {"Sign in here"}
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}