"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Plus, FileText, Download, Send, Eye, Edit, Trash2, Calendar, User, Pill, Clock } from "lucide-react"

interface Prescription {
  id: string
  patientName: string
  patientId: string
  date: string
  medications: Medication[]
  diagnosis: string
  notes: string
  status: "draft" | "sent" | "dispensed"
  followUp?: string
}

interface Medication {
  id: string
  name: string
  dosage: string
  frequency: string
  duration: string
  instructions: string
  type: "tablet" | "syrup" | "injection" | "cream" | "drops"
}

export default function PrescriptionsPage() {
  const [activeTab, setActiveTab] = useState("create")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedPatient, setSelectedPatient] = useState("")
  const [medications, setMedications] = useState<Medication[]>([])
  const [diagnosis, setDiagnosis] = useState("")
  const [notes, setNotes] = useState("")
  const [followUp, setFollowUp] = useState("")

  const [prescriptions] = useState<Prescription[]>([
    {
      id: "RX001",
      patientName: "राज कुमार",
      patientId: "P001",
      date: "2024-01-15",
      diagnosis: "Hypertension, Type 2 Diabetes",
      notes: "Patient showing good response to current medication. Continue monitoring blood pressure.",
      status: "sent",
      followUp: "2024-02-15",
      medications: [
        {
          id: "M1",
          name: "Amlodipine",
          dosage: "5mg",
          frequency: "Once daily",
          duration: "30 days",
          instructions: "Take with food in the morning",
          type: "tablet",
        },
        {
          id: "M2",
          name: "Metformin",
          dosage: "500mg",
          frequency: "Twice daily",
          duration: "30 days",
          instructions: "Take with meals",
          type: "tablet",
        },
      ],
    },
    {
      id: "RX002",
      patientName: "प्रिया शर्मा",
      patientId: "P002",
      date: "2024-01-14",
      diagnosis: "Upper Respiratory Infection",
      notes: "Viral infection. Symptomatic treatment recommended.",
      status: "dispensed",
      medications: [
        {
          id: "M3",
          name: "Paracetamol",
          dosage: "500mg",
          frequency: "Three times daily",
          duration: "5 days",
          instructions: "Take after meals",
          type: "tablet",
        },
      ],
    },
  ])

  const addMedication = () => {
    const newMedication: Medication = {
      id: `M${medications.length + 1}`,
      name: "",
      dosage: "",
      frequency: "",
      duration: "",
      instructions: "",
      type: "tablet",
    }
    setMedications([...medications, newMedication])
  }

  const updateMedication = (id: string, field: keyof Medication, value: string) => {
    setMedications(medications.map((med) => (med.id === id ? { ...med, [field]: value } : med)))
  }

  const removeMedication = (id: string) => {
    setMedications(medications.filter((med) => med.id !== id))
  }

  const savePrescription = () => {
    // Implementation for saving prescription
    console.log("Saving prescription...")
  }

  const sendPrescription = () => {
    // Implementation for sending prescription
    console.log("Sending prescription...")
  }

  const filteredPrescriptions = prescriptions.filter(
    (prescription) =>
      prescription.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prescription.id.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">E-Prescription System</h1>
          <p className="text-gray-600">Create, manage, and track digital prescriptions</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="create" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create Prescription
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Prescription History
            </TabsTrigger>
            <TabsTrigger value="templates" className="flex items-center gap-2">
              <Edit className="h-4 w-4" />
              Templates
            </TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Pill className="h-5 w-5" />
                  New Prescription
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Patient Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="patient">Select Patient</Label>
                    <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose patient" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="P001">राज कुमार (P001)</SelectItem>
                        <SelectItem value="P002">प्रिया शर्मा (P002)</SelectItem>
                        <SelectItem value="P003">अमित पटेल (P003)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="date">Date</Label>
                    <Input type="date" defaultValue={new Date().toISOString().split("T")[0]} />
                  </div>
                </div>

                {/* Diagnosis */}
                <div>
                  <Label htmlFor="diagnosis">Diagnosis</Label>
                  <Textarea
                    id="diagnosis"
                    placeholder="Enter primary and secondary diagnosis..."
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    className="min-h-[80px]"
                  />
                </div>

                {/* Medications */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Label className="text-lg font-semibold">Medications</Label>
                    <Button onClick={addMedication} variant="outline" size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Medication
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {medications.map((medication, index) => (
                      <Card key={medication.id} className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div>
                            <Label>Medicine Name</Label>
                            <Input
                              placeholder="e.g., Paracetamol"
                              value={medication.name}
                              onChange={(e) => updateMedication(medication.id, "name", e.target.value)}
                            />
                          </div>
                          <div>
                            <Label>Dosage</Label>
                            <Input
                              placeholder="e.g., 500mg"
                              value={medication.dosage}
                              onChange={(e) => updateMedication(medication.id, "dosage", e.target.value)}
                            />
                          </div>
                          <div>
                            <Label>Type</Label>
                            <Select
                              value={medication.type}
                              onValueChange={(value) => updateMedication(medication.id, "type", value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="tablet">Tablet</SelectItem>
                                <SelectItem value="syrup">Syrup</SelectItem>
                                <SelectItem value="injection">Injection</SelectItem>
                                <SelectItem value="cream">Cream</SelectItem>
                                <SelectItem value="drops">Drops</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Frequency</Label>
                            <Select
                              value={medication.frequency}
                              onValueChange={(value) => updateMedication(medication.id, "frequency", value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select frequency" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Once daily">Once daily</SelectItem>
                                <SelectItem value="Twice daily">Twice daily</SelectItem>
                                <SelectItem value="Three times daily">Three times daily</SelectItem>
                                <SelectItem value="Four times daily">Four times daily</SelectItem>
                                <SelectItem value="As needed">As needed</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Duration</Label>
                            <Input
                              placeholder="e.g., 7 days"
                              value={medication.duration}
                              onChange={(e) => updateMedication(medication.id, "duration", e.target.value)}
                            />
                          </div>
                          <div className="flex items-end">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => removeMedication(medication.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="mt-4">
                          <Label>Instructions</Label>
                          <Textarea
                            placeholder="Special instructions for this medication..."
                            value={medication.instructions}
                            onChange={(e) => updateMedication(medication.id, "instructions", e.target.value)}
                            className="min-h-[60px]"
                          />
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Clinical Notes */}
                <div>
                  <Label htmlFor="notes">Clinical Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Additional notes, observations, or recommendations..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="min-h-[100px]"
                  />
                </div>

                {/* Follow-up */}
                <div>
                  <Label htmlFor="followUp">Follow-up Date (Optional)</Label>
                  <Input type="date" id="followUp" value={followUp} onChange={(e) => setFollowUp(e.target.value)} />
                </div>

                {/* Actions */}
                <div className="flex gap-4 pt-4">
                  <Button onClick={savePrescription} variant="outline">
                    <FileText className="h-4 w-4 mr-2" />
                    Save as Draft
                  </Button>
                  <Button onClick={sendPrescription} className="bg-blue-600 hover:bg-blue-700">
                    <Send className="h-4 w-4 mr-2" />
                    Send Prescription
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Prescription History</CardTitle>
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search prescriptions..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredPrescriptions.map((prescription) => (
                    <Card key={prescription.id} className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-4">
                            <h3 className="font-semibold text-lg">{prescription.patientName}</h3>
                            <Badge
                              variant={
                                prescription.status === "sent"
                                  ? "default"
                                  : prescription.status === "dispensed"
                                    ? "secondary"
                                    : "outline"
                              }
                            >
                              {prescription.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <User className="h-4 w-4" />
                              {prescription.patientId}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {prescription.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <Pill className="h-4 w-4" />
                              {prescription.medications.length} medications
                            </span>
                          </div>
                          <p className="text-sm">
                            <strong>Diagnosis:</strong> {prescription.diagnosis}
                          </p>
                          <div className="space-y-1">
                            <p className="text-sm font-medium">Medications:</p>
                            {prescription.medications.map((med) => (
                              <p key={med.id} className="text-sm text-gray-600 ml-4">
                                • {med.name} {med.dosage} - {med.frequency} for {med.duration}
                              </p>
                            ))}
                          </div>
                          {prescription.followUp && (
                            <p className="text-sm text-blue-600">
                              <Clock className="h-4 w-4 inline mr-1" />
                              Follow-up: {prescription.followUp}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="templates" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Prescription Templates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Card className="p-4 cursor-pointer hover:shadow-md transition-shadow">
                    <h3 className="font-semibold mb-2">Hypertension Management</h3>
                    <p className="text-sm text-gray-600 mb-3">Standard treatment for high blood pressure</p>
                    <div className="space-y-1 text-xs">
                      <p>• Amlodipine 5mg - Once daily</p>
                      <p>• Lifestyle modifications</p>
                    </div>
                  </Card>
                  <Card className="p-4 cursor-pointer hover:shadow-md transition-shadow">
                    <h3 className="font-semibold mb-2">Diabetes Type 2</h3>
                    <p className="text-sm text-gray-600 mb-3">Initial management protocol</p>
                    <div className="space-y-1 text-xs">
                      <p>• Metformin 500mg - Twice daily</p>
                      <p>• Dietary counseling</p>
                    </div>
                  </Card>
                  <Card className="p-4 cursor-pointer hover:shadow-md transition-shadow">
                    <h3 className="font-semibold mb-2">Upper Respiratory Infection</h3>
                    <p className="text-sm text-gray-600 mb-3">Symptomatic treatment</p>
                    <div className="space-y-1 text-xs">
                      <p>• Paracetamol 500mg - TID</p>
                      <p>• Rest and hydration</p>
                    </div>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
