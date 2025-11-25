"use client"

import { useParams, useRouter } from "next/navigation"
import { BrandHeader } from "@/components/brand-header"
import { useDB, actions } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { useState } from "react"

type ID = string

function formatTime(ts: string) {
  try {
    const date = new Date(ts)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  } catch {
    return ts
  }
}

function formatTimeOnly(ts: string) {
  try {
    const date = new Date(ts)
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  } catch {
    return ts
  }
}

function formatDateOnly(ts: string) {
  try {
    const date = new Date(ts)
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  } catch {
    return ts
  }
}

export default function HospitalPage() {
  const { id } = useParams<{ id: string }>()
  const { data } = useDB()
  const router = useRouter()
  const patient = data?.patients?.find((p) => p.id === data?.session?.patientId)
  const hospital = data?.hospitals?.find((h) => h.id === id)

  if (!patient) {
    return (
      <main>
        <BrandHeader />
        <section className="mx-auto max-w-6xl px-4 py-8">
          <p className="text-muted-foreground">Please login as a patient.</p>
        </section>
      </main>
    )
  }
  if (!hospital) {
    return (
      <main>
        <BrandHeader />
        <section className="mx-auto max-w-6xl px-4 py-8">
          <p className="text-muted-foreground">Hospital not found.</p>
          <Button className="mt-4" onClick={() => router.push("/patient/dashboard")}>
            Back
          </Button>
        </section>
      </main>
    )
  }

  const myAppointments = data?.appointments?.filter((a) => 
    a.patientId === patient?.id && 
    a.hospitalId === hospital?.id &&
    a.status !== "cancelled"
  ) || []

  return (
    <main>
      <BrandHeader />
      <section className="mx-auto max-w-6xl px-4 py-8 grid gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">{hospital.name}</h1>
            <p className="text-sm text-muted-foreground">{hospital.address}</p>
          </div>
          <Button variant="secondary" onClick={() => router.push("/patient/dashboard")}>
            Back to Dashboard
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Available Doctors and Time Slots (Next 3 Days)</CardTitle>
            <p className="text-sm text-muted-foreground">
              Appointment slots are automatically updated daily to maintain a rolling 3-day schedule
            </p>
          </CardHeader>
          <CardContent className="grid gap-6">
            {hospital.doctors.length === 0 ? (
              <p className="text-muted-foreground text-sm">No doctors configured yet.</p>
            ) : (
              hospital.doctors.map((doc) => {
                // Group slots by day
                const slotsByDay = doc.slots.reduce((acc, slot) => {
                  const slotDate = new Date(slot.time)
                  const dayKey = slotDate.toDateString()
                  if (!acc[dayKey]) {
                    acc[dayKey] = []
                  }
                  acc[dayKey].push(slot)
                  return acc
                }, {} as Record<string, typeof doc.slots>)

                return (
                  <div key={doc.id} className="border rounded-md p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="font-medium">{doc.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {doc.specialization} {doc.active ? "" : "(Inactive)"}
                        </div>
                      </div>
                    </div>
                    
                    {Object.keys(slotsByDay).length === 0 ? (
                      <p className="text-sm text-muted-foreground">No slots published yet.</p>
                    ) : (
                      <div className="space-y-4">
                        {Object.entries(slotsByDay)
                          .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
                          .map(([day, slots]) => (
                            <div key={day} className="space-y-2">
                              <h4 className="font-medium text-sm text-slate-600">
                                {formatDateOnly(day)}
                              </h4>
                              <div className="grid md:grid-cols-4 gap-2">
                                {slots
                                  .sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime())
                                  .map((slot) => (
                                    <Button
                                      key={slot.id}
                                      variant={slot.available ? "default" : "secondary"}
                                      disabled={!slot.available || !doc.active}
                                      onClick={() => actions.bookAppointment(patient.id, hospital.id, doc.id, slot.id)}
                                      className="justify-center text-xs py-2 px-3"
                                      aria-disabled={!slot.available || !doc.active}
                                      title={slot.available ? `Book ${formatTimeOnly(slot.time)} slot` : `${formatTimeOnly(slot.time)} - Unavailable`}
                                      style={{
                                        backgroundColor: slot.available ? "#87E4DB" : undefined,
                                        borderColor: slot.available ? "#87E4DB" : undefined,
                                        color: slot.available ? "#1f2937" : undefined,
                                      }}
                                    >
                                      {formatTimeOnly(slot.time)}
                                      {!slot.available && " (Booked)"}
                                    </Button>
                                  ))}
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your Appointments</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {myAppointments.length === 0 ? (
              <p className="text-sm text-muted-foreground">No appointments yet.</p>
            ) : (
              myAppointments.map((a) => {
                const doc = hospital.doctors.find((d) => d.id === a.doctorId)
                const slot = doc?.slots.find((s) => s.id === a.slotId)
                return (
                  <div
                    key={a.id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-3 border rounded-md p-3"
                  >
                    <div>
                      <div className="font-medium">{doc?.name}</div>
                      <div className="text-sm text-muted-foreground">{doc?.specialization}</div>
                      <div className="text-sm">When: {slot ? formatTime(slot.time) : "Unknown"}</div>
                    </div>
                    <RescheduleButton appointmentId={a.id} />
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </section>
    </main>
  )
}

function RescheduleButton({ appointmentId }: { appointmentId: ID }) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const handleSubmit = async () => {
    try {
      setLoading(true)
      setError(null)
      await actions.requestReschedule(appointmentId, note)
      setOpen(false)
      setNote("")
      // Optionally add success notification here
    } catch (err: any) {
      setError(err.message || "Failed to submit reschedule request")
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="grid gap-2">
      <Button variant="secondary" onClick={() => setOpen(!open)} aria-expanded={open}>
        Request Reschedule
      </Button>
      {open && (
        <div className="grid gap-2">
          <Textarea 
            placeholder="Optional note" 
            value={note} 
            onChange={(e) => setNote(e.target.value)} 
          />
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
          <Button
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit Request"}
          </Button>
        </div>
      )}
    </div>
  )
}
