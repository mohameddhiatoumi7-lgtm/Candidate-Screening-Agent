"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Filter } from "lucide-react"

interface IntelligentJobSearchProps {
  onJobSelect?: (job: any) => void
}

export default function IntelligentJobSearch({ onJobSelect }: IntelligentJobSearchProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    location: "all",
    level: "all",
    salary: "all",
  })

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const userData = localStorage.getItem("user")
        const profileData = localStorage.getItem("candidateProfile")

        if (userData && profileData) {
          const profile = JSON.parse(profileData)
          const response = await fetch("/api/matching", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "getMatches",
              candidateSkills: profile.skills || [],
            }),
          })
          const data = await response.json()
          setJobs(data.matches || [])
        }
      } catch (error) {
        console.error("[v0] Error fetching matches:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchMatches()
  }, [])

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      !searchTerm ||
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesLocation = filters.location === "all" || job.location === filters.location
    const matchesLevel = filters.level === "all" || job.level === filters.level

    return matchesSearch && matchesLocation && matchesLevel
  })

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Loading job matches...</div>
  }

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3 top-3 text-muted-foreground" />
          <Input
            placeholder="Search jobs by title or company..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-secondary border-border/40"
          />
        </div>
        <Button variant="outline" className="border-border hover:bg-secondary gap-2 bg-transparent">
          <Filter size={18} />
          Filters
        </Button>
      </div>

      {/* Jobs List */}
      {filteredJobs.length === 0 ? (
        <Card className="bg-card border-border/40 p-8 text-center">
          <p className="text-muted-foreground">No jobs match your criteria</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredJobs.map((job) => (
            <Card
              key={job.id}
              className="bg-card border-border/40 hover:border-primary/40 transition-all p-4 cursor-pointer"
              onClick={() => onJobSelect?.(job)}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold">{job.title}</h3>
                  <p className="text-sm text-muted-foreground">{job.company}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    job.matchScore >= 90
                      ? "bg-accent/10 text-accent"
                      : job.matchScore >= 80
                        ? "bg-primary/10 text-primary"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {job.matchScore}%
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{job.location}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
