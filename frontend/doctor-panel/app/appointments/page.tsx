"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { AppointmentFilters } from "@/components/appointment-filters"
import { AppointmentList } from "@/components/appointment-list"
import { WaitingRoom } from "@/components/waiting-room"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/hooks/use-auth"
import { AuthService } from "@/lib/auth"
import { useRouter } from "next/navigation"

export default function AppointmentsPage() {
  const { doctor } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    date: undefined,
    type: "all",
  })

  const [appointments, setAppointments] = useState([])
  const [waitingPatients, setWaitingPatients] = useState([])

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const authService = AuthService.getInstance()
        const response = await authService.makeAuthenticatedRequest("/api/appointments")

        if (response.ok) {
          const data = await response.json()
          setAppointments(data.appointments)
          setWaitingPatients(data.waitingPatients)
        } else {
          // Mock data for demo
          setAppointments([
            {
              id: "1",
              patientName: "Priya Sharma",
              patientAge: 34,
              patientGender: "Female",
              appointmentDate: "2024-01-15",
              appointmentTime: "10:30 AM",
              type: "video",
              status: "scheduled",
              duration: 30,
              reason: "Follow-up consultation for diabetes management",
              notes: "Patient reports improved blood sugar levels",
            },
            {
              id: "2",
              patientName: "Rajesh Kumar",
              patientAge: 45,
              patientGender: "Male",
              appointmentDate: "2024-01-15",
              appointmentTime: "11:00 AM",
              type: "video",
              status: "scheduled",
              duration: 20,
              reason: "Hypertension check-up",
            },
            {
              id: "3",
              patientName: "Anita Patel",
              patientAge: 28,
              patientGender: "Female",
              appointmentDate: "2024-01-15",
              appointmentTime: "2:00 PM",
              type: "audio",
              status: "completed",
              duration: 15,
              reason: "Prescription renewal",
            },
            {
              id: "4",
              patientName: "Vikram Reddy",
              patientAge: 52,
              patientGender: "Male",
              appointmentDate: "2024-01-16",
              appointmentTime: "9:00 AM",
              type: "video",
              status: "scheduled",
              duration: 45,
              reason: "Initial consultation for chest pain",
              notes: "Patient experiencing intermittent chest discomfort",
            },
          ])

          setWaitingPatients([
            {
              id: "1",
              patientName: "Priya Sharma",
              appointmentTime: "10:30 AM",
              waitingTime: "5 min",
              type: "video",
              priority: "normal",
            },
            {
              id: "5",
              patientName: "Emergency Patient",
              appointmentTime: "Walk-in",
              waitingTime: "15 min",
              type: "video",
              priority: "urgent",
            },
          ])
        }
      } catch (error) {
        console.error("Failed to fetch appointments:", error)
      } finally {
        setLoading(false)
      }
    }

    if (doctor) {
      fetchAppointments()
    }
  }, [doctor])

  const handleStatusUpdate = async (appointmentId: string, status: string) => {
    try {
      const authService = AuthService.getInstance()
      const response = await authService.makeAuthenticatedRequest(`/api/appointments/${appointmentId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        setAppointments((prev) => prev.map((apt) => (apt.id === appointmentId ? { ...apt, status } : apt)))
      }
    } catch (error) {
      console.error("Failed to update appointment status:", error)
    }
  }

  const handleStartConsultation = (appointmentId: string) => {
    router.push(`/consultations/${appointmentId}`)
  }

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesSearch = appointment.patientName.toLowerCase().includes(filters.search.toLowerCase())
    const matchesStatus = filters.status === "all" || appointment.status === filters.status
    const matchesType = filters.type === "all" || appointment.type === filters.type
    const matchesDate = !filters.date || appointment.appointmentDate === filters.date.toISOString().split("T")[0]

    return matchesSearch && matchesStatus && matchesType && matchesDate
  })

  if (loading) {
    return (
      <DashboardLayout activeTab="appointments">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-sm text-muted-foreground">Loading appointments...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout activeTab="appointments">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Appointments</h2>
          <p className="text-muted-foreground">Manage your patient appointments and consultations</p>
        </div>

        <Tabs defaultValue="all" className="space-y-6">
          <TabsList>
            <TabsTrigger value="all">All Appointments</TabsTrigger>
            <TabsTrigger value="waiting">Waiting Room ({waitingPatients.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-6">
            <AppointmentFilters filters={filters} onFiltersChange={setFilters} />
            <AppointmentList
              appointments={filteredAppointments}
              onStatusUpdate={handleStatusUpdate}
              onStartConsultation={handleStartConsultation}
            />
          </TabsContent>

          <TabsContent value="waiting">
            <WaitingRoom patients={waitingPatients} onStartConsultation={handleStartConsultation} />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
