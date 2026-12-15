import { Card } from "@/components/ui/card"
import { CheckCircle, AlertCircle, Lightbulb } from "lucide-react"

export default function FeedbackPanel({ feedback }: { feedback: string }) {
  const getSentiment = (text: string) => {
    if (text.toLowerCase().includes("excellent") || text.toLowerCase().includes("great")) {
      return "positive"
    }
    if (text.toLowerCase().includes("improve") || text.toLowerCase().includes("could better")) {
      return "neutral"
    }
    return "constructive"
  }

  const sentiment = getSentiment(feedback)

  return (
    <Card className="bg-slate-800/50 border-slate-700 p-6">
      <div className="flex gap-3 mb-4">
        {sentiment === "positive" ? (
          <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-1" />
        ) : sentiment === "neutral" ? (
          <AlertCircle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-1" />
        ) : (
          <Lightbulb className="h-5 w-5 text-blue-500 flex-shrink-0 mt-1" />
        )}
        <div>
          <h3 className="text-sm font-semibold text-slate-200 mb-2">AI Feedback</h3>
          <p className="text-sm text-slate-300 leading-relaxed text-balance">{feedback}</p>
        </div>
      </div>
    </Card>
  )
}
