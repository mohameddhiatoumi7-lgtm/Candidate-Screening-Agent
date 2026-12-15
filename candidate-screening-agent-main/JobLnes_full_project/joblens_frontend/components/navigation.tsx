"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <nav className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">JL</span>
            </div>
            <span className="text-xl font-bold text-white hidden sm:inline">JobLens</span>
          </Link>

          {/* Desktop menu */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors">
              How it works
            </a>
            <a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link href="/login">
              <Button variant="outline" className="border-border hover:bg-secondary bg-transparent">
                Sign in
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">Get started</Button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-foreground">
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden pb-4 border-t border-border/40">
            <a href="#features" className="block py-2 text-muted-foreground hover:text-foreground">
              Features
            </a>
            <a href="#how-it-works" className="block py-2 text-muted-foreground hover:text-foreground">
              How it works
            </a>
            <a href="#pricing" className="block py-2 text-muted-foreground hover:text-foreground">
              Pricing
            </a>
            <div className="flex flex-col gap-2 mt-4">
              <Link href="/login" className="w-full">
                <Button variant="outline" className="w-full border-border bg-transparent">
                  Sign in
                </Button>
              </Link>
              <Link href="/signup" className="w-full">
                <Button className="w-full bg-primary hover:bg-primary/90">Get started</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
