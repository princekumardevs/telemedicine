"use client"
import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Users,
  Clock,
  Video,
  MessageSquare,
  FileText,
  AlertCircle,
  CheckCircle,
  User,
  Calendar,
  Search,
  Eye,
  UserCheck,
} from "lucide-react"

interface Patient {
  id: string
  name: string
  age: number
  gender: "male" | "female" | "other"
  phone: string
  email?: string
  appointmentType: "scheduled" | "walk-in" | "emergency"
  priority: "low" | "medium" | "high" | "emergency"
  reason: string
  symptoms: string[]
  waitingTime: number // in minutes
  joinedAt: string
  status: "waiting" | "in-consultation" | "completed" | "no-show"
  medicalHistory?: string[]
  currentMedications?: string[]
  allergies?: string[]
  vitalSigns?: {
    bloodPressure?: string
    temperature?: string
    heartRate?: string
    weight?: string
  }
}

const mockPatients: Patient[] = [
  {
    id: "1",
    name: "Rajesh Kumar",
    age: 45,
    gender: "male",
    phone: "9876543210",
    email: "rajesh.kumar@email.com",
    appointmentType: "scheduled",
    priority: "medium",
    reason: "Regular checkup and blood pressure monitoring",
    symptoms: ["High BP", "Headache"],
    waitingTime: 15,
    joinedAt: "10:30 AM",
    status: "waiting",
    medicalHistory: ["Hypertension", "Diabetes Type 2"],
    currentMedications: ["Metformin", "Amlodipine"],
    allergies: ["Penicillin"],
    vitalSigns: {
      bloodPressure: "140/90",
      temperature: "98.6°F",
      heartRate: "78 bpm",
      weight: "75 kg",
    },
  },
  {
    id: "2",
    name: "Priya Sharma",
    age: 32,
    gender: "female",
    phone: "9876543211",
    email: "priya.sharma@email.com",
    appointmentType: "walk-in",
    priority: "high",
    reason: "Severe stomach pain and nausea",
    symptoms: ["Stomach pain", "Nausea", "Vomiting"],
    waitingTime: 8,
    joinedAt: "10:45 AM",
    status: "waiting",
    medicalHistory: ["Gastritis"],
    currentMedications: ["Omeprazole"],
    allergies: [],
    vitalSigns: {
      temperature: "99.2°F",
      heartRate: "85 bpm",
    },
  },
  {
    id: "3",
    name: "Amit Singh",
    age: 28,
    gender: "male",
    phone: "9876543212",
    appointmentType: "scheduled",
    priority: "low",
    reason: "Follow-up consultation for skin condition",
    symptoms: ["Skin rash", "Itching"],
    waitingTime: 25,
    joinedAt: "10:15 AM",
    status: "waiting",
    medicalHistory: ["Eczema"],
    currentMedications: ["Hydrocortisone cream"],
    allergies: ["Latex"],
  },
  {
    id: "4",
    name: "Sunita Devi",
    age: 55,
    gender: "female",
    phone: "9876543213",
    appointmentType: "emergency",
    priority: "emergency",
    reason: "Chest pain and breathing difficulty",
    symptoms: ["Chest pain", "Shortness of breath", "Dizziness"],
    waitingTime: 2,
    joinedAt: "10:58 AM",
    status: "waiting",
    medicalHistory: ["Heart disease", "High cholesterol"],
    currentMedications: ["Atorvastatin", "Aspirin"],
    allergies: ["Sulfa drugs"],
  },
]

function QueueContent() {
  const [patients, setPatients] = useState<Patient[]>(mockPatients)
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterPriority, setFilterPriority] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("waiting")
  const [currentTime, setCurrentTime] = useState(new Date())

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
      // Update waiting times
      setPatients((prev) =>
        prev.map((patient) => ({
          ...patient,
          waitingTime: patient.status === "waiting" ? patient.waitingTime + 1 : patient.waitingTime,
        })),
      )
    }, 60000)

    return () => clearInterval(timer)
  }, [])

  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.phone.includes(searchTerm) ||
      patient.reason.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesPriority = filterPriority === "all" || patient.priority === filterPriority
    const matchesStatus = filterStatus === "all" || patient.status === filterStatus

    return matchesSearch && matchesPriority && matchesStatus
  })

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "waiting":
        return "bg-blue-100 text-blue-800"
      case "in-consultation":
        return "bg-green-100 text-green-800"
      case "completed":
        return "bg-gray-100 text-gray-800"
      case "no-show":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleAdmitPatient = (patientId: string) => {
    setPatients((prev) =>
      prev.map((patient) => (patient.id === patientId ? { ...patient, status: "in-consultation" as const } : patient)),
    )
    // Navigate to consultation interface
    window.location.href = `/consult/${patientId}`
  }

  const handleCompleteConsultation = (patientId: string) => {
    setPatients((prev) =>
      prev.map((patient) => (patient.id === patientId ? { ...patient, status: "completed" as const } : patient)),
    )
  }

  const handleMarkNoShow = (patientId: string) => {
    setPatients((prev) =>
      prev.map((patient) => (patient.id === patientId ? { ...patient, status: "no-show" as const } : patient)),
    )
  }

  const getQueueStats = () => {
    const waiting = patients.filter((p) => p.status === "waiting").length
    const inConsultation = patients.filter((p) => p.status === "in-consultation").length
    const completed = patients.filter((p) => p.status === "completed").length
    const emergency = patients.filter((p) => p.priority === "emergency" && p.status === "waiting").length

    return { waiting, inConsultation, completed, emergency }
  }

  const stats = getQueueStats()

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">{"Patient Queue"}</h1>
          <p className="text-muted-foreground mt-1">
            {"Manage patient waiting room and consultations - "}
            {currentTime.toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <MessageSquare className="mr-2 h-4 w-4" />
            {"Send Announcement"}
          </Button>
          <Button>
            <UserCheck className="mr-2 h-4 w-4" />
            {"Add Walk-in Patient"}
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{"Waiting"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.waiting}</div>
            <p className="text-xs text-muted-foreground">{"Patients in queue"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{"In Consultation"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.inConsultation}</div>
            <p className="text-xs text-muted-foreground">{"Currently consulting"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{"Completed Today"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">{stats.completed}</div>
            <p className="text-xs text-muted-foreground">{"Consultations done"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{"Emergency"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.emergency}</div>
            <p className="text-xs text-muted-foreground">{"Priority cases"}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search patients by name, phone, or reason..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={filterPriority} onValueChange={setFilterPriority}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{"All Priority"}</SelectItem>
                  <SelectItem value="emergency">{"Emergency"}</SelectItem>
                  <SelectItem value="high">{"High"}</SelectItem>
                  <SelectItem value="medium">{"Medium"}</SelectItem>
                  <SelectItem value="low">{"Low"}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{"All Status"}</SelectItem>
                  <SelectItem value="waiting">{"Waiting"}</SelectItem>
                  <SelectItem value="in-consultation">{"In Consultation"}</SelectItem>
                  <SelectItem value="completed">{"Completed"}</SelectItem>
                  <SelectItem value="no-show">{"No Show"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Patient Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient List */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                {"Patient Queue ({filteredPatients.length})"}
              </CardTitle>
              <CardDescription>{"Click on a patient to view details and manage consultation"}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {filteredPatients.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{"No patients found matching your criteria"}</p>
                </div>
              ) : (
                filteredPatients
                  .sort((a, b) => {
                    // Sort by priority first (emergency > high > medium > low)
                    const priorityOrder = { emergency: 4, high: 3, medium: 2, low: 1 }
                    const priorityDiff =
                      priorityOrder[b.priority as keyof typeof priorityOrder] -
                      priorityOrder[a.priority as keyof typeof priorityOrder]
                    if (priorityDiff !== 0) return priorityDiff

                    // Then by waiting time (longer waiting time first)
                    return b.waitingTime - a.waitingTime
                  })
                  .map((patient) => (
                    <div
                      key={patient.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                        selectedPatient?.id === patient.id ? "ring-2 ring-primary" : ""
                      } ${patient.priority === "emergency" ? "border-red-200 bg-red-50" : ""}`}
                      onClick={() => setSelectedPatient(patient)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center">
                            <User className="h-6 w-6" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">{patient.name}</h3>
                              <Badge className={getPriorityColor(patient.priority)} variant="outline">
                                {patient.priority.toUpperCase()}
                              </Badge>
                              <Badge className={getStatusColor(patient.status)} variant="secondary">
                                {patient.status.replace("-", " ").toUpperCase()}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {patient.age} years • {patient.gender} • {patient.phone}
                            </p>
                            <p className="text-sm font-medium text-primary mt-1">{patient.reason}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-2 mb-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">{patient.waitingTime}m</span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {"Joined: "}
                            {patient.joinedAt}
                          </p>
                          {patient.status === "waiting" && (
                            <div className="flex gap-1 mt-2">
                              <Button
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleAdmitPatient(patient.id)
                                }}
                              >
                                <Video className="h-3 w-3 mr-1" />
                                {"Admit"}
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>

                      {patient.symptoms.length > 0 && (
                        <div className="mt-3 pt-3 border-t">
                          <div className="flex flex-wrap gap-1">
                            {patient.symptoms.map((symptom, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {symptom}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Patient Details Panel */}
        <div className="space-y-4">
          {selectedPatient ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  {"Patient Details"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <h3 className="font-semibold text-lg">{selectedPatient.name}</h3>
                    <p className="text-muted-foreground">
                      {selectedPatient.age} years • {selectedPatient.gender} • {selectedPatient.phone}
                    </p>
                    {selectedPatient.email && <p className="text-sm text-muted-foreground">{selectedPatient.email}</p>}
                  </div>

                  <div className="flex gap-2">
                    <Badge className={getPriorityColor(selectedPatient.priority)} variant="outline">
                      {selectedPatient.priority.toUpperCase()}
                    </Badge>
                    <Badge className={getStatusColor(selectedPatient.status)} variant="secondary">
                      {selectedPatient.status.replace("-", " ").toUpperCase()}
                    </Badge>
                    <Badge variant="outline">{selectedPatient.appointmentType.replace("-", " ").toUpperCase()}</Badge>
                  </div>

                  <div>
                    <Label className="font-medium">{"Chief Complaint"}</Label>
                    <p className="text-sm mt-1">{selectedPatient.reason}</p>
                  </div>

                  {selectedPatient.symptoms.length > 0 && (
                    <div>
                      <Label className="font-medium">{"Symptoms"}</Label>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedPatient.symptoms.map((symptom, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {symptom}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedPatient.medicalHistory && selectedPatient.medicalHistory.length > 0 && (
                    <div>
                      <Label className="font-medium">{"Medical History"}</Label>
                      <ul className="text-sm mt-1 space-y-1">
                        {selectedPatient.medicalHistory.map((condition, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <div className="w-1 h-1 bg-muted-foreground rounded-full"></div>
                            {condition}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedPatient.currentMedications && selectedPatient.currentMedications.length > 0 && (
                    <div>
                      <Label className="font-medium">{"Current Medications"}</Label>
                      <ul className="text-sm mt-1 space-y-1">
                        {selectedPatient.currentMedications.map((medication, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <div className="w-1 h-1 bg-muted-foreground rounded-full"></div>
                            {medication}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedPatient.allergies && selectedPatient.allergies.length > 0 && (
                    <div>
                      <Label className="font-medium text-red-600">{"Allergies"}</Label>
                      <ul className="text-sm mt-1 space-y-1">
                        {selectedPatient.allergies.map((allergy, index) => (
                          <li key={index} className="flex items-center gap-2 text-red-600">
                            <AlertCircle className="w-3 h-3" />
                            {allergy}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedPatient.vitalSigns && (
                    <div>
                      <Label className="font-medium">{"Vital Signs"}</Label>
                      <div className="grid grid-cols-2 gap-2 mt-1 text-sm">
                        {selectedPatient.vitalSigns.bloodPressure && (
                          <div>
                            <span className="text-muted-foreground">{"BP: "}</span>
                            {selectedPatient.vitalSigns.bloodPressure}
                          </div>
                        )}
                        {selectedPatient.vitalSigns.temperature && (
                          <div>
                            <span className="text-muted-foreground">{"Temp: "}</span>
                            {selectedPatient.vitalSigns.temperature}
                          </div>
                        )}
                        {selectedPatient.vitalSigns.heartRate && (
                          <div>
                            <span className="text-muted-foreground">{"HR: "}</span>
                            {selectedPatient.vitalSigns.heartRate}
                          </div>
                        )}
                        {selectedPatient.vitalSigns.weight && (
                          <div>
                            <span className="text-muted-foreground">{"Weight: "}</span>
                            {selectedPatient.vitalSigns.weight}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t space-y-2">
                  {selectedPatient.status === "waiting" && (
                    <>
                      <Button className="w-full" onClick={() => handleAdmitPatient(selectedPatient.id)}>
                        <Video className="mr-2 h-4 w-4" />
                        {"Start Video Consultation"}
                      </Button>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleMarkNoShow(selectedPatient.id)}>
                          {"Mark No Show"}
                        </Button>
                        <Button variant="outline" size="sm">
                          <MessageSquare className="mr-1 h-3 w-3" />
                          {"Send Message"}
                        </Button>
                      </div>
                    </>
                  )}

                  {selectedPatient.status === "in-consultation" && (
                    <div className="space-y-2">
                      <Alert>
                        <CheckCircle className="h-4 w-4" />
                        <AlertDescription>{"Patient is currently in consultation"}</AlertDescription>
                      </Alert>
                      <Button
                        className="w-full"
                        onClick={() => (window.location.href = `/consult/${selectedPatient.id}`)}
                      >
                        <Video className="mr-2 h-4 w-4" />
                        {"Join Consultation"}
                      </Button>
                    </div>
                  )}

                  {selectedPatient.status === "completed" && (
                    <Alert>
                      <CheckCircle className="h-4 w-4" />
                      <AlertDescription>{"Consultation completed successfully"}</AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8 text-muted-foreground">
                  <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{"Select a patient to view details"}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{"Quick Actions"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start bg-transparent">
                <MessageSquare className="mr-2 h-4 w-4" />
                {"Send Waiting Room Message"}
              </Button>
              <Button variant="outline" className="w-full justify-start bg-transparent">
                <Calendar className="mr-2 h-4 w-4" />
                {"View Today's Schedule"}
              </Button>
              <Button variant="outline" className="w-full justify-start bg-transparent">
                <FileText className="mr-2 h-4 w-4" />
                {"Generate Queue Report"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default function QueuePage() {
  return (
    <ProtectedRoute>
      <QueueContent />
    </ProtectedRoute>
  )
}
