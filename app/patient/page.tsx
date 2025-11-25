import { BrandHeader } from "@/components/brand-header"
import { AuthPortal } from "@/components/auth/auth-portal"

export default function PatientAuthPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#87E4DB] via-[#baf3ec] to-white">
      <BrandHeader />
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Patient Portal
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Access your healthcare dashboard, book appointments, and manage your medical records.
          </p>
        </div>
        <AuthPortal role="patient" />
      </section>
    </main>
  )
}
