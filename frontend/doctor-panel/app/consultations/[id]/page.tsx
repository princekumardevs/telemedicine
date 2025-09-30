"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard-layout"
import { VideoCall } from "@/components/video-call"
import { ChatPanel } from "@/components/chat-panel"
import { ConsultationNotes } from "@/components/consultation-notes"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/use-auth"
import { AuthService } from "@/lib/auth"
import { ArrowLeft, Clock, User, Calendar } from "lucide-react"

export default function ConsultationPage() {
  const params = useParams()
  const router = useRouter()
  const { doctor } = useAuth()
  const appointmentId = params.id as string

  const [appointment, setAppointment] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [callActive, setCallActive] = useState(false)
  const [consultationStarted, setConsultationStarted] = useState(false)

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const authService = AuthService.getInstance()
        const response = await authService.makeAuthenticatedRequest(`/api/appointments/${appointmentId}`)

        if (response.ok) {
          const data = await response.json()
          setAppointment(data)
        } else {
          // Mock data for demo
          setAppointment({
            id: appointmentId,
            patientName: "Priya Sharma",
            patientAge: 34,
            patientGender: "Female",
            patientPhoto: "/placeholder.svg",
            appointmentDate: "2024-01-15",
            appointmentTime: "10:30 AM",
            type: "video",
            status: "scheduled",
            duration: 30,
            reason: "Follow-up consultation for diabetes management",
            notes: "Patient reports improved blood sugar levels",
          })
        }
      } catch (error) {
        console.error("Failed to fetch appointment:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchAppointment()
  }, [appointmentId])

  const handleCallEnd = () => {
    setCallActive(false)
    // Update appointment status to completed
    updateAppointmentStatus("completed")
  }

  const handleCallStart = () => {
    setConsultationStarted(true)
    updateAppointmentStatus("in-progress")
  }

  const updateAppointmentStatus = async (status: string) => {
    try {
      const authService = AuthService.getInstance()
      await authService.makeAuthenticatedRequest(`/api/appointments/${appointmentId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      })
    } catch (error) {
      console.error("Failed to update appointment status:", error)
    }
  }

  const handleSaveNotes = async (notes: any) => {
    try {
      const authService = AuthService.getInstance()
      await authService.makeAuthenticatedRequest(`/api/appointments/${appointmentId}/notes`, {
        method: "POST",
        body: JSON.stringify(notes),
      })
      // Show success message
      console.log("Notes saved successfully")
    } catch (error) {
      console.error("Failed to save notes:", error)
    }
  }

  if (loading) {
    return (
      <DashboardLayout activeTab="consultations">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-sm text-muted-foreground">Loading consultation...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!appointment) {
    return (
      <DashboardLayout activeTab="consultations">
        <div className="text-center py-12">
          <h3 className="text-lg font-semibold mb-2">Appointment not found</h3>
          <p className="text-muted-foreground mb-4">The requested appointment could not be found.</p>
          <Button onClick={() => router.push("/appointments")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Appointments
          </Button>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout activeTab="consultations">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => router.push("/appointments")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Consultation</h2>
              <p className="text-muted-foreground">Video consultation with {appointment.patientName}</p>
            </div>
          </div>
          <Badge variant={appointment.status === "completed" ? "outline" : "default"}>
            {appointment.status.replace("-", " ")}
          </Badge>
        </div>

        {/* Patient info card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Patient Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium">Patient</p>
                <p className="text-sm text-muted-foreground">
                  {appointment.patientName}, {appointment.patientAge}y {appointment.patientGender}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Appointment</p>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {appointment.appointmentDate} at {appointment.appointmentTime}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Duration</p>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {appointment.duration} minutes
                </p>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-sm font-medium">Reason for Visit</p>
              <p className="text-sm text-muted-foreground">{appointment.reason}</p>
            </div>
          </CardContent>
        </Card>

        {/* Main consultation interface */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Video call - takes up 2 columns on large screens */}
          <div className="lg:col-span-2">
            <VideoCall
              patientName={appointment.patientName}
              patientPhoto={appointment.patientPhoto}
              appointmentId={appointmentId}
              onCallEnd={handleCallEnd}
              onCallStart={handleCallStart}
            />
          </div>

          {/* Side panel with tabs */}
          <div className="space-y-6">
            <Tabs defaultValue="chat" className="h-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="chat">Chat</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
              </TabsList>
              <TabsContent value="chat" className="h-96">
                <ChatPanel
                  patientName={appointment.patientName}
                  patientPhoto={appointment.patientPhoto}
                  doctorName={doctor?.name || "Doctor"}
                  doctorPhoto={doctor?.photo}
                  appointmentId={appointmentId}
                />
              </TabsContent>
              <TabsContent value="notes" className="h-96 overflow-y-auto">
                <ConsultationNotes
                  appointmentId={appointmentId}
                  patientName={appointment.patientName}
                  onSave={handleSaveNotes}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
