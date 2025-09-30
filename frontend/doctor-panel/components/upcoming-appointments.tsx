import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Video, Clock, User } from "lucide-react"

interface Appointment {
  id: string
  patientName: string
  patientPhoto?: string
  time: string
  type: "video" | "audio" | "chat"
  status: "scheduled" | "in-progress" | "completed" | "cancelled"
  duration: number
}

interface UpcomingAppointmentsProps {
  appointments: Appointment[]
}

export function UpcomingAppointments({ appointments }: UpcomingAppointmentsProps) {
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
      default:
        return "default"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "video":
        return Video
      case "audio":
        return Clock
      default:
        return User
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Appointments</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">No upcoming appointments</p>
          ) : (
            appointments.map((appointment) => {
              const TypeIcon = getTypeIcon(appointment.type)
              return (
                <div key={appointment.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Avatar>
                      <AvatarImage src={appointment.patientPhoto || "/placeholder.svg"} />
                      <AvatarFallback>
                        {appointment.patientName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{appointment.patientName}</p>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <TypeIcon className="h-4 w-4" />
                        <span>{appointment.time}</span>
                        <span>•</span>
                        <span>{appointment.duration} min</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={getStatusColor(appointment.status) as any}>
                      {appointment.status.replace("-", " ")}
                    </Badge>
                    {appointment.status === "scheduled" && <Button size="sm">Start</Button>}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}
