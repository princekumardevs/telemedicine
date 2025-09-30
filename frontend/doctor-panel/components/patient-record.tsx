"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Calendar, User, Phone, Mail, MapPin, AlertTriangle, FileText, Pill, Activity } from "lucide-react"
import { format } from "date-fns"

interface Patient {
  id: string
  name: string
  age: number
  gender: string
  phone: string
  email: string
  address?: string
  photo?: string
  lastVisit: string
  totalVisits: number
  conditions: string[]
  allergies: string[]
  bloodType: string
  height: string
  weight: string
  emergencyContact: {
    name: string
    phone: string
    relationship: string
  }
}

interface MedicalRecord {
  id: string
  date: string
  type: "consultation" | "prescription" | "lab-result" | "procedure"
  title: string
  description: string
  doctor: string
  attachments?: string[]
}

interface PatientRecordProps {
  patient: Patient
  onClose: () => void
}

export function PatientRecord({ patient, onClose }: PatientRecordProps) {
  const [activeTab, setActiveTab] = useState("overview")

  // Mock medical records
  const medicalRecords: MedicalRecord[] = [
    {
      id: "1",
      date: "2024-01-10",
      type: "consultation",
      title: "Follow-up Consultation",
      description: "Diabetes management review. Blood sugar levels improved. Continue current medication.",
      doctor: "Dr. Smith",
    },
    {
      id: "2",
      date: "2024-01-10",
      type: "prescription",
      title: "Prescription Renewal",
      description: "Metformin 500mg twice daily, Lisinopril 10mg once daily",
      doctor: "Dr. Smith",
    },
    {
      id: "3",
      date: "2023-12-15",
      type: "lab-result",
      title: "Blood Work Results",
      description: "HbA1c: 7.2%, Fasting glucose: 140 mg/dL, Blood pressure: 130/85 mmHg",
      doctor: "Dr. Johnson",
    },
  ]

  const getRecordIcon = (type: string) => {
    switch (type) {
      case "consultation":
        return User
      case "prescription":
        return Pill
      case "lab-result":
        return Activity
      case "procedure":
        return FileText
      default:
        return FileText
    }
  }

  const getRecordColor = (type: string) => {
    switch (type) {
      case "consultation":
        return "text-blue-600"
      case "prescription":
        return "text-green-600"
      case "lab-result":
        return "text-purple-600"
      case "procedure":
        return "text-orange-600"
      default:
        return "text-gray-600"
    }
  }

  return (
    <div className="space-y-6">
      {/* Patient Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={patient.photo || "/placeholder.svg"} />
                <AvatarFallback className="text-lg">
                  {patient.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-2xl font-bold">{patient.name}</h2>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
                  <div className="flex items-center space-x-1">
                    <User className="h-4 w-4" />
                    <span>
                      {patient.age} years, {patient.gender}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Phone className="h-4 w-4" />
                    <span>{patient.phone}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Mail className="h-4 w-4" />
                    <span>{patient.email}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2 mt-2">
                  {patient.conditions.map((condition) => (
                    <Badge key={condition} variant="secondary">
                      {condition}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Patient Details Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="history">Medical History</TabsTrigger>
          <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Basic Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Blood Type</p>
                    <p className="text-sm text-muted-foreground">{patient.bloodType}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Height</p>
                    <p className="text-sm text-muted-foreground">{patient.height}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Weight</p>
                    <p className="text-sm text-muted-foreground">{patient.weight}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Total Visits</p>
                    <p className="text-sm text-muted-foreground">{patient.totalVisits}</p>
                  </div>
                </div>
                {patient.address && (
                  <div>
                    <p className="text-sm font-medium flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      Address
                    </p>
                    <p className="text-sm text-muted-foreground">{patient.address}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Emergency Contact */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Emergency Contact
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-medium">{patient.emergencyContact.name}</p>
                  <p className="text-sm text-muted-foreground">{patient.emergencyContact.relationship}</p>
                  <p className="text-sm text-muted-foreground">{patient.emergencyContact.phone}</p>
                </div>
              </CardContent>
            </Card>

            {/* Allergies */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  Allergies
                </CardTitle>
              </CardHeader>
              <CardContent>
                {patient.allergies.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {patient.allergies.map((allergy) => (
                      <Badge key={allergy} variant="destructive">
                        {allergy}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No known allergies</p>
                )}
              </CardContent>
            </Card>

            {/* Current Conditions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Current Conditions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {patient.conditions.map((condition) => (
                    <Badge key={condition} variant="secondary">
                      {condition}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Medical History</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-4">
                  {medicalRecords.map((record) => {
                    const RecordIcon = getRecordIcon(record.type)
                    return (
                      <div key={record.id} className="flex items-start space-x-3 p-4 border rounded-lg">
                        <div className={`p-2 rounded-full bg-muted ${getRecordColor(record.type)}`}>
                          <RecordIcon className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold">{record.title}</h4>
                            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              <span>{format(new Date(record.date), "MMM dd, yyyy")}</span>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{record.description}</p>
                          <p className="text-xs text-muted-foreground mt-2">By {record.doctor}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="prescriptions">
          <Card>
            <CardHeader>
              <CardTitle>Current Prescriptions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">Metformin 500mg</h4>
                      <p className="text-sm text-muted-foreground">Twice daily with meals</p>
                      <p className="text-xs text-muted-foreground mt-1">Prescribed on Jan 10, 2024</p>
                    </div>
                    <Badge variant="outline">Active</Badge>
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">Lisinopril 10mg</h4>
                      <p className="text-sm text-muted-foreground">Once daily in the morning</p>
                      <p className="text-xs text-muted-foreground mt-1">Prescribed on Jan 10, 2024</p>
                    </div>
                    <Badge variant="outline">Active</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Documents & Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <h4 className="font-semibold">Blood Work Report</h4>
                        <p className="text-sm text-muted-foreground">Dec 15, 2023</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Download
                    </Button>
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <h4 className="font-semibold">X-Ray Report</h4>
                        <p className="text-sm text-muted-foreground">Nov 20, 2023</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
