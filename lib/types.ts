export type ID = string

export type Role = "patient" | "admin"

export interface Patient {
  id: ID
  name: string
  email: string
  password: string
  phone?: string
  age?: number
  gender?: "Male" | "Female" | "Other"
  detailsCompleted?: boolean
}

export interface Admin {
  id: ID
  name: string
  email: string
  password: string
  hospitalId: ID
}

export interface Slot {
  id: ID
  time: string // ISO string
  available: boolean
}

export interface Doctor {
  id: ID
  name: string
  specialization: string
  slots: Slot[]
  active: boolean
}

export interface Hospital {
  id: ID
  name: string
  address: string
  doctors: Doctor[]
}

export interface Appointment {
  id: ID
  patientId: ID
  hospitalId: ID
  doctorId: ID
  slotId: ID
  status: "booked" | "rescheduled" | "cancelled" | "reschedule-requested"
  rescheduleCount?: number // Track number of reschedule attempts
}

export interface Notification {
  id: ID
  patientId?: ID // made optional so admin notifications can use adminId instead
  adminId?: ID // added adminId for admin notifications
  type: "reminder" | "reschedule" | "booking" // added "booking" type for admin notifications
  message: string
  createdAt: string
  read?: boolean
}

export interface RescheduleRequest {
  id: ID
  appointmentId: ID
  patientId: ID
  hospitalId: ID
  doctorId: ID
  currentSlotId: ID
  note?: string
  status: "pending" | "approved" | "rejected"
}

export interface Session {
  patientId?: ID
  adminId?: ID
}

export interface DB {
  patients: Patient[]
  admins: Admin[]
  hospitals: Hospital[]
  appointments: Appointment[]
  notifications: Notification[]
  rescheduleRequests: RescheduleRequest[]
  session: Session
}
