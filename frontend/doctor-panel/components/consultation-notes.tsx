"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Save, Plus, X } from "lucide-react"

interface ConsultationNotesProps {
  appointmentId: string
  patientName: string
  onSave: (notes: any) => void
}

export function ConsultationNotes({ appointmentId, patientName, onSave }: ConsultationNotesProps) {
  const [notes, setNotes] = useState({
    chiefComplaint: "",
    symptoms: [] as string[],
    examination: "",
    diagnosis: "",
    treatment: "",
    medications: [] as { name: string; dosage: string; frequency: string; duration: string }[],
    followUp: "",
    additionalNotes: "",
  })

  const [newSymptom, setNewSymptom] = useState("")
  const [newMedication, setNewMedication] = useState({
    name: "",
    dosage: "",
    frequency: "",
    duration: "",
  })

  const addSymptom = () => {
    if (newSymptom.trim()) {
      setNotes((prev) => ({
        ...prev,
        symptoms: [...prev.symptoms, newSymptom.trim()],
      }))
      setNewSymptom("")
    }
  }

  const removeSymptom = (index: number) => {
    setNotes((prev) => ({
      ...prev,
      symptoms: prev.symptoms.filter((_, i) => i !== index),
    }))
  }

  const addMedication = () => {
    if (newMedication.name.trim()) {
      setNotes((prev) => ({
        ...prev,
        medications: [...prev.medications, { ...newMedication }],
      }))
      setNewMedication({ name: "", dosage: "", frequency: "", duration: "" })
    }
  }

  const removeMedication = (index: number) => {
    setNotes((prev) => ({
      ...prev,
      medications: prev.medications.filter((_, i) => i !== index),
    }))
  }

  const handleSave = () => {
    onSave(notes)
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Consultation Notes - {patientName}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="chief-complaint">Chief Complaint</Label>
          <Textarea
            id="chief-complaint"
            placeholder="Patient's main concern or reason for visit..."
            value={notes.chiefComplaint}
            onChange={(e) => setNotes((prev) => ({ ...prev, chiefComplaint: e.target.value }))}
            rows={2}
          />
        </div>

        <div className="space-y-2">
          <Label>Symptoms</Label>
          <div className="flex space-x-2">
            <Input
              placeholder="Add symptom..."
              value={newSymptom}
              onChange={(e) => setNewSymptom(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addSymptom()}
            />
            <Button onClick={addSymptom} size="sm">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {notes.symptoms.map((symptom, index) => (
              <Badge key={index} variant="secondary" className="flex items-center gap-1">
                {symptom}
                <button onClick={() => removeSymptom(index)} className="ml-1">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="examination">Physical Examination</Label>
          <Textarea
            id="examination"
            placeholder="Examination findings..."
            value={notes.examination}
            onChange={(e) => setNotes((prev) => ({ ...prev, examination: e.target.value }))}
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="diagnosis">Diagnosis</Label>
          <Textarea
            id="diagnosis"
            placeholder="Primary and secondary diagnoses..."
            value={notes.diagnosis}
            onChange={(e) => setNotes((prev) => ({ ...prev, diagnosis: e.target.value }))}
            rows={2}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="treatment">Treatment Plan</Label>
          <Textarea
            id="treatment"
            placeholder="Treatment recommendations..."
            value={notes.treatment}
            onChange={(e) => setNotes((prev) => ({ ...prev, treatment: e.target.value }))}
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label>Medications</Label>
          <div className="grid grid-cols-2 gap-2">
            <Input
              placeholder="Medication name"
              value={newMedication.name}
              onChange={(e) => setNewMedication((prev) => ({ ...prev, name: e.target.value }))}
            />
            <Input
              placeholder="Dosage"
              value={newMedication.dosage}
              onChange={(e) => setNewMedication((prev) => ({ ...prev, dosage: e.target.value }))}
            />
            <Select
              value={newMedication.frequency}
              onValueChange={(value) => setNewMedication((prev) => ({ ...prev, frequency: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Frequency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="once-daily">Once daily</SelectItem>
                <SelectItem value="twice-daily">Twice daily</SelectItem>
                <SelectItem value="three-times-daily">Three times daily</SelectItem>
                <SelectItem value="four-times-daily">Four times daily</SelectItem>
                <SelectItem value="as-needed">As needed</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex space-x-2">
              <Input
                placeholder="Duration"
                value={newMedication.duration}
                onChange={(e) => setNewMedication((prev) => ({ ...prev, duration: e.target.value }))}
              />
              <Button onClick={addMedication} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            {notes.medications.map((med, index) => (
              <div key={index} className="flex items-center justify-between p-2 border rounded">
                <div>
                  <span className="font-medium">{med.name}</span> - {med.dosage}, {med.frequency}
                  {med.duration && ` for ${med.duration}`}
                </div>
                <Button variant="ghost" size="sm" onClick={() => removeMedication(index)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="follow-up">Follow-up Instructions</Label>
          <Textarea
            id="follow-up"
            placeholder="Follow-up recommendations..."
            value={notes.followUp}
            onChange={(e) => setNotes((prev) => ({ ...prev, followUp: e.target.value }))}
            rows={2}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="additional-notes">Additional Notes</Label>
          <Textarea
            id="additional-notes"
            placeholder="Any additional observations or notes..."
            value={notes.additionalNotes}
            onChange={(e) => setNotes((prev) => ({ ...prev, additionalNotes: e.target.value }))}
            rows={2}
          />
        </div>

        <Button onClick={handleSave} className="w-full">
          <Save className="mr-2 h-4 w-4" />
          Save Consultation Notes
        </Button>
      </CardContent>
    </Card>
  )
}
