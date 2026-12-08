"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GovernmentHeader } from "@/components/ui/government-header"
import { AuthGuard } from "@/components/auth/auth-guard"
import { useAuth } from "@/hooks/use-auth"
import {
  Calendar,
  Clock,
  FileText,
  Heart,
  LogOut,
  MapPin,
  Phone,
  Search,
  Settings,
  Stethoscope,
  User,
  Video,
} from "lucide-react"
import Link from "next/link"
import { API_BASE_URL } from "@/lib/api"
import { useLanguage } from "@/components/language-context"

export interface Appointment {
  _id: string
  doctorName: string
  speciality: string
  date: string
  time: string
  datetime: string
  status: "upcoming" | "completed" | "cancelled" | "no-show" | "scheduled" | "in-progress"
  joinUrl?: string
}

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const { t } = useLanguage()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [banner, setBanner] = useState<string | null>(null)
  const [rescheduleId, setRescheduleId] = useState<string | null>(null)
  const [rescheduleDatetime, setRescheduleDatetime] = useState("")

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const success = params.get("success")
    if (success === "appointment-booked") setBanner("Appointment booked successfully.")
    if (success === "consultation-completed") setBanner("Consultation completed.")
  }, [])

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const token = localStorage.getItem("authToken")
        // Adjust endpoint/path as per your backend, e.g., /appointments/patient or /appointments
        const res = await fetch(`${API_BASE_URL}/appointments`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const data = await res.json()
        if (res.ok && Array.isArray(data)) {
          // Optionally map doctor details as your API returns
          setAppointments(
            data.map((apt: any) => {
              const datetime = new Date(apt.datetime)
               // Format date and time for display
              const date = datetime.toISOString().slice(0, 10) // YYYY-MM-DD
              const time = datetime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) // e.g. 10:30 AM
              return {
                _id: apt._id,
                doctorName: apt.doctor?.name || "Doctor",
                speciality: apt.doctor?.speciality || "General",
                datetime: apt.datetime,
                status: apt.status || "upcoming",
                joinUrl: apt.joinUrl || undefined,
                // Add derived fields for UI
                date,
                time,
              }
            })
          )
        }
      } catch (e) {
        // Optionally show error
      } finally {
        setLoading(false)
      }
    }
    fetchAppointments()
  }, [])

  const handleCancelAppointment = async (appointmentId: string) => {
    try {
      const token = localStorage.getItem("authToken")
      const res = await fetch(`${API_BASE_URL}/appointments/${appointmentId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "cancelled" }),
      })
      if (res.ok) {
        setAppointments((prev) =>
          prev.map((apt) => (apt._id === appointmentId ? { ...apt, status: "cancelled" } : apt)),
        )
        setBanner("Appointment cancelled.")
      }
    } catch {
      // ignore
    }
  }

  const handleRescheduleAppointment = async (appointmentId: string) => {
    if (!rescheduleDatetime) return
    try {
      const token = localStorage.getItem("authToken")
      const iso = new Date(rescheduleDatetime).toISOString()
      const res = await fetch(`${API_BASE_URL}/appointments/${appointmentId}/reschedule`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ datetime: iso }),
      })
      if (res.ok) {
        const dt = new Date(iso)
        setAppointments((prev) =>
          prev.map((apt) =>
            apt._id === appointmentId
              ? {
                  ...apt,
                  datetime: iso,
                  date: dt.toISOString().slice(0, 10),
                  time: dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                  status: "upcoming",
                }
              : apt,
          ),
        )
        setRescheduleId(null)
        setRescheduleDatetime("")
        setBanner("Appointment rescheduled.")
      }
    } catch {
      // ignore
    }
  }

  const upcomingAppointments = appointments.filter((apt) =>
    ["upcoming", "scheduled", "in-progress"].includes(apt.status),
  )

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-b from-white to-blue-50">
        <GovernmentHeader />

        {/* Dashboard Header */}
        <div className="bg-white border-b border-blue-100">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-blue-900">{t("welcomePatient")}, {user?.name || "Patient"}</h1>
                <p className="text-gray-600">{t("dashboardSubtitle")}</p>
              </div>
              <div className="flex items-center space-x-4">
                {/* <Link href="/settings">
                  <Button variant="outline" className="border-blue-300 text-blue-900 hover:bg-blue-50 bg-transparent">
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </Button>
                </Link> */}
                <Button
                  variant="outline"
                  className="border-red-300 text-red-600 hover:bg-red-50 bg-transparent"
                  onClick={logout}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  {t("logout")}
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {banner && (
            <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 flex items-center justify-between">
              <span>{banner}</span>
              <button type="button" onClick={() => setBanner(null)} className="font-semibold ml-4">
                ×
              </button>
            </div>
          )}
          {/* Quick Actions */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-blue-900 mb-4">{t("quickActions")}</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link href="/symptoms">
                <Card className="border-2 border-blue-100 hover:border-orange-200 transition-colors cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <Heart className="w-8 h-8 text-orange-500 mx-auto mb-3" />
                    <h3 className="font-semibold text-blue-900 mb-2">{t("checkSymptoms")}</h3>
                    <p className="text-sm text-gray-600">{t("checkSymptomsDesc")}</p>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/search">
                <Card className="border-2 border-blue-100 hover:border-orange-200 transition-colors cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <Search className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                    <h3 className="font-semibold text-blue-900 mb-2">{t("findDoctors")}</h3>
                    <p className="text-sm text-gray-600">{t("findDoctorsDesc")}</p>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/records">
                <Card className="border-2 border-blue-100 hover:border-orange-200 transition-colors cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <FileText className="w-8 h-8 text-green-600 mx-auto mb-3" />
                    <h3 className="font-semibold text-blue-900 mb-2">{t("medicalRecords")}</h3>
                    <p className="text-sm text-gray-600">{t("medicalRecordsDesc")}</p>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/csc-finder">
                <Card className="border-2 border-blue-100 hover:border-orange-200 transition-colors cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <MapPin className="w-8 h-8 text-purple-600 mx-auto mb-3" />
                    <h3 className="font-semibold text-blue-900 mb-2">{t("findCsc")}</h3>
                    <p className="text-sm text-gray-600">{t("findCscDesc")}</p>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Upcoming Appointments */}
            <div className="lg:col-span-2">
              <Card className="border-2 border-blue-100">
                <CardHeader>
                  <CardTitle className="text-blue-900 flex items-center">
                    <Calendar className="w-5 h-5 mr-2" />
                    {t("upcomingAppointments")}
                  </CardTitle>
                  <CardDescription>{t("scheduledConsultations")}</CardDescription>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="text-center py-8 text-blue-700">Loading appointments...</div>
                  ) : upcomingAppointments.length > 0 ? (
                    <div className="space-y-4">
                      {upcomingAppointments.map((appointment) => (
                        <div
                          key={appointment._id}
                          className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200"
                        >
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                              <Stethoscope className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-blue-900">{appointment.doctorName}</h4>
                              <p className="text-sm text-gray-600">{appointment.speciality}</p>
                              <div className="flex items-center text-sm text-gray-500 mt-1">
                                <Calendar className="w-4 h-4 mr-1" />
                                {appointment.date}{" "}
                                {appointment.time && (
                                  <>
                                    at {appointment.time}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <div className="flex space-x-2">
                              <Link href={appointment.joinUrl || `/consult/${appointment._id}`}>
                                <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                                  <Video className="w-4 h-4 mr-1" />
                                  Join
                                </Button>
                              </Link>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setRescheduleId(rescheduleId === appointment._id ? null : appointment._id)
                                  setRescheduleDatetime("")
                                }}
                                className="border-blue-300 text-blue-900 bg-transparent hover:bg-blue-100"
                              >
                                Reschedule
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCancelAppointment(appointment._id)}
                                className="border-red-300 text-red-700 bg-transparent hover:bg-red-50"
                              >
                                Cancel
                              </Button>
                            </div>
                            {rescheduleId === appointment._id && (
                              <div className="flex items-center gap-2 mt-1">
                                <input
                                  type="datetime-local"
                                  value={rescheduleDatetime}
                                  onChange={(e) => setRescheduleDatetime(e.target.value)}
                                  className="border rounded px-2 py-1 text-xs bg-white"
                                />
                                <Button
                                  size="sm"
                                  onClick={() => handleRescheduleAppointment(appointment._id)}
                                  className="bg-orange-500 hover:bg-orange-600 text-white"
                                >
                                  Save
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">{t("noUpcoming")}</p>
                      <Link href="/symptoms">
                        <Button className="bg-orange-500 hover:bg-orange-600 text-white">{t("bookConsultation")}</Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Health Summary */}
            <div className="space-y-6">
              <Card className="border-2 border-blue-100">
                <CardHeader>
                  <CardTitle className="text-blue-900 flex items-center">
                    <User className="w-5 h-5 mr-2" />
                    Profile Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center text-sm">
                    <Phone className="w-4 h-4 text-gray-500 mr-2" />
                    <span className="text-gray-600">+91 {user?.phone}</span>
                  </div>
                  {user?.email && (
                    <div className="flex items-center text-sm">
                      <span className="w-4 h-4 text-gray-500 mr-2">@</span>
                      <span className="text-gray-600">{user.email}</span>
                    </div>
                  )}
                  <Link href="/profile">
                    <Button
                      variant="outline"
                      className="w-full mt-4 border-blue-300 text-blue-900 hover:bg-blue-50 bg-transparent"
                    >
                      Edit Profile
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}