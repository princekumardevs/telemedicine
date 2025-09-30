"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { PatientSearch } from "@/components/patient-search"
import { PatientRecord } from "@/components/patient-record"
import { PrescriptionGenerator } from "@/components/prescription-generator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/hooks/use-auth"
import { FileText, Users, Pill } from "lucide-react"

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

export default function EHRPage() {
  const { doctor } = useAuth()
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [activeTab, setActiveTab] = useState("search")

  const handlePatientSelect = (patient: any) => {
    // Enhance patient data with additional fields for demo
    const enhancedPatient: Patient = {
      ...patient,
      address: "123 Main Street, Mumbai, Maharashtra 400001",
      allergies: ["Penicillin", "Shellfish"],
      bloodType: "O+",
      height: "165 cm",
      weight: "68 kg",
      emergencyContact: {
        name: "Rajesh Sharma",
        phone: "+91 9876543213",
        relationship: "Spouse",
      },
    }
    setSelectedPatient(enhancedPatient)
    setActiveTab("records")
  }

  const handlePrescriptionSave = (prescription: any) => {
    console.log("Prescription saved:", prescription)
    // Here you would typically save to the backend
  }

  return (
    <DashboardLayout activeTab="ehr">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">EHR & Prescriptions</h2>
          <p className="text-muted-foreground">Manage patient records and generate prescriptions</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="search" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Patient Search
            </TabsTrigger>
            <TabsTrigger value="records" className="flex items-center gap-2" disabled={!selectedPatient}>
              <FileText className="h-4 w-4" />
              Medical Records
            </TabsTrigger>
            <TabsTrigger value="prescriptions" className="flex items-center gap-2" disabled={!selectedPatient}>
              <Pill className="h-4 w-4" />
              Prescriptions
            </TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Search Patients</CardTitle>
              </CardHeader>
              <CardContent>
                <PatientSearch onPatientSelect={handlePatientSelect} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="records">
            {selectedPatient ? (
              <PatientRecord patient={selectedPatient} onClose={() => setSelectedPatient(null)} />
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Users className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Patient Selected</h3>
                  <p className="text-muted-foreground text-center">
                    Please search and select a patient to view their medical records.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="prescriptions">
            {selectedPatient && doctor ? (
              <PrescriptionGenerator
                patientName={selectedPatient.name}
                patientAge={selectedPatient.age}
                doctorName={doctor.name}
                doctorLicense={doctor.license}
                onSave={handlePrescriptionSave}
              />
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Pill className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Patient Selected</h3>
                  <p className="text-muted-foreground text-center">
                    Please search and select a patient to generate prescriptions.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
