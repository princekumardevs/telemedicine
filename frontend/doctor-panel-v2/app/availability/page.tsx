"use client"
import { useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Clock, CalendarIcon, Activity, Save, Plus, X } from "lucide-react"

interface TimeSlot {
  id: string
  startTime: string
  endTime: string
  isBooked: boolean
  patientName?: string
}

interface DayAvailability {
  enabled: boolean
  startTime: string
  endTime: string
  slots: TimeSlot[]
}

const timeOptions = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
]

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

function AvailabilityContent() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [doctorStatus, setDoctorStatus] = useState<"online" | "busy" | "offline">("online")
  const [weeklyAvailability, setWeeklyAvailability] = useState<Record<string, DayAvailability>>({
    Monday: {
      enabled: true,
      startTime: "09:00",
      endTime: "17:00",
      slots: [
        { id: "1", startTime: "09:00", endTime: "09:30", isBooked: true, patientName: "Rajesh Kumar" },
        { id: "2", startTime: "09:30", endTime: "10:00", isBooked: false },
        { id: "3", startTime: "10:00", endTime: "10:30", isBooked: true, patientName: "Priya Sharma" },
        { id: "4", startTime: "10:30", endTime: "11:00", isBooked: false },
      ],
    },
    Tuesday: {
      enabled: true,
      startTime: "09:00",
      endTime: "17:00",
      slots: [
        { id: "5", startTime: "09:00", endTime: "09:30", isBooked: false },
        { id: "6", startTime: "09:30", endTime: "10:00", isBooked: false },
        { id: "7", startTime: "10:00", endTime: "10:30", isBooked: false },
      ],
    },
    Wednesday: {
      enabled: true,
      startTime: "09:00",
      endTime: "17:00",
      slots: [],
    },
    Thursday: {
      enabled: true,
      startTime: "09:00",
      endTime: "17:00",
      slots: [],
    },
    Friday: {
      enabled: true,
      startTime: "09:00",
      endTime: "17:00",
      slots: [],
    },
    Saturday: {
      enabled: false,
      startTime: "09:00",
      endTime: "13:00",
      slots: [],
    },
    Sunday: {
      enabled: false,
      startTime: "09:00",
      endTime: "13:00",
      slots: [],
    },
  })

  const handleStatusChange = (status: "online" | "busy" | "offline") => {
    setDoctorStatus(status)
    // Mock API call to update status
  }

  const handleAvailabilityChange = (day: string, field: keyof DayAvailability, value: any) => {
    setWeeklyAvailability((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }))
  }

  const addTimeSlot = (day: string) => {
    const newSlot: TimeSlot = {
      id: Date.now().toString(),
      startTime: "09:00",
      endTime: "09:30",
      isBooked: false,
    }
    setWeeklyAvailability((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        slots: [...prev[day].slots, newSlot],
      },
    }))
  }

  const removeTimeSlot = (day: string, slotId: string) => {
    setWeeklyAvailability((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        slots: prev[day].slots.filter((slot) => slot.id !== slotId),
      },
    }))
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "bg-green-500"
      case "busy":
        return "bg-yellow-500"
      case "offline":
        return "bg-gray-500"
      default:
        return "bg-gray-500"
    }
  }

  const getTotalSlots = () => {
    return Object.values(weeklyAvailability).reduce((total, day) => total + day.slots.length, 0)
  }

  const getBookedSlots = () => {
    return Object.values(weeklyAvailability).reduce(
      (total, day) => total + day.slots.filter((slot) => slot.isBooked).length,
      0,
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">{"Availability Management"}</h1>
          <p className="text-muted-foreground mt-1">{"Manage your consultation schedule and availability"}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 ${getStatusColor(doctorStatus)} rounded-full`}></div>
            <span className="text-sm font-medium capitalize">{doctorStatus}</span>
          </div>
          <Button>
            <Save className="mr-2 h-4 w-4" />
            {"Save Changes"}
          </Button>
        </div>
      </div>

      {/* Status and Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{"Current Status"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-4 h-4 ${getStatusColor(doctorStatus)} rounded-full`}></div>
              <span className="font-semibold capitalize">{doctorStatus}</span>
            </div>
            <div className="flex gap-1">
              <Button
                size="sm"
                variant={doctorStatus === "online" ? "default" : "outline"}
                onClick={() => handleStatusChange("online")}
                className="flex-1 text-xs"
              >
                {"Online"}
              </Button>
              <Button
                size="sm"
                variant={doctorStatus === "busy" ? "default" : "outline"}
                onClick={() => handleStatusChange("busy")}
                className="flex-1 text-xs"
              >
                {"Busy"}
              </Button>
              <Button
                size="sm"
                variant={doctorStatus === "offline" ? "default" : "outline"}
                onClick={() => handleStatusChange("offline")}
                className="flex-1 text-xs"
              >
                {"Offline"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{"Total Slots"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTotalSlots()}</div>
            <p className="text-xs text-muted-foreground">{"This week"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{"Booked Slots"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{getBookedSlots()}</div>
            <p className="text-xs text-muted-foreground">{"Appointments scheduled"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{"Available Slots"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{getTotalSlots() - getBookedSlots()}</div>
            <p className="text-xs text-muted-foreground">{"Open for booking"}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="weekly" className="space-y-6">
        <TabsList>
          <TabsTrigger value="weekly">{"Weekly Schedule"}</TabsTrigger>
          <TabsTrigger value="calendar">{"Calendar View"}</TabsTrigger>
        </TabsList>

        {/* Weekly Schedule Tab */}
        <TabsContent value="weekly" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                {"Weekly Availability"}
              </CardTitle>
              <CardDescription>{"Set your consultation hours and time slots for each day"}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {weekDays.map((day) => (
                <div key={day} className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Switch
                        checked={weeklyAvailability[day].enabled}
                        onCheckedChange={(checked) => handleAvailabilityChange(day, "enabled", checked)}
                      />
                      <div className="w-24">
                        <Label className="font-medium">{day}</Label>
                      </div>
                    </div>
                    {weeklyAvailability[day].enabled && (
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <Label className="text-sm">{"From"}</Label>
                          <Select
                            value={weeklyAvailability[day].startTime}
                            onValueChange={(value) => handleAvailabilityChange(day, "startTime", value)}
                          >
                            <SelectTrigger className="w-24">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {timeOptions.map((time) => (
                                <SelectItem key={time} value={time}>
                                  {time}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Label className="text-sm">{"To"}</Label>
                          <Select
                            value={weeklyAvailability[day].endTime}
                            onValueChange={(value) => handleAvailabilityChange(day, "endTime", value)}
                          >
                            <SelectTrigger className="w-24">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {timeOptions.map((time) => (
                                <SelectItem key={time} value={time}>
                                  {time}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <Button size="sm" onClick={() => addTimeSlot(day)}>
                          <Plus className="h-3 w-3 mr-1" />
                          {"Add Slot"}
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Time Slots */}
                  {weeklyAvailability[day].enabled && weeklyAvailability[day].slots.length > 0 && (
                    <div className="ml-8 space-y-2">
                      <Label className="text-sm font-medium">{"Time Slots"}</Label>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {weeklyAvailability[day].slots.map((slot) => (
                          <div
                            key={slot.id}
                            className={`p-3 border rounded-lg flex items-center justify-between ${
                              slot.isBooked ? "bg-green-50 border-green-200" : "bg-gray-50"
                            }`}
                          >
                            <div>
                              <div className="font-medium text-sm">
                                {slot.startTime} - {slot.endTime}
                              </div>
                              {slot.isBooked && (
                                <div className="text-xs text-green-600 font-medium">{slot.patientName}</div>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {slot.isBooked ? (
                                <Badge variant="default" className="bg-green-100 text-green-800 text-xs">
                                  {"Booked"}
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-xs">
                                  {"Available"}
                                </Badge>
                              )}
                              {!slot.isBooked && (
                                <Button size="sm" variant="ghost" onClick={() => removeTimeSlot(day, slot.id)}>
                                  <X className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Calendar View Tab */}
        <TabsContent value="calendar" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />
                  {"Select Date"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-md border"
                />
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>
                  {"Schedule for "}
                  {selectedDate?.toLocaleDateString("en-IN", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </CardTitle>
                <CardDescription>{"View and manage appointments for the selected date"}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedDate && (
                    <>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Activity className="h-4 w-4 text-green-500" />
                          <span className="text-sm font-medium">{"Available: 9:00 AM - 5:00 PM"}</span>
                        </div>
                        <Badge variant="outline">{"6 slots available"}</Badge>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {[
                          { time: "09:00 - 09:30", booked: true, patient: "Rajesh Kumar" },
                          { time: "09:30 - 10:00", booked: false },
                          { time: "10:00 - 10:30", booked: true, patient: "Priya Sharma" },
                          { time: "10:30 - 11:00", booked: false },
                          { time: "11:00 - 11:30", booked: false },
                          { time: "11:30 - 12:00", booked: false },
                        ].map((slot, index) => (
                          <div
                            key={index}
                            className={`p-3 border rounded-lg text-center ${
                              slot.booked ? "bg-green-50 border-green-200" : "bg-gray-50 border-gray-200"
                            }`}
                          >
                            <div className="font-medium text-sm">{slot.time}</div>
                            {slot.booked ? (
                              <div className="text-xs text-green-600 mt-1">{slot.patient}</div>
                            ) : (
                              <div className="text-xs text-muted-foreground mt-1">{"Available"}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default function AvailabilityPage() {
  return (
    <ProtectedRoute>
      <AvailabilityContent />
    </ProtectedRoute>
  )
}
