"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import QuestionDisplay from "./question-display"
import AudioRecorder from "./audio-recorder"
import FeedbackPanel from "./feedback-panel"

export default function InterviewSimulator() {
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState("")
  const [feedback, setFeedback] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [suggestedAnswer, setSuggestedAnswer] = useState("")
  const [isGeneratingSuggestion, setIsGeneratingSuggestion] = useState(false)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [cvJson, setCvJson] = useState(null)
  const [previousQuestions, setPreviousQuestions] = useState<string[]>([])
  const [audioUrl, setAudioUrl] = useState("")
  const [questionCount, setQuestionCount] = useState(0)
  const [interviewFinished, setInterviewFinished] = useState(false)

  useEffect(() => {
    const storedCv = localStorage.getItem("cv_json")
    if (storedCv) {
      setCvJson(JSON.parse(storedCv))
    }
  }, [])

  useEffect(() => {
    if (audioBlob) {
      const url = URL.createObjectURL(audioBlob)
      setAudioUrl(url)
      return () => {
        URL.revokeObjectURL(url)
      }
    }
  }, [audioBlob])

  const handleGenerateQuestion = async () => {
    if (questionCount >= 5) {
      setInterviewFinished(true)
      return
    }
    setIsLoading(true)
    setAnswer("")
    setFeedback("")
    setAudioBlob(null)
    setAudioUrl("")
    setSuggestedAnswer("")

    const response = await fetch("/api/generate-question", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        position: "Software Engineer", // You might want to make this dynamic
        difficulty: "Intermediate", // You might want to make this dynamic
        previousQuestions,
        cv_json: cvJson,
      }),
    })
    const data = await response.json()
    setQuestion(data.question)
    setPreviousQuestions([...previousQuestions, data.question])
    setQuestionCount(questionCount + 1)
    setIsLoading(false)
  }

  const handleResponseRecorded = (transcript: string, audioBlob: Blob) => {
    setAnswer(transcript)
    setAudioBlob(audioBlob)
  }

  const handleSubmitAnswer = async () => {
    setIsLoading(true)
    const response = await fetch("/api/generate-feedback", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ question, answer, cv_json: cvJson }),
    })
    const data = await response.json()
    setFeedback(data.feedback)
    setIsLoading(false)
  }

  const handleGenerateSuggestedAnswer = async () => {
    setIsGeneratingSuggestion(true)
    const response = await fetch("/api/generate-suggested-answer", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ question, position: "Software Engineer" }),
    })
    const data = await response.json()
    setSuggestedAnswer(data.suggestedAnswer)
    setIsGeneratingSuggestion(false)
  }

  if (interviewFinished) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Interview Finished</CardTitle>
        </CardHeader>
        <CardContent>
          <p>You have completed the interview. Thank you for your time!</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Interview Simulator ({questionCount}/5)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {question ? (
          <QuestionDisplay question={question} />
        ) : (
          <Button onClick={handleGenerateQuestion} disabled={isLoading || !cvJson}>
            {isLoading ? "Generating Question..." : "Start Interview"}
          </Button>
        )}

        {question && !answer && (
          <AudioRecorder onResponseRecorded={handleResponseRecorded} disabled={isLoading} />
        )}

        {audioUrl && (
          <div>
            <p>Your recorded answer:</p>
            <audio controls src={audioUrl} />
          </div>
        )}

        {answer && (
          <div>
            <p>Your transcribed answer:</p>
            <p className="p-4 bg-gray-100 rounded-md">{answer}</p>
          </div>
        )}

        {answer && !isLoading && !feedback && (
          <div className="flex flex-col items-center">
            <p className="mb-2 text-center">Click the button below to get feedback on your answer.</p>
            <Button onClick={handleSubmitAnswer} disabled={isLoading || !answer}>
              {isLoading ? "Getting Feedback..." : "Get Feedback"}
            </Button>
          </div>
        )}

        {isLoading && <p>Loading...</p>}

        {feedback && <FeedbackPanel feedback={feedback} />}

        {question && !suggestedAnswer && !isGeneratingSuggestion && (
            <div className="flex justify-center mt-4">
                <Button onClick={handleGenerateSuggestedAnswer} variant="outline">
                    Show Suggested Answer
                </Button>
            </div>
        )}

        {isGeneratingSuggestion && <p>Generating suggested answer...</p>}

        {suggestedAnswer && (
            <div className="mt-4 p-4 border rounded-md bg-gray-50">
                <h3 className="font-bold mb-2">Suggested Answer:</h3>
                <p>{suggestedAnswer}</p>
            </div>
        )}

        {answer && feedback && questionCount < 5 && (
          <div className="flex justify-center mt-4">
            <Button onClick={handleGenerateQuestion}>
              Next Question
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}