import { useParams } from "react-router-dom"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient.ts"
import type { Tables } from "@/lib/database.types.ts"
import { DynamicScreeningForm } from "@/components/dynamic-screening-form.tsx"

export default function Application() {
  const { id } = useParams()

  const [screeningQuestions, setScreeningQuestions] =
    useState<Tables<"screening_questions">[]>()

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

  // TODO: Skip to next step of application if there are no screening questions
  if (!screeningQuestions || screeningQuestions.length === 0) {
    return <p>No screening questions</p> // TODO: Replace with loading / error state
  }

  return (
    <DynamicScreeningForm
      questions={screeningQuestions}
      onSubmit={(answers) => {
        console.log("Submitted answers:", answers)
      }}
    />
  )
}
