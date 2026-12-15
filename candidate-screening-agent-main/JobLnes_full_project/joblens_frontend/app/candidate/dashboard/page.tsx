"use client"

import { useEffect, useState, useMemo } from "react"
import { Card } from "@/components/ui/card"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import CandidateSidebar from "@/components/candidate-sidebar"

interface CVData {
  personal_info?: {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
    linkedin?: string;
    github?: string;
  };
  summary?: string;
  education?: {
    degree?: string;
    school?: string;
    start_year?: string;
    end_year?: string;
    details?: string;
  }[];
  experience?: {
    title?: string;
    company?: string;
    start_date?: string;
    end_date?: string;
    location?: string;
    responsibilities?: string;
  }[];
  cand_self_reported_skills?: { skill_name: string; skill_type_code: string; }[];
  certifications?: {
    name?: string;
    date?: string;
  }[];
  languages?: {
    language?: string;
    level?: string;
  }[];
  projects?: {
    name?: string;
    description?: string;
    technologies?: string;
  }[];
}

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#6366f1",
]

function calculateDuration(startDateStr?: string, endDateStr?: string): string {
    if (!startDateStr || !endDateStr) return "N/A";

    const [startMonth, startYear] = startDateStr.split('/').map(Number);
    
    let endYear, endMonth;
    if (['présent', 'present', 'now'].includes(endDateStr.toLowerCase())) {
        const today = new Date();
        endYear = today.getFullYear();
        endMonth = today.getMonth() + 1;
    } else {
        const parts = endDateStr.split('/');
        if (parts.length !== 2) return "N/A";
        [endMonth, endYear] = parts.map(Number);
    }

    if (isNaN(startYear) || isNaN(startMonth) || isNaN(endYear) || isNaN(endMonth)) {
        return "N/A";
    }

    let yearDiff = endYear - startYear;
    let monthDiff = endMonth - startMonth;

    if (monthDiff < 0) {
        yearDiff--;
        monthDiff += 12;
    }

    const parts = [];
    if (yearDiff > 0) {
        parts.push(`${yearDiff} yr${yearDiff > 1 ? 's' : ''}`);
    }
    if (monthDiff > 0) {
        parts.push(`${monthDiff} mo${monthDiff > 1 ? 's' : ''}`);
    }

    return parts.length > 0 ? parts.join(' ') : "1 mo";
}

function CandidateDashboardCharts({ cv }: { cv: CVData }) {
  const skillsByCategory = useMemo(() => {
    if (!cv?.cand_self_reported_skills) return []
    const categories: Record<string, number> = {}
    cv.cand_self_reported_skills.forEach((skill) => {
      const category = categorizeSkill(skill.skill_name)
      categories[category] = (categories[category] || 0) + 1
    })
    return Object.entries(categories)
      .map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      }))
      .sort((a, b) => b.value - a.value)
  }, [cv?.cand_self_reported_skills])

  const experienceTimeline = useMemo(() => {
    if (!cv?.experience) return []
    return cv.experience
      .map((exp, idx) => ({
        id: idx,
        title: exp.title || `Role ${idx + 1}`,
        company: exp.company || "Unknown Company",
        duration: calculateDuration(exp.start_date, exp.end_date),
      }))
      .slice(0, 5)
  }, [cv?.experience])

  const projectTechnologies = useMemo(() => {
    if (!cv?.projects) return [];
    const techCounts: Record<string, number> = {};
    cv.projects.forEach(project => {
        if (project.technologies) {
            const techs = project.technologies.split(',').map(t => t.trim());
            techs.forEach(tech => {
                if(tech) techCounts[tech] = (techCounts[tech] || 0) + 1;
            });
        }
    });
    return Object.entries(techCounts)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
  }, [cv?.projects]);

  const educationData = useMemo(() => {
    if (!cv?.education) return []
    return cv.education
      .map((edu, idx) => ({
        id: idx,
        degree: edu.degree || `Degree ${idx + 1}`,
        school: edu.school || "Institution",
        year: edu.end_year || 'Present',
      }))
      .sort((a, b) => {
        if (a.year === 'Present') return -1;
        if (b.year === 'Present') return 1;
        return Number(b.year) - Number(a.year);
      })
  }, [cv?.education])

  return (
    <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 flex flex-col justify-between bg-card border-border/40">
              <h3 className="text-lg font-semibold text-muted-foreground">Total Experience</h3>
              <p className="text-4xl font-bold">{(cv.experience || []).length}</p>
            </Card>
            <Card className="p-6 flex flex-col justify-between bg-card border-border/40">
              <h3 className="text-lg font-semibold text-muted-foreground">Total Projects</h3>
              <p className="text-4xl font-bold">{(cv.projects || []).length}</p>
            </Card>
            <Card className="p-6 flex flex-col justify-between bg-card border-border/40">
              <h3 className="text-lg font-semibold text-muted-foreground">Total Skills</h3>
              <p className="text-4xl font-bold">{(cv.cand_self_reported_skills || []).length}</p>
            </Card>
        </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border/40 p-6">
          <h3 className="text-lg font-semibold mb-4">Skills Distribution</h3>
          <ChartContainer config={{}}>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={skillsByCategory}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomLabel}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {skillsByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
          <div className="mt-4 space-y-2">
            {skillsByCategory.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                  <span className="text-muted-foreground">{item.name}</span>
                </div>
                <span className="font-semibold">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card className="bg-card border-border/40 p-6">
          <h3 className="text-lg font-semibold mb-4">Professional Experience</h3>
          <div className="space-y-4 max-h-80 overflow-y-auto">
            {experienceTimeline.length > 0 ? (
              experienceTimeline.map((exp: any, idx: number) => (
                <div key={idx} className="pb-4 border-b border-border/40 last:border-0">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{exp.title}</p>
                      <p className="text-xs text-muted-foreground">{exp.company}</p>
                      <p className="text-xs text-accent mt-1">{exp.duration}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No experience data available</p>
            )}
          </div>
        </Card>
      </div>
      <Card className="bg-card border-border/40 p-6">
        <h3 className="text-lg font-semibold mb-4">Skill Proficiency</h3>
        <ChartContainer config={{}}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={skillsByCategory}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="name" stroke="var(--color-muted-foreground)" />
              <YAxis stroke="var(--color-muted-foreground)" />
              <Tooltip content={<ChartTooltipContent />} />
              <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </Card>
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border/40 p-6">
          <h3 className="text-lg font-semibold mb-4">Project Technologies</h3>
          <ChartContainer config={{}}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={projectTechnologies}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-muted-foreground)" angle={-45} textAnchor="end" height={80} />
                <YAxis stroke="var(--color-muted-foreground)" />
                <Tooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </Card>
        <Card className="bg-card border-border/40 p-6">
          <h3 className="text-lg font-semibold mb-4">Education</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {educationData.length > 0 ? (
              educationData.map((edu: any, idx: number) => (
                <div key={idx} className="pb-3 border-b border-border/40 last:border-0">
                  <p className="font-semibold text-sm">{edu.degree}</p>
                  <p className="text-xs text-muted-foreground">{edu.school}</p>
                  <p className="text-xs text-accent mt-1">{edu.year}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No education data available</p>
            )}
          </div>
        </Card>
      </div>
      <Card className="bg-card border-border/40 p-6">
        <h3 className="text-lg font-semibold mb-4">All Skills ({cv?.cand_self_reported_skills?.length || 0})</h3>
        <div className="flex flex-wrap gap-2">
          {cv?.cand_self_reported_skills && cv.cand_self_reported_skills.length > 0 ? (
            cv.cand_self_reported_skills.map((skill: { skill_name: string; skill_type_code: string; }, idx: number) => (
              <span
                key={idx}
                className="px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm"
              >
                {skill.skill_name}
              </span>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No skills data available</p>
          )}
        </div>
      </Card>
    </div>
  )
}


function categorizeSkill(skill: string): string {
  const skillLower = skill.toLowerCase().trim()

  // --- Programming Languages ---
  if (
    [
      "python", "javascript", "typescript", "java", "c++", "c#", "go", "rust", "php", "ruby",
      "swift", "kotlin", "dart", "scala", "r", "perl", "bash", "shell", "objective-c",
      "matlab", "fortran", "lua"
    ].some(l => skillLower.includes(l))
  ) {
    return "programming"
  }

  // --- Frontend / Web UI ---
  if (
    [
      "react", "vue", "angular", "svelte", "nextjs", "nuxt", "gatsby",
      "html", "css", "scss", "sass", "less", "tailwind", "bootstrap", "material ui", "chakra",
      "jquery", "three.js", "d3.js", "framer motion", "storybook"
    ].some(l => skillLower.includes(l))
  ) {
    return "frontend"
  }

  // --- Backend / API ---
  if (
    [
      "nodejs", "express", "nestjs", "django", "flask", "fastapi", "spring", "spring boot",
      "laravel", "symfony", "rails", "asp.net", "dotnet", "gin", "fiber", "phoenix",
      "grpc", "graphql", "rest api", "soap"
    ].some(l => skillLower.includes(l))
  ) {
    return "backend"
  }

  // --- Database & Data Storage ---
  if (
    [
      "mongodb", "postgresql", "mysql", "sqlite", "redis", "elasticsearch", "firebase",
      "oracle", "mariadb", "cassandra", "dynamodb", "neo4j", "couchdb", "bigquery", "snowflake",
      "clickhouse", "data warehouse", "data lake"
    ].some(l => skillLower.includes(l))
  ) {
    return "database"
  }

  // --- DevOps / Infrastructure / Cloud ---
  if (
    [
      "aws", "azure", "gcp", "google cloud", "docker", "kubernetes", "terraform", "ansible",
      "jenkins", "github actions", "gitlab ci", "ci/cd", "helm", "nginx", "apache", "linux",
      "prometheus", "grafana", "new relic", "sentry", "monitoring", "load balancer"
    ].some(l => skillLower.includes(l))
  ) {
    return "devops"
  }

  // --- Data Science / Machine Learning / AI ---
  if (
    [
      "machine learning", "deep learning", "artificial intelligence", "data science", "ai",
      "pandas", "numpy", "scikit-learn", "tensorflow", "keras", "pytorch", "huggingface",
      "opencv", "xgboost", "lightgbm", "nlp", "computer vision", "data analysis", "data mining",
      "statistics", "matplotlib", "seaborn", "jupyter"
    ].some(l => skillLower.includes(l))
  ) {
    return "data_ai"
  }

  // --- Mobile Development ---
  if (
    [
      "react native", "flutter", "swift", "kotlin", "android", "ios", "xcode", "expo",
      "cordova", "ionic"
    ].some(l => skillLower.includes(l))
  ) {
    return "mobile"
  }

  // --- Cybersecurity / Networking ---
  if (
    [
      "cybersecurity", "security", "penetration testing", "ethical hacking", "firewall",
      "vpn", "wireshark", "encryption", "authentication", "oauth", "jwt", "ssl", "tls",
      "networking", "tcp/ip"
    ].some(l => skillLower.includes(l))
  ) {
    return "security"
  }

  // --- Tools / Dev Tools / Testing ---
  if (
    [
      "git", "github", "gitlab", "bitbucket", "npm", "yarn", "pnpm", "webpack", "vite",
      "rollup", "babel", "eslint", "prettier", "jest", "mocha", "chai", "vitest", "cypress",
      "playwright", "puppeteer", "testing library", "postman", "swagger"
    ].some(l => skillLower.includes(l))
  ) {
    return "tools"
  }

  // --- Project Management / Soft Skills ---
  if (
    [
      "leadership", "communication", "management", "agile", "scrum", "kanban",
      "jira", "trello", "asana", "notion", "monday", "mentoring", "teamwork",
      "collaboration", "problem solving", "planning"
    ].some(l => skillLower.includes(l))
  ) {
    return "soft_skills"
  }

  // --- UI/UX & Design ---
  if (
    [
      "ui", "ux", "figma", "adobe xd", "sketch", "photoshop", "illustrator",
      "wireframe", "prototyping", "design system", "usability"
    ].some(l => skillLower.includes(l))
  ) {
    return "design"
  }

  // --- Blockchain / Web3 ---
  if (
    [
      "blockchain", "solidity", "ethereum", "web3", "smart contract", "nft", "defi",
      "metamask", "polygon", "solana", "crypto"
    ].some(l => skillLower.includes(l))
  ) {
    return "blockchain"
  }

  // --- Miscellaneous Emerging Tech ---
  if (
    [
      "iot", "embedded", "robotics", "automation", "ar", "vr", "xr",
      "chatbot", "rpa", "devrel", "prompt engineering"
    ].some(l => skillLower.includes(l))
  ) {
    return "emerging_tech"
  }

  // Default fallback
  return "other"
}


function renderCustomLabel({ name, percent }: any) {
  return `${(percent * 100).toFixed(0)}%`
}

export default function CandidateDashboardPage() {
  const [cv, setCv] = useState<CVData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const cvData = localStorage.getItem("cv_json")
    if (cvData) {
      try {
        const parsedCv = JSON.parse(cvData)
        setCv(parsedCv)
      } catch (error) {
        console.error("Failed to parse CV data from local storage", error)
      }
    }
    setLoading(false)
  }, [])

  if (loading) {
    return <div className="flex items-center justify-center h-64"><p>Loading dashboard...</p></div>
  }

  if (!cv) {
    return <div className="flex items-center justify-center h-64"><p>CV data not found. Please upload your CV.</p></div>
  }

  return (
    <div className="flex min-h-screen">
      <CandidateSidebar
        activeTab="dashboard"
        setActiveTab={() => {}}
        isOpen={true}
        setIsOpen={() => {}}
      />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Candidate Dashboard</h1>
        </div>
        <CandidateDashboardCharts cv={cv} />
      </main>
    </div>
  )
}