"use client"

import LoginForm from "@/components/login-form"
import Navigation from "@/components/navigation"

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)] px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold mb-2">Welcome back</h1>
            <p className="text-muted-foreground">Sign in to your JobLens account</p>
          </div>
          <LoginForm />
        </div>
      </div>
    </div>
  )
}
