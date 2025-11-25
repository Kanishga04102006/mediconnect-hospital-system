"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Stethoscope, User, Shield, ArrowLeft, LayoutDashboard } from "lucide-react"
import { useDB } from "@/lib/db"

export function BrandHeader() {
  const pathname = usePathname()
  const { data } = useDB()
  const admin = data?.admins?.find((a) => a.id === data?.session?.adminId)
  const isAdminLoggedIn = !!admin
  const isOnAdminDashboard = pathname === "/admin/dashboard"
  const isOnAdminPages = pathname.startsWith("/admin")

  return (
    <header className="border-b border-border bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 font-bold text-xl text-pretty hover:opacity-80 transition-opacity">
          <div className="p-2 bg-primary/10 rounded-full">
            <Stethoscope className="h-6 w-6 text-primary" />
          </div>
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            MediConnect
          </span>
        </Link>
        <nav className="flex items-center gap-6">
          {/* Back to Home Page link for admin/patient portal pages */}
          {(pathname === "/admin" || pathname === "/patient") && (
            <Link
              href="/"
              className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full transition-all duration-200 hover:bg-primary/10 text-primary bg-primary/5"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home Page
            </Link>
          )}
          
          {/* Back to Dashboard link for admin when logged in and not on dashboard */}
          {isAdminLoggedIn && isOnAdminPages && !isOnAdminDashboard && (
            <Link
              href="/admin/dashboard"
              className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full transition-all duration-200 hover:bg-primary/10 text-primary bg-primary/5"
            >
              <LayoutDashboard className="h-4 w-4" />
              Back to Dashboard
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
