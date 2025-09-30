"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GovernmentHeader } from "@/components/ui/government-header"
import { AuthGuard } from "@/components/auth/auth-guard"
import {
  FileText,
  Upload,
  Download,
  Eye,
  Calendar,
  ArrowLeft,
  Pill,
  Activity,
  Shield,
  Trash2,
  Plus,
} from "lucide-react"
import Link from "next/link"

interface MedicalRecord {
  id: string
  name: string
  type: "report" | "prescription" | "scan" | "document"
  uploadDate: string
  doctorName?: string
  fileSize: string
  url?: string
}

interface Prescription {
  id: string
  doctorName: string
  date: string
  medications: {
    name: string
    dosage: string
    frequency: string
    duration: string
    instructions: string
  }[]
  diagnosis: string
  notes: string
  verified: boolean
}

interface ConsultationHistory {
  id: string
  doctorName: string
  date: string
  duration: string
  type: "queue" | "scheduled"
  status: "completed" | "cancelled"
}

const mockRecords: MedicalRecord[] = [
  {
    id: "1",
    name: "Blood Test Report - Jan 2024",
    type: "report",
    uploadDate: "2024-01-15",
    doctorName: "Dr. Priya Sharma",
    fileSize: "2.3 MB",
  },
  {
    id: "2",
    name: "X-Ray Chest - Dec 2023",
    type: "scan",
    uploadDate: "2023-12-20",
    doctorName: "Dr. Rajesh Kumar",
    fileSize: "5.1 MB",
  },
  {
    id: "3",
    name: "Prescription - General Medicine",
    type: "prescription",
    uploadDate: "2024-01-10",
    doctorName: "Dr. Anita Patel",
    fileSize: "0.5 MB",
  },
]

const mockPrescriptions: Prescription[] = [
  {
    id: "1",
    doctorName: "Dr. Priya Sharma",
    date: "2024-01-15",
    diagnosis: "Common Cold with mild fever",
    notes: "Rest well, drink plenty of fluids. Follow up if symptoms persist beyond 5 days.",
    verified: true,
    medications: [
      {
        name: "Paracetamol 500mg",
        dosage: "1 tablet",
        frequency: "3 times daily",
        duration: "5 days",
        instructions: "Take after meals",
      },
      {
        name: "Cetirizine 10mg",
        dosage: "1 tablet",
        frequency: "Once daily",
        duration: "3 days",
        instructions: "Take at bedtime",
      },
    ],
  },
  {
    id: "2",
    doctorName: "Dr. Rajesh Kumar",
    date: "2024-01-10",
    diagnosis: "Hypertension - Regular monitoring required",
    notes: "Continue medication as prescribed. Regular BP monitoring recommended.",
    verified: true,
    medications: [
      {
        name: "Amlodipine 5mg",
        dosage: "1 tablet",
        frequency: "Once daily",
        duration: "30 days",
        instructions: "Take in the morning",
      },
    ],
  },
]

const mockConsultations: ConsultationHistory[] = [
  {
    id: "1",
    doctorName: "Dr. Priya Sharma",
    date: "2024-01-15",
    duration: "15:30",
    type: "queue",
    status: "completed",
  },
  {
    id: "2",
    doctorName: "Dr. Rajesh Kumar",
    date: "2024-01-10",
    duration: "22:45",
    type: "scheduled",
    status: "completed",
  },
]

export default function RecordsPage() {
  const [records, setRecords] = useState<MedicalRecord[]>(mockRecords)
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(mockPrescriptions)
  const [consultations, setConsultations] = useState<ConsultationHistory[]>(mockConsultations)
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Load data from localStorage
    const storedConsultations = localStorage.getItem("consultationHistory")
    if (storedConsultations) {
      setConsultations(JSON.parse(storedConsultations))
    }
  }, [])

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      Array.from(files).forEach((file) => {
        const newRecord: MedicalRecord = {
          id: Date.now().toString(),
          name: file.name,
          type: getFileType(file.name),
          uploadDate: new Date().toISOString().split("T")[0],
          fileSize: formatFileSize(file.size),
        }
        setRecords((prev) => [newRecord, ...prev])
      })

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const getFileType = (fileName: string): MedicalRecord["type"] => {
    const extension = fileName.split(".").pop()?.toLowerCase()
    switch (extension) {
      case "pdf":
        return "document"
      case "jpg":
      case "jpeg":
      case "png":
        return "scan"
      default:
        return "report"
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${Number.parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
  }

  const getTypeIcon = (type: MedicalRecord["type"]) => {
    switch (type) {
      case "prescription":
        return <Pill className="w-5 h-5 text-green-600" />
      case "scan":
        return <Activity className="w-5 h-5 text-blue-600" />
      case "report":
        return <FileText className="w-5 h-5 text-orange-600" />
      default:
        return <FileText className="w-5 h-5 text-gray-600" />
    }
  }

  const getTypeBadge = (type: MedicalRecord["type"]) => {
    const colors = {
      prescription: "bg-green-100 text-green-800 border-green-200",
      scan: "bg-blue-100 text-blue-800 border-blue-200",
      report: "bg-orange-100 text-orange-800 border-orange-200",
      document: "bg-gray-100 text-gray-800 border-gray-200",
    }
    return colors[type]
  }

  const downloadPrescription = (prescription: Prescription) => {
    // In a real app, this would generate and download a PDF
    const prescriptionText = `
PRESCRIPTION
Doctor: ${prescription.doctorName}
Date: ${prescription.date}
Diagnosis: ${prescription.diagnosis}

MEDICATIONS:
${prescription.medications
  .map(
    (med) =>
      `${med.name} - ${med.dosage} ${med.frequency} for ${med.duration}
Instructions: ${med.instructions}`,
  )
  .join("\n\n")}

Notes: ${prescription.notes}

This is a government-verified e-prescription.
    `

    const blob = new Blob([prescriptionText], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `prescription-${prescription.date}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-b from-white to-blue-50">
        <GovernmentHeader />

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <Link href="/dashboard" className="inline-flex items-center text-blue-900 hover:text-blue-700 mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Link>
              <h2 className="text-3xl font-bold text-blue-900 mb-2">Medical Records</h2>
              <p className="text-gray-600">View and manage your medical documents and prescriptions</p>
            </div>

            <Tabs defaultValue="records" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="records">Medical Records</TabsTrigger>
                <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
                <TabsTrigger value="history">Consultation History</TabsTrigger>
              </TabsList>

              {/* Medical Records Tab */}
              <TabsContent value="records" className="space-y-6">
                <Card className="border-2 border-blue-100">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-blue-900">Upload Medical Documents</CardTitle>
                        <CardDescription>Upload reports, scans, or other medical documents</CardDescription>
                      </div>
                      <Button
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-orange-500 hover:bg-orange-600 text-white"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Upload Files
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    />
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-2">Drag and drop files here, or click to browse</p>
                      <p className="text-sm text-gray-500">Supports PDF, JPG, PNG, DOC files up to 10MB</p>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid gap-4">
                  {records.map((record) => (
                    <Card
                      key={record.id}
                      className="border-2 border-blue-100 hover:border-orange-200 transition-colors"
                    >
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            {getTypeIcon(record.type)}
                            <div>
                              <h3 className="font-semibold text-blue-900">{record.name}</h3>
                              <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                                <span>Uploaded: {new Date(record.uploadDate).toLocaleDateString("en-IN")}</span>
                                {record.doctorName && <span>By: {record.doctorName}</span>}
                                <span>{record.fileSize}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-3">
                            <Badge className={getTypeBadge(record.type)}>
                              {record.type.charAt(0).toUpperCase() + record.type.slice(1)}
                            </Badge>
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-blue-300 text-blue-900 bg-transparent"
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-green-300 text-green-700 bg-transparent"
                              >
                                <Download className="w-4 h-4 mr-1" />
                                Download
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-red-300 text-red-600 bg-transparent"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* Prescriptions Tab */}
              <TabsContent value="prescriptions" className="space-y-6">
                <div className="grid gap-6">
                  {prescriptions.map((prescription) => (
                    <Card key={prescription.id} className="border-2 border-blue-100">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-blue-900 flex items-center">
                              <Pill className="w-5 h-5 mr-2" />
                              Prescription from {prescription.doctorName}
                            </CardTitle>
                            <CardDescription className="flex items-center space-x-4 mt-2">
                              <span>Date: {new Date(prescription.date).toLocaleDateString("en-IN")}</span>
                              {prescription.verified && (
                                <Badge className="bg-green-100 text-green-800 border-green-200">
                                  <Shield className="w-3 h-3 mr-1" />
                                  Verified
                                </Badge>
                              )}
                            </CardDescription>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setSelectedPrescription(
                                  selectedPrescription?.id === prescription.id ? null : prescription,
                                )
                              }
                              className="border-blue-300 text-blue-900 bg-transparent"
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              {selectedPrescription?.id === prescription.id ? "Hide" : "View"} Details
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => downloadPrescription(prescription)}
                              className="bg-orange-500 hover:bg-orange-600 text-white"
                            >
                              <Download className="w-4 h-4 mr-1" />
                              Download
                            </Button>
                          </div>
                        </div>
                      </CardHeader>

                      {selectedPrescription?.id === prescription.id && (
                        <CardContent className="border-t border-gray-200">
                          <div className="space-y-6">
                            <div>
                              <h4 className="font-semibold text-blue-900 mb-2">Diagnosis</h4>
                              <p className="text-gray-700">{prescription.diagnosis}</p>
                            </div>

                            <div>
                              <h4 className="font-semibold text-blue-900 mb-4">Medications</h4>
                              <div className="space-y-4">
                                {prescription.medications.map((medication, index) => (
                                  <div key={index} className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                    <div className="grid md:grid-cols-2 gap-4">
                                      <div>
                                        <h5 className="font-semibold text-blue-900">{medication.name}</h5>
                                        <p className="text-sm text-gray-600 mt-1">
                                          <strong>Dosage:</strong> {medication.dosage}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                          <strong>Frequency:</strong> {medication.frequency}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-sm text-gray-600">
                                          <strong>Duration:</strong> {medication.duration}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                          <strong>Instructions:</strong> {medication.instructions}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {prescription.notes && (
                              <div>
                                <h4 className="font-semibold text-blue-900 mb-2">Doctor's Notes</h4>
                                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{prescription.notes}</p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* Consultation History Tab */}
              <TabsContent value="history" className="space-y-6">
                <div className="grid gap-4">
                  {consultations.map((consultation) => (
                    <Card key={consultation.id} className="border-2 border-blue-100">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                              <Calendar className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-blue-900">{consultation.doctorName}</h3>
                              <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                                <span>{new Date(consultation.date).toLocaleDateString("en-IN")}</span>
                                <span>Duration: {consultation.duration}</span>
                                <Badge
                                  className={
                                    consultation.type === "queue"
                                      ? "bg-green-100 text-green-800 border-green-200"
                                      : "bg-blue-100 text-blue-800 border-blue-200"
                                  }
                                >
                                  {consultation.type === "queue" ? "Queue" : "Scheduled"}
                                </Badge>
                                <Badge
                                  className={
                                    consultation.status === "completed"
                                      ? "bg-green-100 text-green-800 border-green-200"
                                      : "bg-red-100 text-red-800 border-red-200"
                                  }
                                >
                                  {consultation.status.charAt(0).toUpperCase() + consultation.status.slice(1)}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-blue-300 text-blue-900 bg-transparent"
                            >
                              View Details
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-orange-300 text-orange-600 bg-transparent"
                            >
                              Book Again
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
