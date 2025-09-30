"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Bell, Mail, MessageSquare, Save } from "lucide-react"

interface NotificationSettings {
  email: {
    appointments: boolean
    patientMessages: boolean
    systemUpdates: boolean
    prescriptionReminders: boolean
    urgentAlerts: boolean
  }
  push: {
    appointments: boolean
    patientMessages: boolean
    systemUpdates: boolean
    prescriptionReminders: boolean
    urgentAlerts: boolean
  }
  sms: {
    appointments: boolean
    urgentAlerts: boolean
  }
  frequency: {
    emailDigest: "immediate" | "daily" | "weekly" | "never"
    reminderTiming: "15min" | "30min" | "1hour" | "2hours"
  }
}

export function NotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettings>({
    email: {
      appointments: true,
      patientMessages: true,
      systemUpdates: false,
      prescriptionReminders: true,
      urgentAlerts: true,
    },
    push: {
      appointments: true,
      patientMessages: true,
      systemUpdates: true,
      prescriptionReminders: true,
      urgentAlerts: true,
    },
    sms: {
      appointments: false,
      urgentAlerts: true,
    },
    frequency: {
      emailDigest: "daily",
      reminderTiming: "30min",
    },
  })

  const [isLoading, setIsLoading] = useState(false)

  const handleToggle = (category: keyof NotificationSettings, setting: string, value: boolean) => {
    setSettings((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value,
      },
    }))
  }

  const handleFrequencyChange = (setting: string, value: string) => {
    setSettings((prev) => ({
      ...prev,
      frequency: {
        ...prev.frequency,
        [setting]: value,
      },
    }))
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      // Save settings to backend
      await new Promise((resolve) => setTimeout(resolve, 1000)) // Simulate API call
      console.log("Settings saved:", settings)
    } catch (error) {
      console.error("Failed to save settings:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Email Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Email Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="email-appointments">Appointment Reminders</Label>
              <p className="text-sm text-muted-foreground">Get notified about upcoming appointments</p>
            </div>
            <Switch
              id="email-appointments"
              checked={settings.email.appointments}
              onCheckedChange={(checked) => handleToggle("email", "appointments", checked)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="email-messages">Patient Messages</Label>
              <p className="text-sm text-muted-foreground">Receive patient messages and chat notifications</p>
            </div>
            <Switch
              id="email-messages"
              checked={settings.email.patientMessages}
              onCheckedChange={(checked) => handleToggle("email", "patientMessages", checked)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="email-prescriptions">Prescription Reminders</Label>
              <p className="text-sm text-muted-foreground">Reminders for prescription renewals and follow-ups</p>
            </div>
            <Switch
              id="email-prescriptions"
              checked={settings.email.prescriptionReminders}
              onCheckedChange={(checked) => handleToggle("email", "prescriptionReminders", checked)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="email-urgent">Urgent Alerts</Label>
              <p className="text-sm text-muted-foreground">Critical notifications and emergency alerts</p>
            </div>
            <Switch
              id="email-urgent"
              checked={settings.email.urgentAlerts}
              onCheckedChange={(checked) => handleToggle("email", "urgentAlerts", checked)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="email-system">System Updates</Label>
              <p className="text-sm text-muted-foreground">Platform updates and maintenance notifications</p>
            </div>
            <Switch
              id="email-system"
              checked={settings.email.systemUpdates}
              onCheckedChange={(checked) => handleToggle("email", "systemUpdates", checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Push Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Push Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="push-appointments">Appointment Reminders</Label>
              <p className="text-sm text-muted-foreground">Browser and mobile push notifications</p>
            </div>
            <Switch
              id="push-appointments"
              checked={settings.push.appointments}
              onCheckedChange={(checked) => handleToggle("push", "appointments", checked)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="push-messages">Patient Messages</Label>
              <p className="text-sm text-muted-foreground">Real-time chat and message notifications</p>
            </div>
            <Switch
              id="push-messages"
              checked={settings.push.patientMessages}
              onCheckedChange={(checked) => handleToggle("push", "patientMessages", checked)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="push-prescriptions">Prescription Reminders</Label>
              <p className="text-sm text-muted-foreground">Prescription-related notifications</p>
            </div>
            <Switch
              id="push-prescriptions"
              checked={settings.push.prescriptionReminders}
              onCheckedChange={(checked) => handleToggle("push", "prescriptionReminders", checked)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="push-urgent">Urgent Alerts</Label>
              <p className="text-sm text-muted-foreground">Immediate notifications for critical events</p>
            </div>
            <Switch
              id="push-urgent"
              checked={settings.push.urgentAlerts}
              onCheckedChange={(checked) => handleToggle("push", "urgentAlerts", checked)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="push-system">System Updates</Label>
              <p className="text-sm text-muted-foreground">Platform updates and announcements</p>
            </div>
            <Switch
              id="push-system"
              checked={settings.push.systemUpdates}
              onCheckedChange={(checked) => handleToggle("push", "systemUpdates", checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* SMS Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            SMS Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="sms-appointments">Appointment Reminders</Label>
              <p className="text-sm text-muted-foreground">SMS reminders for upcoming appointments</p>
            </div>
            <Switch
              id="sms-appointments"
              checked={settings.sms.appointments}
              onCheckedChange={(checked) => handleToggle("sms", "appointments", checked)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="sms-urgent">Urgent Alerts</Label>
              <p className="text-sm text-muted-foreground">Critical notifications via SMS</p>
            </div>
            <Switch
              id="sms-urgent"
              checked={settings.sms.urgentAlerts}
              onCheckedChange={(checked) => handleToggle("sms", "urgentAlerts", checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Frequency Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Frequency</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email-digest">Email Digest Frequency</Label>
              <Select
                value={settings.frequency.emailDigest}
                onValueChange={(value) => handleFrequencyChange("emailDigest", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediate">Immediate</SelectItem>
                  <SelectItem value="daily">Daily Summary</SelectItem>
                  <SelectItem value="weekly">Weekly Summary</SelectItem>
                  <SelectItem value="never">Never</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reminder-timing">Appointment Reminder Timing</Label>
              <Select
                value={settings.frequency.reminderTiming}
                onValueChange={(value) => handleFrequencyChange("reminderTiming", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15min">15 minutes before</SelectItem>
                  <SelectItem value="30min">30 minutes before</SelectItem>
                  <SelectItem value="1hour">1 hour before</SelectItem>
                  <SelectItem value="2hours">2 hours before</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isLoading}>
          <Save className="mr-2 h-4 w-4" />
          {isLoading ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  )
}
