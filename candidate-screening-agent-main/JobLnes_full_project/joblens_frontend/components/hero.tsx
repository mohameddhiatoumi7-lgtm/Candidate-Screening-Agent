import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight, Sparkles } from "lucide-react"

export default function Hero() {
  return (
    <div className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background" />

      {/* Decorative elements */}
      <div className="absolute top-20 right-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-72 h-72 bg-accent/5 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
          <Sparkles size={16} className="text-accent" />
          <span className="text-sm text-accent">AI-powered recruiting</span>
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 text-balance">
          Find your perfect{" "}
          <span className="bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent">job match</span>
        </h1>

        <p className="text-lg sm:text-xl text-muted-foreground mb-8 text-balance max-w-2xl mx-auto leading-relaxed">
          JobLens uses intelligent AI agents to match candidates with opportunities that fit their skills, values, and
          career goals.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup?role=candidate">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 h-12 px-8">
              For Job Seekers
              <ArrowRight size={18} />
            </Button>
          </Link>
          <Link href="/signup?role=recruiter">
            <Button
              size="lg"
              variant="outline"
              className="border-border hover:bg-secondary/50 gap-2 h-12 px-8 bg-transparent"
            >
              For Recruiters
              <ArrowRight size={18} />
            </Button>
          </Link>
        </div>

        <div className="mt-12 pt-8 border-t border-border/40">
          <p className="text-sm text-muted-foreground mb-4">Trusted by leading tech companies</p>
          <div className="flex flex-wrap justify-center items-center gap-6 opacity-60">
            <span className="font-semibold">Stripe</span>
            <span className="font-semibold">Notion</span>
            <span className="font-semibold">Vercel</span>
            <span className="font-semibold">Figma</span>
          </div>
        </div>
      </div>
    </div>
  )
}
