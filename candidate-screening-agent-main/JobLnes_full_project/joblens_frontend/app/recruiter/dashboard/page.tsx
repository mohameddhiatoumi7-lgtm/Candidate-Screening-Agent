"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import RecruiterSidebar from "@/components/recruiter-sidebar"
import JobPostings from "@/components/job-postings"
import CandidateMatching from "@/components/candidate-matching"
import RecruiterAnalytics from "@/components/recruiter-analytics"

type TabType = "dashboard" | "jobs" | "candidates" | "analytics"

interface DashboardStats {
  active_jobs: number
  applications: number
  qualified_candidates: number
  avg_time_to_hire: number
}

export default function RecruiterDashboard() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<TabType>("dashboard")
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [stats, setStats] = useState<DashboardStats | null>(null)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("http://127.0.0.1:8000/recruiter/dashboard-stats")
        const data = await res.json()
        setStats(data)
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error)
      }
    }
    fetchStats()
  }, [])

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <RecruiterSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <main className="flex-1 overflow-auto">
        <div className="p-6 md:p-8 max-w-7xl mx-auto">
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold">Recruiting Dashboard</h1>
                <p className="text-muted-foreground">Manage your job postings and find top talent</p>
              </div>

              {/* Stats Overview */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-card border border-border/40 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground mb-1">Active Jobs</p>
                  <p className="text-3xl font-bold">
                    {stats ? stats.active_jobs : "—"}
                  </p>
                  <p className="text-xs text-accent mt-2">Total job offers</p>
                </div>
                <div className="bg-card border border-border/40 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground mb-1">Applications</p>
                  <p className="text-3xl font-bold">
                    {stats ? stats.applications : "—"}
                  </p>
                  <p className="text-xs text-accent mt-2">Recent submissions</p>
                </div>
                <div className="bg-card border border-border/40 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground mb-1">Qualified Candidates</p>
                  <p className="text-3xl font-bold">
                    {stats ? stats.qualified_candidates : "—"}
                  </p>
                  <p className="text-xs text-accent mt-2">AI matched</p>
                </div>
                <div className="bg-card border border-border/40 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground mb-1">Avg. Time to Hire</p>
                  <p className="text-3xl font-bold">
                    {stats ? stats.avg_time_to_hire : "—"}
                  </p>
                  <p className="text-xs text-accent mt-2">days</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-card border border-border/40 rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4">Quick actions</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <button className="p-4 rounded-lg bg-primary/10 hover:bg-primary/20 border border-primary/20 text-left transition-colors">
                    <p className="font-medium text-sm">Create new job posting</p>
                    <p className="text-xs text-muted-foreground mt-1">Post an open position</p>
                  </button>
                  <button 
                    onClick={() => router.push('/recruiter/matching')}
                    className="p-4 rounded-lg bg-primary/10 hover:bg-primary/20 border border-primary/20 text-left transition-colors">
                    <p className="font-medium text-sm">View matched candidates</p>
                    <p className="text-xs text-muted-foreground mt-1">AI-selected candidates</p>
                  </button>
                  <button className="p-4 rounded-lg bg-primary/10 hover:bg-primary/20 border border-primary/20 text-left transition-colors">
                    <p className="font-medium text-sm">Review applications</p>
                    <p className="text-xs text-muted-foreground mt-1">New submissions</p>
                  </button>
                  <button className="p-4 rounded-lg bg-primary/10 hover:bg-primary/20 border border-primary/20 text-left transition-colors">
                    <p className="font-medium text-sm">Screening report</p>
                    <p className="text-xs text-muted-foreground mt-1">Candidate insights</p>
                  </button>
                </div>
              </div>

              <div className="bg-card border border-border/40 rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4">Recent Job Postings</h2>
                <JobPostings />
              </div>
              <RecruiterAnalytics />
            </div>
          )}

          {activeTab === "jobs" && <JobPostings />}
          {activeTab === "candidates" && <CandidateMatching />}
          {activeTab === "analytics" && <RecruiterAnalytics />}
        </div>
      </main>
    </div>
  )
}
