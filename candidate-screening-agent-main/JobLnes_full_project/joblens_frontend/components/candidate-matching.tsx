"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Star, MessageCircle, Download } from "lucide-react"

const candidates = [
  {
    id: 1,
    name: "Sarah Chen",
    title: "Senior React Developer",
    matchScore: 98,
    skills: ["React", "TypeScript", "Node.js"],
    experience: "6+ years",
    location: "San Francisco, CA",
  },
  {
    id: 2,
    name: "Michael Johnson",
    title: "Full Stack Engineer",
    matchScore: 92,
    skills: ["React", "Node.js", "MongoDB"],
    experience: "5+ years",
    location: "Remote",
  },
  {
    id: 3,
    name: "Emma Wilson",
    title: "Frontend Developer",
    matchScore: 88,
    skills: ["React", "CSS", "JavaScript"],
    experience: "4+ years",
    location: "New York, NY",
  },
]

export default function CandidateMatching() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">Matched Candidates</h2>
        <p className="text-muted-foreground">AI-selected candidates for your open positions</p>
      </div>

      <div className="space-y-4">
        {candidates.map((candidate) => (
          <Card key={candidate.id} className="bg-card border-border/40 p-6 hover:border-primary/40 transition-all">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4 mb-4">
              <Avatar className="w-12 h-12 bg-primary flex items-center justify-center">
                <AvatarFallback className="bg-primary text-primary-foreground font-bold">
                  {candidate.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <h3 className="text-lg font-semibold">{candidate.name}</h3>
                <p className="text-muted-foreground">{candidate.title}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {candidate.location} • {candidate.experience}
                </p>
              </div>

              <div className="flex items-center gap-2 bg-accent/10 px-4 py-2 rounded-lg">
                <Star size={20} className="text-accent fill-accent" />
                <span className="font-bold text-accent">{candidate.matchScore}% match</span>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm text-muted-foreground mb-2">Top skills</p>
              <div className="flex flex-wrap gap-2">
                {candidate.skills.map((skill) => (
                  <span key={skill} className="px-2 py-1 rounded bg-primary/10 text-primary text-xs">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground gap-2" size="sm">
                <Download size={16} />
                View CV
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-border hover:bg-secondary gap-2 bg-transparent"
                size="sm"
              >
                <MessageCircle size={16} />
                Message
              </Button>
              <Button
                variant="outline"
                className="px-4 border-border hover:bg-secondary gap-2 bg-transparent"
                size="sm"
              >
                <Star size={16} />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
