"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GovernmentHeader } from "@/components/ui/government-header"
import { AuthGuard } from "@/components/auth/auth-guard"
import { Clock, Users, Video, ArrowLeft, CheckCircle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface QueueData {
  doctorId: string
  doctorName: string
  queuePosition: number
  estimatedWaitTime: string
  joinedAt: string
  reason?: string
}

export default function QueuePage() {
  const [queueData, setQueueData] = useState<QueueData | null>(null)
  const [currentPosition, setCurrentPosition] = useState(0)
  const [estimatedWait, setEstimatedWait] = useState("")
  const [status, setStatus] = useState<"waiting" | "ready" | "in-call">("waiting")
  const router = useRouter()

  useEffect(() => {
    // Try to load from localStorage first for quick load
    const storedQueue = localStorage.getItem("currentQueue")
    let doctorId: string | undefined
    if (storedQueue) {
      try {
        const parsed = JSON.parse(storedQueue)
        doctorId = parsed.doctorId
        setQueueData(parsed)
        setCurrentPosition(parsed.queuePosition || 1)
        setEstimatedWait(parsed.estimatedWaitTime || "")
        // Set status to ready if position is 1
        if ((parsed.queuePosition || 1) === 1) setStatus("ready")
        else setStatus("waiting")
      } catch (e) {
        // Corrupted? Remove it
        localStorage.removeItem("currentQueue")
      }
    }

    // Always fetch fresh queue data from backend, requires doctorId
    const fetchQueue = async () => {
      const token = localStorage.getItem("authToken")
      // Try to infer doctorId if not yet known
      if (!token) {
        router.push("/dashboard")
        return
      }

      // Get doctorId from localStorage first, else fallback to user selection logic if needed
      if (!doctorId) {
        // Optionally: try to read doctorId from another place, else redirect
        router.push("/dashboard")
        return
      }

      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ""
      const res = await fetch(`${API_BASE_URL}/queue?doctor=${doctorId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        const user = localStorage.getItem("user")
        const userId = user ? JSON.parse(user)._id : ""
        const idx = data.queue.findIndex((entry: any) => entry.patient._id === userId)
        if (idx === -1) {
          localStorage.removeItem("currentQueue")
          router.push("/dashboard")
          return
        }
        const patientEntry = data.queue[idx]
        // Build updated queueData
        const updatedQueue: QueueData = {
          doctorId: data.doctor,
          doctorName: patientEntry.patient.name,
          queuePosition: idx + 1,
          estimatedWaitTime: `${idx * 8 + 5}-${idx * 8 + 13} minutes`, // Example estimate
          joinedAt: patientEntry.joinedAt || new Date().toISOString(),
          reason: patientEntry.reason,
        }
        setQueueData(updatedQueue)
        setCurrentPosition(idx + 1)
        setEstimatedWait(updatedQueue.estimatedWaitTime)
        // Set status to ready if position is 1, else waiting
        if (idx + 1 === 1) setStatus("ready")
        else setStatus("waiting")
        localStorage.setItem("currentQueue", JSON.stringify(updatedQueue))
      } else {
        localStorage.removeItem("currentQueue")
        router.push("/dashboard")
      }
    }
    fetchQueue()
  }, [router])

  // Optionally: Simulate queue progression for demo (keep for demo, remove for prod)
  useEffect(() => {
    if (!queueData) return
    if (currentPosition === 1) {
      setStatus("ready")
      return
    }
    const interval = setInterval(() => {
      setCurrentPosition((prev) => {
        if (prev <= 1) {
          setStatus("ready")
          return 1
        }
        return prev - 1
      })
      setEstimatedWait((prev) => {
        const minutes = Number.parseInt(prev.split("-")[0]) - 2
        return minutes <= 0 ? "Ready now" : `${minutes}-${minutes + 5} minutes`
      })
      setQueueData((prev) => {
        if (!prev) return prev
        const newPosition = Math.max(1, currentPosition - 1)
        const newEstimate = newPosition === 1 ? "Ready now" : `${(newPosition - 1) * 8 + 5}-${(newPosition - 1) * 8 + 13} minutes`
        const updated = { ...prev, queuePosition: newPosition, estimatedWaitTime: newEstimate }
        localStorage.setItem("currentQueue", JSON.stringify(updated))
        return updated
      })
    }, 30000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queueData, currentPosition])

  const handleJoinCall = async () => {
    if (queueData) {
      const appointmentId = `queue-${Date.now()}`
      const consultationData = {
        appointmentId,
        doctorId: queueData.doctorId,
        doctorName: queueData.doctorName,
        startTime: new Date().toISOString(),
        type: "queue",
      }

      // 1. POST to backend to create the consultation
      try {
        const res = await fetch("http://localhost:3001/api/consultations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(consultationData),
        })
        if (!res.ok) {
          alert("Failed to create the consultation. Please try again.")
          return
        }
      } catch (e) {
        alert("Network error. Please try again.")
        return
      }

      localStorage.setItem("currentConsultation", JSON.stringify(consultationData))
      localStorage.removeItem("currentQueue")
      router.push(`/consult/${appointmentId}`)
    }
  }

  const handleLeaveQueue = async () => {
    const token = localStorage.getItem("authToken")
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ""
    await fetch(`${API_BASE_URL}/queue/leave`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        doctor: queueData?.doctorId,
      }),
    })
    localStorage.removeItem("currentQueue")
    router.push("/dashboard")
  }

  if (!queueData) {
    return (
      <AuthGuard>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-blue-50">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading queue information...</p>
          </div>
        </div>
      </AuthGuard>
    )
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-b from-white to-blue-50">
        <GovernmentHeader />

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <Link href="/dashboard" className="inline-flex items-center text-blue-900 hover:text-blue-700 mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Link>
              <h2 className="text-3xl font-bold text-blue-900 mb-2">Waiting Room</h2>
              <p className="text-gray-600">You're in the queue for consultation with {queueData.doctorName}</p>
            </div>

            {/* Queue Status */}
            <Card className="border-2 border-blue-100 mb-8">
              <CardHeader className="text-center">
                <div className="w-20 h-20 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  {status === "ready" ? (
                    <CheckCircle className="w-10 h-10 text-white" />
                  ) : (
                    <Users className="w-10 h-10 text-white" />
                  )}
                </div>
                <CardTitle className="text-2xl text-blue-900">
                  {status === "ready" ? "Doctor is Ready!" : `Position in Queue: ${currentPosition}`}
                </CardTitle>
                <CardDescription className="text-lg">
                  {status === "ready" ? (
                    <span className="text-green-600 font-semibold">You can join the consultation now</span>
                  ) : (
                    `Estimated wait time: ${estimatedWait}`
                  )}
                </CardDescription>
              </CardHeader>

              <CardContent>
                {status === "ready" ? (
                  <div className="text-center space-y-4">
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <p className="text-green-800 font-medium mb-2">Your consultation is ready to begin!</p>
                      <p className="text-sm text-green-700">
                        Click the button below to join the video call with {queueData.doctorName}
                      </p>
                    </div>
                    <Button
                      onClick={handleJoinCall}
                      className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg font-semibold"
                    >
                      <Video className="w-5 h-5 mr-2" />
                      Join Video Consultation
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Queue Progress</span>
                        <span>
                          {Math.max(0, queueData.queuePosition - currentPosition + 1)} of {queueData.queuePosition}{" "}
                          completed
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-orange-500 h-3 rounded-full transition-all duration-1000"
                          style={{
                            width: `${Math.min(100, ((queueData.queuePosition - currentPosition + 1) / queueData.queuePosition) * 100)}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    {/* Queue Information */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <div className="flex items-center space-x-2 mb-2">
                          <Clock className="w-5 h-5 text-blue-600" />
                          <span className="font-semibold text-blue-900">Joined Queue</span>
                        </div>
                        <p className="text-sm text-blue-700">
                          {new Date(queueData.joinedAt).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>

                      <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                        <div className="flex items-center space-x-2 mb-2">
                          <Users className="w-5 h-5 text-orange-600" />
                          <span className="font-semibold text-blue-900">Patients Ahead</span>
                        </div>
                        <p className="text-sm text-orange-700">{currentPosition - 1} patients</p>
                      </div>
                    </div>

                    {queueData.reason && (
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <h4 className="font-semibold text-blue-900 mb-2">Reason for Consultation</h4>
                        <p className="text-sm text-gray-700">{queueData.reason}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="mt-8 space-y-3">
                  {status !== "ready" && (
                    <Button
                      variant="outline"
                      onClick={handleLeaveQueue}
                      className="w-full border-red-300 text-red-600 hover:bg-red-50 bg-transparent"
                    >
                      Leave Queue
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Instructions */}
            <Card className="border-2 border-blue-100">
              <CardHeader>
                <CardTitle className="text-blue-900 text-lg">While You Wait</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 text-sm text-gray-700">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-blue-600 font-semibold text-xs">1</span>
                    </div>
                    <div>
                      <p className="font-medium text-blue-900">Keep this page open</p>
                      <p>You'll be notified when it's your turn</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-blue-600 font-semibold text-xs">2</span>
                    </div>
                    <div>
                      <p className="font-medium text-blue-900">Prepare your questions</p>
                      <p>Think about what you'd like to discuss with the doctor</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-blue-600 font-semibold text-xs">3</span>
                    </div>
                    <div>
                      <p className="font-medium text-blue-900">Check your connection</p>
                      <p>Ensure you have a stable internet connection for the video call</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}