"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Clock, Video, Users } from "lucide-react"

interface WaitingPatient {
  id: string
  patientName: string
  patientPhoto?: string
  appointmentTime: string
  waitingTime: string
  type: "video" | "audio" | "chat"
  priority: "normal" | "urgent"
}

interface WaitingRoomProps {
  patients: WaitingPatient[]
  onStartConsultation: (patientId: string) => void
}

export function WaitingRoom({ patients, onStartConsultation }: WaitingRoomProps) {
  const urgentPatients = patients.filter((p) => p.priority === "urgent")
  const normalPatients = patients.filter((p) => p.priority === "normal")

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Waiting Room ({patients.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {patients.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No patients waiting</h3>
            <p className="text-muted-foreground">All caught up! No patients are currently waiting for consultations.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {urgentPatients.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-destructive mb-3 flex items-center gap-2">
                  <Badge variant="destructive" className="text-xs">
                    URGENT
                  </Badge>
                  Priority Patients
                </h4>
                <div className="space-y-3">
                  {urgentPatients.map((patient) => (
                    <PatientCard
                      key={patient.id}
                      patient={patient}
                      onStartConsultation={onStartConsultation}
                      isUrgent
                    />
                  ))}
                </div>
              </div>
            )}

            {normalPatients.length > 0 && (
              <div>
                {urgentPatients.length > 0 && (
                  <h4 className="text-sm font-semibold text-muted-foreground mb-3">Regular Queue</h4>
                )}
                <div className="space-y-3">
                  {normalPatients.map((patient) => (
                    <PatientCard key={patient.id} patient={patient} onStartConsultation={onStartConsultation} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function PatientCard({
  patient,
  onStartConsultation,
  isUrgent = false,
}: {
  patient: WaitingPatient
  onStartConsultation: (patientId: string) => void
  isUrgent?: boolean
}) {
  return (
    <div
      className={`flex items-center justify-between p-3 rounded-lg border ${isUrgent ? "border-destructive/20 bg-destructive/5" : "border-border"}`}
    >
      <div className="flex items-center space-x-3">
        <Avatar>
          <AvatarImage src={patient.patientPhoto || "/placeholder.svg"} />
          <AvatarFallback>
            {patient.patientName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-medium">{patient.patientName}</p>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <span>Scheduled: {patient.appointmentTime}</span>
            <span>•</span>
            <span className={isUrgent ? "text-destructive font-medium" : ""}>Waiting: {patient.waitingTime}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <Badge variant="outline" className="capitalize">
          {patient.type}
        </Badge>
        <Button size="sm" onClick={() => onStartConsultation(patient.id)}>
          <Video className="mr-2 h-4 w-4" />
          Start
        </Button>
      </div>
    </div>
  )
}
