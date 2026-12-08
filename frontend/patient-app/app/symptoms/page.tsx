"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { GovernmentHeader } from "@/components/ui/government-header"
import { AuthGuard } from "@/components/auth/auth-guard"
import { Heart, ArrowLeft, ArrowRight, AlertCircle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/components/language-context"

interface Symptom {
  id: string
  name: string
  category: string
}

const commonSymptoms: Symptom[] = [
  { id: "fever", name: "Fever", category: "general" },
  { id: "headache", name: "Headache", category: "general" },
  { id: "cough", name: "Cough", category: "respiratory" },
  { id: "sore_throat", name: "Sore Throat", category: "respiratory" },
  { id: "chest_pain", name: "Chest Pain", category: "cardiac" },
  { id: "shortness_breath", name: "Shortness of Breath", category: "respiratory" },
  { id: "stomach_pain", name: "Stomach Pain", category: "digestive" },
  { id: "nausea", name: "Nausea", category: "digestive" },
  { id: "dizziness", name: "Dizziness", category: "neurological" },
  { id: "fatigue", name: "Fatigue", category: "general" },
  { id: "joint_pain", name: "Joint Pain", category: "musculoskeletal" },
  { id: "skin_rash", name: "Skin Rash", category: "dermatological" },
]

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"

export default function SymptomsPage() {
  const { t } = useLanguage()
  const [step, setStep] = useState(1)
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [additionalInfo, setAdditionalInfo] = useState("")
  const [duration, setDuration] = useState("")
  const [severity, setSeverity] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSymptomToggle = (symptomId: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptomId) ? prev.filter((id) => id !== symptomId) : [...prev, symptomId],
    )
  }

  const handleNext = () => {
    if (step < 3) setStep(step + 1)
  }

  const handleBack = () => {
    if (step > 1) setStep(step - 1)
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError(null)
    try {
      const token = localStorage.getItem("authToken")

      // Prepare the payload as per backend expectations
      const payload = {
        symptoms: selectedSymptoms, // array of symptom IDs
        additionalInfo,
        duration,
        severity,
      }

      const res = await fetch(`${API_BASE_URL}/patient/symptoms`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data?.error || "Failed to submit symptoms. Please try again.")
        setLoading(false)
        return
      }

       // Store the submitted symptoms in localStorage for the next page
    localStorage.setItem("currentSymptoms", JSON.stringify(payload))

    


      router.push("/suggested-doctors")
    } catch (error) {
      setError("Failed to analyze symptoms. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const selectedSymptomNames = selectedSymptoms.map((id) => commonSymptoms.find((s) => s.id === id)?.name).join(", ")

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-b from-white to-blue-50">
        <GovernmentHeader />

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <Link href="/dashboard" className="inline-flex items-center text-blue-900 hover:text-blue-700 mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t("backToDashboard")}
              </Link>
              <h2 className="text-3xl font-bold text-blue-900 mb-2">{t("symptomCheckTitle")}</h2>
              <p className="text-gray-600">{t("symptomCheckSubtitle")}</p>
            </div>

            {/* Progress Indicator */}
            <div className="flex items-center justify-center mb-8">
              <div className="flex items-center space-x-4">
                {[1, 2, 3].map((stepNum) => (
                  <div key={stepNum} className="flex items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                        step >= stepNum ? "bg-orange-500 text-white" : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {stepNum}
                    </div>
                    {stepNum < 3 && (
                      <div className={`w-12 h-1 mx-2 ${step > stepNum ? "bg-orange-500" : "bg-gray-200"}`} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <Card className="border-2 border-blue-100 shadow-lg">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-xl text-blue-900">
                  {step === 1 && "Select Your Symptoms"}
                  {step === 2 && "Additional Information"}
                  {step === 3 && "Review & Submit"}
                </CardTitle>
                <CardDescription className="text-gray-600">
                  {step === 1 && "Choose all symptoms you're currently experiencing"}
                  {step === 2 && "Provide more details about your condition"}
                  {step === 3 && "Review your information before getting recommendations"}
                </CardDescription>
              </CardHeader>

              <CardContent>
                {step === 1 && (
                  <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                      {commonSymptoms.map((symptom) => (
                        <div key={symptom.id} className="flex items-center space-x-3">
                          <Checkbox
                            id={symptom.id}
                            checked={selectedSymptoms.includes(symptom.id)}
                            onCheckedChange={() => handleSymptomToggle(symptom.id)}
                            className="data-[state=checked]:bg-orange-500 data-[state=checked]:border-orange-500"
                          />
                          <Label htmlFor={symptom.id} className="text-sm font-medium text-blue-900 cursor-pointer">
                            {symptom.name}
                          </Label>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                      <Label htmlFor="other-symptoms" className="text-blue-900 font-medium mb-2 block">
                        Other symptoms not listed above:
                      </Label>
                      <Textarea
                        id="other-symptoms"
                        placeholder="Describe any other symptoms you're experiencing..."
                        value={additionalInfo}
                        onChange={(e) => setAdditionalInfo(e.target.value)}
                        className="min-h-20"
                      />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div>
                        <Label className="text-blue-900 font-medium mb-3 block">
                          How long have you been experiencing these symptoms?
                        </Label>
                        <div className="grid grid-cols-2 gap-3">
                          {["Less than 1 day", "1-3 days", "4-7 days", "More than 1 week"].map((option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setDuration(option)}
                              className={`p-3 text-sm border rounded-lg transition-colors ${
                                duration === option
                                  ? "border-orange-500 bg-orange-50 text-orange-700"
                                  : "border-gray-300 hover:border-blue-300 text-gray-700"
                              }`}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label className="text-blue-900 font-medium mb-3 block">
                          How would you rate the severity of your symptoms?
                        </Label>
                        <div className="grid grid-cols-3 gap-3">
                          {["Mild", "Moderate", "Severe"].map((option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setSeverity(option)}
                              className={`p-3 text-sm border rounded-lg transition-colors ${
                                severity === option
                                  ? "border-orange-500 bg-orange-50 text-orange-700"
                                  : "border-gray-300 hover:border-blue-300 text-gray-700"
                              }`}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h4 className="font-semibold text-blue-900 mb-3">Symptom Summary</h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Selected Symptoms:</span>
                          <p className="text-gray-600 mt-1">{selectedSymptomNames || additionalInfo || "None selected"}</p>
                        </div>
                        {additionalInfo && (
                          <div>
                            <span className="font-medium text-gray-700">Other symptoms:</span>
                            <p className="text-gray-600 mt-1">{additionalInfo}</p>
                          </div>
                        )}
                        <div>
                          <span className="font-medium text-gray-700">Duration:</span>
                          <span className="text-gray-600 ml-2">{duration}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Severity:</span>
                          <span className="text-gray-600 ml-2">{severity}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                      <div className="flex items-start space-x-3">
                        <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-yellow-800 mb-1">Important Notice</h4>
                          <p className="text-sm text-yellow-700">
                            This symptom checker is for informational purposes only and does not replace professional
                            medical advice. If you&apos;re experiencing severe symptoms or a medical emergency, please
                            contact emergency services immediately.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md border border-red-200 mt-4">
                    {error}
                  </div>
                )}

                <div className="flex justify-between mt-8">
                  <Button
                    variant="outline"
                    onClick={handleBack}
                    disabled={step === 1}
                    className="border-blue-300 text-blue-900 hover:bg-blue-50 bg-transparent"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>

                  {step < 3 ? (
                    <Button
                      onClick={handleNext}
                      disabled={step === 1 && selectedSymptoms.length === 0 && !additionalInfo}
                      className="bg-orange-500 hover:bg-orange-600 text-white"
                    >
                      Next
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  ) : (
                    <Button
                      onClick={handleSubmit}
                      disabled={loading}
                      className="bg-orange-500 hover:bg-orange-600 text-white"
                    >
                      {loading ? "Analyzing..." : "Get Recommendations"}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}