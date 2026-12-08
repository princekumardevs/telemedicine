"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GovernmentHeader } from "@/components/ui/government-header"
import { AuthGuard } from "@/components/auth/auth-guard"
import { Clock, Users, Video, ArrowLeft, CheckCircle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { io } from "socket.io-client"
import { API_BASE_URL, SOCKET_URL } from "@/lib/api"
import { useLanguage } from "@/components/language-context"

interface QueueData {
  doctorId: string
  doctorName: string
  queuePosition: number
  estimatedWaitTime: string
  joinedAt: string
  reason?: string
}

export default function QueuePage() {
  const { t } = useLanguage()
  const [queueData, setQueueData] = useState<QueueData | null>(null)
  const [currentPosition, setCurrentPosition] = useState(0)
  const [estimatedWait, setEstimatedWait] = useState("")
  const [status, setStatus] = useState<"waiting" | "ready" | "in-call">("waiting")
  const router = useRouter()

  useEffect(() => {
    const storedQueue = localStorage.getItem("currentQueue")
    let doctorId: string | undefined
    let storedDoctorName = "Doctor"

    if (storedQueue) {
      try {
        const parsed = JSON.parse(storedQueue)
        doctorId = parsed.doctorId
        storedDoctorName = parsed.doctorName || "Doctor"
        setQueueData(parsed)
        setCurrentPosition(parsed.queuePosition || 1)
        setEstimatedWait(parsed.estimatedWaitTime || "5-13 minutes")
        if ((parsed.queuePosition || 1) === 1) setStatus("ready")
        else setStatus("waiting")
      } catch {
        localStorage.removeItem("currentQueue")
      }
    }

    const token = localStorage.getItem("authToken")
    if (!token || !doctorId) {
      router.push("/dashboard")
      return
    }

    const storedProfile = localStorage.getItem("userProfile")
    const userId = storedProfile ? JSON.parse(storedProfile)._id : ""

    const fetchQueue = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/queue?doctor=${doctorId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) {
          localStorage.removeItem("currentQueue")
          router.push("/dashboard")
          return
        }
        const data = await res.json()
        const idx = (data.queue || []).findIndex(
          (entry: any) => entry.patient && entry.patient._id === userId,
        )
        if (idx === -1) {
          localStorage.removeItem("currentQueue")
          router.push("/dashboard")
          return
        }
        const patientEntry = data.queue[idx]
        const updatedQueue: QueueData = {
          doctorId: data.doctor || doctorId!,
          doctorName: data.doctorName || storedDoctorName,
          queuePosition: idx + 1,
          estimatedWaitTime:
            idx === 0 ? "Ready soon" : `${idx * 8 + 5}-${idx * 8 + 13} minutes`,
          joinedAt: patientEntry.requestedAt || new Date().toISOString(),
          reason: patientEntry.reason,
        }
        setQueueData(updatedQueue)
        setCurrentPosition(idx + 1)
        setEstimatedWait(updatedQueue.estimatedWaitTime)
        setStatus(idx === 0 ? "ready" : "waiting")
        localStorage.setItem("currentQueue", JSON.stringify(updatedQueue))
      } catch {
        // Keep current view on transient network error
      }
    }

    fetchQueue()

    const socket = io(SOCKET_URL, { auth: { token } })
    socket.emit("join-queue", doctorId)
    socket.on("queue-updated", (payload: any) => {
      if (
        payload?.startedConsultation?.patientId &&
        payload.startedConsultation.patientId === userId
      ) {
        const apptId = payload.startedConsultation.appointmentId
        localStorage.setItem(
          "currentConsultation",
          JSON.stringify({
            appointmentId: apptId,
            doctorId,
            doctorName: storedDoctorName,
            startTime: new Date().toISOString(),
            type: "queue",
          }),
        )
        localStorage.removeItem("currentQueue")
        router.push(`/consult/${apptId}`)
        return
      }
      fetchQueue()
    })

    const pollInterval = setInterval(fetchQueue, 10000)

    return () => {
      clearInterval(pollInterval)
      socket.disconnect()
    }
  }, [router])

  const handleJoinCall = async () => {
    if (queueData) {
      const token = localStorage.getItem("authToken")
      const storedProfile = localStorage.getItem("userProfile")
      const patient = storedProfile ? JSON.parse(storedProfile) : null
      const appointmentId = `queue-${queueData.doctorId}-${patient?._id || Date.now()}`
      const consultationData = {
        appointmentId,
        doctorId: queueData.doctorId,
        doctorName: queueData.doctorName,
        patientId: patient?._id,
        patientName: patient?.name,
        startTime: new Date().toISOString(),
        type: "queue",
      }

      try {
        const res = await fetch(`${API_BASE_URL}/consultations`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(consultationData),
        })
        if (!res.ok) {
          alert("Failed to create the consultation. Please try again.")
          return
        }
      } catch {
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
                {t("backToDashboard")}
              </Link>
              <h2 className="text-3xl font-bold text-blue-900 mb-2">{t("waitingRoom")}</h2>
              <p className="text-gray-600">You&apos;re in the queue for consultation with {queueData.doctorName}</p>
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
                      {t("joinVideoConsult")}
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
                      {t("leaveQueue")}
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
                      <p>You&apos;ll be notified when it&apos;s your turn</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-blue-600 font-semibold text-xs">2</span>
                    </div>
                    <div>
                      <p className="font-medium text-blue-900">Prepare your questions</p>
                      <p>Think about what you&apos;d like to discuss with the doctor</p>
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