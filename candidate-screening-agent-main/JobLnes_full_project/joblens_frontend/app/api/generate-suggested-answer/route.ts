import { GoogleGenerativeAI } from "@google/generative-ai"

export async function POST(request: Request) {
  try {
    const { question, position } = await request.json()

    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "")
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" })

    const prompt = `You are an expert interview coach providing a model answer for a candidate.

Position: ${position}
Question: ${question}

Provide a clear and simple answer to the question in a maximum of 3 lines. The answer should be professional and straight to the point.`

    const result = await model.generateContent(prompt)
    const text = result.response.text()

    return Response.json({ suggestedAnswer: text.trim() })
  } catch (error) {
    console.error("[v0] Error generating suggested answer:", error)
    return Response.json(
      {
        error: "Failed to generate suggested answer. Please try again.",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
