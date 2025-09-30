"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { NotificationList } from "@/components/notification-list"
import { NotificationSettings } from "@/components/notification-settings"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { AuthService } from "@/lib/auth"
import { Bell, Settings, CheckCircle } from "lucide-react"

interface Notification {
  id: string
  type: "appointment" | "patient" | "system" | "prescription" | "urgent"
  title: string
  message: string
  timestamp: Date
  isRead: boolean
  actionUrl?: string
  metadata?: {
    patientName?: string
    appointmentTime?: string
    patientPhoto?: string
  }
}

export default function NotificationsPage() {
  const { doctor } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const authService = AuthService.getInstance()
        const response = await authService.makeAuthenticatedRequest("/api/notifications")

        if (response.ok) {
          const data = await response.json()
          setNotifications(data.notifications)
        } else {
          // Mock notifications for demo
          setNotifications([
            {
              id: "1",
              type: "appointment",
              title: "Upcoming Appointment",
              message: "You have an appointment with Priya Sharma in 30 minutes",
              timestamp: new Date(Date.now() - 5 * 60 * 1000),
              isRead: false,
              metadata: {
                patientName: "Priya Sharma",
                appointmentTime: "10:30 AM",
                patientPhoto: "/placeholder.svg",
              },
            },
            {
              id: "2",
              type: "patient",
              title: "New Patient Message",
              message: "Rajesh Kumar sent you a message about his prescription",
              timestamp: new Date(Date.now() - 15 * 60 * 1000),
              isRead: false,
              metadata: {
                patientName: "Rajesh Kumar",
                patientPhoto: "/placeholder.svg",
              },
            },
            {
              id: "3",
              type: "urgent",
              title: "Emergency Consultation Request",
              message: "Urgent consultation request from Anita Patel - chest pain",
              timestamp: new Date(Date.now() - 30 * 60 * 1000),
              isRead: true,
              metadata: {
                patientName: "Anita Patel",
                patientPhoto: "/placeholder.svg",
              },
            },
            {
              id: "4",
              type: "prescription",
              title: "Prescription Renewal Due",
              message: "Prescription for Vikram Reddy expires in 3 days",
              timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
              isRead: true,
              metadata: {
                patientName: "Vikram Reddy",
              },
            },
            {
              id: "5",
              type: "system",
              title: "Platform Update",
              message: "New features have been added to the telemedicine platform",
              timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
              isRead: true,
            },
            {
              id: "6",
              type: "appointment",
              title: "Appointment Cancelled",
              message: "Your 2:00 PM appointment with Meera Joshi has been cancelled",
              timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
              isRead: true,
              metadata: {
                patientName: "Meera Joshi",
              },
            },
          ])
        }
      } catch (error) {
        console.error("Failed to fetch notifications:", error)
      } finally {
        setLoading(false)
      }
    }

    if (doctor) {
      fetchNotifications()
    }
  }, [doctor])

  const handleMarkAsRead = async (id: string) => {
    try {
      const authService = AuthService.getInstance()
      await authService.makeAuthenticatedRequest(`/api/notifications/${id}/read`, {
        method: "PATCH",
      })

      setNotifications((prev) => prev.map((notif) => (notif.id === id ? { ...notif, isRead: true } : notif)))
    } catch (error) {
      console.error("Failed to mark notification as read:", error)
    }
  }

  const handleMarkAsUnread = async (id: string) => {
    try {
      const authService = AuthService.getInstance()
      await authService.makeAuthenticatedRequest(`/api/notifications/${id}/unread`, {
        method: "PATCH",
      })

      setNotifications((prev) => prev.map((notif) => (notif.id === id ? { ...notif, isRead: false } : notif)))
    } catch (error) {
      console.error("Failed to mark notification as unread:", error)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const authService = AuthService.getInstance()
      await authService.makeAuthenticatedRequest(`/api/notifications/${id}`, {
        method: "DELETE",
      })

      setNotifications((prev) => prev.filter((notif) => notif.id !== id))
    } catch (error) {
      console.error("Failed to delete notification:", error)
    }
  }

  const handleNotificationAction = (notification: Notification) => {
    // Handle notification click actions
    if (notification.actionUrl) {
      window.location.href = notification.actionUrl
    } else {
      // Default action based on type
      switch (notification.type) {
        case "appointment":
          window.location.href = "/appointments"
          break
        case "patient":
          window.location.href = "/ehr"
          break
        case "prescription":
          window.location.href = "/ehr"
          break
        default:
          break
      }
    }

    // Mark as read when clicked
    if (!notification.isRead) {
      handleMarkAsRead(notification.id)
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      const authService = AuthService.getInstance()
      await authService.makeAuthenticatedRequest("/api/notifications/mark-all-read", {
        method: "PATCH",
      })

      setNotifications((prev) => prev.map((notif) => ({ ...notif, isRead: true })))
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error)
    }
  }

  if (loading) {
    return (
      <DashboardLayout activeTab="notifications">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-sm text-muted-foreground">Loading notifications...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length

  return (
    <DashboardLayout activeTab="notifications">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Notifications</h2>
            <p className="text-muted-foreground">
              Manage your notifications and communication preferences
              {unreadCount > 0 && ` • ${unreadCount} unread`}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button onClick={handleMarkAllAsRead} variant="outline">
              <CheckCircle className="mr-2 h-4 w-4" />
              Mark All as Read
            </Button>
          )}
        </div>

        <Tabs defaultValue="notifications" className="space-y-6">
          <TabsList>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notifications
              {unreadCount > 0 && (
                <span className="ml-1 bg-primary text-primary-foreground text-xs rounded-full px-2 py-0.5">
                  {unreadCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="notifications">
            <NotificationList
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
              onMarkAsUnread={handleMarkAsUnread}
              onDelete={handleDelete}
              onAction={handleNotificationAction}
            />
          </TabsContent>

          <TabsContent value="settings">
            <NotificationSettings />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
