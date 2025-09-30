"use client"
import { useState, useEffect, useRef } from "react"
import { useParams } from "next/navigation"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  FileText,
  User,
  Clock,
  AlertCircle,
  Send,
  Paperclip,
  Maximize2,
  Minimize2,
  Settings,
  ScreenShare,
  ScreenShareOff,
  CameraOff,
} from "lucide-react"

interface Patient {
  id: string
  name: string
  age: number
  gender: string
  phone: string
  email?: string
  reason: string
  symptoms: string[]
  medicalHistory: string[]
  currentMedications: string[]
  allergies: string[]
  vitalSigns: {
    bloodPressure?: string
    temperature?: string
    heartRate?: string
    weight?: string
  }
}

interface ChatMessage {
  id: string
  sender: "doctor" | "patient"
  message: string
  timestamp: Date
  type: "text" | "file"
  fileName?: string
  fileSize?: string
}

interface ConsultationNote {
  id: string
  timestamp: Date
  note: string
  category: "observation" | "diagnosis" | "treatment" | "follow-up"
}

const mockPatient: Patient = {
  id: "1",
  name: "Rajesh Kumar",
  age: 45,
  gender: "Male",
  phone: "9876543210",
  email: "rajesh.kumar@email.com",
  reason: "Regular checkup and blood pressure monitoring",
  symptoms: ["High BP", "Headache", "Dizziness"],
  medicalHistory: ["Hypertension", "Diabetes Type 2"],
  currentMedications: ["Metformin", "Amlodipine"],
  allergies: ["Penicillin"],
  vitalSigns: {
    bloodPressure: "140/90",
    temperature: "98.6°F",
    heartRate: "78 bpm",
    weight: "75 kg",
  },
}

const mockChatMessages: ChatMessage[] = [
  {
    id: "1",
    sender: "patient",
    message: "Hello Doctor, I'm ready for the consultation",
    timestamp: new Date(Date.now() - 300000),
    type: "text",
  },
  {
    id: "2",
    sender: "doctor",
    message: "Hello Mr. Kumar, I can see you clearly. How are you feeling today?",
    timestamp: new Date(Date.now() - 240000),
    type: "text",
  },
  {
    id: "3",
    sender: "patient",
    message: "I've been having headaches and my BP seems high",
    timestamp: new Date(Date.now() - 180000),
    type: "text",
  },
]

function ConsultationContent() {
  const params = useParams()
  const appointmentId = params.appointmentId as string

  // Video/Audio states
  const [isVideoOn, setIsVideoOn] = useState(true)
  const [isAudioOn, setIsAudioOn] = useState(true)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [isCallActive, setIsCallActive] = useState(true)
  const [callDuration, setCallDuration] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Chat states
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(mockChatMessages)
  const [newMessage, setNewMessage] = useState("")
  const [unreadCount, setUnreadCount] = useState(0)

  // Notes states
  const [consultationNotes, setConsultationNotes] = useState<ConsultationNote[]>([])
  const [newNote, setNewNote] = useState("")
  const [noteCategory, setNoteCategory] = useState<"observation" | "diagnosis" | "treatment" | "follow-up">(
    "observation",
  )

  // Patient data
  const [patient] = useState<Patient>(mockPatient)

  // Refs
  const doctorVideoRef = useRef<HTMLVideoElement>(null)
  const patientVideoRef = useRef<HTMLVideoElement>(null)
  const chatScrollRef = useRef<HTMLDivElement>(null)

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setCallDuration((prev) => prev + 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // Auto-scroll chat
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight
    }
  }, [chatMessages])

  // Mock WebRTC setup
  useEffect(() => {
    // In a real implementation, this would initialize WebRTC
    if (doctorVideoRef.current) {
      // Mock video stream
      doctorVideoRef.current.src = "/doctor-video-feed.jpg"
    }
    if (patientVideoRef.current) {
      patientVideoRef.current.src = "/patient-video-feed.jpg"
    }
  }, [])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const message: ChatMessage = {
        id: Date.now().toString(),
        sender: "doctor",
        message: newMessage,
        timestamp: new Date(),
        type: "text",
      }
      setChatMessages((prev) => [...prev, message])
      setNewMessage("")
    }
  }

  const handleAddNote = () => {
    if (newNote.trim()) {
      const note: ConsultationNote = {
        id: Date.now().toString(),
        timestamp: new Date(),
        note: newNote,
        category: noteCategory,
      }
      setConsultationNotes((prev) => [...prev, note])
      setNewNote("")
    }
  }

  const handleEndCall = () => {
    setIsCallActive(false)
    // Navigate back to queue or dashboard
    window.location.href = "/queue"
  }

  const toggleVideo = () => {
    setIsVideoOn(!isVideoOn)
    // In real implementation, this would control the video stream
  }

  const toggleAudio = () => {
    setIsAudioOn(!isAudioOn)
    // In real implementation, this would control the audio stream
  }

  const toggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing)
    // In real implementation, this would start/stop screen sharing
  }

  return (
    <div className="h-screen bg-gray-900 text-white overflow-hidden">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="font-medium">{"Consultation Active"}</span>
            </div>
            <Separator orientation="vertical" className="h-6" />
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span className="font-mono">{formatDuration(callDuration)}</span>
            </div>
            <Separator orientation="vertical" className="h-6" />
            <div>
              <span className="font-medium">{patient.name}</span>
              <span className="text-gray-400 ml-2">({patient.age} years)</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" onClick={() => setIsFullscreen(!isFullscreen)}>
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
            <Button variant="destructive" onClick={handleEndCall}>
              <PhoneOff className="h-4 w-4 mr-2" />
              {"End Call"}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Main Video Area */}
        <div className="flex-1 relative bg-black">
          {/* Patient Video (Main) */}
          <div className="w-full h-full relative">
            <video ref={patientVideoRef} className="w-full h-full object-cover" autoPlay muted />
            <div className="absolute bottom-4 left-4 bg-black/50 px-3 py-1 rounded">
              <span className="text-sm font-medium">{patient.name}</span>
            </div>
            {!isVideoOn && (
              <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                <div className="text-center">
                  <CameraOff className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-400">{"Patient video is off"}</p>
                </div>
              </div>
            )}
          </div>

          {/* Doctor Video (Picture-in-Picture) */}
          <div className="absolute top-4 right-4 w-64 h-48 bg-gray-800 rounded-lg overflow-hidden border-2 border-gray-600">
            <video ref={doctorVideoRef} className="w-full h-full object-cover" autoPlay muted />
            <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-xs">{"You"}</div>
            {!isVideoOn && (
              <div className="absolute inset-0 bg-gray-700 flex items-center justify-center">
                <User className="h-8 w-8 text-gray-400" />
              </div>
            )}
          </div>

          {/* Video Controls */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
            <div className="flex items-center space-x-4 bg-black/70 px-6 py-3 rounded-full">
              <Button
                variant={isAudioOn ? "secondary" : "destructive"}
                size="sm"
                onClick={toggleAudio}
                className="rounded-full w-12 h-12"
              >
                {isAudioOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
              </Button>
              <Button
                variant={isVideoOn ? "secondary" : "destructive"}
                size="sm"
                onClick={toggleVideo}
                className="rounded-full w-12 h-12"
              >
                {isVideoOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
              </Button>
              <Button
                variant={isScreenSharing ? "default" : "secondary"}
                size="sm"
                onClick={toggleScreenShare}
                className="rounded-full w-12 h-12"
              >
                {isScreenSharing ? <ScreenShareOff className="h-5 w-5" /> : <ScreenShare className="h-5 w-5" />}
              </Button>
              <Button variant="destructive" size="sm" onClick={handleEndCall} className="rounded-full w-12 h-12">
                <PhoneOff className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="w-96 bg-white text-black border-l border-gray-200 flex flex-col">
          <Tabs defaultValue="chat" className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-3 bg-gray-100">
              <TabsTrigger value="chat" className="relative">
                {"Chat"}
                {unreadCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
                    {unreadCount}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="patient">{"Patient"}</TabsTrigger>
              <TabsTrigger value="notes">{"Notes"}</TabsTrigger>
            </TabsList>

            {/* Chat Tab */}
            <TabsContent value="chat" className="flex-1 flex flex-col p-0">
              <div className="flex-1 flex flex-col">
                <ScrollArea className="flex-1 p-4" ref={chatScrollRef}>
                  <div className="space-y-4">
                    {chatMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender === "doctor" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] p-3 rounded-lg ${
                            message.sender === "doctor"
                              ? "bg-primary text-primary-foreground"
                              : "bg-gray-100 text-gray-900"
                          }`}
                        >
                          <p className="text-sm">{message.message}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {message.timestamp.toLocaleTimeString("en-IN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                <div className="p-4 border-t">
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Type a message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                      className="flex-1"
                    />
                    <Button size="sm" onClick={handleSendMessage}>
                      <Send className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline">
                      <Paperclip className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Patient Tab */}
            <TabsContent value="patient" className="flex-1 p-4 overflow-y-auto">
              <div className="space-y-6">
                {/* Patient Info */}
                <div>
                  <h3 className="font-semibold text-lg mb-3">{patient.name}</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{"Age:"}</span>
                      <span>{patient.age} years</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{"Gender:"}</span>
                      <span>{patient.gender}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{"Phone:"}</span>
                      <span>{patient.phone}</span>
                    </div>
                    {patient.email && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{"Email:"}</span>
                        <span className="text-xs">{patient.email}</span>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Chief Complaint */}
                <div>
                  <Label className="font-medium">{"Chief Complaint"}</Label>
                  <p className="text-sm mt-1 p-3 bg-gray-50 rounded">{patient.reason}</p>
                </div>

                {/* Symptoms */}
                {patient.symptoms.length > 0 && (
                  <div>
                    <Label className="font-medium">{"Current Symptoms"}</Label>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {patient.symptoms.map((symptom, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {symptom}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Vital Signs */}
                <div>
                  <Label className="font-medium">{"Vital Signs"}</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                    {patient.vitalSigns.bloodPressure && (
                      <div className="p-2 bg-gray-50 rounded">
                        <div className="text-muted-foreground text-xs">{"Blood Pressure"}</div>
                        <div className="font-medium">{patient.vitalSigns.bloodPressure}</div>
                      </div>
                    )}
                    {patient.vitalSigns.temperature && (
                      <div className="p-2 bg-gray-50 rounded">
                        <div className="text-muted-foreground text-xs">{"Temperature"}</div>
                        <div className="font-medium">{patient.vitalSigns.temperature}</div>
                      </div>
                    )}
                    {patient.vitalSigns.heartRate && (
                      <div className="p-2 bg-gray-50 rounded">
                        <div className="text-muted-foreground text-xs">{"Heart Rate"}</div>
                        <div className="font-medium">{patient.vitalSigns.heartRate}</div>
                      </div>
                    )}
                    {patient.vitalSigns.weight && (
                      <div className="p-2 bg-gray-50 rounded">
                        <div className="text-muted-foreground text-xs">{"Weight"}</div>
                        <div className="font-medium">{patient.vitalSigns.weight}</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Medical History */}
                {patient.medicalHistory.length > 0 && (
                  <div>
                    <Label className="font-medium">{"Medical History"}</Label>
                    <ul className="text-sm mt-2 space-y-1">
                      {patient.medicalHistory.map((condition, index) => (
                        <li key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                          <div className="w-1 h-1 bg-muted-foreground rounded-full"></div>
                          {condition}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Current Medications */}
                {patient.currentMedications.length > 0 && (
                  <div>
                    <Label className="font-medium">{"Current Medications"}</Label>
                    <ul className="text-sm mt-2 space-y-1">
                      {patient.currentMedications.map((medication, index) => (
                        <li key={index} className="flex items-center gap-2 p-2 bg-blue-50 rounded">
                          <div className="w-1 h-1 bg-blue-500 rounded-full"></div>
                          {medication}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Allergies */}
                {patient.allergies.length > 0 && (
                  <div>
                    <Label className="font-medium text-red-600">{"Allergies"}</Label>
                    <ul className="text-sm mt-2 space-y-1">
                      {patient.allergies.map((allergy, index) => (
                        <li key={index} className="flex items-center gap-2 p-2 bg-red-50 rounded text-red-700">
                          <AlertCircle className="w-3 h-3" />
                          {allergy}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Notes Tab */}
            <TabsContent value="notes" className="flex-1 flex flex-col p-4">
              <div className="flex-1 flex flex-col">
                <div className="mb-4">
                  <Label className="font-medium">{"Add Consultation Note"}</Label>
                  <div className="space-y-2 mt-2">
                    <select
                      value={noteCategory}
                      onChange={(e) => setNoteCategory(e.target.value as any)}
                      className="w-full p-2 border rounded text-sm"
                    >
                      <option value="observation">{"Observation"}</option>
                      <option value="diagnosis">{"Diagnosis"}</option>
                      <option value="treatment">{"Treatment"}</option>
                      <option value="follow-up">{"Follow-up"}</option>
                    </select>
                    <Textarea
                      placeholder="Enter your note..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      rows={3}
                    />
                    <Button onClick={handleAddNote} size="sm" className="w-full">
                      {"Add Note"}
                    </Button>
                  </div>
                </div>

                <Separator />

                <ScrollArea className="flex-1 mt-4">
                  <div className="space-y-3">
                    {consultationNotes.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">{"No notes added yet"}</p>
                      </div>
                    ) : (
                      consultationNotes.map((note) => (
                        <div key={note.id} className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <Badge variant="outline" className="text-xs capitalize">
                              {note.category}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {note.timestamp.toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <p className="text-sm">{note.note}</p>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>
          </Tabs>
        </div>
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
