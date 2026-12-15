"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertCircle, CheckCircle, Copy } from "lucide-react"

interface Job {
  id: number
  title: string
  company: string
  description: string
  requiredSkills: string[]
  location: string
  salary: { min: number; max: number }
  level: string
  matchScore?: number
}

interface JobMatchDetailProps {
  job: Job | null
  onClose: () => void
  candidateName: string
  candidateSkills: string[]
}

export default function JobMatchDetail({ job, onClose, candidateName, candidateSkills }: JobMatchDetailProps) {
  const [coverLetter, setCoverLetter] = useState("")
  const [generatingCoverLetter, setGeneratingCoverLetter] = useState(false)
  const [copiedCoverLetter, setCopiedCoverLetter] = useState(false)

  const handleGenerateCoverLetter = async () => {
    setGeneratingCoverLetter(true)
    try {
      const response = await fetch("/api/matching", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generateCoverLetter",
          candidateName,
          jobTitle: job?.title,
          company: job?.company,
        }),
      })
      const data = await response.json()
      setCoverLetter(data.coverLetter)
    } catch (error) {
      console.error("Error generating cover letter:", error)
    } finally {
      setGeneratingCoverLetter(false)
    }
  }

  const handleCopyCoverLetter = () => {
    navigator.clipboard.writeText(coverLetter)
    setCopiedCoverLetter(true)
    setTimeout(() => setCopiedCoverLetter(false), 2000)
  }

  if (!job) return null

  const matchedSkills = job.requiredSkills.filter((skill) =>
    candidateSkills.some((cs) => cs.toLowerCase() === skill.toLowerCase()),
  )
  const missingSkills = job.requiredSkills.filter(
    (skill) => !candidateSkills.some((cs) => cs.toLowerCase() === skill.toLowerCase()),
  )

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="bg-card border-border/40 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-card border-b border-border/40 p-6 flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold">{job.title}</h2>
            <p className="text-muted-foreground">{job.company}</p>
          </div>
          <button onClick={onClose} className="text-2xl text-muted-foreground hover:text-foreground">
            ×
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Match Score */}
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-accent">{job.matchScore}%</div>
              <p className="text-sm text-muted-foreground">Match Score</p>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium mb-2">Skill Match</p>
              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-accent to-primary h-2 rounded-full"
                  style={{ width: `${job.matchScore}%` }}
                />
              </div>
            </div>
          </div>

          {/* Job Details */}
          <div>
            <h3 className="font-semibold mb-3">Job Details</h3>
            <p className="text-muted-foreground mb-4">{job.description}</p>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Location</p>
                <p className="font-medium">{job.location}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Level</p>
                <p className="font-medium">{job.level}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Salary Range</p>
                <p className="font-medium">
                  ${job.salary.min.toLocaleString()} - ${job.salary.max.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Skills Analysis */}
          <div>
            <h3 className="font-semibold mb-3">Skills Analysis</h3>
            <div className="space-y-3">
              {matchedSkills.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                    <CheckCircle size={16} className="text-accent" />
                    Your Skills
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {matchedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 rounded-full bg-accent/10 text-accent border border-accent/20 text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {missingSkills.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                    <AlertCircle size={16} className="text-muted-foreground" />
                    Skills to Develop
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {missingSkills.map((skill) => (
                      <span key={skill} className="px-3 py-1 rounded-full bg-muted text-muted-foreground text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Generate Cover Letter */}
          <div>
            <h3 className="font-semibold mb-3">Generate Cover Letter</h3>
            {!coverLetter ? (
              <Button
                onClick={handleGenerateCoverLetter}
                disabled={generatingCoverLetter}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {generatingCoverLetter ? "Generating..." : "Generate AI-Powered Cover Letter"}
              </Button>
            ) : (
              <div className="space-y-3">
                <textarea
                  value={coverLetter}
                  readOnly
                  className="w-full h-40 p-4 rounded-lg bg-secondary border border-border/40 text-foreground text-sm"
                />
                <Button
                  onClick={handleCopyCoverLetter}
                  className="w-full bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
                >
                  <Copy size={16} />
                  {copiedCoverLetter ? "Copied!" : "Copy to Clipboard"}
                </Button>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-border/40">
            <Button className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground">Apply Now</Button>
            <Button variant="outline" className="flex-1 border-border hover:bg-secondary bg-transparent">
              Save for Later
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
