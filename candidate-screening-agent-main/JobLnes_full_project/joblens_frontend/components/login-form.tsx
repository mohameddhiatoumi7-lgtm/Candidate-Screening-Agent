"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { AlertCircle } from "lucide-react"

export default function LoginForm() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!formData.email || !formData.password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`http://localhost:8000/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password })
      });

      if (!response.ok) {
        throw new Error((await response.json()).detail || "Login failed");
      }

      const userProfile = await response.json();
      localStorage.setItem("user", JSON.stringify(userProfile));
      // Store cv_json in local storage if available
      if (userProfile.cv_json) {
        localStorage.setItem("cv_json", JSON.stringify(userProfile.cv_json));
      }

      const role = userProfile.role || 'candidate'; // Default to candidate
      if (role === "candidate") {
        router.push("/candidate/dashboard");
      } else {
        router.push("/recruiter/dashboard");
      }

    } catch (err) {
      setLoading(false);
      setError((err as Error).message);
    }
  };

  return (
    <Card className="bg-card border-border/40 p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <AlertCircle size={20} className="text-destructive flex-shrink-0" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">Email</label>
          <Input
            type="email"
            name="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            className="bg-secondary border-border/40 focus:border-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Password</label>
          <Input
            type="password"
            name="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            className="bg-secondary border-border/40 focus:border-primary"
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-10 mt-6"
        >
          {loading ? "Signing in..." : "Sign in"}
        </Button>

        <div className="text-center text-sm text-muted-foreground">
          <Link href="#" className="hover:text-primary">
            Forgot your password?
          </Link>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link href="/signup" className="text-primary hover:text-primary/90">
            Create one
          </Link>
        </p>
      </form>
    </Card>
  )
}
