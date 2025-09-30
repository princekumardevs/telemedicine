"use client"
import { useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar } from "@/components/ui/calendar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { CalendarIcon, Clock, User, Video, Phone, FileText, Search, Plus, Eye } from "lucide-react"

interface Appointment {
  id: string
  patientName: string
  patientAge: number
  patientPhone: string
  patientEmail?: string
  date: string
  time: string
  duration: number // in minutes
  type: "video" | "audio" | "in-person"
  status: "scheduled" | "completed" | "cancelled" | "no-show" | "in-progress"
  priority: "low" | "medium" | "high" | "emergency"
  reason: string
  symptoms: string[]
  notes?: string
  consultationFee: number
  paymentStatus: "pending" | "paid" | "refunded"
  followUp?: boolean
  previousAppointments?: number
}

const mockAppointments: Appointment[] = [
  {
    id: "1",
    patientName: "Rajesh Kumar",
    patientAge: 45,
    patientPhone: "9876543210",
    patientEmail: "rajesh.kumar@email.com",
    date: "2024-12-14",
    time: "10:00",
    duration: 30,
    type: "video",
    status: "scheduled",
    priority: "medium",
    reason: "Regular checkup and blood pressure monitoring",
    symptoms: ["High BP", "Headache"],
    consultationFee: 500,
    paymentStatus: "paid",
    followUp: true,
    previousAppointments: 3,
  },
  {
    id: "2",
    patientName: "Priya Sharma",
    patientAge: 32,
    patientPhone: "9876543211",
    patientEmail: "priya.sharma@email.com",
    date: "2024-12-14",
    time: "11:00",
    duration: 45,
    type: "video",
    status: "completed",
    priority: "high",
    reason: "Severe stomach pain and nausea",
    symptoms: ["Stomach pain", "Nausea", "Vomiting"],
    notes: "Prescribed antacids and advised dietary changes. Follow-up in 1 week.",
    consultationFee: 500,
    paymentStatus: "paid",
    previousAppointments: 1,
  },
  {
    id: "3",
    patientName: "Amit Singh",
    patientAge: 28,
    patientPhone: "9876543212",
    date: "2024-12-14",
    time: "14:00",
    duration: 30,
    type: "video",
    status: "scheduled",
    priority: "low",
    reason: "Follow-up consultation for skin condition",
    symptoms: ["Skin rash", "Itching"],
    consultationFee: 500,
    paymentStatus: "paid",
    followUp: true,
    previousAppointments: 2,
  },
  {
    id: "4",
    patientName: "Sunita Devi",
    patientAge: 55,
    patientPhone: "9876543213",
    date: "2024-12-15",
    time: "09:00",
    duration: 60,
    type: "video",
    status: "scheduled",
    priority: "emergency",
    reason: "Chest pain and breathing difficulty",
    symptoms: ["Chest pain", "Shortness of breath", "Dizziness"],
    consultationFee: 800,
    paymentStatus: "paid",
    previousAppointments: 0,
  },
  {
    id: "5",
    patientName: "Ravi Patel",
    patientAge: 38,
    patientPhone: "9876543214",
    date: "2024-12-13",
    time: "16:00",
    duration: 30,
    type: "video",
    status: "no-show",
    priority: "medium",
    reason: "Diabetes management consultation",
    symptoms: ["High blood sugar", "Fatigue"],
    consultationFee: 500,
    paymentStatus: "refunded",
    previousAppointments: 5,
  },
]

function AppointmentsContent() {
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [filterType, setFilterType] = useState<string>("all")
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [isNewAppointmentOpen, setIsNewAppointmentOpen] = useState(false)

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesSearch =
      appointment.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.patientPhone.includes(searchTerm) ||
      appointment.reason.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = filterStatus === "all" || appointment.status === filterStatus
    const matchesType = filterType === "all" || appointment.type === filterType

    return matchesSearch && matchesStatus && matchesType
  })

  const getStatusColor = (status: string) => {
    switch (status) {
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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "emergency":
        return "bg-red-100 text-red-800 border-red-200"
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "low":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="h-4 w-4" />
      case "audio":
        return <Phone className="h-4 w-4" />
      case "in-person":
        return <User className="h-4 w-4" />
      default:
        return <Video className="h-4 w-4" />
    }
  }

  const getAppointmentStats = () => {
    const today = new Date().toISOString().split("T")[0]
    const todayAppointments = appointments.filter((apt) => apt.date === today)

    return {
      total: appointments.length,
      today: todayAppointments.length,
      scheduled: appointments.filter((apt) => apt.status === "scheduled").length,
      completed: appointments.filter((apt) => apt.status === "completed").length,
      revenue: appointments
        .filter((apt) => apt.paymentStatus === "paid")
        .reduce((sum, apt) => sum + apt.consultationFee, 0),
    }
  }

  const handleStartConsultation = (appointmentId: string) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === appointmentId ? { ...apt, status: "in-progress" as const } : apt)),
    )
    window.location.href = `/consult/${appointmentId}`
  }

  const handleCompleteAppointment = (appointmentId: string) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === appointmentId ? { ...apt, status: "completed" as const } : apt)),
    )
  }

  const handleCancelAppointment = (appointmentId: string) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === appointmentId ? { ...apt, status: "cancelled" as const } : apt)),
    )
  }

  const stats = getAppointmentStats()

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">{"Appointments"}</h1>
          <p className="text-muted-foreground mt-1">{"Manage your consultation schedule and patient appointments"}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <FileText className="mr-2 h-4 w-4" />
            {"Export Schedule"}
          </Button>
          <Dialog open={isNewAppointmentOpen} onOpenChange={setIsNewAppointmentOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                {"New Appointment"}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{"Schedule New Appointment"}</DialogTitle>
                <DialogDescription>{"Add a new patient appointment to your schedule"}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>{"Patient Name"}</Label>
                  <Input placeholder="Enter patient name" />
                </div>
                <div className="space-y-2">
                  <Label>{"Phone Number"}</Label>
                  <Input placeholder="Enter phone number" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{"Date"}</Label>
                    <Input type="date" />
                  </div>
                  <div className="space-y-2">
                    <Label>{"Time"}</Label>
                    <Input type="time" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{"Consultation Type"}</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="video">{"Video Consultation"}</SelectItem>
                      <SelectItem value="audio">{"Audio Consultation"}</SelectItem>
                      <SelectItem value="in-person">{"In-Person"}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{"Reason for Visit"}</Label>
                  <Textarea placeholder="Enter reason for consultation" rows={3} />
                </div>
                <div className="flex gap-2">
                  <Button className="flex-1">{"Schedule Appointment"}</Button>
                  <Button variant="outline" onClick={() => setIsNewAppointmentOpen(false)}>
                    {"Cancel"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{"Total Appointments"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">{"All time"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{"Today's Appointments"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.today}</div>
            <p className="text-xs text-muted-foreground">{"Scheduled for today"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{"Scheduled"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.scheduled}</div>
            <p className="text-xs text-muted-foreground">{"Upcoming appointments"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{"Completed"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">{stats.completed}</div>
            <p className="text-xs text-muted-foreground">{"Consultations done"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{"Revenue"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{"₹" + stats.revenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{"Total earnings"}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="list" className="space-y-6">
        <TabsList>
          <TabsTrigger value="list">{"List View"}</TabsTrigger>
          <TabsTrigger value="calendar">{"Calendar View"}</TabsTrigger>
        </TabsList>

        {/* List View */}
        <TabsContent value="list" className="space-y-6">
          {/* Search and Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search appointments by patient name, phone, or reason..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{"All Status"}</SelectItem>
                      <SelectItem value="scheduled">{"Scheduled"}</SelectItem>
                      <SelectItem value="completed">{"Completed"}</SelectItem>
                      <SelectItem value="cancelled">{"Cancelled"}</SelectItem>
                      <SelectItem value="no-show">{"No Show"}</SelectItem>
                      <SelectItem value="in-progress">{"In Progress"}</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{"All Types"}</SelectItem>
                      <SelectItem value="video">{"Video"}</SelectItem>
                      <SelectItem value="audio">{"Audio"}</SelectItem>
                      <SelectItem value="in-person">{"In-Person"}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Appointments List */}
          <Card>
            <CardHeader>
              <CardTitle>{"Appointments ({filteredAppointments.length})"}</CardTitle>
              <CardDescription>{"Manage your patient consultations and schedule"}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredAppointments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>{"No appointments found matching your criteria"}</p>
                  </div>
                ) : (
                  filteredAppointments
                    .sort((a, b) => {
                      // Sort by date and time
                      const dateA = new Date(`${a.date} ${a.time}`)
                      const dateB = new Date(`${b.date} ${b.time}`)
                      return dateA.getTime() - dateB.getTime()
                    })
                    .map((appointment) => (
                      <div
                        key={appointment.id}
                        className={`p-4 border rounded-lg hover:shadow-md transition-shadow ${
                          appointment.priority === "emergency" ? "border-red-200 bg-red-50" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center">
                              <User className="h-6 w-6" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold">{appointment.patientName}</h3>
                                <Badge className={getPriorityColor(appointment.priority)} variant="outline">
                                  {appointment.priority.toUpperCase()}
                                </Badge>
                                <Badge className={getStatusColor(appointment.status)} variant="secondary">
                                  {appointment.status.replace("-", " ").toUpperCase()}
                                </Badge>
                                {appointment.followUp && (
                                  <Badge variant="outline" className="text-xs">
                                    {"FOLLOW-UP"}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {appointment.patientAge} years • {appointment.patientPhone}
                              </p>
                              <p className="text-sm font-medium text-primary mt-1">{appointment.reason}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-2 mb-2">
                              <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm font-medium">
                                {new Date(appointment.date).toLocaleDateString("en-IN")}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm">
                                {appointment.time} ({appointment.duration}m)
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mb-3">
                              {getTypeIcon(appointment.type)}
                              <span className="text-sm capitalize">{appointment.type}</span>
                              <span className="text-sm text-muted-foreground">• ₹{appointment.consultationFee}</span>
                            </div>
                            <div className="flex gap-1">
                              {appointment.status === "scheduled" && (
                                <>
                                  <Button size="sm" onClick={() => handleStartConsultation(appointment.id)}>
                                    <Video className="h-3 w-3 mr-1" />
                                    {"Start"}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setSelectedAppointment(appointment)}
                                  >
                                    <Eye className="h-3 w-3" />
                                  </Button>
                                </>
                              )}
                              {appointment.status === "in-progress" && (
                                <Button size="sm" onClick={() => (window.location.href = `/consult/${appointment.id}`)}>
                                  <Video className="h-3 w-3 mr-1" />
                                  {"Join"}
                                </Button>
                              )}
                              {appointment.status === "completed" && (
                                <Button size="sm" variant="outline" onClick={() => setSelectedAppointment(appointment)}>
                                  <FileText className="h-3 w-3 mr-1" />
                                  {"View"}
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>

                        {appointment.symptoms.length > 0 && (
                          <div className="mt-3 pt-3 border-t">
                            <div className="flex flex-wrap gap-1">
                              {appointment.symptoms.map((symptom, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {symptom}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {appointment.notes && (
                          <div className="mt-3 pt-3 border-t">
                            <p className="text-sm text-muted-foreground">
                              <strong>{"Notes: "}</strong>
                              {appointment.notes}
                            </p>
                          </div>
                        )}
                      </div>
                    ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Calendar View */}
        <TabsContent value="calendar" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>{"Select Date"}</CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-md border"
                />
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>
                  {"Schedule for "}
                  {selectedDate?.toLocaleDateString("en-IN", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedDate && (
                    <>
                      {appointments
                        .filter((apt) => apt.date === selectedDate.toISOString().split("T")[0])
                        .sort((a, b) => a.time.localeCompare(b.time))
                        .map((appointment) => (
                          <div key={appointment.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center space-x-3">
                              <div className="text-center">
                                <div className="font-medium text-sm">{appointment.time}</div>
                                <div className="text-xs text-muted-foreground">{appointment.duration}m</div>
                              </div>
                              <div>
                                <div className="font-medium">{appointment.patientName}</div>
                                <div className="text-sm text-muted-foreground">{appointment.reason}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={getStatusColor(appointment.status)} variant="secondary">
                                {appointment.status.replace("-", " ").toUpperCase()}
                              </Badge>
                              {appointment.status === "scheduled" && (
                                <Button size="sm" onClick={() => handleStartConsultation(appointment.id)}>
                                  {"Start"}
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      {appointments.filter((apt) => apt.date === selectedDate.toISOString().split("T")[0]).length ===
                        0 && (
                        <div className="text-center py-8 text-muted-foreground">
                          <CalendarIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>{"No appointments scheduled for this date"}</p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Appointment Details Dialog */}
      {selectedAppointment && (
        <Dialog open={!!selectedAppointment} onOpenChange={() => setSelectedAppointment(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{"Appointment Details"}</DialogTitle>
              <DialogDescription>
                {selectedAppointment.patientName} • {new Date(selectedAppointment.date).toLocaleDateString("en-IN")} at{" "}
                {selectedAppointment.time}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="font-medium">{"Patient Information"}</Label>
                  <div className="mt-2 space-y-1 text-sm">
                    <div>
                      <strong>{"Name: "}</strong>
                      {selectedAppointment.patientName}
                    </div>
                    <div>
                      <strong>{"Age: "}</strong>
                      {selectedAppointment.patientAge} years
                    </div>
                    <div>
                      <strong>{"Phone: "}</strong>
                      {selectedAppointment.patientPhone}
                    </div>
                    {selectedAppointment.patientEmail && (
                      <div>
                        <strong>{"Email: "}</strong>
                        {selectedAppointment.patientEmail}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <Label className="font-medium">{"Appointment Details"}</Label>
                  <div className="mt-2 space-y-1 text-sm">
                    <div>
                      <strong>{"Type: "}</strong>
                      <span className="capitalize">{selectedAppointment.type}</span>
                    </div>
                    <div>
                      <strong>{"Duration: "}</strong>
                      {selectedAppointment.duration} minutes
                    </div>
                    <div>
                      <strong>{"Fee: "}</strong>₹{selectedAppointment.consultationFee}
                    </div>
                    <div>
                      <strong>{"Payment: "}</strong>
                      <Badge
                        variant={selectedAppointment.paymentStatus === "paid" ? "default" : "destructive"}
                        className="ml-1"
                      >
                        {selectedAppointment.paymentStatus.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <Label className="font-medium">{"Reason for Visit"}</Label>
                <p className="text-sm mt-1 p-3 bg-gray-50 rounded">{selectedAppointment.reason}</p>
              </div>

              {selectedAppointment.symptoms.length > 0 && (
                <div>
                  <Label className="font-medium">{"Symptoms"}</Label>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {selectedAppointment.symptoms.map((symptom, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {symptom}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {selectedAppointment.notes && (
                <div>
                  <Label className="font-medium">{"Consultation Notes"}</Label>
                  <p className="text-sm mt-1 p-3 bg-gray-50 rounded">{selectedAppointment.notes}</p>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                {selectedAppointment.status === "scheduled" && (
                  <>
                    <Button onClick={() => handleStartConsultation(selectedAppointment.id)}>
                      <Video className="mr-2 h-4 w-4" />
                      {"Start Consultation"}
                    </Button>
                    <Button variant="outline" onClick={() => handleCancelAppointment(selectedAppointment.id)}>
                      {"Cancel Appointment"}
                    </Button>
                  </>
                )}
                {selectedAppointment.status === "completed" && (
                  <Button variant="outline">
                    <FileText className="mr-2 h-4 w-4" />
                    {"View Prescription"}
                  </Button>
                )}
                <Button variant="outline" onClick={() => setSelectedAppointment(null)}>
                  {"Close"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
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
