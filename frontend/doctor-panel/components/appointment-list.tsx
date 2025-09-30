"use client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Video, Phone, MessageCircle, MoreHorizontal, Clock, User, Calendar } from "lucide-react"
import { format } from "date-fns"

interface Appointment {
  id: string
  patientName: string
  patientPhoto?: string
  patientAge: number
  patientGender: string
  appointmentDate: string
  appointmentTime: string
  type: "video" | "audio" | "chat"
  status: "scheduled" | "in-progress" | "completed" | "cancelled" | "no-show"
  duration: number
  reason: string
  notes?: string
}

interface AppointmentListProps {
  appointments: Appointment[]
  onStatusUpdate: (appointmentId: string, status: string) => void
  onStartConsultation: (appointmentId: string) => void
}

export function AppointmentList({ appointments, onStatusUpdate, onStartConsultation }: AppointmentListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "default"
      case "in-progress":
        return "secondary"
      case "completed":
        return "outline"
      case "cancelled":
        return "destructive"
      case "no-show":
        return "destructive"
      default:
        return "default"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "video":
        return Video
      case "audio":
        return Phone
      case "chat":
        return MessageCircle
      default:
        return Video
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "video":
        return "text-blue-600"
      case "audio":
        return "text-green-600"
      case "chat":
        return "text-purple-600"
      default:
        return "text-blue-600"
    }
  }

  if (appointments.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No appointments found</h3>
          <p className="text-muted-foreground text-center">
            No appointments match your current filters. Try adjusting your search criteria.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {appointments.map((appointment) => {
        const TypeIcon = getTypeIcon(appointment.type)
        const isToday = format(new Date(), "yyyy-MM-dd") === appointment.appointmentDate
        const canStart = appointment.status === "scheduled" && isToday

        return (
          <Card key={appointment.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={appointment.patientPhoto || "/placeholder.svg"} />
                    <AvatarFallback>
                      {appointment.patientName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-semibold">{appointment.patientName}</h3>
                      <Badge variant={getStatusColor(appointment.status) as any}>
                        {appointment.status.replace("-", " ")}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-2">
                      <div className="flex items-center space-x-1">
                        <User className="h-4 w-4" />
                        <span>
                          {appointment.patientAge}y, {appointment.patientGender}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>{format(new Date(appointment.appointmentDate), "MMM dd, yyyy")}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{appointment.appointmentTime}</span>
                      </div>
                      <div className={`flex items-center space-x-1 ${getTypeColor(appointment.type)}`}>
                        <TypeIcon className="h-4 w-4" />
                        <span className="capitalize">{appointment.type}</span>
                      </div>
                    </div>
                    <p className="text-sm">
                      <span className="font-medium">Reason:</span> {appointment.reason}
                    </p>
                    {appointment.notes && (
                      <p className="text-sm text-muted-foreground mt-1">
                        <span className="font-medium">Notes:</span> {appointment.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {canStart && (
                    <Button onClick={() => onStartConsultation(appointment.id)} size="sm">
                      Start Consultation
                    </Button>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {appointment.status === "scheduled" && (
                        <>
                          <DropdownMenuItem onClick={() => onStatusUpdate(appointment.id, "in-progress")}>
                            Mark as In Progress
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onStatusUpdate(appointment.id, "completed")}>
                            Mark as Completed
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onStatusUpdate(appointment.id, "no-show")}>
                            Mark as No Show
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onStatusUpdate(appointment.id, "cancelled")}>
                            Cancel Appointment
                          </DropdownMenuItem>
                        </>
                      )}
                      {appointment.status === "in-progress" && (
                        <DropdownMenuItem onClick={() => onStatusUpdate(appointment.id, "completed")}>
                          Mark as Completed
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem>View Patient Details</DropdownMenuItem>
                      <DropdownMenuItem>View Medical History</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
