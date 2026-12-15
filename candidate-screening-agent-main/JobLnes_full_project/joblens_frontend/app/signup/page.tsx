"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import SignupForm from "@/components/signup-form"
import Navigation from "@/components/navigation"

function SignupContent() {
  const searchParams = useSearchParams()
  const role = searchParams.get("role") || "candidate"

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)] px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold mb-2">Create your account</h1>
            <p className="text-muted-foreground">Join as a {role === "recruiter" ? "recruiter" : "job seeker"}</p>
          </div>
          <SignupForm role={role as "candidate" | "recruiter"} />
        </div>
      </div>
    </div>
  )
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SignupContent />
    </Suspense>
  )
}
