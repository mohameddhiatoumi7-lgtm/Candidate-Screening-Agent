"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Menu, X, Home, Users, FilePlus, LogOut } from "lucide-react"

interface RecruiterSidebarProps {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  activeTab: "dashboard" | "jobs" | "candidates" | "analytics"
  setActiveTab: (tab: "dashboard" | "jobs" | "candidates" | "analytics") => void
}

export default function RecruiterSidebar({ isOpen, setIsOpen, activeTab, setActiveTab }: RecruiterSidebarProps) {
  const router = useRouter()

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/")
  }

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Home, href: "/recruiter/dashboard" },
    { id: "create-job", label: "Create Job Offer", icon: FilePlus, href: "/recruiter/create-job" },
    { id: "candidates", label: "Candidates", icon: Users, href: "/recruiter/candidates" },
  ]

  return (
    <aside
      className={`fixed md:relative top-0 left-0 h-screen w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300 ${
        isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      }`}
    >
      <div className="flex flex-col h-full p-4">
        <Link href="/" className="flex items-center gap-2 px-4 py-6 mb-8 md:mb-0">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">JL</span>
          </div>
          <span className="text-lg font-bold">JobLens</span>
        </Link>
        <nav className="flex-1 space-y-2 mt-8">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => {
                  setIsOpen(false)
                  setActiveTab(item.id === "create-job" ? "jobs" : item.id as "dashboard" | "candidates" | "analytics")
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sidebar-foreground hover:bg-sidebar-accent/20 ${activeTab === item.id ? "bg-sidebar-accent/10" : ""}`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            )
          })}
        </nav>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground hover:bg-destructive/10 transition-colors mt-auto"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  )
}