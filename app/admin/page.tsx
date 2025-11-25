import { BrandHeader } from "@/components/brand-header"
import { AuthPortal } from "@/components/auth/auth-portal"

export default function AdminAuthPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#87E4DB] via-[#baf3ec] to-white">
      <BrandHeader />
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Hospital Admin Portal
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Manage your hospital operations, staff schedules, and patient appointments.
          </p>
        </div>
        <AuthPortal role="admin" />
      </section>
    </main>
  )
}
