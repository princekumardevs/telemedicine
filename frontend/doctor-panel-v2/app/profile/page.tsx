"use client"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Save, Shield, User } from "lucide-react"
import { useAuth } from "@/components/auth-context"
import { useLanguage } from "@/components/language-context"
import { API_URL } from "@/lib/api"

const availableLanguages = [
  "English", "Hindi", "Bengali", "Telugu", "Marathi", "Tamil", "Gujarati",
  "Urdu", "Kannada", "Odia", "Malayalam", "Punjabi",
]

function ProfileContent() {
  const { doctor, token, refreshProfile } = useAuth()
  const { t } = useLanguage()
  const [name, setName] = useState(doctor?.name || "")
  const [email, setEmail] = useState(doctor?.email || "")
  const [speciality, setSpeciality] = useState(doctor?.speciality || "")
  const [experience, setExperience] = useState(String(doctor?.experience ?? ""))
  const [qualifications, setQualifications] = useState((doctor?.qualifications || []).join(", "))
  const [location, setLocation] = useState(doctor?.location || "")
  const [bio, setBio] = useState(doctor?.bio || "")
  const [languages, setLanguages] = useState<string[]>(doctor?.languages || ["English"])
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState("")

  useEffect(() => {
    if (!token) return
    const loadProfile = async () => {
      try {
        const res = await fetch(`${API_URL}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const data = await res.json()
          setName(data.name || "")
          setEmail(data.email || "")
          setSpeciality(data.speciality || "")
          setExperience(String(data.experience ?? ""))
          setQualifications((data.qualifications || []).join(", "))
          setLocation(data.location || "")
          setBio(data.bio || "")
          setLanguages(Array.isArray(data.languages) && data.languages.length > 0 ? data.languages : ["English"])
        }
      } catch {
        // ignore
      }
    }
    loadProfile()
  }, [token])

  const handleLanguageToggle = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang],
    )
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    setIsSaving(true)
    setSaveMessage("")
    try {
      const res = await fetch(`${API_URL}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          email: email || undefined,
          speciality,
          experience: Number(experience) || 0,
          qualifications: qualifications
            .split(",")
            .map((q) => q.trim())
            .filter(Boolean),
          location,
          bio,
          languages,
        }),
      })
      if (res.ok) {
        await refreshProfile()
        setSaveMessage("Profile updated successfully.")
      } else {
        const err = await res.json().catch(() => ({}))
        setSaveMessage(err.error || "Failed to update profile.")
      }
    } catch {
      setSaveMessage("Network error while updating profile.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">{t("profileTitle")}</h1>
          <p className="text-muted-foreground mt-1">{t("profileSubtitle")}</p>
        </div>
        {doctor?.verified && (
          <Badge className="bg-green-100 text-green-800 border-green-200 flex items-center gap-1">
            <Shield className="h-3 w-3" />
            {"Verified Doctor"}
          </Badge>
        )}
      </div>

      {saveMessage && (
        <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">{saveMessage}</div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {"Personal & Professional Details"}
            </CardTitle>
            <CardDescription>{`Phone: ${doctor?.phone || "—"} | License: ${doctor?.licenseNumber || "—"}`}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">{"Full Name"}</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">{"Email"}</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="speciality">{"Speciality"}</Label>
                <Input id="speciality" value={speciality} onChange={(e) => setSpeciality(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="experience">{"Years of Experience"}</Label>
                <Input
                  id="experience"
                  type="number"
                  min={0}
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="qualifications">{"Qualifications (comma-separated)"}</Label>
              <Input
                id="qualifications"
                value={qualifications}
                onChange={(e) => setQualifications(e.target.value)}
                placeholder="MBBS, MD (General Medicine)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">{"Clinic / Hospital Location"}</Label>
              <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">{"Professional Bio"}</Label>
              <Textarea id="bio" rows={4} value={bio} onChange={(e) => setBio(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>{"Languages Spoken"}</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
                {availableLanguages.map((lang) => (
                  <label key={lang} className="flex items-center space-x-2 text-sm cursor-pointer">
                    <Checkbox
                      checked={languages.includes(lang)}
                      onCheckedChange={() => handleLanguageToggle(lang)}
                    />
                    <span>{lang}</span>
                  </label>
                ))}
              </div>
            </div>

            <Button type="submit" disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Saving..." : "Save Profile"}
            </Button>
          </CardContent>
        </Card>
      </form>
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
