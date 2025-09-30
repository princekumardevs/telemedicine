import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Users, Clock, CheckCircle } from "lucide-react"

interface StatsCardsProps {
  stats: {
    todayAppointments: number
    totalPatients: number
    avgConsultationTime: string
    completedToday: number
  }
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Today's Appointments",
      value: stats.todayAppointments,
      icon: Calendar,
      description: "Scheduled for today",
    },
    {
      title: "Total Patients",
      value: stats.totalPatients,
      icon: Users,
      description: "Under your care",
    },
    {
      title: "Avg. Consultation",
      value: stats.avgConsultationTime,
      icon: Clock,
      description: "Average duration",
    },
    {
      title: "Completed Today",
      value: stats.completedToday,
      icon: CheckCircle,
      description: "Consultations done",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <p className="text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
