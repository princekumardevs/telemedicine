"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Bell, Calendar, User, FileText, AlertTriangle, MoreHorizontal, Trash2, Eye, EyeOff } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { cn } from "@/lib/utils"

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

interface NotificationListProps {
  notifications: Notification[]
  onMarkAsRead: (id: string) => void
  onMarkAsUnread: (id: string) => void
  onDelete: (id: string) => void
  onAction: (notification: Notification) => void
}

export function NotificationList({
  notifications,
  onMarkAsRead,
  onMarkAsUnread,
  onDelete,
  onAction,
}: NotificationListProps) {
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all")

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "appointment":
        return Calendar
      case "patient":
        return User
      case "prescription":
        return FileText
      case "urgent":
        return AlertTriangle
      case "system":
        return Bell
      default:
        return Bell
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "appointment":
        return "text-blue-600"
      case "patient":
        return "text-green-600"
      case "prescription":
        return "text-purple-600"
      case "urgent":
        return "text-red-600"
      case "system":
        return "text-gray-600"
      default:
        return "text-gray-600"
    }
  }

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "appointment":
        return <Badge variant="outline">Appointment</Badge>
      case "patient":
        return <Badge variant="outline">Patient</Badge>
      case "prescription":
        return <Badge variant="outline">Prescription</Badge>
      case "urgent":
        return <Badge variant="destructive">Urgent</Badge>
      case "system":
        return <Badge variant="secondary">System</Badge>
      default:
        return <Badge variant="outline">General</Badge>
    }
  }

  const filteredNotifications = notifications.filter((notification) => {
    switch (filter) {
      case "unread":
        return !notification.isRead
      case "read":
        return notification.isRead
      default:
        return true
    }
  })

  const unreadCount = notifications.filter((n) => !n.isRead).length

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex items-center justify-between">
        <div className="flex space-x-2">
          <Button
            variant={filter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("all")}
            className={filter !== "all" ? "bg-transparent" : ""}
          >
            All ({notifications.length})
          </Button>
          <Button
            variant={filter === "unread" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("unread")}
            className={filter !== "unread" ? "bg-transparent" : ""}
          >
            Unread ({unreadCount})
          </Button>
          <Button
            variant={filter === "read" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("read")}
            className={filter !== "read" ? "bg-transparent" : ""}
          >
            Read ({notifications.length - unreadCount})
          </Button>
        </div>
      </div>

      {/* Notifications List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-96">
            {filteredNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Bell className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No notifications</h3>
                <p className="text-muted-foreground text-center">
                  {filter === "unread"
                    ? "All caught up! No unread notifications."
                    : filter === "read"
                      ? "No read notifications found."
                      : "You don't have any notifications yet."}
                </p>
              </div>
            ) : (
              <div className="divide-y">
                {filteredNotifications.map((notification) => {
                  const NotificationIcon = getNotificationIcon(notification.type)
                  return (
                    <div
                      key={notification.id}
                      className={cn(
                        "p-4 hover:bg-accent/50 cursor-pointer transition-colors",
                        !notification.isRead && "bg-accent/20",
                      )}
                      onClick={() => onAction(notification)}
                    >
                      <div className="flex items-start space-x-4">
                        <div className={`p-2 rounded-full bg-muted ${getNotificationColor(notification.type)}`}>
                          <NotificationIcon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <h4 className={cn("font-semibold", !notification.isRead && "text-foreground")}>
                                  {notification.title}
                                </h4>
                                {!notification.isRead && <div className="w-2 h-2 bg-primary rounded-full" />}
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                              <div className="flex items-center space-x-2">
                                {getTypeBadge(notification.type)}
                                <span className="text-xs text-muted-foreground">
                                  {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              {notification.metadata?.patientPhoto && (
                                <Avatar className="h-8 w-8">
                                  <AvatarImage src={notification.metadata.patientPhoto || "/placeholder.svg"} />
                                  <AvatarFallback>
                                    {notification.metadata.patientName
                                      ?.split(" ")
                                      .map((n) => n[0])
                                      .join("")
                                      .toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                              )}
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" onClick={(e) => e.stopPropagation()}>
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {notification.isRead ? (
                                    <DropdownMenuItem onClick={() => onMarkAsUnread(notification.id)}>
                                      <EyeOff className="mr-2 h-4 w-4" />
                                      Mark as unread
                                    </DropdownMenuItem>
                                  ) : (
                                    <DropdownMenuItem onClick={() => onMarkAsRead(notification.id)}>
                                      <Eye className="mr-2 h-4 w-4" />
                                      Mark as read
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuItem
                                    onClick={() => onDelete(notification.id)}
                                    className="text-destructive"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
