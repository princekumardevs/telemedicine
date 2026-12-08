"use client"

import { useState, useEffect, useCallback } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Plus, Download, Send, Trash2, Pill } from "lucide-react"
import { useAuth } from "@/components/auth-context"
import { useLanguage } from "@/components/language-context"
import { API_URL } from "@/lib/api"
import { downloadPrescriptionPdf } from "@/lib/prescription-pdf"

interface Medication {
  id: string
  name: string
  dosage: string
  frequency: string
  duration: string
  instructions: string
}

interface PrescriptionItem {
  _id: string
  patientName: string
  diagnosis: string
  notes: string
  status: string
  issuedAt: string
  medications: Array<{
    name: string
    dosage: string
    frequency: string
    duration: string
    instructions: string
  }>
}

interface PatientOption {
  id: string
  name: string
}

function PrescriptionsContent() {
  const { token, doctor } = useAuth()
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState("create")
  const [searchTerm, setSearchTerm] = useState("")
  const [patientOptions, setPatientOptions] = useState<PatientOption[]>([])
  const [selectedPatientId, setSelectedPatientId] = useState("")
  const [manualPatientName, setManualPatientName] = useState("")
  const [medications, setMedications] = useState<Medication[]>([])
  const [diagnosis, setDiagnosis] = useState("")
  const [notes, setNotes] = useState("")
  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>([])
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    if (!token) return
    try {
      const [presRes, aptRes] = await Promise.all([
        fetch(`${API_URL}/prescriptions`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/appointments`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      if (presRes.ok) {
        const data = await presRes.json()
        setPrescriptions(data.prescriptions || [])
      }

      if (aptRes.ok) {
        const apts = await aptRes.json()
        const list = Array.isArray(apts) ? apts : apts.appointments || []
        const seen = new Map<string, PatientOption>()
        list.forEach((a: { patient?: { _id?: string; name?: string; phone?: string } }) => {
          if (a.patient?._id) {
            seen.set(a.patient._id, {
              id: a.patient._id,
              name: a.patient.name || a.patient.phone || "Patient",
            })
          }
        })
        setPatientOptions(Array.from(seen.values()))
      }
    } catch {
      // ignore
    }
  }, [token])

  useEffect(() => {
    loadData()
  }, [loadData])

  const addMedication = () => {
    setMedications((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${prev.length}`,
        name: "",
        dosage: "",
        frequency: "Twice daily",
        duration: "5 days",
        instructions: "After meals",
      },
    ])
  }

  const updateMedication = (id: string, field: keyof Medication, value: string) => {
    setMedications((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: value } : m)))
  }

  const removeMedication = (id: string) => {
    setMedications((prev) => prev.filter((m) => m.id !== id))
  }

  const submitPrescription = async (status: "draft" | "sent") => {
    if (!token) return
    const validMeds = medications.filter((m) => m.name.trim() && m.dosage.trim())
    if (!diagnosis.trim() || validMeds.length === 0) {
      setFeedback("Please enter a diagnosis and at least one medication with name and dosage.")
      return
    }

    const chosen = patientOptions.find((p) => p.id === selectedPatientId)
    const patientName = chosen?.name || manualPatientName.trim() || "Patient"

    setSaving(true)
    setFeedback(null)
    try {
      const res = await fetch(`${API_URL}/prescriptions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          patientId: chosen?.id || undefined,
          patientName,
          diagnosis: diagnosis.trim(),
          medications: validMeds.map(({ name, dosage, frequency, duration, instructions }) => ({
            name,
            dosage,
            frequency,
            duration,
            instructions,
          })),
          notes: notes.trim(),
          status,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setFeedback(data.error || "Failed to save prescription.")
        return
      }
      setPrescriptions((prev) => [data.prescription, ...prev])
      setDiagnosis("")
      setNotes("")
      setMedications([])
      setManualPatientName("")
      setSelectedPatientId("")
      setFeedback(`Prescription ${status === "sent" ? "issued" : "saved as draft"} successfully.`)
      setActiveTab("history")
    } catch {
      setFeedback("Network error while saving prescription.")
    } finally {
      setSaving(false)
    }
  }

  const downloadPrescription = (prescription: PrescriptionItem) => {
    downloadPrescriptionPdf({
      id: prescription._id,
      doctorName: doctor?.name || "Doctor",
      patientName: prescription.patientName,
      date: prescription.issuedAt,
      diagnosis: prescription.diagnosis,
      medications: prescription.medications,
      notes: prescription.notes,
    })
  }

  const filteredPrescriptions = prescriptions.filter(
    (p) =>
      p.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-primary">{t("prescriptionsTitle")}</h1>
        <p className="text-muted-foreground mt-1">{t("prescriptionsSubtitle")}</p>
      </div>

      {feedback && (
        <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">{feedback}</div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="create">{"Create Prescription"}</TabsTrigger>
          <TabsTrigger value="history">{`Issued History (${prescriptions.length})`}</TabsTrigger>
        </TabsList>

        <TabsContent value="create" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{"Patient & Diagnosis"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{"Select Appointment Patient (Optional)"}</Label>
                  <Select value={selectedPatientId} onValueChange={setSelectedPatientId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose from your patients" />
                    </SelectTrigger>
                    <SelectContent>
                      {patientOptions.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{"Or Enter Patient Name"}</Label>
                  <Input
                    value={manualPatientName}
                    onChange={(e) => setManualPatientName(e.target.value)}
                    placeholder="Patient full name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>{"Diagnosis *"}</Label>
                <Input
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="Primary diagnosis"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Pill className="h-5 w-5" />
                {"Medications"}
              </CardTitle>
              <Button type="button" size="sm" onClick={addMedication}>
                <Plus className="mr-1 h-4 w-4" />
                {"Add Medication"}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {medications.length === 0 ? (
                <p className="text-sm text-muted-foreground">{"Click Add Medication to prescribe medicines."}</p>
              ) : (
                medications.map((med) => (
                  <div key={med.id} className="border rounded-lg p-4 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                    <div className="space-y-1">
                      <Label>{"Medicine Name"}</Label>
                      <Input
                        value={med.name}
                        onChange={(e) => updateMedication(med.id, "name", e.target.value)}
                        placeholder="Paracetamol"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>{"Dosage"}</Label>
                      <Input
                        value={med.dosage}
                        onChange={(e) => updateMedication(med.id, "dosage", e.target.value)}
                        placeholder="500mg"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>{"Frequency"}</Label>
                      <Input
                        value={med.frequency}
                        onChange={(e) => updateMedication(med.id, "frequency", e.target.value)}
                        placeholder="Twice daily"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>{"Duration"}</Label>
                      <Input
                        value={med.duration}
                        onChange={(e) => updateMedication(med.id, "duration", e.target.value)}
                        placeholder="5 days"
                      />
                    </div>
                    <div className="flex gap-2 items-end">
                      <div className="space-y-1 flex-1">
                        <Label>{"Instructions"}</Label>
                        <Input
                          value={med.instructions}
                          onChange={(e) => updateMedication(med.id, "instructions", e.target.value)}
                          placeholder="After meals"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => removeMedication(med.id)}
                        className="text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}

              <div className="space-y-2 pt-2">
                <Label>{"Clinical Notes & Follow-up"}</Label>
                <Textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Dietary advice, follow-up instructions..."
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="outline" disabled={saving} onClick={() => submitPrescription("draft")}>
                  {"Save Draft"}
                </Button>
                <Button disabled={saving} onClick={() => submitPrescription("sent")}>
                  <Send className="mr-2 h-4 w-4" />
                  {saving ? "Issuing..." : "Issue E-Prescription"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by patient name or diagnosis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {filteredPrescriptions.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                {"No prescriptions found."}
              </CardContent>
            </Card>
          ) : (
            filteredPrescriptions.map((p) => (
              <Card key={p._id}>
                <CardContent className="p-6 flex flex-col md:flex-row justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-lg">{p.patientName}</h3>
                      <Badge variant="outline" className="capitalize">{p.status}</Badge>
                    </div>
                    <p className="text-sm font-medium">{`Diagnosis: ${p.diagnosis}`}</p>
                    <p className="text-xs text-muted-foreground">
                      {`Issued: ${new Date(p.issuedAt).toLocaleDateString("en-IN")} · ${p.medications.length} medication(s)`}
                    </p>
                  </div>
                  <div className="flex items-center">
                    <Button variant="outline" size="sm" onClick={() => downloadPrescription(p)}>
                      <Download className="mr-1 h-4 w-4" />
                      {"Download"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default function PrescriptionsPage() {
  return (
    <ProtectedRoute>
      <PrescriptionsContent />
    </ProtectedRoute>
  )
}
