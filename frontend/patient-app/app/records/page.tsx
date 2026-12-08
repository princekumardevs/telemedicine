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
import { API_BASE_URL } from "@/lib/api"
import { downloadPrescriptionPdf } from "@/lib/prescription-pdf"
import { useLanguage } from "@/components/language-context"

interface MedicalRecord {
  id: string
  name: string
  type: "report" | "prescription" | "scan" | "document"
  uploadDate: string
  doctorName?: string
  fileSize: string
  fileData?: string
  mimeType?: string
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
  doctorId?: string
  doctorName: string
  date: string
  duration: string
  type: "queue" | "scheduled"
  status: "completed" | "cancelled"
}

export default function RecordsPage() {
  const { t } = useLanguage()
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [consultations, setConsultations] = useState<ConsultationHistory[]>([])
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null)
  const [previewRecord, setPreviewRecord] = useState<MedicalRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      setError(null)
      const token = localStorage.getItem("authToken")
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const [recRes, presRes, aptRes] = await Promise.all([
          fetch(`${API_BASE_URL}/records`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_BASE_URL}/prescriptions`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_BASE_URL}/appointments`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ])

        if (recRes.ok) {
          const recData = await recRes.json()
          const mappedRecords: MedicalRecord[] = (recData.records || []).map((r: any) => ({
            id: r._id,
            name: r.title || r.fileName,
            type: mapCategoryToType(r.category, r.fileName),
            uploadDate: r.uploadedAt || r.createdAt || new Date().toISOString(),
            fileSize: r.fileSize || "—",
            fileData: r.fileData,
            mimeType: r.mimeType,
          }))
          setRecords(mappedRecords)
        }

        if (presRes.ok) {
          const presData = await presRes.json()
          const mappedPres: Prescription[] = (presData.prescriptions || []).map((p: any) => ({
            id: p._id,
            doctorName: p.doctor?.name || p.doctorName || "Doctor",
            date: p.issuedAt || p.createdAt || new Date().toISOString(),
            diagnosis: p.diagnosis,
            medications: p.medications || [],
            notes: p.notes || "",
            verified: true,
          }))
          setPrescriptions(mappedPres)
        }

        const historyItems: ConsultationHistory[] = []
        if (aptRes.ok) {
          const aptData = await aptRes.json()
          if (Array.isArray(aptData)) {
            aptData
              .filter((a: any) => ["completed", "cancelled"].includes(a.status))
              .forEach((a: any) => {
                historyItems.push({
                  id: a._id,
                  doctorId: a.doctor?._id,
                  doctorName: a.doctor?.name || "Doctor",
                  date: a.datetime || a.createdAt,
                  duration: a.type === "queue" ? "Instant" : "Scheduled",
                  type: a.type === "queue" ? "queue" : "scheduled",
                  status: a.status === "cancelled" ? "cancelled" : "completed",
                })
              })
          }
        }

        const storedConsultations = localStorage.getItem("consultationHistory")
        if (storedConsultations) {
          try {
            const parsed = JSON.parse(storedConsultations)
            if (Array.isArray(parsed)) {
              parsed.forEach((c: any) => {
                if (!historyItems.some((h) => h.id === c.id)) {
                  historyItems.push(c)
                }
              })
            }
          } catch {
            // ignore
          }
        }
        setConsultations(historyItems)
      } catch {
        setError("Failed to load some medical records.")
      } finally {
        setLoading(false)
      }
    }

    fetchAll()
  }, [])

  const mapCategoryToType = (category: string, fileName: string): MedicalRecord["type"] => {
    if (category === "Prescription") return "prescription"
    if (category === "Imaging") return "scan"
    return getFileType(fileName || "")
  }

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ""))
      reader.onerror = () => reject(new Error("Failed to read file"))
      reader.readAsDataURL(file)
    })

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    const token = localStorage.getItem("authToken")
    if (!token) return

    setUploading(true)
    setError(null)

    try {
      for (const file of Array.from(files)) {
        if (file.size > 5 * 1024 * 1024) {
          setError(`${file.name} exceeds 5MB limit.`)
          continue
        }
        const fileData = await readFileAsDataUrl(file)
        const fileType = getFileType(file.name)
        const category =
          fileType === "scan" ? "Imaging" : fileType === "prescription" ? "Prescription" : "Lab Report"

        const res = await fetch(`${API_BASE_URL}/records`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: file.name,
            category,
            fileName: file.name,
            mimeType: file.type || "application/octet-stream",
            fileSize: formatFileSize(file.size),
            fileData,
          }),
        })

        if (res.ok) {
          const data = await res.json()
          const r = data.record
          setRecords((prev) => [
            {
              id: r._id,
              name: r.title,
              type: mapCategoryToType(r.category, r.fileName),
              uploadDate: r.uploadedAt || new Date().toISOString(),
              fileSize: r.fileSize,
              fileData: r.fileData,
              mimeType: r.mimeType,
            },
            ...prev,
          ])
        } else {
          const errData = await res.json().catch(() => ({}))
          setError(errData.error || `Failed to upload ${file.name}`)
        }
      }
    } catch {
      setError("Failed to upload files.")
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleDeleteRecord = async (recordId: string) => {
    const token = localStorage.getItem("authToken")
    if (!token) return
    const res = await fetch(`${API_BASE_URL}/records/${recordId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      setRecords((prev) => prev.filter((r) => r.id !== recordId))
      if (previewRecord?.id === recordId) setPreviewRecord(null)
    }
  }

  const handleDownloadRecord = (record: MedicalRecord) => {
    if (!record.fileData) return
    const a = document.createElement("a")
    a.href = record.fileData
    a.download = record.name
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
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
    downloadPrescriptionPdf({
      id: prescription.id,
      doctorName: prescription.doctorName,
      date: prescription.date,
      diagnosis: prescription.diagnosis,
      medications: prescription.medications,
      notes: prescription.notes,
    })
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
                {t("backToDashboard")}
              </Link>
              <h2 className="text-3xl font-bold text-blue-900 mb-2">{t("medicalRecords")}</h2>
              <p className="text-gray-600">{t("medicalRecordsSubtitle")}</p>
            </div>

            {error && (
              <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <Tabs defaultValue="records" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="records">Medical Records ({records.length})</TabsTrigger>
                <TabsTrigger value="prescriptions">Prescriptions ({prescriptions.length})</TabsTrigger>
                <TabsTrigger value="history">Consultation History ({consultations.length})</TabsTrigger>
              </TabsList>

              {/* Medical Records Tab */}
              <TabsContent value="records" className="space-y-6">
                <Card className="border-2 border-blue-100">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-blue-900">Upload Medical Documents</CardTitle>
                        <CardDescription>Upload reports, scans, or other medical documents (up to 5MB)</CardDescription>
                      </div>
                      <Button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="bg-orange-500 hover:bg-orange-600 text-white"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        {uploading ? "Uploading..." : "Upload Files"}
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
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-orange-300"
                    >
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-2">Click to browse and upload medical files</p>
                      <p className="text-sm text-gray-500">Supports PDF, JPG, PNG, DOC files up to 5MB</p>
                    </div>
                  </CardContent>
                </Card>

                {previewRecord && (
                  <Card className="border-2 border-orange-200 bg-white">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-blue-900 text-lg">Preview: {previewRecord.name}</CardTitle>
                      <Button size="sm" variant="outline" onClick={() => setPreviewRecord(null)}>
                        Close
                      </Button>
                    </CardHeader>
                    <CardContent>
                      {previewRecord.mimeType?.startsWith("image/") && previewRecord.fileData ? (
                        <img src={previewRecord.fileData} alt={previewRecord.name} className="max-h-96 mx-auto rounded" />
                      ) : previewRecord.mimeType === "application/pdf" && previewRecord.fileData ? (
                        <iframe src={previewRecord.fileData} className="w-full h-96 border rounded" title={previewRecord.name} />
                      ) : (
                        <p className="text-sm text-gray-600">Preview unavailable for this file type. Use Download instead.</p>
                      )}
                    </CardContent>
                  </Card>
                )}

                {loading ? (
                  <div className="text-center py-8 text-blue-800">Loading medical records...</div>
                ) : records.length === 0 ? (
                  <Card className="border-2 border-blue-100">
                    <CardContent className="p-8 text-center text-gray-600">
                      No medical records uploaded yet.
                    </CardContent>
                  </Card>
                ) : (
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
                                  onClick={() => setPreviewRecord(record)}
                                  className="border-blue-300 text-blue-900 bg-transparent"
                                >
                                  <Eye className="w-4 h-4 mr-1" />
                                  View
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDownloadRecord(record)}
                                  disabled={!record.fileData}
                                  className="border-green-300 text-green-700 bg-transparent"
                                >
                                  <Download className="w-4 h-4 mr-1" />
                                  Download
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDeleteRecord(record.id)}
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
                )}
              </TabsContent>

              {/* Prescriptions Tab */}
              <TabsContent value="prescriptions" className="space-y-6">
                {loading ? (
                  <div className="text-center py-8 text-blue-800">Loading prescriptions...</div>
                ) : prescriptions.length === 0 ? (
                  <Card className="border-2 border-blue-100">
                    <CardContent className="p-8 text-center text-gray-600">
                      No e-prescriptions issued yet.
                    </CardContent>
                  </Card>
                ) : (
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
                                  <h4 className="font-semibold text-blue-900 mb-2">Doctor&apos;s Notes</h4>
                                  <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{prescription.notes}</p>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        )}
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Consultation History Tab */}
              <TabsContent value="history" className="space-y-6">
                {consultations.length === 0 ? (
                  <Card className="border-2 border-blue-100">
                    <CardContent className="p-8 text-center text-gray-600">
                      No past consultations recorded yet.
                    </CardContent>
                  </Card>
                ) : (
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
                              <Link href={consultation.doctorId ? `/appointment/${consultation.doctorId}` : "/search"}>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-orange-300 text-orange-600 bg-transparent"
                                >
                                  Book Again
                                </Button>
                              </Link>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
