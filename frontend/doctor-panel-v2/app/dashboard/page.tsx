"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users, Calendar, FileText, Video, Activity, TrendingUp, Bell } from "lucide-react"
import { useAuth } from "@/components/auth-context"
import { useLanguage } from "@/components/language-context"
import { API_URL } from "@/lib/api"

function DashboardContent() {
  const { doctor, token } = useAuth()
  const { t } = useLanguage()
  const router = useRouter()
  const [stats, setStats] = useState([
    { title: "Patients in Queue", value: "0", change: "", icon: Users, color: "text-blue-600" },
    { title: "Today's Appointments", value: "0", change: "", icon: Calendar, color: "text-green-600" },
    { title: "Total Scheduled", value: "0", change: "", icon: Activity, color: "text-purple-600" },
    { title: "Prescriptions Issued", value: "0", change: "", icon: FileText, color: "text-orange-600" },
  ])
  interface QueueEntry {
    patient?: { _id?: string; name?: string }
    requestedAt?: string
    reason?: string
  }
  interface ActivityItem {
    type: string
    patient: string
    time: string
    status: string
  }
  const [queue, setQueue] = useState<QueueEntry[]>([])
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([])
  const [admittingId, setAdmittingId] = useState<string | null>(null)

  useEffect(() => {
    if (!doctor || !token) return

    async function fetchQueue() {
      if (!doctor) return
      try {
        const res = await fetch(`${API_URL}/queue?doctor=${doctor._id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const data = await res.json()
          const entries = data.queue || []
          setQueue(entries)
          setStats((s) =>
            s.map((stat) =>
              stat.title === "Patients in Queue"
                ? { ...stat, value: String(entries.length), change: entries.length ? "Waiting" : "Clear" }
                : stat,
            ),
          )
        }
      } catch {
        // ignore
      }
    }

    async function fetchAppointments() {
      try {
        const res = await fetch(`${API_URL}/appointments`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const raw = await res.json()
          const list = Array.isArray(raw) ? raw : raw.appointments || []
          interface RawApt {
            datetime?: string
            status?: string
            patient?: { name?: string }
          }
          const typedList = list as RawApt[]
          const today = new Date().toISOString().split("T")[0]
          const todayList = typedList.filter(
            (a) => a.datetime && new Date(a.datetime).toISOString().split("T")[0] === today,
          )
          const completed = todayList.filter((a) => a.status === "completed").length
          const pending = todayList.filter((a) => a.status !== "completed" && a.status !== "cancelled").length
          const upcomingTotal = typedList.filter((a) =>
            Boolean(a.status && ["upcoming", "scheduled", "in-progress"].includes(a.status)),
          ).length

          setStats((s) =>
            s.map((stat) => {
              if (stat.title === "Today's Appointments") {
                return {
                  ...stat,
                  value: String(todayList.length),
                  change: `${completed} completed, ${pending} pending`,
                }
              }
              if (stat.title === "Total Scheduled") {
                return { ...stat, value: String(upcomingTotal), change: "Upcoming" }
              }
              return stat
            }),
          )

          const activities: ActivityItem[] = typedList.slice(0, 5).map((appt) => ({
            type: "appointment",
            patient: appt.patient?.name || "Patient",
            time: appt.datetime
              ? new Date(appt.datetime).toLocaleString("en-IN", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "",
            status: appt.status || "upcoming",
          }))
          setRecentActivity(activities)
        }
      } catch {
        // ignore
      }
    }

    async function fetchPrescriptionsCount() {
      try {
        const res = await fetch(`${API_URL}/prescriptions`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const data = await res.json()
          const count = (data.prescriptions || []).length
          setStats((s) =>
            s.map((stat) =>
              stat.title === "Prescriptions Issued"
                ? { ...stat, value: String(count), change: "Total issued" }
                : stat,
            ),
          )
        }
      } catch {
        // ignore
      }
    }

    fetchQueue()
    fetchAppointments()
    fetchPrescriptionsCount()
  }, [doctor, token])

  const handleAdmitPatient = async (patientId?: string) => {
    if (!doctor || !token) return
    setAdmittingId(patientId || "next")
    try {
      const res = await fetch(`${API_URL}/queue/start-next`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctor: doctor._id, ...(patientId ? { patientId } : {}) }),
      })
      const data = await res.json()
      if (res.ok && data.appointmentId) {
        router.push(`/consult/${data.appointmentId}`)
      } else {
        router.push("/queue")
      }
    } catch {
      router.push("/queue")
    } finally {
      setAdmittingId(null)
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">
            {`${t("welcome")}, ${doctor?.name ? (doctor.name.startsWith("Dr.") ? doctor.name : `Dr. ${doctor.name}`) : "Doctor"}`}
          </h1>
          <p className="text-muted-foreground mt-1">
            {`Practice overview for ${new Date().toLocaleDateString("en-IN", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="flex items-center gap-1 capitalize">
            <Activity className="h-3 w-3" />
            {doctor?.status || "offline"}
          </Badge>
          <Button onClick={() => (queue.length > 0 ? handleAdmitPatient() : router.push("/queue"))}>
            <Video className="mr-2 h-4 w-4" />
            {queue.length > 0 ? "Start Next Consultation" : "Open Queue"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              {t("currentQueue")}
            </CardTitle>
            <CardDescription>{"Patients waiting for consultation"}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {queue.length === 0 ? (
                <div className="text-muted-foreground text-center py-6">No patients in queue.</div>
              ) : (
                queue.map((entry, i: number) => (
                  <div key={entry.patient?._id || i} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                        <span className="font-medium">{entry.patient?.name?.[0] || "P"}</span>
                      </div>
                      <div>
                        <p className="font-medium">{entry.patient?.name || `Patient ${i + 1}`}</p>
                        <p className="text-sm text-muted-foreground">
                          {entry.requestedAt
                            ? `Waiting ${Math.max(
                                1,
                                Math.floor((Date.now() - new Date(entry.requestedAt).getTime()) / 60000),
                              )} mins`
                            : "Waiting"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{entry.reason || "General"}</Badge>
                      <Button
                        size="sm"
                        disabled={admittingId !== null}
                        onClick={() => handleAdmitPatient(entry.patient?._id)}
                      >
                        {admittingId === entry.patient?._id ? "Starting..." : "Admit"}
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              {t("recentActivity")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <div className="text-muted-foreground text-center py-6">No recent activity.</div>
              ) : (
                recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.patient}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {activity.type} · {activity.status}
                      </p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("quickActions")}</CardTitle>
          <CardDescription>{"Frequently used features for your daily practice"}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link href="/availability">
              <Button variant="outline" className="w-full h-20 flex-col gap-2 bg-transparent">
                <Calendar className="h-6 w-6" />
                {"Manage Availability"}
              </Button>
            </Link>
            <Link href="/appointments">
              <Button variant="outline" className="w-full h-20 flex-col gap-2 bg-transparent">
                <Users className="h-6 w-6" />
                {"Appointments"}
              </Button>
            </Link>
            <Link href="/prescriptions">
              <Button variant="outline" className="w-full h-20 flex-col gap-2 bg-transparent">
                <FileText className="h-6 w-6" />
                {"Write Prescription"}
              </Button>
            </Link>
            <Link href="/notes">
              <Button variant="outline" className="w-full h-20 flex-col gap-2 bg-transparent">
                <TrendingUp className="h-6 w-6" />
                {"Clinical Notes"}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  )
}
