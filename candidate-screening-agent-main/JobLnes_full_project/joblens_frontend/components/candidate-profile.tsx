"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Mail, Phone, MapPin, Edit2, Save } from "lucide-react"

export default function CandidateProfile() {
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState({
    fullName: "John Doe",
    email: "john.doe@example.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    bio: "Passionate full-stack developer with 6+ years of experience building scalable web applications.",
    skills: ["React", "TypeScript", "Node.js", "MongoDB", "AWS", "Docker"],
    experience: [
      {
        title: "Senior Frontend Engineer",
        company: "Tech Corp",
        duration: "2 years",
      },
      {
        title: "Software Engineer",
        company: "StartUp Inc",
        duration: "3 years",
      },
      {
        title: "Junior Developer",
        company: "WebAgency",
        duration: "1 year",
      },
    ],
  })

  const handleSave = () => {
    setIsEditing(false)
    localStorage.setItem("candidateProfile", JSON.stringify(profile))
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">My Profile</h1>
        <Button
          onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
          className={isEditing ? "bg-accent hover:bg-accent/90" : "bg-primary hover:bg-primary/90"}
        >
          {isEditing ? (
            <>
              <Save size={16} className="mr-2" />
              Save changes
            </>
          ) : (
            <>
              <Edit2 size={16} className="mr-2" />
              Edit profile
            </>
          )}
        </Button>
      </div>

      {/* Personal Info */}
      <Card className="bg-card border-border/40 p-6">
        <h2 className="text-xl font-semibold mb-6">Personal Information</h2>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Full Name</label>
            <Input value={profile.fullName} disabled={!isEditing} className="bg-secondary border-border/40" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 flex items-center gap-2">
                <Mail size={16} />
                Email
              </label>
              <Input value={profile.email} disabled={!isEditing} className="bg-secondary border-border/40" />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 flex items-center gap-2">
                <Phone size={16} />
                Phone
              </label>
              <Input value={profile.phone} disabled={!isEditing} className="bg-secondary border-border/40" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 flex items-center gap-2">
              <MapPin size={16} />
              Location
            </label>
            <Input value={profile.location} disabled={!isEditing} className="bg-secondary border-border/40" />
          </div>
        </div>
      </Card>

      {/* Skills */}
      <Card className="bg-card border-border/40 p-6">
        <h2 className="text-xl font-semibold mb-6">Skills</h2>
        <div className="flex flex-wrap gap-2">
          {profile.skills.map((skill, idx) => (
            <span key={idx} className="px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20">
              {skill}
            </span>
          ))}
        </div>
      </Card>

      {/* Experience */}
      <Card className="bg-card border-border/40 p-6">
        <h2 className="text-xl font-semibold mb-6">Work Experience</h2>
        <div className="space-y-4">
          {profile.experience.map((exp, idx) => (
            <div key={idx} className="pb-4 border-b border-border/40 last:border-b-0">
              <h3 className="font-semibold">{exp.title}</h3>
              <p className="text-muted-foreground">{exp.company}</p>
              <p className="text-sm text-muted-foreground">{exp.duration}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
