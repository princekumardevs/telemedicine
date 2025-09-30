"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { GovernmentHeader } from "@/components/ui/government-header"
import { AuthGuard } from "@/components/auth/auth-guard"
import { Calendar, Clock, ArrowLeft, Stethoscope, Star, Users, Video } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface Doctor {
  id: string
  name: string
  speciality: string
  experience: number
  rating: number
  status: "online" | "busy" | "offline"
  languages: string[]
  verified: boolean
  queueCount: number
  estimatedWaitTime: string
  profilePicture?: string
}

interface TimeSlot {
  id: string
  time: string
  date: string
  available: boolean
}

const generateTimeSlots = (): TimeSlot[] => {
  const slots: TimeSlot[] = []
  const today = new Date()
  for (let day = 0; day < 7; day++) {
    const date = new Date(today)
    date.setDate(today.getDate() + day)
    const dateStr = date.toISOString().split("T")[0]
    // Morning slots (9 AM - 12 PM)
    for (let hour = 9; hour < 12; hour++) {
      slots.push({
        id: `${dateStr}-${hour}-00`,
        time: `${hour}:00 AM`,
        date: dateStr,
        available: Math.random() > 0.3,
      })
      slots.push({
        id: `${dateStr}-${hour}-30`,
        time: `${hour}:30 AM`,
        date: dateStr,
        available: Math.random() > 0.3,
      })
    }
    // Afternoon slots (2 PM - 6 PM)
    for (let hour = 14; hour < 18; hour++) {
      const displayHour = hour > 12 ? hour - 12 : hour
      slots.push({
        id: `${dateStr}-${hour}-00`,
        time: `${displayHour}:00 PM`,
        date: dateStr,
        available: Math.random() > 0.3,
      })
      slots.push({
        id: `${dateStr}-${hour}-30`,
        time: `${displayHour}:30 PM`,
        date: dateStr,
        available: Math.random() > 0.3,
      })
    }
  }
  return slots
}

export default function AppointmentPage({ params }: { params: { doctorId: string } }) {
  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [patientId, setPatientId] = useState("")
  const [bookingType, setBookingType] = useState<"queue" | "schedule">("queue")
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null)
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [selectedDate, setSelectedDate] = useState("")
  const [reason, setReason] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("authToken");

      if (!token) return;
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";
      const res = await fetch(`${API_BASE_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPatientId(data._id); // or data.patient._id, adjust as per your API
      }
    };
    fetchProfile();
    const fetchDoctor = async () => {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ""
      try {
        // Use the correct API route for a single doctor
        const res = await fetch(`${API_BASE_URL}/doctor/${params.doctorId}`)
        if (!res.ok) {
          setDoctor(null)
        } else {
          const data = await res.json()
          setDoctor({
            id: data.doctor.id || data.doctor._id,
            name: data.doctor.name,
            speciality: data.doctor.speciality,
            experience: data.doctor.experience,
            rating: data.doctor.rating || 4.5,
            status: data.doctor.status, // backend field is `status`
            languages: data.doctor.languages || [],
            verified: data.doctor.verified,
            queueCount: data.doctor.queueCount || 0,
            estimatedWaitTime: data.doctor.estimatedWaitTime || "N/A",
            profilePicture: data.doctor.profilePicture,
          })
        }
      } catch (err) {
        setDoctor(null)
      }
    }
    fetchDoctor()
    setTimeSlots(generateTimeSlots())
    const today = new Date().toISOString().split("T")[0]
    setSelectedDate(today)
  }, [params.doctorId])

  const handleBookAppointment = async () => {
    setLoading(true)
    setError(null)
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ""
      const token = localStorage.getItem("authToken")

      if (!token || !patientId) {
        setError("You must be logged in as a patient.")
        setLoading(false)
        return
      }

      if (bookingType === "queue") {
        // Join the queue via backend
        const res = await fetch(`${API_BASE_URL}/queue/join`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            doctor: doctor?.id,
            patient: patientId,
            reason,
          }),
        })
        if (!res.ok) {
          const data = await res.json()
          setError(data?.error || "Failed to join queue.")
          setLoading(false)
          return
        }
        const datetime = new Date().toISOString()
        // Save to localStorage for queue page
        localStorage.setItem("currentQueue", JSON.stringify({
          doctorId: doctor?.id,
          doctorName: doctor?.name,
          joinedAt: datetime,
          reason,
        }))
        // Redirect to queue page
        router.push("/queue")
      } else {
        // For scheduled appointment
        if (!selectedSlot) {
          setError("Please select a time slot.")
          setLoading(false)
          return
        }
        const datetime = new Date(`${selectedSlot.date}T${convertTo24Hour(selectedSlot.time)}`).toISOString()
        const res = await fetch(`${API_BASE_URL}/api/appointment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            doctor: doctor?.id,
            patient: patientId,
            datetime,
            reason,
          }),
        })
        if (!res.ok) {
          const data = await res.json()
          setError(data?.error || "Failed to book appointment.")
          setLoading(false)
          return
        }
        // No need to persist localStorage for scheduled appointment
        router.push("/dashboard?success=appointment-booked")
      }
    } catch (error) {
      setError("Failed to book appointment. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  // Utility to convert "10:30 AM" or "3:00 PM" to "10:30:00" or "15:00:00"
  function convertTo24Hour(timeStr: string) {
    // Expects "9:00 AM", "2:30 PM", etc
    const [time, period] = timeStr.split(" ")
    let [hours, minutes] = time.split(":").map(Number)
    if (period === "PM" && hours < 12) hours += 12
    if (period === "AM" && hours === 12) hours = 0
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00`
  }

  const getAvailableDates = () => {
    const dates = [...new Set(timeSlots.map((slot) => slot.date))]
    return dates.map((date) => {
      const dateObj = new Date(date)
      return {
        value: date,
        label: dateObj.toLocaleDateString("en-IN", {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
      }
    })
  }

  const getSlotsForDate = (date: string) => {
    return timeSlots.filter((slot) => slot.date === date && slot.available)
  }

  if (!doctor) {
    return (
      <AuthGuard>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-blue-50">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading doctor information...</p>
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
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <Link href="/search" className="inline-flex items-center text-blue-900 hover:text-blue-700 mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Search
              </Link>
              <h2 className="text-3xl font-bold text-blue-900 mb-2">Book Appointment</h2>
              <p className="text-gray-600">Schedule your consultation with {doctor.name}</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Doctor Information */}
              <div className="lg:col-span-1">
                <Card className="border-2 border-blue-100 sticky top-4">
                  <CardContent className="p-6">
                    <div className="text-center mb-6">
                      <div className="w-20 h-20 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        {doctor.profilePicture ? (
                          <img
                            src={doctor.profilePicture}
                            alt={doctor.name}
                            className="w-20 h-20 rounded-full object-cover"
                          />
                        ) : (
                          <Stethoscope className="w-10 h-10 text-white" />
                        )}
                      </div>
                      <div className="flex items-center justify-center space-x-2 mb-2">
                        <h3 className="text-xl font-semibold text-blue-900">{doctor.name}</h3>
                        {doctor.verified && (
                          <Badge className="bg-green-100 text-green-800 border-green-200">Verified</Badge>
                        )}
                      </div>
                      <p className="text-gray-600 mb-2">{doctor.speciality}</p>
                      <div className="flex items-center justify-center space-x-4 text-sm text-gray-600 mb-4">
                        <span>{doctor.experience} years</span>
                        <div className="flex items-center">
                          <Star className="w-4 h-4 text-yellow-500 mr-1" />
                          <span>{doctor.rating}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-blue-900 mb-2">Languages</h4>
                        <div className="flex flex-wrap gap-1">
                          {doctor.languages.map((language) => (
                            <Badge key={language} variant="outline" className="text-xs">
                              {language}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {doctor.status === "online" && (
                        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                          <div className="flex items-center space-x-2 mb-2">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <span className="font-semibold text-green-800">Online Now</span>
                          </div>
                          <div className="flex items-center text-sm text-green-700">
                            <Users className="w-4 h-4 mr-1" />
                            <span>{doctor.queueCount} patients in queue</span>
                          </div>
                          <p className="text-sm text-green-700 mt-1">Estimated wait: {doctor.estimatedWaitTime}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Booking Options */}
              <div className="lg:col-span-2">
                <Card className="border-2 border-blue-100">
                  <CardHeader>
                    <CardTitle className="text-blue-900">Choose Booking Option</CardTitle>
                    <CardDescription>Select how you'd like to book your consultation</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {error && (
                      <div className="text-center text-red-700 mb-4 font-semibold">{error}</div>
                    )}
                    {/* Booking Type Selection */}
                    <div className="grid md:grid-cols-2 gap-4 mb-8">
                      <button
                        type="button"
                        onClick={() => setBookingType("queue")}
                        className={`p-6 border-2 rounded-lg transition-colors text-left ${
                          bookingType === "queue"
                            ? "border-orange-500 bg-orange-50"
                            : "border-gray-200 hover:border-blue-300"
                        }`}
                        disabled={doctor.status !== "online"}
                      >
                        <div className="flex items-center space-x-3 mb-3">
                          <Video className="w-6 h-6 text-orange-500" />
                          <h3 className="font-semibold text-blue-900">Join Queue</h3>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          Get immediate consultation when doctor is available
                        </p>
                        <div className="text-sm text-green-600 font-medium">
                          {doctor.status === "online" ? "Available now" : "Doctor offline"}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setBookingType("schedule")}
                        className={`p-6 border-2 rounded-lg transition-colors text-left ${
                          bookingType === "schedule"
                            ? "border-orange-500 bg-orange-50"
                            : "border-gray-200 hover:border-blue-300"
                        }`}
                      >
                        <div className="flex items-center space-x-3 mb-3">
                          <Calendar className="w-6 h-6 text-blue-500" />
                          <h3 className="font-semibold text-blue-900">Schedule Appointment</h3>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          Book a specific date and time for your consultation
                        </p>
                        <div className="text-sm text-blue-600 font-medium">Choose your preferred slot</div>
                      </button>
                    </div>

                    {/* Time Slot Selection (for scheduled appointments) */}
                    {bookingType === "schedule" && (
                      <div className="mb-8">
                        <h4 className="font-semibold text-blue-900 mb-4">Select Date & Time</h4>
                        <div className="mb-6">
                          <Label className="text-blue-900 font-medium mb-3 block">Choose Date</Label>
                          <div className="grid grid-cols-3 md:grid-cols-7 gap-2">
                            {getAvailableDates().map((date) => (
                              <button
                                key={date.value}
                                type="button"
                                onClick={() => setSelectedDate(date.value)}
                                className={`p-3 text-sm border rounded-lg transition-colors ${
                                  selectedDate === date.value
                                    ? "border-orange-500 bg-orange-50 text-orange-700"
                                    : "border-gray-300 hover:border-blue-300 text-gray-700"
                                }`}
                              >
                                {date.label}
                              </button>
                            ))}
                          </div>
                        </div>
                        {selectedDate && (
                          <div>
                            <Label className="text-blue-900 font-medium mb-3 block">Available Time Slots</Label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                              {getSlotsForDate(selectedDate).map((slot) => (
                                <button
                                  key={slot.id}
                                  type="button"
                                  onClick={() => setSelectedSlot(slot)}
                                  className={`p-3 text-sm border rounded-lg transition-colors ${
                                    selectedSlot?.id === slot.id
                                      ? "border-orange-500 bg-orange-50 text-orange-700"
                                      : "border-gray-300 hover:border-blue-300 text-gray-700"
                                  }`}
                                >
                                  <Clock className="w-4 h-4 mx-auto mb-1" />
                                  {slot.time}
                                </button>
                              ))}
                            </div>
                            {getSlotsForDate(selectedDate).length === 0 && (
                              <p className="text-gray-600 text-center py-4">
                                No available slots for this date. Please choose another date.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Reason for Visit */}
                    <div className="mb-8">
                      <Label htmlFor="reason" className="text-blue-900 font-medium mb-3 block">
                        Reason for Consultation (Optional)
                      </Label>
                      <Textarea
                        id="reason"
                        placeholder="Briefly describe your symptoms or reason for consultation..."
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        className="min-h-24"
                      />
                    </div>

                    {/* Book Button */}
                    <Button
                      onClick={handleBookAppointment}
                      disabled={
                        loading ||
                        (bookingType === "schedule" && !selectedSlot) ||
                        (bookingType === "queue" && doctor.status !== "online")
                      }
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 text-lg font-semibold"
                    >
                      {loading
                        ? "Booking..."
                        : bookingType === "queue"
                          ? `Join Queue`
                          : `Book Appointment`}
                    </Button>

                    {bookingType === "queue" && doctor.status === "online" && (
                      <p className="text-sm text-gray-600 text-center mt-3">
                        You'll be added to the queue and notified when it's your turn
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}