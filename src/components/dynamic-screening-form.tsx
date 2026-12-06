import type { Json, Tables } from "@/lib/database.types.ts"
import { useMemo } from "react"
import { buildDynamicSchema } from "@/lib/buildDynamicSchema.ts"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Field, FieldError } from "@/components/ui/field.tsx"
import { Input } from "@/components/ui/input.tsx"
import { Textarea } from "@/components/ui/textarea.tsx"
import { RadioGroup } from "@base-ui/react"
import { RadioGroupItem } from "@/components/ui/radio-group.tsx"
import { Label } from "./ui/label"
import { Checkbox } from "@/components/ui/checkbox.tsx"
import { Button } from "@/components/ui/button.tsx"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx"

type DynamicScreeningFormProps = {
  questions: Tables<"screening_questions">[]
  onSubmit: (answers: { [key: string]: Json }[]) => void | Promise<void>
  submissionError?: string | null
}

export function DynamicScreeningForm({
  questions,
  onSubmit,
  submissionError,
}: DynamicScreeningFormProps) {
  const sortedQuestions = useMemo(() => {
    return [...questions].sort((a, b) => a.position - b.position)
  }, [questions])

  const { schema, defaultValues } = useMemo(
    () => buildDynamicSchema(sortedQuestions),
    [sortedQuestions]
  )

  const form = useForm<Record<string, unknown>>({
    resolver: zodResolver(schema),
    defaultValues,
  })

  const handleSubmit = async (data: Record<string, unknown>) => {
    const answers = sortedQuestions.map((question) => ({
      [question.id]: data[question.id] as Json
    }))
    await onSubmit(answers)
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full items-center justify-center p-4">
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="w-full max-w-6xl space-y-4"
      >
        {sortedQuestions.map((question) => (
          <Card>
            <Controller
              key={question.id}
              name={question.id}
              control={form.control}
              render={({ field, fieldState }) => (
                <Field>
                  <CardHeader>
                    <CardTitle>{question.prompt}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderInputField(question, field)}
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </CardContent>
                </Field>
              )}
            />
          </Card>
        ))}
        {submissionError && (
          <p className="text-sm text-destructive" role="alert">
            Could not submit application: {submissionError}
          </p>
        )}
        <Button
          type="submit"
          className="w-full"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? "Submitting..." : "Submit Application"}
        </Button>
      </form>
    </div>
  )

  function renderInputField(
    question: Tables<"screening_questions">,
    field: { value: unknown; onChange: (value: unknown) => void }
  ) {
    switch (question.type) {
      case "short_text":
        return (
          <Input
            id={question.id}
            type="text"
            value={field.value as string}
            onChange={field.onChange}
          />
        )
      case "long_text":
        return (
          <Textarea
            id={question.id}
            value={field.value as string}
            onChange={field.onChange}
            rows={4}
          />
        )
      case "number":
        return (
          <Input
            id={question.id}
            type="number"
            value={field.value as number | undefined}
            onChange={(e) =>
              field.onChange(
                e.target.value ? Number(e.target.value) : undefined
              )
            }
          />
        )
      case "single_choice":
        return (
          <RadioGroup
            id={question.id}
            value={field.value as string}
            onChange={field.onChange}
            className="space-y-2"
          >
            {Array.isArray(question.options) &&
              question.options.map((option) => {
                const itemId = `${question.id}-${option}`
                const optionValue =
                  typeof option === "string" ? option : JSON.stringify(option)
                return (
                  <div
                    key={optionValue}
                    className="flex items-center space-x-2"
                  >
                    <RadioGroupItem value={option} id={itemId} />
                    <Label
                      htmlFor={itemId}
                      className="cursor-pointer font-normal"
                    >
                      {optionValue}
                    </Label>
                  </div>
                )
              })}
          </RadioGroup>
        )
      case "multi_choice": {
        const selected = Array.isArray(field.value)
          ? (field.value as string[])
          : []

        return (
          <div className="space-y-2">
            {Array.isArray(question.options) &&
              question.options.map((option) => {
                const itemId = `${question.id}-${option}`
                const optionValue =
                  typeof option === "string" ? option : JSON.stringify(option)
                const isChecked = selected.includes(optionValue)

                return (
                  <div
                    key={optionValue}
                    className="flex items-center space-x-2"
                  >
                    <Checkbox
                      id={itemId}
                      checked={isChecked}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          field.onChange([...selected, option])
                        } else {
                          field.onChange(selected.filter((v) => v !== option))
                        }
                      }}
                    />
                    <Label
                      htmlFor={itemId}
                      className="cursor-pointer font-normal"
                    >
                      {optionValue}
                    </Label>
                  </div>
                )
              })}
          </div>
        )
      }
      case "yes_no":
        return (
          <RadioGroup
            id={question.id}
            value={field.value as string}
            onChange={field.onChange}
            className="space-y-2"
          >
            {["yes", "no"].map((option) => {
              const itemId = `${question.id}-${option}`
              return (
                <div key={option} className="flex items-center space-x-2">
                  <RadioGroupItem value={option} id={itemId} />
                  <Label
                    htmlFor={itemId}
                    className="cursor-pointer font-normal"
                  >
                    {option.charAt(0).toUpperCase() + option.slice(1)}
                  </Label>
                </div>
              )
            })}
          </RadioGroup>
        )
      default:
        return null
    }
  }
}
