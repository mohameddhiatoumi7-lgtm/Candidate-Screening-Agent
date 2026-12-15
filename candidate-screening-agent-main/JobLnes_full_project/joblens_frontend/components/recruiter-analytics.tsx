"use client"

import { Card } from "@/components/ui/card"
import { TrendingUp, Users, Clock, CheckCircle } from "lucide-react"

export default function RecruiterAnalytics() {
  const metrics = [
    {
      icon: Users,
      label: "Total Applications",
      value: "47",
      change: "+12 this month",
      trend: "up",
    },
    {
      icon: CheckCircle,
      label: "Qualified Candidates",
      value: "28",
      change: "+8 new matches",
      trend: "up",
    },
    {
      icon: Clock,
      label: "Avg. Time to Hire",
      value: "14 days",
      change: "-2 days improvement",
      trend: "down",
    },
    {
      icon: TrendingUp,
      label: "Match Accuracy",
      value: "92%",
      change: "+5% from last month",
      trend: "up",
    },
  ]

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">Analytics & Insights</h2>
        <p className="text-muted-foreground">Your recruiting performance metrics</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, idx) => {
          const Icon = metric.icon
          return (
            <Card key={idx} className="bg-card border-border/40 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Icon size={24} className="text-accent" />
                </div>
                <span className={`text-xs font-semibold ${metric.trend === "up" ? "text-accent" : "text-accent"}`}>
                  {metric.change}
                </span>
              </div>
              <h3 className="font-semibold mb-1">{metric.label}</h3>
              <p className="text-2xl font-bold text-foreground">{metric.value}</p>
            </Card>
          )
        })}
      </div>

      {/* Recent Activity */}
      <Card className="bg-card border-border/40 p-6">
        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-border/40">
            <p className="text-sm">New application from Sarah Chen</p>
            <span className="text-xs text-muted-foreground">2 hours ago</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border/40">
            <p className="text-sm">Candidate Michael Johnson matched to Senior Developer role</p>
            <span className="text-xs text-muted-foreground">4 hours ago</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <p className="text-sm">Job posting "Product Manager" received 5 applications</p>
            <span className="text-xs text-muted-foreground">1 day ago</span>
          </div>
        </div>
      </Card>
    </div>
  )
}
