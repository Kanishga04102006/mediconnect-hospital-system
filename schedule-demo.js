// Demo of the new doctor schedules
console.log('=== MEDICONNECT DOCTOR SCHEDULES ===\n')

const doctorSchedules = [
  {
    hospital: "CityCare Hospital",
    doctors: [
      { name: "Dr. Sarah Johnson", specialization: "General Medicine", start: "9:30 AM", end: "5:00 PM" },
      { name: "Dr. Aisha Khan", specialization: "Cardiology", start: "11:00 AM", end: "6:00 PM" },
      { name: "Dr. Marco Silva", specialization: "Dermatology", start: "11:00 AM", end: "7:00 PM" }
    ]
  },
  {
    hospital: "Green Valley Medical", 
    doctors: [
      { name: "Dr. Michael Brown", specialization: "General Medicine", start: "9:30 AM", end: "6:00 PM" },
      { name: "Dr. Lin Chen", specialization: "Pediatrics", start: "11:00 AM", end: "8:00 PM" },
      { name: "Dr. Priya Patel", specialization: "Orthopedics", start: "11:00 AM", end: "9:00 PM" }
    ]
  }
]

doctorSchedules.forEach(hospital => {
  console.log(`🏥 ${hospital.hospital}`)
  console.log('─'.repeat(50))
  
  hospital.doctors.forEach(doctor => {
    const type = doctor.specialization === "General Medicine" ? "👨‍⚕️ GENERAL" : "🩺 SPECIALIST"
    console.log(`${type} | ${doctor.name}`)
    console.log(`    📋 ${doctor.specialization}`)
    console.log(`    🕐 ${doctor.start} - ${doctor.end}`)
    console.log('')
  })
  
  console.log('')
})

console.log('=== KEY CHANGES ===')
console.log('✅ General Medicine doctors start at 9:30 AM')
console.log('✅ Specialist doctors start at 11:00 AM') 
console.log('✅ 15-minute appointment slots available')
console.log('✅ Extended evening hours for specialists')
console.log('✅ 3 consecutive days booking window')