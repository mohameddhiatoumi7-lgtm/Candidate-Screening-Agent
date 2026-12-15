"use client"
import Navigation from "@/components/navigation"
import Hero from "@/components/hero"
import Features from "@/components/features"
import CTA from "@/components/cta"

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <main>
        <Hero />
        <Features />
        <CTA />
      </main>
      <footer className="border-t border-border bg-secondary/30 py-8 text-center text-muted-foreground">
        <p>© 2025 JobLens. All rights reserved.</p>
      </footer>
    </div>
  )
}
