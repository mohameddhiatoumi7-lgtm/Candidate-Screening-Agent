import { type NextRequest, NextResponse } from "next/server"

// Mock data for demonstration
const jobs = [
  {
    id: 1,
    title: "Senior React Developer",
    company: "TechCorp",
    description: "Build scalable web applications using React and TypeScript",
    requiredSkills: ["React", "TypeScript", "Node.js"],
    location: "San Francisco, CA",
    salary: { min: 140000, max: 180000 },
    level: "Senior",
  },
  {
    id: 2,
    title: "Full Stack Engineer",
    company: "StartupXYZ",
    description: "Build full-stack applications with modern tech stack",
    requiredSkills: ["React", "Node.js", "MongoDB", "AWS"],
    location: "Remote",
    salary: { min: 120000, max: 160000 },
    level: "Mid-level",
  },
  {
    id: 3,
    title: "Frontend Architect",
    company: "WebAgency Co",
    description: "Lead frontend architecture and mentor junior developers",
    requiredSkills: ["React", "Architecture", "Leadership", "TypeScript"],
    location: "New York, NY",
    salary: { min: 160000, max: 200000 },
    level: "Senior",
  },
]

// Matching algorithm
function calculateMatchScore(candidateSkills: string[], jobSkills: string[]): number {
  if (jobSkills.length === 0) return 100

  const matchedSkills = jobSkills.filter((skill) =>
    candidateSkills.some((cs) => cs.toLowerCase() === skill.toLowerCase()),
  )

  return Math.round((matchedSkills.length / jobSkills.length) * 100)
}

// Generate cover letter using AI (simulated)
function generateCoverLetter(candidateName: string, jobTitle: string, company: string): string {
  return `Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle} position at ${company}.

With my extensive experience in modern web development and proven track record of delivering high-impact solutions, I am confident that I would be a valuable addition to your team. I am particularly excited about this opportunity because of ${company}'s reputation for innovation and excellence.

In my previous roles, I have demonstrated expertise in building scalable applications, collaborating with cross-functional teams, and continuously expanding my technical skillset. I am confident that my skills and experience align well with the requirements of this position.

I would welcome the opportunity to discuss how I can contribute to your team's success.

Best regards,
${candidateName}`
}

// Generate career recommendations (simulated)
function generateCareerRecommendations(candidateSkills: string[]): any[] {
  const recommendations = [
    {
      skill: "Node.js",
      reason: "Highly requested by companies hiring for senior positions",
      priority: "High",
    },
    {
      skill: "AWS",
      reason: "Cloud infrastructure skills increase earning potential by 23%",
      priority: "High",
    },
    {
      skill: "Leadership",
      reason: "Essential for career advancement to senior roles",
      priority: "Medium",
    },
    {
      skill: "System Design",
      reason: "Critical skill for architect-level positions",
      priority: "Medium",
    },
  ]

  // Filter out skills already possessed
  return recommendations.filter(
    (rec) => !candidateSkills.some((skill) => skill.toLowerCase().includes(rec.skill.toLowerCase())),
  )
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, candidateSkills, jobId, candidateName, jobTitle, company } = body

    if (action === "getMatches") {
      // Get matched jobs for candidate
      const matches = jobs
        .map((job) => ({
          ...job,
          matchScore: calculateMatchScore(candidateSkills, job.requiredSkills),
        }))
        .sort((a, b) => b.matchScore - a.matchScore)

      return NextResponse.json({ matches })
    }

    if (action === "generateCoverLetter") {
      // Generate personalized cover letter
      const coverLetter = generateCoverLetter(candidateName, jobTitle, company)
      return NextResponse.json({ coverLetter })
    }

    if (action === "getRecommendations") {
      // Get career growth recommendations
      const recommendations = generateCareerRecommendations(candidateSkills)
      return NextResponse.json({ recommendations })
    }

    if (action === "getJobDetail") {
      // Get job details
      const job = jobs.find((j) => j.id === jobId)
      return NextResponse.json({ job })
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
