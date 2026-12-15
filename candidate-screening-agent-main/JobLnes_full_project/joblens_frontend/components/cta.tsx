import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export default function CTA() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl sm:text-5xl font-bold mb-6">Ready to transform your career?</h2>
        <p className="text-lg text-muted-foreground mb-8">
          Join thousands of professionals and companies already using JobLens to find perfect matches.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup?role=candidate">
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2 h-12 px-8">
              Start job search
              <ArrowRight size={18} />
            </Button>
          </Link>
          <Link href="/signup?role=recruiter">
            <Button
              size="lg"
              variant="outline"
              className="border-border hover:bg-secondary/50 gap-2 h-12 px-8 bg-transparent"
            >
              Post a job
            </Button>
          </Link>
        </div>

        <div className="mt-12 pt-8 border-t border-border/40">
          <p className="text-sm text-muted-foreground">No credit card required. Free tier available for all users.</p>
        </div>
      </div>
    </section>
  )
}
