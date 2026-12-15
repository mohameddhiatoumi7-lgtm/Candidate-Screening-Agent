"use client"

import { Card } from "@/components/ui/card"
import { BookOpen, Target, Zap } from "lucide-react"

export default function CareerInsights() {
  const insights = [
    {
      id: 1,
      title: "Master Node.js for Backend Development",
      description: "Complete your skill gap by learning Node.js. This will increase your match score by 23%.",
      duration: "4 weeks",
      difficulty: "Intermediate",
      icon: BookOpen,
    },
    {
      id: 2,
      title: "Leadership & Team Management",
      description: "Prepare for a senior role by developing leadership skills. Recommended for you.",
      duration: "6 weeks",
      difficulty: "Advanced",
      icon: Target,
    },
    {
      id: 3,
      title: "AWS Cloud Architecture",
      description: "Build expertise in cloud infrastructure. Popular skill among top companies.",
      duration: "5 weeks",
      difficulty: "Intermediate",
      icon: Zap,
    },
  ]

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold mb-2">Career growth recommendations</h2>
        <p className="text-muted-foreground">Personalized learning paths to advance your career</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {insights.map((insight) => {
          const Icon = insight.icon
          return (
            <Card key={insight.id} className="bg-card border-border/40 hover:border-primary/40 transition-all p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Icon size={24} className="text-accent" />
                </div>
              </div>
              <h3 className="font-semibold mb-2">{insight.title}</h3>
              <p className="text-sm text-muted-foreground mb-4">{insight.description}</p>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{insight.duration}</span>
                <span className="px-2 py-1 rounded bg-primary/10 text-primary">{insight.difficulty}</span>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
