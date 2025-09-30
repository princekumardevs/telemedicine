"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { GovernmentHeader } from "@/components/ui/government-header"
import { AuthGuard } from "@/components/auth/auth-guard"
import { Video, VideoOff, Mic, MicOff, Phone, MessageCircle, Send, Upload, Clock, User } from "lucide-react"
import { useRouter } from "next/navigation"
// --- socket.io-client import ---
import { io, Socket } from "socket.io-client"

interface ConsultationData {
  appointmentId: string
  doctorId: string
  doctorName: string
  startTime: string
  type: "queue" | "scheduled"
}

interface ChatMessage {
  id: string
  sender: "patient" | "doctor"
  message: string
  timestamp: string
  type: "text" | "file"
  fileName?: string
}

const SIGNALING_SERVER_URL = "http://localhost:4000"; // or your LAN IP

export default function ConsultationPage({ params }: { params: { appointmentId: string } }) {
  const [consultationData, setConsultationData] = useState<ConsultationData | null>(null)
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [callDuration, setCallDuration] = useState(0)
  const [callStatus, setCallStatus] = useState<"connecting" | "connected" | "ended">("connecting")

  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  // WebRTC/Socket refs
  const socketRef = useRef<Socket | null>(null)
  const pcRef = useRef<RTCPeerConnection | null>(null)
  const [isCaller, setIsCaller] = useState(false)

   // --- Fetch consultation data from backend ---
  useEffect(() => {
    const fetchConsultation = async () => {
      try {
        const res = await fetch(`http://localhost:3001/api/consultations/${params.appointmentId}`)
        if (res.ok) {
          const data = await res.json()
          setConsultationData(data)
        } else {
          router.push("/dashboard")
        }
      } catch (e) {
        router.push("/dashboard")
      }
    }
    fetchConsultation()
  }, [params.appointmentId, router])

  // --- WebRTC signaling & media setup ---
  useEffect(() => {
    if (!consultationData) return

    socketRef.current = io(SIGNALING_SERVER_URL)
    const roomId = consultationData.appointmentId
    socketRef.current.emit("join-room", roomId)

    socketRef.current.on("user-joined", async () => {
      setIsCaller(true)
    })

    socketRef.current.on("offer", async (offer) => {
      if (!pcRef.current) return
      await pcRef.current.setRemoteDescription(new RTCSessionDescription(offer))
      const answer = await pcRef.current.createAnswer()
      await pcRef.current.setLocalDescription(answer)
      socketRef.current?.emit("answer", roomId, answer)
      setCallStatus("connected")
    })

    socketRef.current.on("answer", async (answer) => {
      if (!pcRef.current) return
      await pcRef.current.setRemoteDescription(new RTCSessionDescription(answer))
      setCallStatus("connected")
    })

    socketRef.current.on("candidate", async (candidate) => {
      try {
        await pcRef.current?.addIceCandidate(new RTCIceCandidate(candidate))
      } catch (err) {
        // ignore
      }
    })

    // Start call timer
    const timer = setInterval(() => {
      setCallDuration((prev) => prev + 1)
    }, 1000)

    // Setup local media and peer connection
    const startMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        if (localVideoRef.current) localVideoRef.current.srcObject = stream

        pcRef.current = new RTCPeerConnection({
          iceServers: [
            { urls: "stun:stun.l.google.com:19302" },
          ],
        })

        // Add local stream tracks to PeerConnection
        stream.getTracks().forEach(track => pcRef.current?.addTrack(track, stream))

        pcRef.current.onicecandidate = (event) => {
          if (event.candidate) {
            socketRef.current?.emit("candidate", roomId, event.candidate)
          }
        }

        pcRef.current.ontrack = (event) => {
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = event.streams[0]
          }
        }

        // If this client is the caller, create and send offer
        if (isCaller) {
          const offer = await pcRef.current.createOffer()
          await pcRef.current.setLocalDescription(offer)
          socketRef.current?.emit("offer", roomId, offer)
        }
      } catch (error) {
        console.error("Error accessing media devices:", error)
      }
    }

    startMedia()

    return () => {
      clearInterval(timer)
      cleanupWebRTC()
      socketRef.current?.disconnect()
      pcRef.current?.close()
    }
    // eslint-disable-next-line
  }, [consultationData, isCaller])

  // --- Helper functions ---
  const cleanupWebRTC = () => {
    if (localVideoRef.current?.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream
      stream.getTracks().forEach((track) => track.stop())
      localVideoRef.current.srcObject = null
    }
    if (remoteVideoRef.current?.srcObject) {
      const stream = remoteVideoRef.current.srcObject as MediaStream
      stream.getTracks().forEach((track) => track.stop())
      remoteVideoRef.current.srcObject = null
    }
    pcRef.current?.close()
  }

  const toggleVideo = () => {
    setIsVideoEnabled((prev) => {
      const enabled = !prev
      if (localVideoRef.current?.srcObject) {
        const stream = localVideoRef.current.srcObject as MediaStream
        const videoTrack = stream.getVideoTracks()[0]
        if (videoTrack) {
          videoTrack.enabled = enabled
        }
      }
      return enabled
    })
  }

  const toggleAudio = () => {
    setIsAudioEnabled((prev) => {
      const enabled = !prev
      if (localVideoRef.current?.srcObject) {
        const stream = localVideoRef.current.srcObject as MediaStream
        const audioTrack = stream.getAudioTracks()[0]
        if (audioTrack) {
          audioTrack.enabled = enabled
        }
      }
      return enabled
    })
  }

  const endCall = () => {
    setCallStatus("ended")
    cleanupWebRTC()

    // Save consultation record
    const consultationRecord = {
      id: params.appointmentId,
      doctorName: consultationData?.doctorName,
      date: new Date().toISOString().split("T")[0],
      duration: formatDuration(callDuration),
      type: consultationData?.type,
      status: "completed",
    }

    const existingRecords = JSON.parse(localStorage.getItem("consultationHistory") || "[]")
    existingRecords.push(consultationRecord)
    localStorage.setItem("consultationHistory", JSON.stringify(existingRecords))

    // Clean up current consultation
    localStorage.removeItem("currentConsultation")
    localStorage.removeItem("currentQueue")

    // Redirect to dashboard
    setTimeout(() => {
      router.push("/dashboard?success=consultation-completed")
    }, 2000)
  }

  const sendMessage = () => {
    if (newMessage.trim()) {
      const message: ChatMessage = {
        id: Date.now().toString(),
        sender: "patient",
        message: newMessage.trim(),
        timestamp: new Date().toISOString(),
        type: "text",
      }

      setChatMessages((prev) => [...prev, message])
      setNewMessage("")

      // Simulate doctor response after 2 seconds
      setTimeout(() => {
        const responses = [
          "I understand. Can you tell me more about that?",
          "That's helpful information. Any other symptoms?",
          "I see. Let me check your medical history.",
          "Thank you for sharing that. I'll make a note.",
          "Based on what you've told me, I recommend...",
        ]

        const doctorResponse: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: "doctor",
          message: responses[Math.floor(Math.random() * responses.length)],
          timestamp: new Date().toISOString(),
          type: "text",
        }

        setChatMessages((prev) => [...prev, doctorResponse])
      }, 2000)
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const message: ChatMessage = {
        id: Date.now().toString(),
        sender: "patient",
        message: `Uploaded: ${file.name}`,
        timestamp: new Date().toISOString(),
        type: "file",
        fileName: file.name,
      }

      setChatMessages((prev) => [...prev, message])

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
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
                    Your consultation with {consultationData.doctorName} has ended successfully.
                  </p>
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 mb-6">
                    <p className="text-sm text-blue-700">
                      <strong>Duration:</strong> {formatDuration(callDuration)}
                    </p>
                  </div>
                  <p className="text-sm text-gray-600">
                    You'll be redirected to your dashboard shortly. Your consultation record and any prescriptions will
                    be available in your medical records.
                  </p>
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
          <div className="grid lg:grid-cols-4 gap-4 h-[calc(100vh-120px)]">
            {/* Main Video Area */}
            <div className="lg:col-span-3 space-y-4  flex justify-center gap-4">
              {/* Doctor's Video */}
              <Card className="border-2 border-gray-700 bg-gray-800 h-2/3">
                <CardContent className="p-4 h-full">
                  <div className="relative h-full bg-gray-900 rounded-lg overflow-hidden">
                    {callStatus === "connecting" ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center text-white">
                          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                          <p className="text-lg">Connecting to {consultationData.doctorName}...</p>
                          <p className="text-sm text-gray-400 mt-2">Please wait while we establish the connection</p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <video
                          ref={remoteVideoRef}
                          autoPlay
                          playsInline
                          className="w-full h-full object-cover"
                          style={{ transform: "scaleX(-1)" }}
                        />
                        <div className="absolute top-4 left-4">
                          <Badge className="bg-green-600 text-white">
                            <User className="w-3 h-3 mr-1" />
                            {consultationData.doctorName}
                          </Badge>
                        </div>
                      </>
                    )}

                    {/* Call Duration */}
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-gray-800 text-white">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatDuration(callDuration)}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Patient's Video (Picture-in-Picture) */}
              <Card className="border-2 border-gray-700 bg-gray-800 h-2/3">
                <CardContent className="p-4 h-full">
                  <div className="relative h-full bg-gray-900 rounded-lg overflow-hidden">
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

            {/* Chat Panel */}
            <div className="lg:col-span-1">
              <Card className="border-2 border-gray-700 bg-gray-800 h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-white flex items-center">
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Chat
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 h-full flex flex-col">
                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto space-y-3 mb-4">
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
                              <Upload className="w-4 h-4" />
                              <span>{message.fileName}</span>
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

                  {/* Message Input */}
                  <div className="space-y-2">
                    <div className="flex space-x-2">
                      <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 bg-gray-700 border-gray-600 text-white"
                        onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                      />
                      <Button onClick={sendMessage} size="sm" className="bg-orange-500 hover:bg-orange-600">
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex space-x-2">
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
                        className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Upload File
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Control Bar */}
          <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2">
            <Card className="border-2 border-gray-700 bg-gray-800">
              <CardContent className="p-4">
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