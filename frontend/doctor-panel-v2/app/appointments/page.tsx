"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CalendarIcon, Clock, Video, Search, CheckCircle, XCircle, RefreshCw } from "lucide-react"
import { useAuth } from "@/components/auth-context"
import { useLanguage } from "@/components/language-context"
import { API_URL } from "@/lib/api"

interface AppointmentItem {
  id: string
  patientName: string
  patientPhone: string
  patientGender: string
  date: string
  time: string
  datetime: string
  type: string
  status: "upcoming" | "scheduled" | "in-progress" | "completed" | "cancelled" | "no-show"
  reason: string
}

function AppointmentsContent() {
  const { token } = useAuth()
  const { t } = useLanguage()
  const router = useRouter()
  const [appointments, setAppointments] = useState<AppointmentItem[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAppointments = useCallback(async () => {
    if (!token) return
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/appointments`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) {
        setError("Failed to load appointments.")
        return
      }
      const raw = await res.json()
      const list = Array.isArray(raw) ? raw : raw.appointments || []
      interface RawAppointment {
        _id: string
        datetime: string
        type?: string
        status?: AppointmentItem["status"]
        reason?: string
        patient?: { name?: string; phone?: string; gender?: string }
      }
      const mapped: AppointmentItem[] = (list as RawAppointment[]).map((apt) => {
        const dt = new Date(apt.datetime)
        return {
          id: apt._id,
          patientName: apt.patient?.name || "Patient",
          patientPhone: apt.patient?.phone || "—",
          patientGender: apt.patient?.gender || "—",
          date: Number.isNaN(dt.getTime()) ? "—" : dt.toISOString().split("T")[0],
          time: Number.isNaN(dt.getTime())
            ? "—"
            : dt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
          datetime: apt.datetime,
          type: apt.type || "scheduled",
          status: apt.status || "upcoming",
          reason: apt.reason || "Telemedicine Consultation",
        }
      })
      setAppointments(mapped)
      setError(null)
    } catch {
      setError("Network error while loading appointments.")
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  const updateStatus = async (appointmentId: string, status: AppointmentItem["status"]) => {
    if (!token) return
    const res = await fetch(`${API_URL}/appointments/${appointmentId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      setAppointments((prev) =>
        prev.map((apt) => (apt.id === appointmentId ? { ...apt, status } : apt)),
      )
    }
  }

  const handleStartConsultation = async (appointmentId: string) => {
    await updateStatus(appointmentId, "in-progress")
    router.push(`/consult/${appointmentId}`)
  }

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesSearch =
      appointment.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.patientPhone.includes(searchTerm) ||
      appointment.reason.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === "all" || appointment.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "upcoming":
      case "scheduled":
        return "bg-blue-100 text-blue-800"
      case "completed":
        return "bg-green-100 text-green-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      case "no-show":
        return "bg-gray-100 text-gray-800"
      case "in-progress":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const todayStr = new Date().toISOString().split("T")[0]
  const stats = {
    total: appointments.length,
    today: appointments.filter((a) => a.date === todayStr).length,
    upcoming: appointments.filter((a) => ["upcoming", "scheduled", "in-progress"].includes(a.status)).length,
    completed: appointments.filter((a) => a.status === "completed").length,
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">{t("appointmentsTitle")}</h1>
          <p className="text-muted-foreground mt-1">{t("appointmentsSubtitle")}</p>
        </div>
        <Button variant="outline" onClick={fetchAppointments} className="bg-transparent">
          <RefreshCw className="mr-2 h-4 w-4" />
          {t("refresh")}
        </Button>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{"Total"}</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{"Today"}</p>
            <p className="text-2xl font-bold">{stats.today}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{"Upcoming"}</p>
            <p className="text-2xl font-bold text-blue-600">{stats.upcoming}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{"Completed"}</p>
            <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by patient name, phone, or reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="Filter status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{"All Status"}</SelectItem>
              <SelectItem value="upcoming">{"Upcoming"}</SelectItem>
              <SelectItem value="in-progress">{"In Progress"}</SelectItem>
              <SelectItem value="completed">{"Completed"}</SelectItem>
              <SelectItem value="cancelled">{"Cancelled"}</SelectItem>
              <SelectItem value="no-show">{"No Show"}</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{`Appointments (${filteredAppointments.length})`}</CardTitle>
          <CardDescription>{"Manage consultation status and join video rooms"}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading appointments...</div>
          ) : filteredAppointments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No appointments found.</div>
          ) : (
            filteredAppointments.map((appointment) => (
              <div key={appointment.id} className="border rounded-lg p-4 flex flex-col md:flex-row justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-lg">{appointment.patientName}</h3>
                    <Badge className={getStatusColor(appointment.status)}>{appointment.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{appointment.reason}</p>
                  <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <CalendarIcon className="h-3 w-3" />
                      {appointment.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {appointment.time}
                    </span>
                    <span>{`Phone: ${appointment.patientPhone}`}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {["upcoming", "scheduled", "in-progress"].includes(appointment.status) && (
                    <>
                      <Button size="sm" onClick={() => handleStartConsultation(appointment.id)}>
                        <Video className="mr-1 h-4 w-4" />
                        {"Join Call"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus(appointment.id, "completed")}
                        className="bg-transparent"
                      >
                        <CheckCircle className="mr-1 h-4 w-4" />
                        {"Complete"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus(appointment.id, "cancelled")}
                        className="bg-transparent text-red-600 border-red-200 hover:bg-red-50"
                      >
                        <XCircle className="mr-1 h-4 w-4" />
                        {"Cancel"}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default function AppointmentsPage() {
  return (
    <ProtectedRoute>
      <AppointmentsContent />
    </ProtectedRoute>
  )
}
