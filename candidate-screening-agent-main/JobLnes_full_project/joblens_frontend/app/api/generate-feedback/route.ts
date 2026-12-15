import { GoogleGenerativeAI } from "@google/generative-ai"

export async function POST(request: Request) {
  try {
    const { question, response, position } = await request.json()

    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "")
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" })

    const prompt = `You are an expert interview coach evaluating a candidate's response.

Position: ${position}
Question: ${question}
Candidate's Response: ${response}

Provide constructive but encouraging feedback on their response. Focus on:
1. How well they answered the question
2. What they did well
3. One specific area for improvement

Keep the feedback concise (2-3 sentences) and professional.`

    const result = await model.generateContent(prompt)
    const text = result.response.text()

    return Response.json({ feedback: text.trim() })
  } catch (error) {
    console.error("[v0] Error generating feedback:", error)
    return Response.json(
      {
        error: "Failed to generate feedback. Please try again.",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}