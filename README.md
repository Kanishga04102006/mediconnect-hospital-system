# 🏥 MediConnect Hospital Online Token Registration System

A comprehensive digital platform for seamless hospital appointment management, connecting patients and healthcare providers through modern web technologies.

## 🌟 Features

### **Patient Portal**
- 🔐 **Secure Registration & Login** - Patient account management
- 📅 **Real-time Appointment Booking** - 15-minute precision scheduling
- 🏥 **Multi-hospital Support** - Choose from multiple healthcare facilities
- 👨‍⚕️ **Doctor Selection** - Browse doctors by specialization
- 📱 **Responsive Design** - Works seamlessly on all devices

### **Admin Dashboard**
- 📊 **Analytics & Insights** - Comprehensive appointment analytics
- 👨‍⚕️ **Doctor Management** - Add, edit, and manage healthcare providers
- 🏥 **Hospital Administration** - Complete facility management
- 📈 **Real-time Monitoring** - Live appointment tracking and statistics

### **Smart Scheduling**
- ⏰ **Differentiated Doctor Schedules** - General Medicine (9:30 AM start), Specialists (11:00 AM start)
- 📆 **3-Day Rolling Window** - Book appointments for today + next 2 days
- 🚫 **Conflict Prevention** - Automatic double-booking prevention
- 🔄 **Auto-maintenance** - Automatic slot generation and cleanup

## 🛠️ Technology Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **UI Components**: Shadcn/ui with custom mint theme (#87E4DB)
- **Database**: LocalStorage-based data persistence
- **State Management**: SWR for efficient data fetching
- **Authentication**: Role-based access control (Patient/Admin)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/mediconnect.git
   cd mediconnect
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Run the development server**
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📱 Usage

### **For Patients**
1. Visit the homepage and click "Patient Portal"
2. Register with your details or login if you have an account
3. Browse hospitals and select your preferred facility
4. Choose a doctor by specialization
5. Select available time slots and book your appointment

### **For Hospital Admins**
1. Access the "Admin Portal" from the homepage
2. Login with admin credentials
3. Manage doctors, view appointments, and analyze hospital metrics
4. Add new doctors and update hospital information

## 🏥 Medical Specialties Supported

- **General Medicine** - Routine checkups and primary care
- **Cardiology** - Heart and cardiovascular care
- **Dermatology** - Skin and cosmetic treatments
- **Pediatrics** - Children's healthcare
- **Orthopedics** - Bone and joint care

## 📊 Analytics Features

- **Appointment Trends** - Daily, weekly, and monthly booking patterns
- **Doctor Utilization** - Track doctor availability and booking rates
- **Patient Demographics** - Age distribution and appointment preferences
- **Hospital Performance** - Multi-facility comparison and insights

## 🔮 Future Enhancements

- 📱 **Mobile Applications** - Native iOS and Android apps
- 🤖 **AI Integration** - Smart doctor recommendations and predictive scheduling
- 🏥 **Telemedicine** - Video consultation platform
- 💳 **Payment Gateway** - Online payment processing
- 📋 **EHR Integration** - Electronic Health Records system

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Kani** - *Full Stack Developer*

## 🙏 Acknowledgments

- Built with Next.js 14 and modern React patterns
- UI components powered by Shadcn/ui
- Styled with Tailwind CSS for responsive design
- Healthcare workflow inspiration from real hospital systems

---

**MediConnect** - Connecting patients with quality healthcare through technology 🏥✨