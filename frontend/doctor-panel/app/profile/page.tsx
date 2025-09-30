"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ProfileForm } from "@/components/profile-form"
import { VerificationStatus } from "@/components/verification-status"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, User, Shield } from "lucide-react"

export default function ProfilePage() {
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)

  const handleProfileSave = (profileData: any) => {
    setShowSuccessMessage(true)
    setTimeout(() => setShowSuccessMessage(false), 5000)
  }

  return (
    <DashboardLayout activeTab="profile">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Profile Settings</h2>
          <p className="text-muted-foreground">Manage your professional profile and verification status</p>
        </div>

        {showSuccessMessage && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>Profile updated successfully!</AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList>
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Profile Information
            </TabsTrigger>
            <TabsTrigger value="verification" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Verification Status
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <ProfileForm onSave={handleProfileSave} />
          </TabsContent>

          <TabsContent value="verification">
            <VerificationStatus />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
