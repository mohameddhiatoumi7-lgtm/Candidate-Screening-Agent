import { Card } from "@/components/ui/card"
import { Lightbulb } from "lucide-react"

export default function QuestionDisplay({ question }: { question: string }) {
  return (
    <Card className="bg-slate-800/50 border-slate-700 p-6 md:p-8">
      <div className="flex gap-3 md:gap-4">
        <div className="flex-shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
            <Lightbulb className="h-6 w-6 text-white" />
          </div>
        </div>
        <div className="flex-grow">
          <h2 className="text-lg font-semibold text-slate-200 mb-2">Interview Question</h2>
          <p className="text-white text-lg leading-relaxed text-balance">{question}</p>
        </div>
      </div>
    </Card>
  )
}
