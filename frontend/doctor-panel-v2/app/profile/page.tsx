"use client"
import { useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { User, FileText, MapPin, Clock, Globe, Save, CheckCircle, AlertCircle, Activity } from "lucide-react"

interface DoctorProfile {
  // Personal Information
  firstName: string
  lastName: string
  phone: string
  email: string
  dateOfBirth: string
  gender: string
  profileImage?: string

  // Professional Information
  medicalLicenseNumber: string
  specialization: string
  experience: string
  qualification: string
  institution: string
  consultationFee: string
  bio: string

  // Address Information
  address: string
  city: string
  state: string
  pincode: string

  // Languages and Availability
  languages: string[]
  isAvailable: boolean
  status: "online" | "busy" | "offline"

  // Verification Status
  isVerified: boolean
  verificationDocuments: {
    license: boolean
    qualification: boolean
    identity: boolean
  }
}

const mockProfile: DoctorProfile = {
  firstName: "Dr. Rajesh",
  lastName: "Sharma",
  phone: "9876543210",
  email: "dr.sharma@example.com",
  dateOfBirth: "1980-05-15",
  gender: "male",
  medicalLicenseNumber: "MH12345",
  specialization: "general-medicine",
  experience: "11-15",
  qualification: "MBBS, MD",
  institution: "AIIMS Delhi",
  consultationFee: "500",
  bio: "Experienced general physician with over 12 years of practice. Specialized in internal medicine and preventive healthcare.",
  address: "123 Medical Complex, Sector 15",
  city: "Mumbai",
  state: "maharashtra",
  pincode: "400001",
  languages: ["Hindi", "English", "Marathi"],
  isAvailable: true,
  status: "online",
  isVerified: true,
  verificationDocuments: {
    license: true,
    qualification: true,
    identity: false,
  },
}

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
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
]

const languages = [
  "Hindi",
  "English",
  "Bengali",
  "Telugu",
  "Marathi",
  "Tamil",
  "Gujarati",
  "Urdu",
  "Kannada",
  "Odia",
  "Malayalam",
  "Punjabi",
  "Assamese",
  "Maithili",
  "Sanskrit",
]

const timeSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
]

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

function ProfileContent() {
  const [profile, setProfile] = useState<DoctorProfile>(mockProfile)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState("")
  const [availability, setAvailability] = useState({
    Monday: { enabled: true, startTime: "09:00", endTime: "17:00" },
    Tuesday: { enabled: true, startTime: "09:00", endTime: "17:00" },
    Wednesday: { enabled: true, startTime: "09:00", endTime: "17:00" },
    Thursday: { enabled: true, startTime: "09:00", endTime: "17:00" },
    Friday: { enabled: true, startTime: "09:00", endTime: "17:00" },
    Saturday: { enabled: false, startTime: "09:00", endTime: "13:00" },
    Sunday: { enabled: false, startTime: "09:00", endTime: "13:00" },
  })

  const handleInputChange = (field: keyof DoctorProfile, value: string | boolean | string[]) => {
    setProfile((prev) => ({ ...prev, [field]: value }))
  }

  const handleLanguageToggle = (language: string) => {
    setProfile((prev) => ({
      ...prev,
      languages: prev.languages.includes(language)
        ? prev.languages.filter((l) => l !== language)
        : [...prev.languages, language],
    }))
  }

  const handleAvailabilityChange = (day: string, field: string, value: boolean | string) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: { ...prev[day as keyof typeof prev], [field]: value },
    }))
  }

  const handleSave = async () => {
    setIsSaving(true)
    // Mock API call
    setTimeout(() => {
      setSaveMessage("Profile updated successfully!")
      setIsEditing(false)
      setIsSaving(false)
      setTimeout(() => setSaveMessage(""), 3000)
    }, 1500)
  }

  const handleStatusChange = (status: "online" | "busy" | "offline") => {
    setProfile((prev) => ({ ...prev, status }))
    // Mock API call to update status
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "bg-green-500"
      case "busy":
        return "bg-yellow-500"
      case "offline":
        return "bg-gray-500"
      default:
        return "bg-gray-500"
    }
  }

  const getVerificationStatus = () => {
    const { license, qualification, identity } = profile.verificationDocuments
    const completed = [license, qualification, identity].filter(Boolean).length
    return { completed, total: 3, percentage: (completed / 3) * 100 }
  }

  const verificationStatus = getVerificationStatus()

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">{"Doctor Profile"}</h1>
          <p className="text-muted-foreground mt-1">{"Manage your professional profile and availability"}</p>
        </div>
        <div className="flex items-center gap-3">
          {saveMessage && (
            <Alert className="w-auto">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>{saveMessage}</AlertDescription>
            </Alert>
          )}
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)}>
              <User className="mr-2 h-4 w-4" />
              {"Edit Profile"}
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                {"Cancel"}
              </Button>
              <Button onClick={handleSave} disabled={isSaving}>
                <Save className="mr-2 h-4 w-4" />
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          )}
        </div>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">{"Profile"}</TabsTrigger>
          <TabsTrigger value="availability">{"Availability"}</TabsTrigger>
          <TabsTrigger value="verification">{"Verification"}</TabsTrigger>
          <TabsTrigger value="settings">{"Settings"}</TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Profile Summary Card */}
            <Card>
              <CardHeader className="text-center">
                <div className="relative mx-auto mb-4">
                  <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center">
                    <User className="h-12 w-12 text-muted-foreground" />
                  </div>
                  <div
                    className={`absolute bottom-0 right-0 w-6 h-6 ${getStatusColor(profile.status)} rounded-full border-2 border-white`}
                  ></div>
                </div>
                <CardTitle>{`${profile.firstName} ${profile.lastName}`}</CardTitle>
                <CardDescription>
                  {profile.specialization.replace("-", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{"Status"}</span>
                  <Badge variant={profile.status === "online" ? "default" : "secondary"} className="capitalize">
                    {profile.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{"Verification"}</span>
                  <Badge variant={profile.isVerified ? "default" : "destructive"}>
                    {profile.isVerified ? "Verified" : "Pending"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{"Experience"}</span>
                  <span className="text-sm font-medium">{profile.experience.replace("-", " to ")} years</span>
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label>{"Quick Status Change"}</Label>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={profile.status === "online" ? "default" : "outline"}
                      onClick={() => handleStatusChange("online")}
                      className="flex-1"
                    >
                      <Activity className="h-3 w-3 mr-1" />
                      {"Online"}
                    </Button>
                    <Button
                      size="sm"
                      variant={profile.status === "busy" ? "default" : "outline"}
                      onClick={() => handleStatusChange("busy")}
                      className="flex-1"
                    >
                      {"Busy"}
                    </Button>
                    <Button
                      size="sm"
                      variant={profile.status === "offline" ? "default" : "outline"}
                      onClick={() => handleStatusChange("offline")}
                      className="flex-1"
                    >
                      {"Offline"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Profile Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Personal Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    {"Personal Information"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">{"First Name"}</Label>
                      <Input
                        id="firstName"
                        value={profile.firstName}
                        onChange={(e) => handleInputChange("firstName", e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">{"Last Name"}</Label>
                      <Input
                        id="lastName"
                        value={profile.lastName}
                        onChange={(e) => handleInputChange("lastName", e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">{"Email"}</Label>
                      <Input id="email" value={profile.email} disabled />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">{"Phone"}</Label>
                      <Input id="phone" value={`+91 ${profile.phone}`} disabled />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="dateOfBirth">{"Date of Birth"}</Label>
                      <Input
                        id="dateOfBirth"
                        type="date"
                        value={profile.dateOfBirth}
                        onChange={(e) => handleInputChange("dateOfBirth", e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gender">{"Gender"}</Label>
                      <Select
                        value={profile.gender}
                        onValueChange={(value) => handleInputChange("gender", value)}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">{"Male"}</SelectItem>
                          <SelectItem value="female">{"Female"}</SelectItem>
                          <SelectItem value="other">{"Other"}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Professional Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    {"Professional Information"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="medicalLicenseNumber">{"Medical License Number"}</Label>
                      <Input id="medicalLicenseNumber" value={profile.medicalLicenseNumber} disabled />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="specialization">{"Specialization"}</Label>
                      <Select
                        value={profile.specialization}
                        onValueChange={(value) => handleInputChange("specialization", value)}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {specializations.map((spec) => (
                            <SelectItem key={spec} value={spec.toLowerCase().replace(/\s+/g, "-")}>
                              {spec}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="qualification">{"Qualification"}</Label>
                      <Input
                        id="qualification"
                        value={profile.qualification}
                        onChange={(e) => handleInputChange("qualification", e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="institution">{"Institution"}</Label>
                      <Input
                        id="institution"
                        value={profile.institution}
                        onChange={(e) => handleInputChange("institution", e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="experience">{"Experience"}</Label>
                      <Select
                        value={profile.experience}
                        onValueChange={(value) => handleInputChange("experience", value)}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0-2">{"0-2 years"}</SelectItem>
                          <SelectItem value="3-5">{"3-5 years"}</SelectItem>
                          <SelectItem value="6-10">{"6-10 years"}</SelectItem>
                          <SelectItem value="11-15">{"11-15 years"}</SelectItem>
                          <SelectItem value="16-20">{"16-20 years"}</SelectItem>
                          <SelectItem value="20+">{"20+ years"}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="consultationFee">{"Consultation Fee (₹)"}</Label>
                      <Input
                        id="consultationFee"
                        type="number"
                        value={profile.consultationFee}
                        onChange={(e) => handleInputChange("consultationFee", e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bio">{"Professional Bio"}</Label>
                    <Textarea
                      id="bio"
                      value={profile.bio}
                      onChange={(e) => handleInputChange("bio", e.target.value)}
                      disabled={!isEditing}
                      rows={4}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Address Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    {"Address Information"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="address">{"Address"}</Label>
                    <Textarea
                      id="address"
                      value={profile.address}
                      onChange={(e) => handleInputChange("address", e.target.value)}
                      disabled={!isEditing}
                      rows={2}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">{"City"}</Label>
                      <Input
                        id="city"
                        value={profile.city}
                        onChange={(e) => handleInputChange("city", e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">{"State"}</Label>
                      <Select
                        value={profile.state}
                        onValueChange={(value) => handleInputChange("state", value)}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {indianStates.map((state) => (
                            <SelectItem key={state} value={state.toLowerCase().replace(/\s+/g, "-")}>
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
                        value={profile.pincode}
                        onChange={(e) => handleInputChange("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Languages */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    {"Languages Spoken"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {languages.map((language) => (
                      <div key={language} className="flex items-center space-x-2">
                        <Checkbox
                          id={language}
                          checked={profile.languages.includes(language)}
                          onCheckedChange={() => handleLanguageToggle(language)}
                          disabled={!isEditing}
                        />
                        <Label htmlFor={language} className="text-sm font-normal">
                          {language}
                        </Label>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Availability Tab */}
        <TabsContent value="availability" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                {"Weekly Availability"}
              </CardTitle>
              <CardDescription>{"Set your consultation hours for each day of the week"}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {weekDays.map((day) => (
                <div key={day} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Switch
                      checked={availability[day as keyof typeof availability].enabled}
                      onCheckedChange={(checked) => handleAvailabilityChange(day, "enabled", checked)}
                    />
                    <div className="w-20">
                      <Label className="font-medium">{day}</Label>
                    </div>
                  </div>
                  {availability[day as keyof typeof availability].enabled && (
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <Label className="text-sm">{"From"}</Label>
                        <Select
                          value={availability[day as keyof typeof availability].startTime}
                          onValueChange={(value) => handleAvailabilityChange(day, "startTime", value)}
                        >
                          <SelectTrigger className="w-24">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {timeSlots.map((time) => (
                              <SelectItem key={time} value={time}>
                                {time}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Label className="text-sm">{"To"}</Label>
                        <Select
                          value={availability[day as keyof typeof availability].endTime}
                          onValueChange={(value) => handleAvailabilityChange(day, "endTime", value)}
                        >
                          <SelectTrigger className="w-24">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {timeSlots.map((time) => (
                              <SelectItem key={time} value={time}>
                                {time}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              <div className="flex justify-end">
                <Button>
                  <Save className="mr-2 h-4 w-4" />
                  {"Save Availability"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Verification Tab */}
        <TabsContent value="verification" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{"Account Verification"}</CardTitle>
              <CardDescription>
                {"Complete your verification to start accepting patients. "}
                {`${verificationStatus.completed}/${verificationStatus.total} documents verified`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${verificationStatus.percentage}%` }}
                ></div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{"Medical License"}</p>
                      <p className="text-sm text-muted-foreground">{"Upload your medical license document"}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {profile.verificationDocuments.license ? (
                      <Badge variant="default" className="bg-green-100 text-green-800">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        {"Verified"}
                      </Badge>
                    ) : (
                      <Button size="sm">{"Upload"}</Button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{"Educational Qualification"}</p>
                      <p className="text-sm text-muted-foreground">{"Upload your degree certificates"}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {profile.verificationDocuments.qualification ? (
                      <Badge variant="default" className="bg-green-100 text-green-800">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        {"Verified"}
                      </Badge>
                    ) : (
                      <Button size="sm">{"Upload"}</Button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{"Identity Proof"}</p>
                      <p className="text-sm text-muted-foreground">{"Upload Aadhaar or PAN card"}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {profile.verificationDocuments.identity ? (
                      <Badge variant="default" className="bg-green-100 text-green-800">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        {"Verified"}
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        {"Pending"}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {verificationStatus.completed === verificationStatus.total && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    {"Congratulations! Your account is fully verified. You can now start accepting patients."}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{"Account Settings"}</CardTitle>
              <CardDescription>{"Manage your account preferences and privacy settings"}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{"Available for Consultations"}</p>
                  <p className="text-sm text-muted-foreground">{"Allow patients to book appointments with you"}</p>
                </div>
                <Switch
                  checked={profile.isAvailable}
                  onCheckedChange={(checked) => handleInputChange("isAvailable", checked)}
                />
              </div>
              <Separator />
              <div className="space-y-4">
                <h4 className="font-medium">{"Notification Preferences"}</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>{"New appointment notifications"}</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>{"Patient message notifications"}</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>{"Reminder notifications"}</Label>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                <h4 className="font-medium">{"Privacy Settings"}</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>{"Show profile in doctor directory"}</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>{"Allow patient reviews"}</Label>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  )
}
