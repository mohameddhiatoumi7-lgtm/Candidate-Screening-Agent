"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MapPin, DollarSign, Briefcase, Heart } from "lucide-react"

const jobs = [
  {
    id: 1,
    title: "Senior React Developer",
    company: "TechCorp",
    location: "San Francisco, CA",
    salary: "$140K - $180K",
    matchScore: 95,
    description: "We are looking for an experienced React developer...",
    skills: ["React", "TypeScript", "Node.js"],
    tags: ["Remote", "Full-time"],
  },
  {
    id: 2,
    title: "Full Stack Engineer",
    company: "StartupXYZ",
    location: "New York, NY",
    salary: "$120K - $160K",
    matchScore: 88,
    description: "Join our growing team as a Full Stack Engineer...",
    skills: ["React", "Node.js", "MongoDB", "AWS"],
    tags: ["Hybrid", "Full-time"],
  },
  {
    id: 3,
    title: "Frontend Architect",
    company: "WebAgency Co",
    location: "Remote",
    salary: "$160K - $200K",
    matchScore: 92,
    description: "Lead our frontend architecture and mentorship...",
    skills: ["React", "Architecture", "Leadership", "TypeScript"],
    tags: ["Remote", "Full-time"],
  },
]

export default function JobRecommendations() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold mb-2">Recommended for you</h2>
        <p className="text-muted-foreground">Jobs matched to your profile by our AI</p>
      </div>

      <div className="space-y-4">
        {jobs.map((job) => (
          <Card key={job.id} className="bg-card border-border/40 hover:border-primary/40 transition-all p-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
              <div className="flex-1">
                <div className="flex items-start gap-2 mb-2">
                  <h3 className="text-xl font-semibold">{job.title}</h3>
                  <span className="px-2 py-1 rounded-full bg-accent/10 text-accent text-xs font-semibold">
                    {job.matchScore}% match
                  </span>
                </div>
                <p className="text-muted-foreground">{job.company}</p>
              </div>
              <button className="p-2 rounded-lg hover:bg-secondary transition-colors">
                <Heart size={24} className="text-muted-foreground hover:text-red-500" />
              </button>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
              <div className="flex items-center gap-1">
                <MapPin size={16} />
                {job.location}
              </div>
              <div className="flex items-center gap-1">
                <DollarSign size={16} />
                {job.salary}
              </div>
              <div className="flex items-center gap-1">
                <Briefcase size={16} />
                {job.tags.join(", ")}
              </div>
            </div>

            <p className="text-sm text-muted-foreground mb-4">{job.description}</p>

            <div className="flex flex-wrap gap-2 mb-4">
              {job.skills.map((skill) => (
                <span key={skill} className="px-2 py-1 rounded bg-primary/10 text-primary text-xs">
                  {skill}
                </span>
              ))}
            </div>

            <div className="flex gap-3">
              <Button className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground">View details</Button>
              <Button variant="outline" className="flex-1 border-border hover:bg-secondary bg-transparent">
                Apply now
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
