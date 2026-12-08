"use client"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Save, Activity } from "lucide-react"
import { useAuth } from "@/components/auth-context"
import { useLanguage } from "@/components/language-context"
import { API_URL } from "@/lib/api"

interface DayAvailability {
  day: string
  enabled: boolean
  startTime: string
  endTime: string
}

const timeOptions = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00",
  "13:00", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
  "18:00", "18:30", "19:00", "19:30", "20:00",
]

const defaultWeekly: DayAvailability[] = [
  { day: "Monday", enabled: true, startTime: "09:00", endTime: "17:00" },
  { day: "Tuesday", enabled: true, startTime: "09:00", endTime: "17:00" },
  { day: "Wednesday", enabled: true, startTime: "09:00", endTime: "17:00" },
  { day: "Thursday", enabled: true, startTime: "09:00", endTime: "17:00" },
  { day: "Friday", enabled: true, startTime: "09:00", endTime: "17:00" },
  { day: "Saturday", enabled: false, startTime: "09:00", endTime: "13:00" },
  { day: "Sunday", enabled: false, startTime: "09:00", endTime: "13:00" },
]

function AvailabilityContent() {
  const { doctor, token, updateStatus, refreshProfile } = useAuth()
  const { t } = useLanguage()
  const [doctorStatus, setDoctorStatus] = useState<"online" | "busy" | "offline">(doctor?.status || "offline")
  const [weeklyAvailability, setWeeklyAvailability] = useState<DayAvailability[]>(defaultWeekly)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    const loadProfile = async () => {
      try {
        const res = await fetch(`${API_URL}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const data = await res.json()
          if (data.status) setDoctorStatus(data.status)
          if (Array.isArray(data.availability) && data.availability.length > 0) {
            const merged = defaultWeekly.map((def) => {
              const found = (data.availability as DayAvailability[]).find((d) => d.day === def.day)
              return found
                ? {
                    day: found.day,
                    enabled: found.enabled !== false,
                    startTime: found.startTime || def.startTime,
                    endTime: found.endTime || def.endTime,
                  }
                : def
            })
            setWeeklyAvailability(merged)
          }
        }
      } catch {
        // ignore
      }
    }
    loadProfile()
  }, [token])

  const handleStatusChange = async (status: "online" | "busy" | "offline") => {
    setDoctorStatus(status)
    await updateStatus(status)
    setMessage(`Status updated to ${status}.`)
  }

  const updateDay = (day: string, field: keyof DayAvailability, value: boolean | string) => {
    setWeeklyAvailability((prev) =>
      prev.map((item) => (item.day === day ? { ...item, [field]: value } : item)),
    )
  }

  const handleSave = async () => {
    if (!token) return
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch(`${API_URL}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: doctorStatus,
          availability: weeklyAvailability,
        }),
      })
      if (res.ok) {
        await refreshProfile()
        setMessage("Availability saved successfully.")
      } else {
        setMessage("Failed to save availability.")
      }
    } catch {
      setMessage("Network error while saving availability.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">{t("availabilityTitle")}</h1>
          <p className="text-muted-foreground mt-1">{t("availabilitySubtitle")}</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="mr-2 h-4 w-4" />
          {saving ? "Saving..." : t("saveChanges")}
        </Button>
      </div>

      {message && (
        <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">{message}</div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            {"Live Consultation Status"}
          </CardTitle>
          <CardDescription>{"Patients can see when you are online for instant queue consultations"}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {(["online", "busy", "offline"] as const).map((status) => (
            <Button
              key={status}
              variant={doctorStatus === status ? "default" : "outline"}
              onClick={() => handleStatusChange(status)}
              className="capitalize"
            >
              {status}
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{"Weekly Schedule"}</CardTitle>
          <CardDescription>{"Configure active consultation days and hours"}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {weeklyAvailability.map((dayItem) => (
            <div
              key={dayItem.day}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border rounded-lg p-4"
            >
              <div className="flex items-center space-x-3">
                <Switch
                  checked={dayItem.enabled}
                  onCheckedChange={(checked) => updateDay(dayItem.day, "enabled", checked)}
                />
                <Label className="font-semibold w-28">{dayItem.day}</Label>
              </div>

              {dayItem.enabled ? (
                <div className="flex items-center gap-3">
                  <Select
                    value={dayItem.startTime}
                    onValueChange={(val) => updateDay(dayItem.day, "startTime", val)}
                  >
                    <SelectTrigger className="w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timeOptions.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <span className="text-sm text-muted-foreground">to</span>
                  <Select
                    value={dayItem.endTime}
                    onValueChange={(val) => updateDay(dayItem.day, "endTime", val)}
                  >
                    <SelectTrigger className="w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timeOptions.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <span className="text-sm text-muted-foreground">{"Unavailable"}</span>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

export default function AvailabilityPage() {
  return (
    <ProtectedRoute>
      <AvailabilityContent />
    </ProtectedRoute>
  )
}
