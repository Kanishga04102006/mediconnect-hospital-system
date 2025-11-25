"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { actions, useDB } from "@/lib/db"
import type { Role } from "@/lib/types"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Heart, Shield, User, Building2, Mail, Lock } from "lucide-react"
import { cn } from "@/lib/utils"

export function AuthPortal({ role }: { role: Role }) {
  const isPatient = role === "patient"
  const [mode, setMode] = useState<"login" | "register">("login")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [hospitalName, setHospitalName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const { data } = useDB()
  const router = useRouter()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      if (isPatient) {
        if (mode === "register") {
          await actions.registerPatient(name, email, password)
          router.push("/patient/dashboard")
        } else {
          await actions.loginPatient(email, password)
          router.push("/patient/dashboard")
        }
      } else {
        if (mode === "register") {
          await actions.registerAdmin(name, email, password, hospitalName || "New Hospital")
          router.push("/admin/dashboard")
        } else {
          await actions.loginAdmin(email, password, hospitalName)
          router.push("/admin/dashboard")
        }
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong")
    }
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <Card className="max-w-lg w-full mx-auto shadow-xl border-0 bg-gradient-to-br from-white to-blue-50/50">
        <CardHeader className="text-center space-y-4 pb-6">
          <div className="flex justify-center">
            <div className={cn(
              "p-4 rounded-full",
              isPatient ? "bg-primary/10" : "bg-secondary/20"
            )}>
              {isPatient ? (
                <Heart className="h-8 w-8 text-primary" />
              ) : (
                <Shield className="h-8 w-8 text-secondary-foreground" />
              )}
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-balance">
            {isPatient ? "Patient" : "Hospital Admin"} {mode === "login" ? "Login" : "Registration"}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {mode === "login" 
              ? "Welcome back! Please sign in to your account." 
              : "Create your account to get started."}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex gap-2 p-1 bg-muted rounded-lg">
            <Button
              variant={mode === "login" ? "default" : "ghost"}
              onClick={() => setMode("login")}
              aria-pressed={mode === "login"}
              className="flex-1"
              size="sm"
            >
              Login
            </Button>
            <Button
              variant={mode === "register" ? "default" : "ghost"}
              onClick={() => setMode("register")}
              aria-pressed={mode === "register"}
              className="flex-1"
              size="sm"
            >
              Register
            </Button>
          </div>
          
          <form onSubmit={onSubmit} className="space-y-4">
            {mode === "register" && (
              <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Full Name
                </Label>
                <Input 
                  id="name" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required 
                  className="pl-4"
                  placeholder="Enter your full name"
                />
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email Address
              </Label>
              <Input 
                id="email" 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                className="pl-4"
                placeholder="Enter your email"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="pl-4"
                placeholder="Enter your password"
              />
            </div>
            
            {!isPatient && (
              <div className="space-y-2">
                <Label htmlFor="hospital" className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Hospital Name
                </Label>
                <Input
                  id="hospital"
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  placeholder="e.g., CityCare Hospital"
                  required
                  className="pl-4"
                />
              </div>
            )}
            {error && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                <p className="text-sm text-destructive font-medium" role="alert">
                  {error}
                </p>
              </div>
            )}
            
            <Button type="submit" className="w-full" size="lg">
              {mode === "login" ? "Sign In" : "Create Account"}
            </Button>
          </form>
          
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              {isPatient ? "Not a patient?" : "Not an admin?"}{" "}
              <button 
                className="text-primary hover:underline font-medium" 
                onClick={() => setMode(mode === "login" ? "register" : "login")}
              >
                {mode === "login" ? "Register here" : "Sign in instead"}
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
