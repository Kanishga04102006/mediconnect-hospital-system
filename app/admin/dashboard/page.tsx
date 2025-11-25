"use client"

import { BrandHeader } from "@/components/brand-header"
import { useDB, actions } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import type { ID } from "@/lib/types" // Declare ID type

function formatTime(ts: string) {
  try {
    return new Date(ts).toLocaleString()
  } catch {
    return ts
  }
}

export default function AdminDashboardPage() {
  const { data } = useDB()
  const router = useRouter()
  const admin = data?.admins?.find((a) => a.id === data?.session?.adminId)
  const hospital = data?.hospitals?.find((h) => h.id === admin?.hospitalId)

  const adminNotifications = data?.notifications?.filter((n) => n.adminId === admin?.id && !n.read) || []

  const handleLogout = async () => {
    await actions.logoutAdmin()
    router.push('/')
  }

  return (
    <main>
      <BrandHeader />
      <section className="mx-auto max-w-6xl px-4 py-8 grid gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
          {admin && (
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={async () => {
                  await actions.refreshSlots()
                  alert("3-day appointment slots refreshed successfully!")
                  window.location.reload()
                }}
              >
                Refresh Slots
              </Button>
              <Button variant="secondary" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          )}
        </div>

        {!admin ? (
          <p className="text-sm text-muted-foreground">Please login as a hospital admin.</p>
        ) : !hospital ? (
          <p className="text-sm text-muted-foreground">Hospital not found for this admin.</p>
        ) : (
          <>
            {adminNotifications.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Notifications</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2">
                  {adminNotifications.map((n) => (
                    <div key={n.id} className="border rounded-md p-3 text-sm">
                      <div className="font-medium">{n.type === "booking" ? "New Booking" : n.type}</div>
                      <div className="text-muted-foreground">{n.message}</div>
                      <div className="text-xs text-muted-foreground mt-1">{formatTime(n.createdAt)}</div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Hospital: {hospital.name}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
                <AddDoctorForm hospitalId={hospital.id} />
                <ManageDoctors hospitalId={hospital.id} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Reschedule Requests</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                {data.rescheduleRequests.filter((r) => r.hospitalId === hospital.id && r.status === "pending")
                  .length === 0 ? (
                  <p className="text-sm text-muted-foreground">No pending reschedule requests.</p>
                ) : (
                  data.rescheduleRequests
                    .filter((r) => r.hospitalId === hospital.id && r.status === "pending")
                    .map((r) => {
                      const doc = hospital.doctors.find((d) => d.id === r.doctorId)
                      const patient = data.patients.find((p) => p.id === r.patientId)
                      return (
                        <div key={r.id} className="border rounded-md p-3 grid gap-2">
                          <div className="text-sm">
                            <span className="font-medium">{patient?.name}</span> requests reschedule with {doc?.name}
                            {r.note && <div className="text-muted-foreground mt-1">Note: {r.note}</div>}
                          </div>
                          <ApproveRescheduleControls requestId={r.id} hospitalId={hospital.id} doctorId={r.doctorId} />
                        </div>
                      )
                    })
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Send Notification to Patient</CardTitle>
              </CardHeader>
              <CardContent>
                <SendNotification />
              </CardContent>
            </Card>
          </>
        )}
      </section>
    </main>
  )
}

function AddDoctorForm({ hospitalId }: { hospitalId: ID }) {
  const [name, setName] = useState("")
  const [spec, setSpec] = useState("")
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        if (!name || !spec) return
        await actions.addDoctor(hospitalId, name, spec)
        setName("")
        setSpec("")
      }}
      className="grid md:grid-cols-3 gap-3 items-end"
    >
      <div className="grid gap-2">
        <Label htmlFor="docname">Doctor Name</Label>
        <Input
          id="docname"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Dr. Jane Doe"
          required
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="spec">Specialization</Label>
        <Input id="spec" value={spec} onChange={(e) => setSpec(e.target.value)} placeholder="Cardiology" required />
      </div>
      <Button type="submit">Add Doctor</Button>
    </form>
  )
}

function ManageDoctors({ hospitalId }: { hospitalId: ID }) {
  const { data } = useDB()
  const hospital = data.hospitals.find((h) => h.id === hospitalId)!
  return (
    <div className="grid gap-4">
      {hospital.doctors.length === 0 ? (
        <p className="text-sm text-muted-foreground">No doctors yet.</p>
      ) : (
        hospital.doctors.map((doc) => (
          <div key={doc.id} className="border rounded-md p-4 grid gap-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{doc.name}</div>
                <div className="text-sm text-muted-foreground">
                  {doc.specialization} {doc.active ? "" : "(Inactive)"}
                </div>
              </div>
              <Button variant="secondary" onClick={() => actions.toggleDoctorActive(hospitalId, doc.id)}>
                {doc.active ? "Deactivate" : "Activate"}
              </Button>
            </div>
            <SlotManager hospitalId={hospitalId} doctorId={doc.id} />
          </div>
        ))
      )}
    </div>
  )
}

function SlotManager({ hospitalId, doctorId }: { hospitalId: ID; doctorId: ID }) {
  const { data } = useDB()
  const doctor = useMemo(
    () => data.hospitals.flatMap((h) => h.doctors).find((d) => d.id === doctorId),
    [data, doctorId],
  )
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  return (
    <div className="grid gap-3">
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (!date || !time) return
          const iso = new Date(`${date}T${time}:00`).toISOString()
          await actions.addSlot(hospitalId, doctorId, iso)
          setDate("")
          setTime("")
        }}
        className="grid md:grid-cols-4 gap-3 items-end"
      >
        <div className="grid gap-2">
          <Label htmlFor="date">Date</Label>
          <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="time">Time</Label>
          <Input id="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
        </div>
        <div />
        <Button type="submit">Add Slot</Button>
      </form>
      <div className="grid md:grid-cols-3 gap-2">
        {doctor?.slots.length ? (
          doctor.slots.map((s) => (
            <Button
              key={s.id}
              variant={s.available ? "default" : "secondary"}
              onClick={() => actions.closeSlot(hospitalId, doctorId, s.id)}
            >
              {formatTime(s.time)} {s.available ? "(Open)" : "(Closed)"}
            </Button>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">No slots yet.</p>
        )}
      </div>
    </div>
  )
}

function ApproveRescheduleControls({
  requestId,
  hospitalId,
  doctorId,
}: { requestId: ID; hospitalId: ID; doctorId: ID }) {
  const { data } = useDB()
  const doctor = data.hospitals.find((h) => h.id === hospitalId)?.doctors.find((d) => d.id === doctorId)
  const [slotId, setSlotId] = useState<string>("")
  return (
    <div className="grid md:grid-cols-3 gap-3 items-end">
      <div className="grid gap-2">
        <Label>Select New Slot</Label>
        <Select value={slotId} onValueChange={setSlotId}>
          <SelectTrigger>
            <SelectValue placeholder="Choose slot" />
          </SelectTrigger>
          <SelectContent>
            {doctor?.slots
              .filter((s) => s.available)
              .map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {formatTime(s.time)}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>
      <Button disabled={!slotId} onClick={() => actions.adminApproveReschedule(requestId, slotId)}>
        Approve Reschedule
      </Button>
    </div>
  )
}

function SendNotification() {
  const { data } = useDB()
  const [patientId, setPatientId] = useState<string>("")
  const [type, setType] = useState<"reminder" | "reschedule" | "">("")
  const [message, setMessage] = useState("")
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        if (!patientId || !type || !message) return
        await actions.sendNotification(patientId, type, message)
        setMessage("")
      }}
      className="grid md:grid-cols-4 gap-3 items-end"
    >
      <div className="grid gap-2">
        <Label>Patient</Label>
        <Select value={patientId} onValueChange={(v) => setPatientId(v)}>
          <SelectTrigger>
            <SelectValue placeholder="Select patient" />
          </SelectTrigger>
          <SelectContent>
            {data.patients.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name} ({p.email})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label>Type</Label>
        <Select value={type} onValueChange={(v) => setType(v as any)}>
          <SelectTrigger>
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="reminder">Reminder</SelectItem>
            <SelectItem value="reschedule">Reschedule</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="msg">Message</Label>
        <Input id="msg" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Message to patient" />
      </div>
      <Button type="submit">Send</Button>
    </form>
  )
}
