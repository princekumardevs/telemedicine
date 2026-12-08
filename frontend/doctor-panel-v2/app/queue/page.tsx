"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Users, Clock, Video, Search, RefreshCw, UserX, CheckCircle } from "lucide-react"
import { useAuth } from "@/components/auth-context"
import { useLanguage } from "@/components/language-context"
import { io } from "socket.io-client"
import { API_URL, SOCKET_URL } from "@/lib/api"

interface QueuePatient {
  entryId: string
  patientId: string
  name: string
  age?: number
  gender: string
  phone: string
  reason: string
  waitingTime: number
  joinedAt: string
  allergies: string[]
  medicalHistory: string[]
}

function calcAge(dob?: string): number | undefined {
  if (!dob) return undefined
  const d = new Date(dob)
  if (Number.isNaN(d.getTime())) return undefined
  const diff = Date.now() - d.getTime()
  return Math.max(0, Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000)))
}

function QueueContent() {
  const { doctor, token } = useAuth()
  const { t } = useLanguage()
  const router = useRouter()
  const [patients, setPatients] = useState<QueuePatient[]>([])
  const [selectedPatient, setSelectedPatient] = useState<QueuePatient | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchQueue = useCallback(async () => {
    if (!doctor || !token) return
    try {
      const res = await fetch(`${API_URL}/queue?doctor=${doctor._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) {
        setError("Failed to fetch patient queue.")
        return
      }
      const data = await res.json()
      interface RawQueueEntry {
        _id?: string
        requestedAt?: string
        reason?: string
        patient?: {
          _id: string
          name?: string
          dob?: string
          gender?: string
          phone?: string
          allergies?: string[]
          history?: string[]
        }
      }
      const mapped: QueuePatient[] = ((data.queue || []) as RawQueueEntry[])
        .filter((entry): entry is RawQueueEntry & { patient: NonNullable<RawQueueEntry["patient"]> } => Boolean(entry.patient))
        .map((entry) => {
          const requestedAt = entry.requestedAt || new Date().toISOString()
          const waitingTime = Math.max(
            0,
            Math.floor((Date.now() - new Date(requestedAt).getTime()) / 60000),
          )
          return {
            entryId: entry._id || entry.patient._id,
            patientId: entry.patient._id,
            name: entry.patient.name || "Patient",
            age: calcAge(entry.patient.dob),
            gender: entry.patient.gender || "—",
            phone: entry.patient.phone || "—",
            reason: entry.reason || "General consultation",
            waitingTime,
            joinedAt: new Date(requestedAt).toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            allergies: entry.patient.allergies || [],
            medicalHistory: entry.patient.history || [],
          }
        })
      setPatients(mapped)
      setError(null)
    } catch {
      setError("Network error while loading queue.")
    } finally {
      setLoading(false)
    }
  }, [doctor, token])

  useEffect(() => {
    fetchQueue()
    const timer = setInterval(fetchQueue, 10000)

    let socket: ReturnType<typeof io> | null = null
    if (doctor?._id && token) {
      socket = io(SOCKET_URL, { auth: { token } })
      socket.emit("join-queue", doctor._id)
      socket.on("queue-updated", () => {
        fetchQueue()
      })
    }

    return () => {
      clearInterval(timer)
      socket?.disconnect()
    }
  }, [fetchQueue, doctor?._id])

  const filteredPatients = patients.filter(
    (patient) =>
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.phone.includes(searchTerm) ||
      patient.reason.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleAdmitPatient = async (patientId?: string) => {
    if (!doctor || !token) return
    setActionLoading(patientId || "next")
    setError(null)
    try {
      const res = await fetch(`${API_URL}/queue/start-next`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctor: doctor._id,
          ...(patientId ? { patientId } : {}),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Failed to start consultation.")
        return
      }
      if (data.appointmentId) {
        router.push(`/consult/${data.appointmentId}`)
      } else {
        await fetchQueue()
      }
    } catch {
      setError("Network error while admitting patient.")
    } finally {
      setActionLoading(null)
    }
  }

  const handleRemoveFromQueue = async (patientId: string) => {
    if (!doctor || !token) return
    setActionLoading(`remove-${patientId}`)
    try {
      const res = await fetch(`${API_URL}/queue/leave`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctor: doctor._id, patient: patientId }),
      })
      if (res.ok) {
        setPatients((prev) => prev.filter((p) => p.patientId !== patientId))
        if (selectedPatient?.patientId === patientId) setSelectedPatient(null)
      }
    } finally {
      setActionLoading(null)
    }
  }

  const averageWait =
    patients.length > 0
      ? Math.round(patients.reduce((sum, p) => sum + p.waitingTime, 0) / patients.length)
      : 0

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">{t("queueTitle")}</h1>
          <p className="text-muted-foreground mt-1">{t("queueSubtitle")}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={fetchQueue} className="bg-transparent">
            <RefreshCw className="mr-2 h-4 w-4" />
            {t("refresh")}
          </Button>
          <Button
            disabled={patients.length === 0 || actionLoading !== null}
            onClick={() => handleAdmitPatient()}
          >
            <Video className="mr-2 h-4 w-4" />
            {actionLoading === "next" ? "Starting..." : "Admit Next Patient"}
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{"Waiting Patients"}</p>
              <p className="text-2xl font-bold">{patients.length}</p>
            </div>
            <Users className="h-8 w-8 text-blue-600" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{"Avg Wait Time"}</p>
              <p className="text-2xl font-bold">{`${averageWait} mins`}</p>
            </div>
            <Clock className="h-8 w-8 text-orange-600" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{"Doctor Status"}</p>
              <p className="text-2xl font-bold capitalize">{doctor?.status || "offline"}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-600" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search patients by name, phone, or reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{`Patient Queue (${filteredPatients.length})`}</CardTitle>
              <CardDescription>{"Click Admit to start a live 1:1 consultation session"}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">Loading queue...</div>
              ) : filteredPatients.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>{"No patients currently waiting in queue"}</p>
                </div>
              ) : (
                filteredPatients.map((patient, index) => (
                  <div
                    key={patient.patientId}
                    onClick={() => setSelectedPatient(patient)}
                    className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                      selectedPatient?.patientId === patient.patientId
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline">{`#${index + 1}`}</Badge>
                          <h3 className="font-semibold text-lg">{patient.name}</h3>
                          {patient.age !== undefined && (
                            <span className="text-sm text-muted-foreground">{`${patient.age}y`}</span>
                          )}
                          <span className="text-sm text-muted-foreground capitalize">{patient.gender}</span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{patient.reason}</p>
                        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                          <span>{`Joined: ${patient.joinedAt}`}</span>
                          <span>{`Waiting: ${patient.waitingTime} mins`}</span>
                          <span>{`Phone: ${patient.phone}`}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          disabled={actionLoading !== null}
                          onClick={(e) => {
                            e.stopPropagation()
                            handleAdmitPatient(patient.patientId)
                          }}
                        >
                          <Video className="mr-1 h-4 w-4" />
                          {actionLoading === patient.patientId ? "Starting..." : "Admit"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={actionLoading !== null}
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRemoveFromQueue(patient.patientId)
                          }}
                          className="bg-transparent text-red-600 border-red-200 hover:bg-red-50"
                        >
                          <UserX className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>{"Patient Summary"}</CardTitle>
              <CardDescription>
                {selectedPatient ? selectedPatient.name : "Select a patient from the queue"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!selectedPatient ? (
                <p className="text-sm text-muted-foreground">
                  {"Click any patient in the queue to inspect their details and medical history."}
                </p>
              ) : (
                <div className="space-y-4 text-sm">
                  <div>
                    <p className="font-medium text-muted-foreground">{"Reason"}</p>
                    <p>{selectedPatient.reason}</p>
                  </div>
                  <div>
                    <p className="font-medium text-muted-foreground">{"Allergies"}</p>
                    <p>
                      {selectedPatient.allergies.length > 0
                        ? selectedPatient.allergies.join(", ")
                        : "None reported"}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-muted-foreground">{"Medical History"}</p>
                    <p>
                      {selectedPatient.medicalHistory.length > 0
                        ? selectedPatient.medicalHistory.join(", ")
                        : "None reported"}
                    </p>
                  </div>
                  <Button
                    className="w-full"
                    disabled={actionLoading !== null}
                    onClick={() => handleAdmitPatient(selectedPatient.patientId)}
                  >
                    <Video className="mr-2 h-4 w-4" />
                    {"Start Consultation"}
                  </Button>
                </div>
              )}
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
