"use client"

import { BrandHeader } from "@/components/brand-header"
import { PatientDetailsAndHospital } from "@/components/patient/patient-details-form"
import { useDB, actions } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"

export default function PatientDashboardPage() {
  const { data } = useDB()
  const router = useRouter()
  const patient = data?.patients?.find((p) => p.id === data?.session?.patientId)

  const handleLogout = async () => {
    await actions.logoutPatient()
    router.push('/')
  }

  return (
    <main>
      <BrandHeader />
      <section className="mx-auto max-w-6xl px-4 py-8 grid gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Patient Dashboard</h1>
          {patient && (
            <Button variant="secondary" onClick={handleLogout}>
              Logout
            </Button>
          )}
        </div>
        <PatientDetailsAndHospital />

        <Card>
          <CardHeader>
            <CardTitle>Your Notifications</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {(data?.notifications?.filter((n) => n.patientId === patient?.id) || []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No notifications yet.</p>
            ) : (
              <ul className="grid gap-2">
                {data?.notifications
                  .filter((n) => n.patientId === patient?.id)
                  .reverse()
                  .map((n) => (
                    <li key={n.id} className="text-sm">
                      <span className="font-medium capitalize">{n.type}</span>: {n.message}
                    </li>
                  ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
