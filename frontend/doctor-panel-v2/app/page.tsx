import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Stethoscope, Users, Calendar, FileText, Video, Shield, Globe } from "lucide-react"

export default function LandingPage() {
  const features = [
    {
      icon: Video,
      title: "Secure Video Consultations",
      description: "Conduct secure, encrypted video consultations with patients from anywhere.",
    },
    {
      icon: Users,
      title: "Patient Queue Management",
      description: "Efficiently manage patient queues and waiting rooms in real-time.",
    },
    {
      icon: FileText,
      title: "Digital Prescriptions",
      description: "Generate, share, and store digital prescriptions with automatic PDF generation.",
    },
    {
      icon: Calendar,
      title: "Appointment Scheduling",
      description: "Manage your availability and appointments with an intuitive scheduling system.",
    },
    {
      icon: Shield,
      title: "Secure & Compliant",
      description: "Built with government-grade security and healthcare compliance standards.",
    },
    {
      icon: Globe,
      title: "Multilingual Support",
      description: "Available in all 22 official Indian languages for better accessibility.",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-muted/50 to-background py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <Badge variant="secondary" className="text-sm font-medium px-4 py-2">
              {"Government of India Initiative"}
            </Badge>
          </div>
          <h1 className="gov-header mb-6">{"Welcome to Sehat SarathiPortal"}</h1>
          <p className="gov-subheader mb-8 max-w-2xl mx-auto">
            {
              "Empowering healthcare professionals with secure, government-approved telemedicine solutions. Connect with patients, manage consultations, and provide quality healthcare remotely."
            }
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/login">
              <Button size="lg" className="w-full sm:w-auto text-lg px-8 py-3">
                <Stethoscope className="mr-2 h-5 w-5" />
                {"Sign In as Doctor"}
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg px-8 py-3 bg-transparent">
                {"Register New Account"}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-primary mb-4">{"Comprehensive Telemedicine Features"}</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {"Everything you need to provide excellent remote healthcare services to your patients."}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="h-full hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-muted/30 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">{"10,000+"}</div>
              <div className="text-lg text-muted-foreground">{"Registered Doctors"}</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">{"50,000+"}</div>
              <div className="text-lg text-muted-foreground">{"Consultations Completed"}</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">{"24/7"}</div>
              <div className="text-lg text-muted-foreground">{"Support Available"}</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-primary mb-4">{"Ready to Start Providing Remote Healthcare?"}</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            {
              "Join thousands of healthcare professionals already using our platform to provide quality care to patients across India."
            }
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto text-lg px-8 py-3">
                {"Get Started Today"}
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg px-8 py-3 bg-transparent">
                {"Doctor Login"}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
