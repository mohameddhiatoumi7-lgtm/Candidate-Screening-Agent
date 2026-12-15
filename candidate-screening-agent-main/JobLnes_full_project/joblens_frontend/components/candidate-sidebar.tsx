"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Menu, X, Home, Briefcase, User, LogOut, CheckCircle, Bot } from "lucide-react" // ✅ ajout icône

interface CandidateSidebarProps {
  activeTab: string
  setActiveTab: (tab: any) => void
  isOpen: boolean
  setIsOpen: (open: boolean) => void
}

export default function CandidateSidebar({ activeTab, setActiveTab, isOpen, setIsOpen }: CandidateSidebarProps) {
  const router = useRouter()

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/")
  }

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Home, href: "/candidate/dashboard" },
    { id: "profile", label: "My Profile", icon: User, href: "/candidate/profile-setup" },
    { id: "global-questions", label: "Global Questions", icon: Home, href: "/candidate/global-questions" },
    { id: "skill-questions", label: "Skill-based Questions", icon: Briefcase, href: "/candidate/skill-questions" },
    { id: "interview-simulator", label: "Interview Simulator", icon: Bot, href: "/candidate/interview-simulator" },
    { id: "jobs", label: "Job Opportunities", icon: Briefcase, href: "/candidate/jobs" },
    { id: "matched", label: "Matched Opportunities", icon: CheckCircle, href: "/candidate/matching" }, // ✅ nouvelle entrée
  ]

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-primary text-primary-foreground"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed md:relative top-0 left-0 h-screen w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex flex-col h-full p-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 px-4 py-6 mb-8 md:mb-0">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">JL</span>
            </div>
            <span className="text-lg font-bold">JobLens</span>
          </Link>

          {/* Navigation */}
          <nav className="flex flex-col gap-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === item.id
                      ? "bg-primary text-primary-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/20"
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground hover:bg-destructive/10 transition-colors mt-auto"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {isOpen && <div className="md:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setIsOpen(false)} />}
    </>
  )
}
