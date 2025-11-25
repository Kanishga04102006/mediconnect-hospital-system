"use client"

import useSWR, { mutate as globalMutate } from "swr"
import type { DB, ID, Patient, Admin, Hospital, Doctor, Slot, Appointment, RescheduleRequest } from "./types"

const DB_KEY = "mediconnect-db"

function id(): ID {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function seedHospitals(): Hospital[] {
  const now = new Date()
  const mkSlots = (startHour: number, startMinute: number, endHour: number) => {
    const slots: Slot[] = []
    // Create slots for 3 consecutive days
    for (let dayOffset = 0; dayOffset < 3; dayOffset++) {
      // Create 15-minute slots throughout the working day
      for (let hour = startHour; hour < endHour; hour++) {
        for (let minute = (hour === startHour ? startMinute : 0); minute < 60; minute += 15) {
          const dt = new Date(now)
          dt.setDate(now.getDate() + dayOffset)
          dt.setHours(hour, minute, 0, 0)
          slots.push({ 
            id: id(), 
            time: dt.toISOString(), 
            available: true 
          } as Slot)
        }
      }
    }
    return slots
  }
  return [
    {
      id: id(),
      name: "CityCare Hospital",
      address: "12 Wellness Ave, Downtown",
      doctors: [
        { id: id(), name: "Dr. Sarah Johnson", specialization: "General Medicine", slots: mkSlots(9, 30, 17), active: true }, // General: 9:30 AM to 5:00 PM
        { id: id(), name: "Dr. Aisha Khan", specialization: "Cardiology", slots: mkSlots(11, 0, 18), active: true }, // Specialist: 11:00 AM to 6:00 PM
        { id: id(), name: "Dr. Marco Silva", specialization: "Dermatology", slots: mkSlots(11, 0, 19), active: true }, // Specialist: 11:00 AM to 7:00 PM
      ],
    },
    {
      id: id(),
      name: "Green Valley Medical",
      address: "44 Greenway Rd, Northside",
      doctors: [
        { id: id(), name: "Dr. Michael Brown", specialization: "General Medicine", slots: mkSlots(9, 30, 18), active: true }, // General: 9:30 AM to 6:00 PM
        { id: id(), name: "Dr. Lin Chen", specialization: "Pediatrics", slots: mkSlots(11, 0, 20), active: true }, // Specialist: 11:00 AM to 8:00 PM
        { id: id(), name: "Dr. Priya Patel", specialization: "Orthopedics", slots: mkSlots(11, 0, 21), active: true }, // Specialist: 11:00 AM to 9:00 PM
      ],
    },
  ]
}

function getDB(): DB {
  if (typeof window === "undefined")
    return {
      patients: [],
      admins: [],
      hospitals: [],
      appointments: [],
      notifications: [],
      rescheduleRequests: [],
      session: {},
    }
  const raw = localStorage.getItem(DB_KEY)
  if (raw) return JSON.parse(raw) as DB
  const initial: DB = {
    patients: [],
    admins: [],
    hospitals: seedHospitals(),
    appointments: [],
    notifications: [],
    rescheduleRequests: [],
    session: {},
  }
  localStorage.setItem(DB_KEY, JSON.stringify(initial))
  return initial
}

function setDB(db: DB) {
  localStorage.setItem(DB_KEY, JSON.stringify(db))
}

const fetcher = async () => getDB()

// Function to maintain 3-day rolling window for appointment slots
function maintainRollingSlots(db: DB) {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  
  db.hospitals.forEach(hospital => {
    hospital.doctors.forEach(doctor => {
      // Remove slots that are older than today
      doctor.slots = doctor.slots.filter(slot => {
        const slotDate = new Date(slot.time)
        const slotDay = new Date(slotDate.getFullYear(), slotDate.getMonth(), slotDate.getDate())
        return slotDay >= today
      })
      
      // Check if we need to add more days to maintain 3-day window
      const uniqueDays = new Set()
      doctor.slots.forEach(slot => {
        const slotDate = new Date(slot.time)
        const dayKey = `${slotDate.getFullYear()}-${slotDate.getMonth()}-${slotDate.getDate()}`
        uniqueDays.add(dayKey)
      })
      
      // Add new days if we have less than 3 days
      const daysNeeded = 3 - uniqueDays.size
      if (daysNeeded > 0) {
        const maxDate = doctor.slots.length > 0 
          ? Math.max(...doctor.slots.map(s => new Date(s.time).getTime()))
          : today.getTime()
        
        const lastDay = new Date(maxDate)
        
        for (let i = 1; i <= daysNeeded; i++) {
          const newDay = new Date(lastDay)
          newDay.setDate(lastDay.getDate() + i)
          
          // Get doctor's working hours based on their schedule
          let startHour = 9, startMinute = 30, endHour = 17 // Default hours
          
          // General Medicine doctors start at 9:30 AM
          if (doctor.specialization === "General Medicine") {
            startHour = 9; startMinute = 30;
            endHour = doctor.name.includes("Sarah") ? 17 : 18; // Sarah: 5PM, Michael: 6PM
          }
          // Specialist doctors start at 11:00 AM
          else if (doctor.name.includes("Aisha")) {
            startHour = 11; startMinute = 0; endHour = 18; // 11 AM to 6 PM
          } else if (doctor.name.includes("Marco")) {
            startHour = 11; startMinute = 0; endHour = 19; // 11 AM to 7 PM
          } else if (doctor.name.includes("Lin")) {
            startHour = 11; startMinute = 0; endHour = 20; // 11 AM to 8 PM
          } else if (doctor.name.includes("Priya")) {
            startHour = 11; startMinute = 0; endHour = 21; // 11 AM to 9 PM
          }
          
          // Add 15-minute slots for this day
          for (let hour = startHour; hour < endHour; hour++) {
            for (let minute = (hour === startHour ? startMinute : 0); minute < 60; minute += 15) {
              const slotTime = new Date(newDay)
              slotTime.setHours(hour, minute, 0, 0)
              
              doctor.slots.push({
                id: id(),
                time: slotTime.toISOString(),
                available: true
              })
            }
          }
        }
        
        // Sort slots by time
        doctor.slots.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime())
      }
    })
  })
}

export function useDB() {
  const { data, error, isLoading, mutate } = useSWR<DB>(DB_KEY, fetcher, { revalidateOnFocus: false })
  
  // Maintain rolling slots when data is loaded
  if (data && !isLoading && !error) {
    maintainRollingSlots(data)
    setDB(data)
  }
  
  return { data: data!, error, isLoading, mutate }
}

// Actions
export const actions = {
  registerPatient: async (name: string, email: string, password: string) => {
    const db = getDB()
    if (db.patients.some((p) => p.email === email)) throw new Error("Email already registered")
    const patient: Patient = { id: id(), name, email, password, detailsCompleted: false }
    db.patients.push(patient)
    db.session = { patientId: patient.id }
    setDB(db)
    await globalMutate(DB_KEY, db, false)
    return patient
  },
  loginPatient: async (email: string, password: string) => {
    const db = getDB()
    const p = db.patients.find((x) => x.email === email && x.password === password)
    if (!p) throw new Error("Invalid credentials")
    db.session = { patientId: p.id }
    setDB(db)
    await globalMutate(DB_KEY, db, false)
    return p
  },
  logoutPatient: async () => {
    const db = getDB()
    db.session.patientId = undefined
    setDB(db)
    await globalMutate(DB_KEY, db, false)
  },
  registerAdmin: async (name: string, email: string, password: string, hospitalName: string) => {
    const db = getDB()
    if (db.admins.some((a) => a.email === email)) throw new Error("Email already registered")
    let hospital = db.hospitals.find((h) => h.name.toLowerCase() === hospitalName.toLowerCase())
    if (!hospital) {
      hospital = { id: id(), name: hospitalName, address: "Address TBD", doctors: [] }
      db.hospitals.push(hospital)
    }
    const admin: Admin = { id: id(), name, email, password, hospitalId: hospital.id }
    db.admins.push(admin)
    db.session = { adminId: admin.id }
    setDB(db)
    await globalMutate(DB_KEY, db, false)
    return admin
  },
  loginAdmin: async (email: string, password: string, hospitalName: string) => {
    const db = getDB()
    const a = db.admins.find((x) => x.email === email && x.password === password)
    if (!a) throw new Error("Invalid credentials")
    const hospital = db.hospitals.find((h) => h.id === a.hospitalId)
    if (!hospital || hospital.name.toLowerCase() !== hospitalName.toLowerCase()) {
      throw new Error("Hospital name does not match")
    }
    db.session = { adminId: a.id }
    setDB(db)
    await globalMutate(DB_KEY, db, false)
    return a
  },
  logoutAdmin: async () => {
    const db = getDB()
    db.session.adminId = undefined
    setDB(db)
    await globalMutate(DB_KEY, db, false)
  },
  updatePatientDetails: async (patientId: ID, details: Partial<Patient>) => {
    const db = getDB()
    const p = db.patients.find((x) => x.id === patientId)
    if (!p) throw new Error("Patient not found")
    Object.assign(p, details, { detailsCompleted: true })
    setDB(db)
    await globalMutate(DB_KEY, db, false)
  },
  addDoctor: async (hospitalId: ID, name: string, specialization: string) => {
    const db = getDB()
    const hospital = db.hospitals.find((h) => h.id === hospitalId)
    if (!hospital) throw new Error("Hospital not found")
    const doctor: Doctor = { id: id(), name, specialization, slots: [], active: true }
    hospital.doctors.push(doctor)
    setDB(db)
    await globalMutate(DB_KEY, db, false)
  },
  toggleDoctorActive: async (hospitalId: ID, doctorId: ID) => {
    const db = getDB()
    const d = db.hospitals.find((h) => h.id === hospitalId)?.doctors.find((d) => d.id === doctorId)
    if (!d) throw new Error("Doctor not found")
    d.active = !d.active
    setDB(db)
    await globalMutate(DB_KEY, db, false)
  },
  addSlot: async (hospitalId: ID, doctorId: ID, timeISO: string) => {
    const db = getDB()
    const d = db.hospitals.find((h) => h.id === hospitalId)?.doctors.find((d) => d.id === doctorId)
    if (!d) throw new Error("Doctor not found")
    d.slots.push({ id: id(), time: timeISO, available: true })
    setDB(db)
    await globalMutate(DB_KEY, db, false)
  },
  closeSlot: async (hospitalId: ID, doctorId: ID, slotId: ID) => {
    const db = getDB()
    const s = db.hospitals
      .find((h) => h.id === hospitalId)
      ?.doctors.find((d) => d.id === doctorId)
      ?.slots.find((s) => s.id === slotId)
    if (!s) throw new Error("Slot not found")
    s.available = false
    setDB(db)
    await globalMutate(DB_KEY, db, false)
  },
  bookAppointment: async (patientId: ID, hospitalId: ID, doctorId: ID, slotId: ID) => {
    const db = getDB()
    
    // Verify patient is currently logged in and is the one making the request
    if (!db.session?.patientId || db.session.patientId !== patientId) {
      throw new Error("Invalid session. Please login again.")
    }
    
    // Verify patient exists
    const patient = db.patients?.find((p) => p.id === patientId)
    if (!patient) {
      throw new Error("Patient not found. Please login again.")
    }
    
    const doc = db.hospitals?.find((h) => h.id === hospitalId)?.doctors?.find((d) => d.id === doctorId)
    const slot = doc?.slots?.find((s) => s.id === slotId)
    if (!doc || !slot || !slot.available) throw new Error("Slot unavailable")

    // Check if patient already has an appointment with this doctor on the same day
    const slotDate = new Date(slot.time)
    const slotDateString = slotDate.toDateString() // Get just the date part (without time)
    
    const existingAppointment = db.appointments?.find((appt) => {
      // Only check for active appointments (not cancelled) for the CURRENT patient
      if (appt.patientId === patientId && appt.doctorId === doctorId && 
          (appt.status === "booked" || appt.status === "rescheduled" || appt.status === "reschedule-requested")) {
        const existingSlot = db.hospitals
          ?.find((h) => h.id === appt.hospitalId)
          ?.doctors?.find((d) => d.id === appt.doctorId)
          ?.slots?.find((s) => s.id === appt.slotId)
        
        if (existingSlot) {
          const existingDate = new Date(existingSlot.time)
          return existingDate.toDateString() === slotDateString
        }
      }
      return false
    })

    if (existingAppointment) {
      throw new Error(`You already have an appointment with ${doc.name} on ${slotDateString}. You can only book one slot per doctor per day.`)
    }

    slot.available = false
    const appt: Appointment = { id: id(), patientId, hospitalId, doctorId, slotId, status: "booked", rescheduleCount: 0 }
    db.appointments = db.appointments || []
    db.appointments.push(appt)

    db.notifications.push({
      id: id(),
      patientId,
      type: "reminder",
      message: `Your token was booked successfully with ${doc.name} on ${new Date(slot.time).toLocaleString()}`,
      createdAt: new Date().toISOString(),
    })

    const hospitalAdmins = db.admins.filter((a) => a.hospitalId === hospitalId)
    hospitalAdmins.forEach((admin) => {
      db.notifications.push({
        id: id(),
        adminId: admin.id,
        type: "booking",
        message: `The slot for ${doc.name} on ${new Date(slot.time).toLocaleString()} has been booked by a patient`,
        createdAt: new Date().toISOString(),
      })
    })

    setDB(db)
    await globalMutate(DB_KEY, db, false)
    return appt
  },
  cancelAppointment: async (appointmentId: ID) => {
    const db = getDB()
    const appt = db.appointments.find((a) => a.id === appointmentId)
    if (!appt) throw new Error("Appointment not found")
    
    // Find the slot and make it available again
    const slot = db.hospitals
      .find((h) => h.id === appt.hospitalId)
      ?.doctors.find((d) => d.id === appt.doctorId)
      ?.slots.find((s) => s.id === appt.slotId)
    
    if (slot) {
      slot.available = true
    }
    
    // Update appointment status
    appt.status = "cancelled"
    
    // Notify patient about cancellation
    db.notifications.push({
      id: id(),
      patientId: appt.patientId,
      type: "reminder",
      message: `Your appointment has been cancelled successfully. The time slot is now available for other patients.`,
      createdAt: new Date().toISOString(),
    })
    
    // Notify admin about cancellation
    const hospitalAdmins = db.admins.filter((a) => a.hospitalId === appt.hospitalId)
    hospitalAdmins.forEach((admin) => {
      db.notifications.push({
        id: id(),
        adminId: admin.id,
        type: "booking",
        message: `A patient has cancelled their appointment. The time slot is now available.`,
        createdAt: new Date().toISOString(),
      })
    })
    
    setDB(db)
    await globalMutate(DB_KEY, db, false)
  },
  requestReschedule: async (appointmentId: ID, note?: string) => {
    const db = getDB()
    const appt = db.appointments?.find((a) => a.id === appointmentId)
    if (!appt) throw new Error("Appointment not found")
    
    // Verify patient is currently logged in and owns this appointment
    if (!db.session?.patientId || db.session.patientId !== appt.patientId) {
      throw new Error("Invalid session. Please login again.")
    }
    
    // Check if appointment already has a reschedule request or has been rescheduled
    if (appt.status === "reschedule-requested") {
      throw new Error("Reschedule request already submitted. Please wait for admin approval.")
    }
    
    if (appt.status === "rescheduled" || (appt.rescheduleCount && appt.rescheduleCount >= 1)) {
      throw new Error("This appointment has already been rescheduled. Each appointment can only be rescheduled once.")
    }
    
    // Check if there's already a pending reschedule request for this appointment
    const existingRequest = db.rescheduleRequests?.find(
      (req) => req.appointmentId === appointmentId && req.status === "pending"
    )
    if (existingRequest) {
      throw new Error("A reschedule request is already pending for this appointment.")
    }
    
    // Update appointment status to show reschedule requested
    appt.status = "reschedule-requested"
    
    const req: RescheduleRequest = {
      id: id(),
      appointmentId,
      patientId: appt.patientId,
      hospitalId: appt.hospitalId,
      doctorId: appt.doctorId,
      currentSlotId: appt.slotId,
      note,
      status: "pending",
    }
    db.rescheduleRequests = db.rescheduleRequests || []
    db.rescheduleRequests.push(req)
    
    // Add notification to admin
    const hospitalAdmins = db.admins?.filter((a) => a.hospitalId === appt.hospitalId) || []
    hospitalAdmins.forEach((admin) => {
      db.notifications = db.notifications || []
      db.notifications.push({
        id: id(),
        adminId: admin.id,
        type: "reschedule",
        message: `Patient has requested to reschedule their appointment. Review the request in your dashboard.`,
        createdAt: new Date().toISOString(),
      })
    })
    
    setDB(db)
    await globalMutate(DB_KEY, db, false)
    return req
  },
  adminApproveReschedule: async (requestId: ID, newSlotId: ID) => {
    const db = getDB()
    const req = db.rescheduleRequests.find((r) => r.id === requestId)
    if (!req) throw new Error("Request not found")
    const appt = db.appointments.find((a) => a.id === req.appointmentId)
    const doctor = db.hospitals.find((h) => h.id === req.hospitalId)?.doctors.find((d) => d.id === req.doctorId)
    const newSlot = doctor?.slots.find((s) => s.id === newSlotId)
    const oldSlot = doctor?.slots.find((s) => s.id === req.currentSlotId)
    if (!appt || !newSlot || !newSlot.available) throw new Error("New slot unavailable")
    
    // Free old slot and book new slot
    if (oldSlot) oldSlot.available = true
    newSlot.available = false
    
    // Update appointment details
    appt.slotId = newSlot.id
    appt.status = "rescheduled"
    appt.rescheduleCount = (appt.rescheduleCount || 0) + 1
    
    // Update request status
    req.status = "approved"
    
    // Notify patient about successful reschedule
    db.notifications.push({
      id: id(),
      patientId: appt.patientId,
      type: "reschedule",
      message: `Your appointment has been rescheduled to ${new Date(newSlot.time).toLocaleString()}. Note: This appointment cannot be rescheduled again.`,
      createdAt: new Date().toISOString(),
    })
    
    setDB(db)
    await globalMutate(DB_KEY, db, false)
  },
  adminRejectReschedule: async (requestId: ID, reason?: string) => {
    const db = getDB()
    const req = db.rescheduleRequests.find((r) => r.id === requestId)
    if (!req) throw new Error("Request not found")
    const appt = db.appointments.find((a) => a.id === req.appointmentId)
    if (!appt) throw new Error("Appointment not found")
    
    // Update request status to rejected
    req.status = "rejected"
    
    // Revert appointment status back to booked (from reschedule-requested)
    appt.status = "booked"
    
    // Notify patient about rejection
    const rejectMessage = reason 
      ? `Your reschedule request has been rejected. Reason: ${reason}`
      : "Your reschedule request has been rejected. Please contact the hospital for more information."
    
    db.notifications.push({
      id: id(),
      patientId: appt.patientId,
      type: "reschedule",
      message: rejectMessage,
      createdAt: new Date().toISOString(),
    })
    
    setDB(db)
    await globalMutate(DB_KEY, db, false)
  },
  sendNotification: async (patientId: ID, type: "reminder" | "reschedule", message: string) => {
    const db = getDB()
    db.notifications.push({ id: id(), patientId, type, message, createdAt: new Date().toISOString() })
    setDB(db)
    await globalMutate(DB_KEY, db, false)
  },
  refreshSlots: async () => {
    // Manually refresh the 3-day rolling slot window
    const db = getDB()
    maintainRollingSlots(db)
    setDB(db)
    await globalMutate(DB_KEY, db, false)
    return db
  },
  clearAllData: async () => {
    // Clear all data and reset to initial state
    const initial: DB = {
      patients: [],
      admins: [],
      hospitals: seedHospitals(),
      appointments: [],
      notifications: [],
      rescheduleRequests: [],
      session: {},
    }
    localStorage.removeItem(DB_KEY)
    localStorage.setItem(DB_KEY, JSON.stringify(initial))
    await globalMutate(DB_KEY, initial, false)
    return initial
  },
  clearAllUsers: async () => {
    // Clear only user accounts (patients and admins) and related data
    const db = getDB()
    
    // Clear all user accounts
    db.patients = []
    db.admins = []
    
    // Clear user-related data
    db.appointments = []
    db.notifications = []
    db.rescheduleRequests = []
    
    // Clear current session
    db.session = {}
    
    // Keep hospitals but reset doctor slots to fresh state
    db.hospitals = seedHospitals()
    
    setDB(db)
    await globalMutate(DB_KEY, db, false)
    return db
  },
}
