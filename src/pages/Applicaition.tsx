import { useParams } from "react-router-dom"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient.ts"
import type { Json, Tables } from "@/lib/database.types.ts"
import { DynamicScreeningForm } from "@/components/dynamic-screening-form.tsx"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx"

export default function Application() {
  const { id } = useParams()

  const [screeningQuestions, setScreeningQuestions] =
    useState<Tables<"screening_questions">[]>()
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (!id) {
      console.error("No opportunity ID provided.")
      return
    }

    const fetchScreeningQuestions = async () => {
      const { data } = await supabase
        .from("screening_questions")
        .select("*")
        .eq("opportunity_id", id)
        .order("position", { ascending: true })
      if (data) {
        setScreeningQuestions(data)
      }
    }
    fetchScreeningQuestions().catch(console.error)
  }, [id])

  async function handleSubmit(
    answers: { [key: string]: Json }[],
  ) {
    setSubmissionError(null)
    setSubmitted(false)

    if (!id) {
      setSubmissionError("No opportunity ID provided.")
      return
    }

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser()

      if (userError) {
        console.error("Failed to get signed-in user:", userError)
        setSubmissionError(userError.message)
        return
      }

      if (!userData.user) {
        setSubmissionError("You must be signed in to submit an application.")
        return
      }

      const { data: volunteer, error: volunteerError } = await supabase
        .from("volunteers")
        .select("profile_id")
        .eq("profile_id", userData.user.id)
        .maybeSingle()

      if (volunteerError) {
        console.error("Failed to get volunteer ID:", volunteerError)
        setSubmissionError(volunteerError.message)
        return
      }

      if (!volunteer) {
        setSubmissionError("Only registered volunteers can submit applications.")
        return
      }

      const { error } = await supabase.from("applications").insert({
        opportunity_id: id,
        volunteer_id: volunteer.profile_id,
        answers,
      })

      if (error) {
        console.error("Failed to submit application:", error)
        setSubmissionError(error.message)
        return
      }

      setSubmitted(true)
    } catch (error) {
      console.error("Failed to submit application:", error)
      setSubmissionError(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while submitting your application.",
      )
    }
  }

  // TODO: Skip to next step of application if there are no screening questions
  if (!screeningQuestions || screeningQuestions.length === 0) {
    return <p>No screening questions</p> // TODO: Replace with loading / error state
  }

  if (submitted) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] w-full items-center justify-center p-4">
        <Card className="w-full max-w-xl space-y-4">
          <CardHeader>
            <CardTitle>
              Application submitted successfully!
            </CardTitle>
            <CardDescription>
              Thank you for your application. We will review it and get back to you soon.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <DynamicScreeningForm
      questions={screeningQuestions}
      onSubmit={handleSubmit}
      submissionError={submissionError}
    />
  )
}
