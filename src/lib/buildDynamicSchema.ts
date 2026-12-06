import { z } from "zod"
import type { Tables } from "@/lib/database.types.ts"

export function buildDynamicSchema(questions: Tables<"screening_questions">[]) {
  const schema: Record<string, z.ZodType> = {}
  const defaultValues: Record<string, unknown> = {}

  questions.forEach((question) => {
    switch (question.type) {
      case "short_text":
      case "long_text":
      case "single_choice":
        schema[question.id] = z
          .string()
          .min(1, { message: "This field is required" })
        defaultValues[question.id] = ""
        break
      case "number":
        schema[question.id] = z.number({ error: "Must be a number" })
        defaultValues[question.id] = ""
        break
      case "multi_choice":
        schema[question.id] = z
          .array(z.string())
          .min(1, { message: "This field is required" })
        defaultValues[question.id] = []
        break
      case "yes_no":
        schema[question.id] = z.enum(["yes", "no"], {
          error: "This field is required",
        })
        defaultValues[question.id] = ""
        break
    }
  })

  return {
    schema: z.object(schema),
    defaultValues,
  }
}
