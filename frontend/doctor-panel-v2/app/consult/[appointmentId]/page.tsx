"use client"

import { useState, useEffect, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  User,
  Clock,
  Send,
  ScreenShare,
  ScreenShareOff,
  ShieldCheck,
  Plus,
  Trash2,
  Paperclip,
} from "lucide-react"
import { io, Socket } from "socket.io-client"
import { useAuth } from "@/components/auth-context"
import { API_URL, SOCKET_URL, getIceServers } from "@/lib/api"

interface ChatMessage {
  id: string
  sender: "doctor" | "patient"
  message: string
  timestamp: string
  type: "text" | "file"
  fileName?: string
  fileData?: string
}

interface MedicationDraft {
  name: string
  dosage: string
  frequency: string
  duration: string
  instructions: string
}

interface ConsultationDetails {
  appointmentId: string
  doctorId?: string
  doctorName?: string
  patientId?: string
  patientName?: string
  type?: string
  patientDetails?: {
    name?: string
    gender?: string
    bloodGroup?: string
    allergies?: string[]
    history?: string[]
  }
}

interface PatientRecordItem {
  _id: string
  title?: string
  fileName?: string
  fileData?: string
}

interface RawConsultationMessage {
  _id?: string
  senderRole?: string
  message: string
  timestamp?: string
  type?: string
  fileName?: string
  fileData?: string
}

function ConsultationContent() {
  const params = useParams()
  const router = useRouter()
  const appointmentId = params.appointmentId as string
  const { token, doctor } = useAuth()

  const [consultation, setConsultation] = useState<ConsultationDetails | null>(null)
  const [patientRecords, setPatientRecords] = useState<PatientRecordItem[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [consentGiven, setConsentGiven] = useState(false)

  const [isVideoOn, setIsVideoOn] = useState(true)
  const [isAudioOn, setIsAudioOn] = useState(true)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [callStatus, setCallStatus] = useState<"connecting" | "connected" | "ended">("connecting")
  const [callDuration, setCallDuration] = useState(0)
  const [mediaError, setMediaError] = useState<string | null>(null)

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState("")

  // Clinical Note quick form
  const [noteCategory, setNoteCategory] = useState("observation")
  const [noteContent, setNoteContent] = useState("")
  const [noteStatus, setNoteStatus] = useState("")

  // Prescription quick form
  const [diagnosis, setDiagnosis] = useState("")
  const [rxNotes, setRxNotes] = useState("")
  const [medications, setMedications] = useState<MedicationDraft[]>([
    { name: "", dosage: "", frequency: "Twice daily", duration: "5 days", instructions: "After meals" },
  ])
  const [rxStatus, setRxStatus] = useState("")

  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const socketRef = useRef<Socket | null>(null)
  const pcRef = useRef<RTCPeerConnection | null>(null)
  const localStreamRef = useRef<MediaStream | null>(null)
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([])

  useEffect(() => {
    if (!token || !appointmentId) return
    const fetchConsultation = async () => {
      try {
        const res = await fetch(`${API_URL}/consultations/${appointmentId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) {
          setLoadError("Consultation not found or access denied.")
          return
        }
        const data = await res.json()
        setConsultation(data)
        if (data.patientId) {
          fetch(`${API_URL}/records?patientId=${data.patientId}`, {
            headers: { Authorization: `Bearer ${token}` },
          })
            .then((r) => (r.ok ? r.json() : { records: [] }))
            .then((recData) => setPatientRecords(recData.records || []))
            .catch(() => {})
        }
        if (Array.isArray(data.messages)) {
          setChatMessages(
            (data.messages as RawConsultationMessage[]).map((m, idx) => ({
              id: m._id || `${idx}-${m.timestamp}`,
              sender: m.senderRole === "DOCTOR" ? "doctor" : "patient",
              message: m.message,
              timestamp: m.timestamp || new Date().toISOString(),
              type: m.type === "file" ? "file" : "text",
              fileName: m.fileName,
              fileData: m.fileData,
            })),
          )
        }
      } catch {
        setLoadError("Failed to load consultation details.")
      }
    }
    fetchConsultation()
  }, [appointmentId, token])

  useEffect(() => {
    if (!consultation || !consentGiven) return

    let isMounted = true
    const roomId = consultation.appointmentId || appointmentId
    const timer = setInterval(() => setCallDuration((p) => p + 1), 1000)

    const flushPendingCandidates = async () => {
      const pc = pcRef.current
      if (!pc || !pc.remoteDescription) return
      while (pendingCandidatesRef.current.length > 0) {
        const candidate = pendingCandidatesRef.current.shift()
        if (candidate) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(candidate))
          } catch {
            // ignore
          }
        }
      }
    }

    const setupCall = async () => {
      const pc = new RTCPeerConnection({
        iceServers: getIceServers(),
      })
      pcRef.current = pc

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socketRef.current?.emit("candidate", roomId, event.candidate)
        }
      }

      pc.ontrack = (event) => {
        if (remoteVideoRef.current && event.streams[0]) {
          remoteVideoRef.current.srcObject = event.streams[0]
        }
        setCallStatus("connected")
      }

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "connected") setCallStatus("connected")
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        if (!isMounted) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        localStreamRef.current = stream
        if (localVideoRef.current) localVideoRef.current.srcObject = stream
        stream.getTracks().forEach((track) => pc.addTrack(track, stream))
      } catch {
        setMediaError("Camera/microphone access unavailable. Chat and clinical tools remain active.")
      }

      const socket = io(SOCKET_URL, { auth: { token } })
      socketRef.current = socket

      socket.on("user-joined", async () => {
        if (!pcRef.current) return
        try {
          const offer = await pcRef.current.createOffer()
          await pcRef.current.setLocalDescription(offer)
          socket.emit("offer", roomId, offer)
        } catch {
          // ignore
        }
      })

      socket.on("offer", async (offer: RTCSessionDescriptionInit) => {
        if (!pcRef.current) return
        try {
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(offer))
          await flushPendingCandidates()
          const answer = await pcRef.current.createAnswer()
          await pcRef.current.setLocalDescription(answer)
          socket.emit("answer", roomId, answer)
          setCallStatus("connected")
        } catch {
          // ignore
        }
      })

      socket.on("answer", async (answer: RTCSessionDescriptionInit) => {
        if (!pcRef.current) return
        try {
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(answer))
          await flushPendingCandidates()
          setCallStatus("connected")
        } catch {
          // ignore
        }
      })

      socket.on("candidate", async (candidate: RTCIceCandidateInit) => {
        if (!pcRef.current) return
        if (pcRef.current.remoteDescription) {
          try {
            await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate))
          } catch {
            // ignore
          }
        } else {
          pendingCandidatesRef.current.push(candidate)
        }
      })

      socket.on("chat-message", (incoming: ChatMessage) => {
        setChatMessages((prev) => [...prev, incoming])
      })

      socket.on("user-left", () => {
        setCallStatus("connecting")
      })

      socket.emit("join-room", roomId)
    }

    setupCall()

    return () => {
      isMounted = false
      clearInterval(timer)
      socketRef.current?.emit("leave-room", roomId)
      socketRef.current?.disconnect()
      localStreamRef.current?.getTracks().forEach((t) => t.stop())
      pcRef.current?.close()
    }
  }, [consultation, consentGiven, appointmentId])

  const handleGiveConsent = () => {
    setConsentGiven(true)
    if (token) {
      fetch(`${API_URL}/consultations/${appointmentId}/consent`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {})
    }
  }

  const toggleVideo = () => {
    setIsVideoOn((prev) => {
      const next = !prev
      localStreamRef.current?.getVideoTracks().forEach((t) => {
        t.enabled = next
      })
      return next
    })
  }

  const toggleAudio = () => {
    setIsAudioOn((prev) => {
      const next = !prev
      localStreamRef.current?.getAudioTracks().forEach((t) => {
        t.enabled = next
      })
      return next
    })
  }

  const toggleScreenShare = async () => {
    if (!pcRef.current) return
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true })
        const screenTrack = screenStream.getVideoTracks()[0]
        const sender = pcRef.current.getSenders().find((s) => s.track?.kind === "video")
        if (sender && screenTrack) {
          await sender.replaceTrack(screenTrack)
          if (localVideoRef.current) localVideoRef.current.srcObject = screenStream
          setIsScreenSharing(true)
          screenTrack.onended = async () => {
            const camTrack = localStreamRef.current?.getVideoTracks()[0]
            if (camTrack && sender) await sender.replaceTrack(camTrack)
            if (localVideoRef.current && localStreamRef.current) {
              localVideoRef.current.srcObject = localStreamRef.current
            }
            setIsScreenSharing(false)
          }
        }
      } catch {
        // user cancelled screen share
      }
    } else {
      const camTrack = localStreamRef.current?.getVideoTracks()[0]
      const sender = pcRef.current.getSenders().find((s) => s.track?.kind === "video")
      if (camTrack && sender) await sender.replaceTrack(camTrack)
      if (localVideoRef.current && localStreamRef.current) {
        localVideoRef.current.srcObject = localStreamRef.current
      }
      setIsScreenSharing(false)
    }
  }

  const handleEndCall = async () => {
    setCallStatus("ended")
    localStreamRef.current?.getTracks().forEach((t) => t.stop())
    pcRef.current?.close()
    socketRef.current?.emit("leave-room", appointmentId)
    socketRef.current?.disconnect()

    if (token) {
      await Promise.all([
        fetch(`${API_URL}/consultations/${appointmentId}/end`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => {}),
        fetch(`${API_URL}/queue/end`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ appointmentId }),
        }).catch(() => {}),
      ])
    }

    router.push("/queue")
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return
    const msg: ChatMessage = {
      id: Date.now().toString(),
      sender: "doctor",
      message: newMessage.trim(),
      timestamp: new Date().toISOString(),
      type: "text",
    }
    setChatMessages((prev) => [...prev, msg])
    setNewMessage("")
    socketRef.current?.emit("chat-message", appointmentId, msg)

    if (token) {
      fetch(`${API_URL}/consultations/${appointmentId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: msg.message, type: "text" }),
      }).catch(() => {})
    }
  }

  const handleFileAttach = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setMediaError("Chat attachment must be 2MB or smaller.")
      if (fileInputRef.current) fileInputRef.current.value = ""
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const fileData = String(reader.result || "")
      const msg: ChatMessage = {
        id: Date.now().toString(),
        sender: "doctor",
        message: `Shared file: ${file.name}`,
        timestamp: new Date().toISOString(),
        type: "file",
        fileName: file.name,
        fileData,
      }
      setChatMessages((prev) => [...prev, msg])
      socketRef.current?.emit("chat-message", appointmentId, msg)
      if (token) {
        fetch(`${API_URL}/consultations/${appointmentId}/messages`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            message: msg.message,
            type: "file",
            fileName: file.name,
            fileSize: `${Math.ceil(file.size / 1024)} KB`,
            fileData,
          }),
        }).catch(() => {})
      }
    }
    reader.readAsDataURL(file)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const handleSaveNote = async () => {
    if (!token || !noteContent.trim()) return
    setNoteStatus("")
    const res = await fetch(`${API_URL}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        patientId: consultation?.patientId,
        patientName: consultation?.patientName || "Patient",
        appointmentId,
        category: noteCategory,
        title: `Consultation Note (${new Date().toLocaleDateString("en-IN")})`,
        content: noteContent.trim(),
      }),
    })
    if (res.ok) {
      setNoteContent("")
      setNoteStatus("Note saved to EHR.")
    } else {
      setNoteStatus("Failed to save note.")
    }
  }

  const handleIssuePrescription = async () => {
    if (!token) return
    const validMeds = medications.filter((m) => m.name.trim() && m.dosage.trim())
    if (!diagnosis.trim() || validMeds.length === 0) {
      setRxStatus("Enter diagnosis and at least one medication.")
      return
    }
    setRxStatus("")
    const res = await fetch(`${API_URL}/prescriptions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        patientId: consultation?.patientId,
        patientName: consultation?.patientName || "Patient",
        appointmentId,
        diagnosis: diagnosis.trim(),
        medications: validMeds,
        notes: rxNotes.trim(),
        status: "sent",
      }),
    })
    if (res.ok) {
      setDiagnosis("")
      setRxNotes("")
      setMedications([
        { name: "", dosage: "", frequency: "Twice daily", duration: "5 days", instructions: "After meals" },
      ])
      setRxStatus("E-Prescription issued to patient.")
    } else {
      setRxStatus("Failed to issue prescription.")
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
  }

  if (loadError) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-red-600 font-semibold">{loadError}</p>
        <Button onClick={() => router.push("/queue")}>Back to Queue</Button>
      </div>
    )
  }

  if (!consultation) {
    return <div className="p-8 text-center text-muted-foreground">Loading consultation room...</div>
  }

  if (!consentGiven) {
    return (
      <div className="p-6 max-w-xl mx-auto">
        <Card>
          <CardHeader className="text-center">
            <ShieldCheck className="w-10 h-10 text-primary mx-auto mb-2" />
            <CardTitle>{"Start Teleconsultation"}</CardTitle>
            <CardDescription>
              {`Confirm readiness to begin 1:1 consultation with ${consultation.patientName || "Patient"}`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              {
                "Your camera and microphone will be enabled for this encrypted WebRTC session. Ensure clinical privacy before joining."
              }
            </p>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => router.push("/queue")}>
                {"Cancel"}
              </Button>
              <Button className="flex-1" onClick={handleGiveConsent}>
                {"Join Video Room"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const patientDetails = consultation.patientDetails

  return (
    <div className="p-4 max-w-7xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border rounded-lg p-3">
        <div className="flex items-center gap-3">
          <Badge variant="outline">{consultation.type === "queue" ? "Queue Consult" : "Scheduled"}</Badge>
          <span className="font-semibold">{consultation.patientName || "Patient"}</span>
          <span className="text-sm text-muted-foreground">{`Dr. ${doctor?.name || ""}`}</span>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={callStatus === "connected" ? "default" : "secondary"} className="capitalize">
            {callStatus}
          </Badge>
          <Badge variant="outline" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatDuration(callDuration)}
          </Badge>
        </div>
      </div>

      {mediaError && (
        <div className="rounded border border-yellow-300 bg-yellow-50 px-4 py-2 text-xs text-yellow-800">
          {mediaError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video">
              <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
              {callStatus === "connecting" && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900/75 text-white text-sm">
                  {`Waiting for ${consultation.patientName || "patient"} to join...`}
                </div>
              )}
              <Badge className="absolute top-3 left-3 bg-green-600 text-white">
                <User className="w-3 h-3 mr-1" />
                {consultation.patientName || "Patient"}
              </Badge>
            </div>

            <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                style={{ transform: "scaleX(-1)" }}
              />
              {!isVideoOn && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                  <VideoOff className="w-10 h-10 text-gray-400" />
                </div>
              )}
              <Badge className="absolute top-3 left-3 bg-blue-600 text-white">{"You (Doctor)"}</Badge>
            </div>
          </div>

          <div className="flex justify-center gap-3 bg-white border rounded-lg p-3">
            <Button variant={isVideoOn ? "outline" : "destructive"} onClick={toggleVideo}>
              {isVideoOn ? <Video className="h-4 w-4 mr-2" /> : <VideoOff className="h-4 w-4 mr-2" />}
              {isVideoOn ? "Camera On" : "Camera Off"}
            </Button>
            <Button variant={isAudioOn ? "outline" : "destructive"} onClick={toggleAudio}>
              {isAudioOn ? <Mic className="h-4 w-4 mr-2" /> : <MicOff className="h-4 w-4 mr-2" />}
              {isAudioOn ? "Mic On" : "Muted"}
            </Button>
            <Button variant="outline" onClick={toggleScreenShare}>
              {isScreenSharing ? <ScreenShareOff className="h-4 w-4 mr-2" /> : <ScreenShare className="h-4 w-4 mr-2" />}
              {isScreenSharing ? "Stop Share" : "Share Screen"}
            </Button>
            <Button variant="destructive" onClick={handleEndCall}>
              <PhoneOff className="h-4 w-4 mr-2" />
              {"End Call"}
            </Button>
          </div>
        </div>

        <Card className="flex flex-col">
          <Tabs defaultValue="chat" className="flex-1 flex flex-col">
            <CardHeader className="pb-2">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="chat">{"Chat"}</TabsTrigger>
                <TabsTrigger value="patient">{"Patient"}</TabsTrigger>
                <TabsTrigger value="notes">{"Notes"}</TabsTrigger>
                <TabsTrigger value="rx">{"Rx"}</TabsTrigger>
              </TabsList>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col">
              <TabsContent value="chat" className="flex-1 flex flex-col space-y-3">
                <div className="h-72 overflow-y-auto space-y-2 border rounded p-3 bg-muted/20">
                  {chatMessages.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center pt-4">{"No messages yet."}</p>
                  )}
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender === "doctor" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                          msg.sender === "doctor" ? "bg-primary text-primary-foreground" : "bg-white border"
                        }`}
                      >
                        {msg.type === "file" ? (
                          <div className="flex items-center gap-1.5">
                            <Paperclip className="h-3.5 w-3.5 shrink-0" />
                            {msg.fileData ? (
                              <a
                                href={msg.fileData}
                                download={msg.fileName || "attachment"}
                                className="underline break-all"
                              >
                                {msg.fileName || msg.message}
                              </a>
                            ) : (
                              <span>{msg.fileName || msg.message}</span>
                            )}
                          </div>
                        ) : (
                          <p>{msg.message}</p>
                        )}
                        <span className="text-[10px] opacity-75">
                          {new Date(msg.timestamp).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileAttach}
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    title="Attach file (≤ 2MB)"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type message..."
                    onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  />
                  <Button size="icon" onClick={handleSendMessage}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="patient" className="space-y-3 text-sm">
                <div>
                  <Label className="text-muted-foreground">{"Name"}</Label>
                  <p className="font-medium">{patientDetails?.name || consultation.patientName || "—"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{"Gender / Blood Group"}</Label>
                  <p>{`${patientDetails?.gender || "—"} · ${patientDetails?.bloodGroup || "—"}`}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{"Allergies"}</Label>
                  <p>{patientDetails?.allergies?.length ? patientDetails.allergies.join(", ") : "None reported"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{"Medical History"}</Label>
                  <p>{patientDetails?.history?.length ? patientDetails.history.join(", ") : "None reported"}</p>
                </div>
                <div className="pt-2 border-t">
                  <Label className="text-muted-foreground">{"Uploaded Medical Records"}</Label>
                  {patientRecords.length === 0 ? (
                    <p className="text-xs text-muted-foreground mt-1">{"No records uploaded."}</p>
                  ) : (
                    <div className="space-y-2 mt-2 max-h-40 overflow-y-auto">
                      {patientRecords.map((rec) => (
                        <div key={rec._id} className="flex items-center justify-between border rounded p-2 text-xs">
                          <span className="truncate font-medium pr-2">{rec.title || rec.fileName}</span>
                          {rec.fileData && (
                            <a
                              href={rec.fileData}
                              download={rec.fileName || rec.title}
                              className="text-primary hover:underline shrink-0"
                            >
                              {"Download"}
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="notes" className="space-y-3">
                <div className="space-y-1">
                  <Label>{"Category"}</Label>
                  <select
                    value={noteCategory}
                    onChange={(e) => setNoteCategory(e.target.value)}
                    className="w-full border rounded-md px-3 py-2 text-sm"
                  >
                    <option value="observation">Observation</option>
                    <option value="diagnosis">Diagnosis</option>
                    <option value="treatment">Treatment</option>
                    <option value="follow-up">Follow-up</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>{"Clinical Note"}</Label>
                  <Textarea
                    rows={5}
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="Record observations..."
                  />
                </div>
                {noteStatus && <p className="text-xs text-blue-700">{noteStatus}</p>}
                <Button className="w-full" onClick={handleSaveNote}>
                  {"Save Note"}
                </Button>
              </TabsContent>

              <TabsContent value="rx" className="space-y-3">
                <div className="space-y-1">
                  <Label>{"Diagnosis"}</Label>
                  <Input
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    placeholder="e.g., Viral Fever"
                  />
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {medications.map((med, i) => (
                    <div key={i} className="border rounded p-2 space-y-1">
                      <div className="flex gap-1">
                        <Input
                          placeholder="Medicine"
                          value={med.name}
                          onChange={(e) =>
                            setMedications((prev) =>
                              prev.map((m, idx) => (idx === i ? { ...m, name: e.target.value } : m)),
                            )
                          }
                        />
                        <Input
                          placeholder="Dosage"
                          value={med.dosage}
                          onChange={(e) =>
                            setMedications((prev) =>
                              prev.map((m, idx) => (idx === i ? { ...m, dosage: e.target.value } : m)),
                            )
                          }
                        />
                        {medications.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => setMedications((prev) => prev.filter((_, idx) => idx !== i))}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Input
                          placeholder="Frequency"
                          value={med.frequency}
                          onChange={(e) =>
                            setMedications((prev) =>
                              prev.map((m, idx) => (idx === i ? { ...m, frequency: e.target.value } : m)),
                            )
                          }
                        />
                        <Input
                          placeholder="Duration"
                          value={med.duration}
                          onChange={(e) =>
                            setMedications((prev) =>
                              prev.map((m, idx) => (idx === i ? { ...m, duration: e.target.value } : m)),
                            )
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setMedications((prev) => [
                      ...prev,
                      { name: "", dosage: "", frequency: "Twice daily", duration: "5 days", instructions: "After meals" },
                    ])
                  }
                >
                  <Plus className="h-3 w-3 mr-1" />
                  {"Add Medicine"}
                </Button>
                <Input
                  placeholder="Instructions / Notes"
                  value={rxNotes}
                  onChange={(e) => setRxNotes(e.target.value)}
                />
                {rxStatus && <p className="text-xs text-blue-700">{rxStatus}</p>}
                <Button className="w-full" onClick={handleIssuePrescription}>
                  {"Issue E-Prescription"}
                </Button>
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>
      </div>
    </div>
  )
}

export default function ConsultationPage() {
  return (
    <ProtectedRoute>
      <ConsultationContent />
    </ProtectedRoute>
  )
}
