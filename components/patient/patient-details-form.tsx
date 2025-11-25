"use client"

import type React from "react"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useDB, actions } from "@/lib/db"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function PatientDetailsAndHospital() {
  const { data } = useDB()
  const router = useRouter()
  const patient = useMemo(() => data?.patients?.find((p) => p.id === data?.session?.patientId), [data])
  const [name, setName] = useState(patient?.name || "")
  const [phone, setPhone] = useState(patient?.phone || "")
  const [age, setAge] = useState(patient?.age?.toString() || "")
  const [gender, setGender] = useState<string>(patient?.gender || "")
  const [hospitalId, setHospitalId] = useState<string>("")

  if (!patient) return <p className="text-muted-foreground">Please login as a patient.</p>

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault()
    await actions.updatePatientDetails(patient.id, {
      name,
      phone,
      age: age ? Number(age) : undefined,
      gender: gender as any,
    })
  }

  const onGo = () => {
    if (hospitalId) router.push(`/patient/hospital/${hospitalId}`)
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Personal Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSave} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 123 4567"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="age">Age</Label>
                <Input id="age" type="number" min={0} value={age} onChange={(e) => setAge(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label>Gender</Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit">Save Details</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Select a Hospital</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Select value={hospitalId} onValueChange={setHospitalId}>
            <SelectTrigger>
              <SelectValue placeholder="Choose hospital" />
            </SelectTrigger>
            <SelectContent>
              {data?.hospitals?.map((h) => (
                <SelectItem key={h.id} value={h.id}>
                  {h.name}
                </SelectItem>
              )) || []}
            </SelectContent>
          </Select>
          <Button onClick={onGo} disabled={!hospitalId}>
            Go to Hospital
          </Button>
          <ul className="text-sm text-muted-foreground list-disc pl-5">
            <li>See doctors, available time slots, and book an appointment.</li>
            <li>We’ll notify you with reminders or reschedules if a doctor becomes unavailable.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
