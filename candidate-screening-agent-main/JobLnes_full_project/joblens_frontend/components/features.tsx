import { Card } from "@/components/ui/card"
import { Brain, Zap, Search, Sparkles, Target, TrendingUp } from "lucide-react"

const features = [
  {
    icon: Brain,
    title: "Smart Profile Analysis",
    description:
      "AI instantly analyzes your CV and auto-fills your profile with your skills, experience, and qualifications.",
  },
  {
    icon: Target,
    title: "Intelligent Matching",
    description: "Our agents match you with jobs that align with your expertise, values, and career aspirations.",
  },
  {
    icon: Search,
    title: "Job Recommendations",
    description: "Receive personalized job suggestions tailored to your profile and career goals.",
  },
  {
    icon: Sparkles,
    title: "Cover Letter Generation",
    description: "Generate customized, compelling cover letters for each job application in seconds.",
  },
  {
    icon: TrendingUp,
    title: "Career Growth Path",
    description: "Get personalized advice and learning paths to level up your skills and accelerate your career.",
  },
  {
    icon: Zap,
    title: "Interview Prep",
    description: "Practice interviews with AI coaches that provide real-time feedback on your responses.",
  },
]

export default function Features() {
  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-secondary/20">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold mb-4">Everything you need to land your next role</h2>
          <p className="text-lg text-muted-foreground">
            AI-powered tools designed to accelerate your job search and career growth
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <Card key={index} className="bg-card border-border/40 hover:border-primary/40 transition-all p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Icon size={24} className="text-accent" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
