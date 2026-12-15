import { GoogleGenerativeAI } from "@google/generative-ai"

export async function POST(request: Request) {
  try {
    const { position, difficulty, previousQuestions, cv_json } = await request.json()

    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "")
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

    const prompt = `Based on the following CV, generate a realistic job interview question for a ${position} position at ${difficulty} difficulty level.
CV: ${JSON.stringify(cv_json)}
Previous questions asked: ${previousQuestions.join(", ") || "None"}

Generate a new, different question that hasn't been asked before, tailored to the candidate's experience. Make it specific and practical.
Return only the question, nothing else.`

    const result = await model.generateContent(prompt)
    const text = result.response.text()

    return Response.json({ question: text.trim() })
  } catch (error) {
    console.error("[v0] Error generating question:", error)
    return Response.json(
      {
        error: "Failed to generate question. Please try again.",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
