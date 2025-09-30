"use client"

import { useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Users,
  Calendar,
  Clock,
  FileText,
  Video,
  Bell,
  Activity,
  TrendingUp
} from "lucide-react"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"

function DashboardContent() {
  const [stats, setStats] = useState([
    { title: "Patients in Queue", value: "-", change: "", icon: Users, color: "text-blue-600" },
    { title: "Today's Appointments", value: "-", change: "", icon: Calendar, color: "text-green-600" },
    { title: "Consultation Hours", value: "-", change: "", icon: Clock, color: "text-orange-600" },
    { title: "Prescriptions Issued", value: "-", change: "", icon: FileText, color: "text-purple-600" },
  ])
  const [queue, setQueue] = useState<any[]>([])
  const [recentActivity, setRecentActivity] = useState<any[]>([])
  const [doctor, setDoctor] = useState<any>(null)

  // Fetch dashboard data from backend
  useEffect(() => {
    const token = localStorage.getItem("authToken")
    const doctorProfile = localStorage.getItem("doctorProfile")
    const doctorObj = doctorProfile ? JSON.parse(doctorProfile) : null
    setDoctor(doctorObj)

    // Patients in queue
    async function fetchQueue() {
      if (!doctorObj) return
      const res = await fetch(`${API_URL}/queue?doctor=${doctorObj._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setQueue(data.queue || [])
        setStats(s =>
          s.map(stat =>
            stat.title === "Patients in Queue"
              ? { ...stat, value: (data.queue || []).length.toString(), change: "" }
              : stat
          )
        )
      }
    }

    // Appointments
    async function fetchAppointments() {
      if (!doctorObj) return
      const today = new Date().toISOString().split("T")[0]
      const res = await fetch(`${API_URL}/appointments?doctor=${doctorObj._id}&date=${today}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        const completed = (data.appointments || []).filter((a: any) => a.status === "completed").length
        const pending = (data.appointments || []).filter((a: any) => a.status !== "completed").length
        setStats(s =>
          s.map(stat =>
            stat.title === "Today's Appointments"
              ? {
                  ...stat,
                  value: ((data.appointments || []).length).toString(),
                  change: `${completed} completed, ${pending} pending`,
                }
              : stat
          )
        )
      }
    }

    // Consultation hours and prescriptions (basic mock, update if backend supports stats endpoints)
    async function fetchConsultationStats() {
      // TODO: Replace below with real endpoints if you have them
      setStats(s =>
        s.map(stat =>
          stat.title === "Consultation Hours"
            ? { ...stat, value: "6.5h", change: "" }
            : stat.title === "Prescriptions Issued"
            ? { ...stat, value: "15", change: "This week" }
            : stat
        )
      )
    }

    // Recent activity (appointments, consults, prescriptions, etc)
    async function fetchRecentActivity() {
      if (!doctorObj) return
      // You may want to combine data from appointments, queue, consults, etc.
      const res = await fetch(`${API_URL}/appointments?doctor=${doctorObj._id}&limit=5`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        const activities = (data.appointments || []).slice(0, 5).map((appt: any) => ({
          type: "appointment",
          patient: appt.patient?.name || "Unknown",
          time: new Date(appt.time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
          status: appt.status,
        }))
        setRecentActivity(activities)
      }
    }

    fetchQueue()
    fetchAppointments()
    fetchConsultationStats() // mock
    fetchRecentActivity()
  }, [])

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">
            {`Good morning, ${doctor ? "Dr. " + doctor.name : "Doctor"}`}
          </h1>
          <p className="text-muted-foreground mt-1">
            {`Here's your practice overview for today, ${new Date().toLocaleDateString("en-IN", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="flex items-center gap-1">
            <Activity className="h-3 w-3" />
            {"Online"}
          </Badge>
          <Button>
            <Video className="mr-2 h-4 w-4" />
            {"Start Consultation"}
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient Queue */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              {"Current Patient Queue"}
            </CardTitle>
            <CardDescription>{"Patients waiting for consultation"}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {queue.length === 0 ? (
                <div className="text-muted-foreground text-center">No patients in queue.</div>
              ) : (
                queue.map((entry: any, i: number) => (
                  <div key={entry.patient?._id || i} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                        <span className="font-medium">{entry.patient?.name?.[0] || "P"}</span>
                      </div>
                      <div>
                        <p className="font-medium">{entry.patient?.name || `Patient ${i + 1}`}</p>
                        <p className="text-sm text-muted-foreground">
                          {entry.joinedAt
                            ? `Waiting for ${Math.max(
                                1,
                                Math.floor((Date.now() - new Date(entry.joinedAt).getTime()) / 60000)
                              )} mins`
                            : "Waiting"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{entry.reason || "General"}</Badge>
                      <Button size="sm">{"Admit"}</Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              {"Recent Activity"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <div className="text-muted-foreground text-center">No recent activity.</div>
              ) : (
                recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.patient}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {activity.type} {activity.status}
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

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>{"Quick Actions"}</CardTitle>
          <CardDescription>{"Frequently used features for your daily practice"}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
              <Calendar className="h-6 w-6" />
              {"View Schedule"}
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
              <Users className="h-6 w-6" />
              {"Patient Records"}
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
              <FileText className="h-6 w-6" />
              {"Write Prescription"}
            </Button>
            <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
              <TrendingUp className="h-6 w-6" />
              {"View Reports"}
            </Button>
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