"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard-layout"
import { StatsCards } from "@/components/stats-cards"
import { UpcomingAppointments } from "@/components/upcoming-appointments"
import { RecentActivity } from "@/components/recent-activity"
import { useAuth } from "@/hooks/use-auth"
import { AuthService } from "@/lib/auth"

export default function DashboardPage() {
  const router = useRouter()
  const { doctor } = useAuth()
  const authLoading = !doctor
  const [dashboardData, setDashboardData] = useState({
    stats: {
      todayAppointments: 0,
      totalPatients: 0,
      avgConsultationTime: "0 min",
      completedToday: 0,
    },
    appointments: [],
    activities: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !doctor) {
      router.replace("/login")
    }
  }, [authLoading, doctor, router])

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const authService = AuthService.getInstance()
        const response = await authService.makeAuthenticatedRequest("/api/dashboard")

        if (response.ok) {
          const data = await response.json()
          setDashboardData(data)
        } else {
          // Mock data for demo purposes
          // setDashboardData({
          //   stats: {
          //     todayAppointments: 8,
          //     totalPatients: 156,
          //     avgConsultationTime: "25 min",
          //     completedToday: 3,
          //   },
          //   appointments: [
          //     {
          //       id: "1",
          //       patientName: "Priya Sharma",
          //       time: "10:30 AM",
          //       type: "video",
          //       status: "scheduled",
          //       duration: 30,
          //     },
          //     {
          //       id: "2",
          //       patientName: "Rajesh Kumar",
          //       time: "11:00 AM",
          //       type: "video",
          //       status: "scheduled",
          //       duration: 20,
          //     },
          //     {
          //       id: "3",
          //       patientName: "Anita Patel",
          //       time: "2:00 PM",
          //       type: "audio",
          //       status: "scheduled",
          //       duration: 15,
          //     },
          //   ],
          //   activities: [
          //     {
          //       id: "1",
          //       type: "consultation",
          //       description: "Completed video consultation with Amit Singh",
          //       time: "30 minutes ago",
          //       status: "completed",
          //     },
          //     {
          //       id: "2",
          //       type: "prescription",
          //       description: "Generated prescription for diabetes management",
          //       time: "1 hour ago",
          //     },
          //     {
          //       id: "3",
          //       type: "appointment",
          //       description: "New appointment scheduled with Meera Joshi",
          //       time: "2 hours ago",
          //     },
          //     {
          //       id: "4",
          //       type: "patient",
          //       description: "New patient registration: Vikram Reddy",
          //       time: "3 hours ago",
          //     },
          //   ],
          // })
        }
      } catch (error) {
        setError("Failed to fetch dashboard data.")
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    if (doctor) {
      fetchDashboardData()
    }
  }, [doctor])

  if (authLoading || loading) {
    return (
      <DashboardLayout activeTab="dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-sm text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (error) {
    return (
      <DashboardLayout activeTab="dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="text-center text-red-500">
            <p>{error}</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!doctor) {
    // While redirecting, optionally show nothing or a message
    return null
  }

  return (
    <DashboardLayout activeTab="dashboard">
      <div className="space-y-6">
        {/* Welcome section */}
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Welcome back, Dr. {doctor?.name}</h2>
          <p className="text-muted-foreground">{"Here's what's happening with your patients today."}</p>
        </div>

        {/* Stats cards */}
        <StatsCards stats={dashboardData.stats} />

        {/* Main content grid */}
        <div className="grid gap-6 md:grid-cols-2">
          <UpcomingAppointments appointments={dashboardData.appointments} />
          <RecentActivity activities={dashboardData.activities} />
        </div>
      </div>
    </DashboardLayout>
  )
}