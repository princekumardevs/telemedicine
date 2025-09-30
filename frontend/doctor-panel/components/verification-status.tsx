"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, Clock, AlertCircle, Upload, FileText } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

export function VerificationStatus() {
  const { doctor } = useAuth()

  const verificationSteps = [
    {
      id: "identity",
      title: "Identity Verification",
      description: "Government ID and photo verification",
      status: doctor?.isVerified ? "completed" : "pending",
      required: true,
    },
    {
      id: "license",
      title: "Medical License",
      description: "Medical license verification",
      status: doctor?.license ? "completed" : "pending",
      required: true,
    },
    {
      id: "qualifications",
      title: "Educational Qualifications",
      description: "Medical degree and certification verification",
      status: doctor?.qualifications ? "completed" : "pending",
      required: true,
    },
    {
      id: "background",
      title: "Background Check",
      description: "Professional background verification",
      status: "pending",
      required: true,
    },
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-600" />
      case "rejected":
        return <AlertCircle className="h-5 w-5 text-red-600" />
      default:
        return <Clock className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-100 text-green-800">Verified</Badge>
      case "pending":
        return <Badge variant="secondary">Pending</Badge>
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>
      default:
        return <Badge variant="outline">Not Started</Badge>
    }
  }

  const completedSteps = verificationSteps.filter((step) => step.status === "completed").length
  const totalSteps = verificationSteps.length

  return (
    <div className="space-y-6">
      {/* Overall Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Account Verification Status
            {doctor?.isVerified ? (
              <Badge className="bg-green-100 text-green-800">
                <CheckCircle className="mr-1 h-3 w-3" />
                Verified
              </Badge>
            ) : (
              <Badge variant="secondary">
                <Clock className="mr-1 h-3 w-3" />
                Pending Verification
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!doctor?.isVerified && (
            <Alert className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Your account is pending verification. Complete all verification steps to start accepting patients.
                Verification typically takes 2-3 business days.
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span>Verification Progress</span>
              <span>
                {completedSteps} of {totalSteps} completed
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${(completedSteps / totalSteps) * 100}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Verification Steps */}
      <Card>
        <CardHeader>
          <CardTitle>Verification Requirements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {verificationSteps.map((step) => (
              <div key={step.id} className="flex items-start space-x-4 p-4 border rounded-lg">
                <div className="mt-0.5">{getStatusIcon(step.status)}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">{step.title}</h4>
                    {getStatusBadge(step.status)}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                  {step.status === "pending" && (
                    <Button variant="outline" size="sm" className="mt-2 bg-transparent">
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Documents
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Required Documents */}
      <Card>
        <CardHeader>
          <CardTitle>Required Documents</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 border rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <h4 className="font-semibold">Government ID</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-3">Aadhaar Card, Passport, or Driver's License</p>
              <Button variant="outline" size="sm">
                <Upload className="mr-2 h-4 w-4" />
                Upload ID
              </Button>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <h4 className="font-semibold">Medical License</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-3">Valid medical license from Medical Council</p>
              <Button variant="outline" size="sm">
                <Upload className="mr-2 h-4 w-4" />
                Upload License
              </Button>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <h4 className="font-semibold">Medical Degree</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-3">MBBS or equivalent medical degree certificate</p>
              <Button variant="outline" size="sm">
                <Upload className="mr-2 h-4 w-4" />
                Upload Degree
              </Button>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <h4 className="font-semibold">Specialization Certificate</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Post-graduate specialization certificate (if applicable)
              </p>
              <Button variant="outline" size="sm">
                <Upload className="mr-2 h-4 w-4" />
                Upload Certificate
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
