"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Plus, X, FileText, Download, Send } from "lucide-react"
import { format } from "date-fns"

interface Medication {
  name: string
  dosage: string
  frequency: string
  duration: string
  instructions: string
}

interface PrescriptionGeneratorProps {
  patientName: string
  patientAge: number
  doctorName: string
  doctorLicense: string
  onSave: (prescription: any) => void
}

export function PrescriptionGenerator({
  patientName,
  patientAge,
  doctorName,
  doctorLicense,
  onSave,
}: PrescriptionGeneratorProps) {
  const [medications, setMedications] = useState<Medication[]>([])
  const [currentMedication, setCurrentMedication] = useState<Medication>({
    name: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: "",
  })
  const [diagnosis, setDiagnosis] = useState("")
  const [additionalInstructions, setAdditionalInstructions] = useState("")
  const [followUpDate, setFollowUpDate] = useState("")

  const addMedication = () => {
    if (currentMedication.name && currentMedication.dosage && currentMedication.frequency) {
      setMedications([...medications, currentMedication])
      setCurrentMedication({
        name: "",
        dosage: "",
        frequency: "",
        duration: "",
        instructions: "",
      })
    }
  }

  const removeMedication = (index: number) => {
    setMedications(medications.filter((_, i) => i !== index))
  }

  const generatePrescription = () => {
    const prescription = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      patientName,
      patientAge,
      doctorName,
      doctorLicense,
      diagnosis,
      medications,
      additionalInstructions,
      followUpDate,
    }

    onSave(prescription)
  }

  const downloadPDF = () => {
    // This would generate and download a PDF
    console.log("Downloading prescription PDF...")
  }

  const sendToPatient = () => {
    // This would send the prescription to the patient
    console.log("Sending prescription to patient...")
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Generate Prescription
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Patient & Doctor Info */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
            <div>
              <h3 className="font-semibold">Patient Information</h3>
              <p className="text-sm text-muted-foreground">
                {patientName}, {patientAge} years
              </p>
            </div>
            <div>
              <h3 className="font-semibold">Doctor Information</h3>
              <p className="text-sm text-muted-foreground">
                {doctorName} (License: {doctorLicense})
              </p>
            </div>
          </div>

          {/* Diagnosis */}
          <div className="space-y-2">
            <Label htmlFor="diagnosis">Diagnosis</Label>
            <Textarea
              id="diagnosis"
              placeholder="Enter primary and secondary diagnoses..."
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              rows={2}
            />
          </div>

          {/* Add Medication */}
          <div className="space-y-4">
            <h3 className="font-semibold">Medications</h3>
            <div className="grid grid-cols-2 gap-4 p-4 border rounded-lg">
              <div className="space-y-2">
                <Label htmlFor="med-name">Medication Name</Label>
                <Input
                  id="med-name"
                  placeholder="e.g., Metformin"
                  value={currentMedication.name}
                  onChange={(e) => setCurrentMedication({ ...currentMedication, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="med-dosage">Dosage</Label>
                <Input
                  id="med-dosage"
                  placeholder="e.g., 500mg"
                  value={currentMedication.dosage}
                  onChange={(e) => setCurrentMedication({ ...currentMedication, dosage: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="med-frequency">Frequency</Label>
                <Select
                  value={currentMedication.frequency}
                  onValueChange={(value) => setCurrentMedication({ ...currentMedication, frequency: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="once-daily">Once daily</SelectItem>
                    <SelectItem value="twice-daily">Twice daily</SelectItem>
                    <SelectItem value="three-times-daily">Three times daily</SelectItem>
                    <SelectItem value="four-times-daily">Four times daily</SelectItem>
                    <SelectItem value="as-needed">As needed</SelectItem>
                    <SelectItem value="every-other-day">Every other day</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="med-duration">Duration</Label>
                <Input
                  id="med-duration"
                  placeholder="e.g., 30 days"
                  value={currentMedication.duration}
                  onChange={(e) => setCurrentMedication({ ...currentMedication, duration: e.target.value })}
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="med-instructions">Special Instructions</Label>
                <Input
                  id="med-instructions"
                  placeholder="e.g., Take with food"
                  value={currentMedication.instructions}
                  onChange={(e) => setCurrentMedication({ ...currentMedication, instructions: e.target.value })}
                />
              </div>
              <div className="col-span-2">
                <Button onClick={addMedication} className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Medication
                </Button>
              </div>
            </div>

            {/* Medication List */}
            {medications.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium">Added Medications</h4>
                {medications.map((med, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">{med.name}</Badge>
                        <span className="text-sm">{med.dosage}</span>
                        <span className="text-sm text-muted-foreground">{med.frequency}</span>
                        {med.duration && <span className="text-sm text-muted-foreground">for {med.duration}</span>}
                      </div>
                      {med.instructions && <p className="text-xs text-muted-foreground mt-1">{med.instructions}</p>}
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => removeMedication(index)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Additional Instructions */}
          <div className="space-y-2">
            <Label htmlFor="additional-instructions">Additional Instructions</Label>
            <Textarea
              id="additional-instructions"
              placeholder="Any additional instructions for the patient..."
              value={additionalInstructions}
              onChange={(e) => setAdditionalInstructions(e.target.value)}
              rows={3}
            />
          </div>

          {/* Follow-up Date */}
          <div className="space-y-2">
            <Label htmlFor="follow-up">Follow-up Date (Optional)</Label>
            <Input id="follow-up" type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex space-x-2">
            <Button onClick={generatePrescription} className="flex-1">
              <FileText className="mr-2 h-4 w-4" />
              Generate Prescription
            </Button>
            <Button variant="outline" onClick={downloadPDF}>
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
            <Button variant="outline" onClick={sendToPatient}>
              <Send className="mr-2 h-4 w-4" />
              Send to Patient
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Prescription Preview */}
      {medications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Prescription Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 p-4 bg-muted/20 rounded-lg font-mono text-sm">
              <div className="text-center border-b pb-4">
                <h2 className="text-lg font-bold">PRESCRIPTION</h2>
                <p>Dr. {doctorName}</p>
                <p>License: {doctorLicense}</p>
                <p>Date: {format(new Date(), "MMMM dd, yyyy")}</p>
              </div>

              <div>
                <p>
                  <strong>Patient:</strong> {patientName}, {patientAge} years
                </p>
                {diagnosis && (
                  <p>
                    <strong>Diagnosis:</strong> {diagnosis}
                  </p>
                )}
              </div>

              <div>
                <p className="font-bold mb-2">Rx:</p>
                {medications.map((med, index) => (
                  <div key={index} className="mb-3">
                    <p>
                      {index + 1}. {med.name} {med.dosage}
                    </p>
                    <p className="ml-4">Sig: {med.frequency.replace("-", " ")}</p>
                    {med.duration && <p className="ml-4">Duration: {med.duration}</p>}
                    {med.instructions && <p className="ml-4">Instructions: {med.instructions}</p>}
                  </div>
                ))}
              </div>

              {additionalInstructions && (
                <div>
                  <p className="font-bold">Additional Instructions:</p>
                  <p>{additionalInstructions}</p>
                </div>
              )}

              {followUpDate && (
                <div>
                  <p className="font-bold">Follow-up:</p>
                  <p>{format(new Date(followUpDate), "MMMM dd, yyyy")}</p>
                </div>
              )}

              <div className="text-center border-t pt-4">
                <p>Doctor's Signature: _________________</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
