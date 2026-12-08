"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { GovernmentHeader } from "@/components/ui/government-header"
import { AuthGuard } from "@/components/auth/auth-guard"
import { Video, VideoOff, Mic, MicOff, Phone, MessageCircle, Send, Upload, Clock, User, ShieldCheck } from "lucide-react"
import { useRouter } from "next/navigation"
import { io, Socket } from "socket.io-client"
import { API_BASE_URL, SOCKET_URL, getIceServers } from "@/lib/api"

interface ConsultationData {
  appointmentId: string
  doctorId?: string
  doctorName?: string
  patientId?: string
  patientName?: string
  startTime: string
  type?: "queue" | "scheduled"
  messages?: Array<{
    _id?: string
    senderRole: "DOCTOR" | "PATIENT"
    senderName?: string
    message: string
    type?: "text" | "file"
    fileName?: string
    fileData?: string
    timestamp: string
  }>
}

interface ChatMessage {
  id: string
  sender: "patient" | "doctor"
  message: string
  timestamp: string
  type: "text" | "file"
  fileName?: string
  fileData?: string
}

export default function ConsultationPage({ params }: { params: { appointmentId: string } }) {
  const [consultationData, setConsultationData] = useState<ConsultationData | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [consentGiven, setConsentGiven] = useState(false)
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [callDuration, setCallDuration] = useState(0)
  const [callStatus, setCallStatus] = useState<"connecting" | "connected" | "ended">("connecting")
  const [mediaError, setMediaError] = useState<string | null>(null)

  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const socketRef = useRef<Socket | null>(null)
  const pcRef = useRef<RTCPeerConnection | null>(null)
  const localStreamRef = useRef<MediaStream | null>(null)
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([])

  useEffect(() => {
    const fetchConsultation = async () => {
      const token = localStorage.getItem("authToken")
      try {
        const res = await fetch(`${API_BASE_URL}/consultations/${params.appointmentId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
        if (res.ok) {
          const data = await res.json()
          setConsultationData(data)
          if (Array.isArray(data.messages)) {
            setChatMessages(
              data.messages.map((m: any, idx: number) => ({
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
        } else {
          setLoadError("Consultation room not found or unauthorized.")
        }
      } catch {
        setLoadError("Failed to connect to consultation server.")
      }
    }
    fetchConsultation()
  }, [params.appointmentId])

  useEffect(() => {
    if (!consultationData || !consentGiven) return

    let isMounted = true
    const roomId = consultationData.appointmentId
    const timer = setInterval(() => {
      setCallDuration((prev) => prev + 1)
    }, 1000)

    const flushPendingCandidates = async () => {
      const pc = pcRef.current
      if (!pc || !pc.remoteDescription) return
      while (pendingCandidatesRef.current.length > 0) {
        const candidate = pendingCandidatesRef.current.shift()
        if (candidate) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(candidate))
          } catch {
            // ignore stale ICE candidate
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
        if (pc.connectionState === "connected") {
          setCallStatus("connected")
        }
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
        setMediaError("Camera/microphone access unavailable. Chat remains active.")
      }

      const token = localStorage.getItem("authToken")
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
  }, [consultationData, consentGiven])

  const handleGiveConsent = async () => {
    setConsentGiven(true)
    const token = localStorage.getItem("authToken")
    if (token) {
      fetch(`${API_BASE_URL}/consultations/${params.appointmentId}/consent`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {})
    }
  }

  const toggleVideo = () => {
    setIsVideoEnabled((prev) => {
      const enabled = !prev
      localStreamRef.current?.getVideoTracks().forEach((track) => {
        track.enabled = enabled
      })
      return enabled
    })
  }

  const toggleAudio = () => {
    setIsAudioEnabled((prev) => {
      const enabled = !prev
      localStreamRef.current?.getAudioTracks().forEach((track) => {
        track.enabled = enabled
      })
      return enabled
    })
  }

  const endCall = async () => {
    setCallStatus("ended")
    localStreamRef.current?.getTracks().forEach((t) => t.stop())
    pcRef.current?.close()
    socketRef.current?.emit("leave-room", params.appointmentId)
    socketRef.current?.disconnect()

    const token = localStorage.getItem("authToken")
    if (token) {
      await fetch(`${API_BASE_URL}/consultations/${params.appointmentId}/end`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {})
    }

    const consultationRecord = {
      id: params.appointmentId,
      doctorId: consultationData?.doctorId,
      doctorName: consultationData?.doctorName || "Doctor",
      date: new Date().toISOString().split("T")[0],
      duration: formatDuration(callDuration),
      type: consultationData?.type || "scheduled",
      status: "completed",
    }

    const existingRecords = JSON.parse(localStorage.getItem("consultationHistory") || "[]")
    existingRecords.push(consultationRecord)
    localStorage.setItem("consultationHistory", JSON.stringify(existingRecords))
    localStorage.removeItem("currentConsultation")
    localStorage.removeItem("currentQueue")

    setTimeout(() => {
      router.push("/dashboard?success=consultation-completed")
    }, 1500)
  }

  const sendMessage = async () => {
    if (!newMessage.trim()) return
    const msg: ChatMessage = {
      id: Date.now().toString(),
      sender: "patient",
      message: newMessage.trim(),
      timestamp: new Date().toISOString(),
      type: "text",
    }
    setChatMessages((prev) => [...prev, msg])
    setNewMessage("")
    socketRef.current?.emit("chat-message", params.appointmentId, msg)

    const token = localStorage.getItem("authToken")
    if (token) {
      fetch(`${API_BASE_URL}/consultations/${params.appointmentId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: msg.message, type: "text" }),
      }).catch(() => {})
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setMediaError("Chat attachment must be 2MB or smaller. Use Medical Records for larger files.")
      if (fileInputRef.current) fileInputRef.current.value = ""
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const fileData = String(reader.result || "")
      const msg: ChatMessage = {
        id: Date.now().toString(),
        sender: "patient",
        message: `Shared file: ${file.name}`,
        timestamp: new Date().toISOString(),
        type: "file",
        fileName: file.name,
        fileData,
      }
      setChatMessages((prev) => [...prev, msg])
      socketRef.current?.emit("chat-message", params.appointmentId, msg)

      const token = localStorage.getItem("authToken")
      if (token) {
        fetch(`${API_BASE_URL}/consultations/${params.appointmentId}/messages`, {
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

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  if (loadError) {
    return (
      <AuthGuard>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-blue-50 p-4">
          <div className="text-center space-y-4">
            <p className="text-red-600 font-semibold">{loadError}</p>
            <Button onClick={() => router.push("/dashboard")}>Back to Dashboard</Button>
          </div>
        </div>
      </AuthGuard>
    )
  }

  if (!consultationData) {
    return (
      <AuthGuard>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-blue-50">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading consultation...</p>
          </div>
        </div>
      </AuthGuard>
    )
  }

  if (!consentGiven) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-gradient-to-b from-white to-blue-50">
          <GovernmentHeader />
          <div className="container mx-auto px-4 py-12 max-w-xl">
            <Card className="border-2 border-blue-100 shadow-lg">
              <CardHeader className="text-center">
                <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <ShieldCheck className="w-7 h-7 text-blue-700" />
                </div>
                <CardTitle className="text-blue-900">Telemedicine Consultation Consent</CardTitle>
                <CardDescription>
                  Before joining your video call with {consultationData.doctorName || "the doctor"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-gray-700">
                <p>
                  By proceeding, you consent to a secure 1:1 teleconsultation and allow access to your camera and
                  microphone for medical evaluation. For life-threatening emergencies, please call <strong>108</strong>.
                </p>
                <div className="flex gap-3 pt-2">
                  <Button variant="outline" className="flex-1" onClick={() => router.push("/dashboard")}>
                    Cancel
                  </Button>
                  <Button className="flex-1 bg-orange-500 hover:bg-orange-600 text-white" onClick={handleGiveConsent}>
                    I Consent & Join Call
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </AuthGuard>
    )
  }

  if (callStatus === "ended") {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-gradient-to-b from-white to-blue-50">
          <GovernmentHeader />
          <div className="container mx-auto px-4 py-8">
            <div className="max-w-2xl mx-auto text-center">
              <Card className="border-2 border-green-100">
                <CardContent className="p-8">
                  <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Phone className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-blue-900 mb-4">Consultation Completed</h2>
                  <p className="text-gray-600 mb-6">
                    Your consultation with {consultationData.doctorName || "Doctor"} has ended.
                  </p>
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 mb-6">
                    <p className="text-sm text-blue-700">
                      <strong>Duration:</strong> {formatDuration(callDuration)}
                    </p>
                  </div>
                  <p className="text-sm text-gray-600">Redirecting to your dashboard...</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </AuthGuard>
    )
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-900">
        <GovernmentHeader />

        <div className="container mx-auto px-4 py-4">
          {mediaError && (
            <div className="mb-3 rounded bg-yellow-900/60 border border-yellow-600 px-4 py-2 text-xs text-yellow-200">
              {mediaError}
            </div>
          )}

          <div className="grid lg:grid-cols-4 gap-4 h-[calc(100vh-140px)]">
            <div className="lg:col-span-3 grid md:grid-cols-2 gap-4">
              <Card className="border-2 border-gray-700 bg-gray-800">
                <CardContent className="p-4 h-full">
                  <div className="relative h-full min-h-[300px] bg-gray-900 rounded-lg overflow-hidden">
                    <video
                      ref={remoteVideoRef}
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                    />
                    {callStatus === "connecting" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80">
                        <div className="text-center text-white">
                          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                          <p className="text-base">Waiting for {consultationData.doctorName || "Doctor"}...</p>
                        </div>
                      </div>
                    )}
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-green-600 text-white">
                        <User className="w-3 h-3 mr-1" />
                        {consultationData.doctorName || "Doctor"}
                      </Badge>
                    </div>
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-gray-800 text-white">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatDuration(callDuration)}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 border-gray-700 bg-gray-800">
                <CardContent className="p-4 h-full">
                  <div className="relative h-full min-h-[300px] bg-gray-900 rounded-lg overflow-hidden">
                    <video
                      ref={localVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                      style={{ transform: "scaleX(-1)" }}
                    />
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-blue-600 text-white">
                        <User className="w-3 h-3 mr-1" />
                        You
                      </Badge>
                    </div>
                    {!isVideoEnabled && (
                      <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                        <VideoOff className="w-12 h-12 text-gray-400" />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <Card className="border-2 border-gray-700 bg-gray-800 h-full flex flex-col">
                <CardHeader className="pb-3">
                  <CardTitle className="text-white flex items-center">
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Chat
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 flex-1 flex flex-col overflow-hidden">
                  <div className="flex-1 overflow-y-auto space-y-3 mb-4">
                    {chatMessages.length === 0 && (
                      <p className="text-xs text-gray-400 text-center pt-4">No messages yet.</p>
                    )}
                    {chatMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender === "patient" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                            message.sender === "patient" ? "bg-orange-500 text-white" : "bg-gray-700 text-gray-100"
                          }`}
                        >
                          {message.type === "file" ? (
                            <div className="flex items-center space-x-2">
                              <Upload className="w-4 h-4 shrink-0" />
                              {message.fileData ? (
                                <a
                                  href={message.fileData}
                                  download={message.fileName || "attachment"}
                                  className="underline break-all"
                                >
                                  {message.fileName || message.message}
                                </a>
                              ) : (
                                <span>{message.fileName || message.message}</span>
                              )}
                            </div>
                          ) : (
                            <p>{message.message}</p>
                          )}
                          <p className="text-xs opacity-75 mt-1">
                            {new Date(message.timestamp).toLocaleTimeString("en-IN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <div className="flex space-x-2">
                      <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 bg-gray-700 border-gray-600 text-white"
                        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                      />
                      <Button onClick={sendMessage} size="sm" className="bg-orange-500 hover:bg-orange-600">
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        onChange={handleFileUpload}
                        className="hidden"
                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      />
                      <Button
                        onClick={() => fileInputRef.current?.click()}
                        variant="outline"
                        size="sm"
                        className="w-full border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Attach File (≤ 2MB)
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2">
            <Card className="border-2 border-gray-700 bg-gray-800">
              <CardContent className="p-3">
                <div className="flex items-center space-x-4">
                  <Button
                    onClick={toggleVideo}
                    variant={isVideoEnabled ? "default" : "destructive"}
                    size="lg"
                    className={isVideoEnabled ? "bg-gray-600 hover:bg-gray-700" : ""}
                  >
                    {isVideoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                  </Button>

                  <Button
                    onClick={toggleAudio}
                    variant={isAudioEnabled ? "default" : "destructive"}
                    size="lg"
                    className={isAudioEnabled ? "bg-gray-600 hover:bg-gray-700" : ""}
                  >
                    {isAudioEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                  </Button>

                  <Button onClick={endCall} variant="destructive" size="lg" className="bg-red-600 hover:bg-red-700">
                    <Phone className="w-5 h-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
