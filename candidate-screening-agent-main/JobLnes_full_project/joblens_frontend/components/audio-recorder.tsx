"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Mic, StopCircle } from "lucide-react"

interface AudioRecorderProps {
  onResponseRecorded: (transcript: string, audioBlob: Blob) => void
  disabled?: boolean
}

export default function AudioRecorder({ onResponseRecorded, disabled }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [recordingTime, setRecordingTime] = useState(0)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [finalTranscript, setFinalTranscript] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recognitionRef = useRef<any | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const transcriptRef = useRef("")

  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [isRecording])

  const startRecording = async () => {
    setTranscript("")
    setFinalTranscript("")
    setAudioBlob(null)
    transcriptRef.current = ""
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      
      // Setup MediaRecorder
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []
      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data)
      }
      mediaRecorder.onstop = () => {
        const newAudioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" })
        setAudioBlob(newAudioBlob);
        onResponseRecorded(transcriptRef.current, newAudioBlob)
        stream.getTracks().forEach((track) => track.stop())
      }

      // Setup Speech Recognition
      const recognition = new ((window as any).webkitSpeechRecognition || (window as any).SpeechRecognition)()
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = "fr-FR"
      
      recognition.onresult = (event: any) => {
        let interimTranscript = ''
        let final = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPart = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            final += transcriptPart
          } else {
            interimTranscript += transcriptPart
          }
        }
        transcriptRef.current = final + interimTranscript
        setTranscript(transcriptRef.current)
      }

      recognition.onend = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
          mediaRecorderRef.current.stop()
        }
        setIsRecording(false)
        setRecordingTime(0)
        setFinalTranscript(transcriptRef.current)
      }
      
      recognitionRef.current = recognition
      recognition.start()
      mediaRecorder.start()
      setIsRecording(true)
      setRecordingTime(0)

    } catch (error) {
      console.error("Error accessing microphone or starting recognition:", error)
      alert("Unable to access microphone. Please check permissions and ensure you are on a supported browser (like Chrome).")
    }
  }

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
    }
    setIsRecording(false)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <Card className="bg-slate-800/50 border-slate-700 p-6 md:p-8">
      <h3 className="text-lg font-semibold text-slate-200 mb-6">Your Response</h3>

      {/* Recording Status */}
      <div className="mb-6">
        {isRecording && (
          <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-lg mb-4">
            <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse"></div>
            <span className="text-sm text-red-400">Recording... {formatTime(recordingTime)}</span>
          </div>
        )}
      </div>

      {/* Recording Controls */}
      <div className="flex gap-3 mb-6">
        {!isRecording ? (
          <Button
            onClick={startRecording}
            disabled={disabled}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white"
          >
            <Mic className="h-4 w-4 mr-2" />
            Start Recording
          </Button>
        ) : (
          <Button onClick={stopRecording} className="flex-1 bg-slate-600 hover:bg-slate-700 text-white">
            <StopCircle className="h-4 w-4 mr-2" />
            Stop Recording
          </Button>
        )}
      </div>

      {/* Transcript Display */}
      {transcript && (
        <div className="space-y-4">
          <div className="p-4 bg-slate-700/30 border border-slate-600 rounded-lg">
            <p className="text-sm text-slate-300 mb-2">Transcription:</p>
            <p className="text-white text-balance">{transcript}</p>
          </div>
        </div>
      )}
    </Card>
  )
}