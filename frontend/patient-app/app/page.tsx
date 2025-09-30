import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Phone, Shield, Users, Clock, FileText, MapPin } from "lucide-react"
import { GovernmentHeader } from "@/components/ui/government-header"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-blue-50">
      {/* Header */}
      <GovernmentHeader/>

      {/* Hero Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <h2 className="text-4xl md:text-5xl font-bold text-blue-900 mb-6 text-balance">
            Healthcare at Your Fingertips
          </h2>
          <p className="text-xl text-gray-700 mb-8 text-pretty leading-relaxed">
            Connect with qualified doctors from the comfort of your home. Secure, reliable, and accessible healthcare
            for all Indians.
          </p>
          <Link href="/login">
            <Button
              size="lg"
              className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 text-lg font-semibold rounded-lg shadow-lg"
            >
              Get Started
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <h3 className="text-3xl font-bold text-center text-blue-900 mb-12">Why Choose Sehat Sarthi?</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-2 border-blue-100 hover:border-orange-200 transition-colors">
              <CardContent className="p-6 text-center">
                <Phone className="w-12 h-12 text-orange-500 mx-auto mb-4" />
                <h4 className="text-xl font-semibold text-blue-900 mb-3">Easy Access</h4>
                <p className="text-gray-600 leading-relaxed">
                  Simple phone-based registration with OTP verification. No complex passwords needed.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-blue-100 hover:border-orange-200 transition-colors">
              <CardContent className="p-6 text-center">
                <Users className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <h4 className="text-xl font-semibold text-blue-900 mb-3">Qualified Doctors</h4>
                <p className="text-gray-600 leading-relaxed">
                  Connect with verified specialists and general practitioners across India.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-blue-100 hover:border-orange-200 transition-colors">
              <CardContent className="p-6 text-center">
                <Clock className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                <h4 className="text-xl font-semibold text-blue-900 mb-3">24/7 Available</h4>
                <p className="text-gray-600 leading-relaxed">
                  Book appointments or join the queue for immediate consultation.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-blue-100 hover:border-orange-200 transition-colors">
              <CardContent className="p-6 text-center">
                <FileText className="w-12 h-12 text-orange-500 mx-auto mb-4" />
                <h4 className="text-xl font-semibold text-blue-900 mb-3">Digital Records</h4>
                <p className="text-gray-600 leading-relaxed">
                  Upload reports, get e-prescriptions, and maintain your health history.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-blue-100 hover:border-orange-200 transition-colors">
              <CardContent className="p-6 text-center">
                <Shield className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <h4 className="text-xl font-semibold text-blue-900 mb-3">Secure & Private</h4>
                <p className="text-gray-600 leading-relaxed">
                  Government-grade security ensures your medical data stays protected.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-blue-100 hover:border-orange-200 transition-colors">
              <CardContent className="p-6 text-center">
                <MapPin className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                <h4 className="text-xl font-semibold text-blue-900 mb-3">CSC Support</h4>
                <p className="text-gray-600 leading-relaxed">
                  Find nearest Common Service Centers for assisted consultations.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-blue-900">
        <div className="container mx-auto text-center max-w-4xl">
          <h3 className="text-3xl font-bold text-white mb-6">Start Your Healthcare Journey Today</h3>
          <p className="text-xl text-blue-100 mb-8 text-pretty">
            Join millions of Indians who trust Sehat Sarthi for their healthcare needs.
          </p>
          <Link href="/login">
            <Button
              size="lg"
              className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 text-lg font-semibold rounded-lg shadow-lg"
            >
              Register Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 px-4">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center space-x-4 mb-4">
            <div className="w-8 h-8 bg-orange-500 rounded-full"></div>
            <div className="w-8 h-8 bg-white rounded-full"></div>
            <div className="w-8 h-8 bg-green-600 rounded-full"></div>
          </div>
          <p className="text-gray-300">© 2024 Government of India. All rights reserved.</p>
          <p className="text-sm text-gray-400 mt-2">Ministry of Health and Family Welfare</p>
        </div>
      </footer>
    </div>
  )
}
