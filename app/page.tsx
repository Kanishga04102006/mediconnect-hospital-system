import { BrandHeader } from "@/components/brand-header"
import Link from "next/link"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Heart, Shield, Clock, Users, Stethoscope, Calendar } from "lucide-react"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#87E4DB] via-[#baf3ec] to-white">
      <BrandHeader />
      
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-primary/10 rounded-full">
              <Stethoscope className="h-12 w-12 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-balance bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-4">
            MediConnect
          </h1>
          <p className="text-xl text-muted-foreground text-pretty max-w-2xl mx-auto">
            Seamless hospital token booking system connecting patients with healthcare providers
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <div className="text-center p-6">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <Clock className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            <h3 className="font-semibold mb-2">Quick Booking</h3>
            <p className="text-sm text-muted-foreground">Book appointments in seconds</p>
          </div>
          <div className="text-center p-6">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-green-100 rounded-full">
                <Shield className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <h3 className="font-semibold mb-2">Secure & Private</h3>
            <p className="text-sm text-muted-foreground">Your health data is protected</p>
          </div>
          <div className="text-center p-6">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-purple-100 rounded-full">
                <Users className="h-8 w-8 text-purple-600" />
              </div>
            </div>
            <h3 className="font-semibold mb-2">Expert Care</h3>
            <p className="text-sm text-muted-foreground">Connect with qualified doctors</p>
          </div>
        </div>

        {/* Portal Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="hover:shadow-xl transition-shadow duration-300 border-0 shadow-lg bg-gradient-to-br from-white to-blue-50">
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-primary/10 rounded-full">
                  <Heart className="h-8 w-8 text-primary" />
                </div>
              </div>
              <CardTitle className="text-2xl">Patient Portal</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6 text-center">
              <p className="text-muted-foreground">
                New here? Register first, then login to book appointments with ease.
              </p>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Book appointments</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>View available slots</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Heart className="h-4 w-4" />
                  <span>Manage health records</span>
                </div>
              </div>
              <Button asChild size="lg" className="w-full">
                <Link href="/patient">Access Patient Portal</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-shadow duration-300 border-0 shadow-lg bg-gradient-to-br from-white to-green-50">
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-secondary/20 rounded-full">
                  <Shield className="h-8 w-8 text-secondary-foreground" />
                </div>
              </div>
              <CardTitle className="text-2xl">Hospital Admin</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6 text-center">
              <p className="text-muted-foreground">
                Admins can manage doctors, time slots, and patient notifications efficiently.
              </p>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>Manage staff & doctors</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Configure time slots</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="h-4 w-4" />
                  <span>Monitor operations</span>
                </div>
              </div>
              <Button variant="secondary" asChild size="lg" className="w-full">
                <Link href="/admin">Access Admin Portal</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white/50 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 py-8 text-center">
          <p className="text-sm text-muted-foreground">
            © 2025 MediConnect. Connecting healthcare, one appointment at a time.
          </p>
        </div>
      </footer>
    </main>
  )
}
