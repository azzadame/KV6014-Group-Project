import { z } from "zod"
import { Input } from "@/components/ui/input.tsx"
import { Textarea } from "@/components/ui/textarea.tsx"
import {
  Controller,
  useForm,
  type FieldValues,
  type Path,
  type UseFormReturn,
} from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button.tsx"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field.tsx"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx"
import { supabase } from "@/lib/supabaseClient.ts"
import { useAuth } from "@/AuthContext.tsx"
import { useState } from "react"

type FormField = {
  name: string
  label: string
  type: "text" | "textarea" | "date"
  placeholder: string
  required: boolean
}

const researcherFormFields: FormField[] = [
  {
    name: "job_title",
    label: "Job Title",
    type: "text",
    placeholder: "Enter your job title",
    required: true,
  },
  {
    name: "department",
    label: "Department",
    type: "text",
    placeholder: "Enter your department",
    required: true,
  },
  {
    name: "orcid",
    label: "ORCID",
    type: "text",
    placeholder: "Enter your ORCID",
    required: false,
  },
  {
    name: "bio",
    label: "Bio",
    type: "textarea",
    placeholder: "Enter your bio",
    required: false,
  },
]

const volunteerFormFields: FormField[] = [
  {
    name: "phone_number",
    label: "Phone Number",
    type: "text",
    placeholder: "Enter your phone number",
    required: true,
  },
  {
    name: "date_of_birth",
    label: "Date of Birth",
    type: "date",
    placeholder: "Enter your date of birth",
    required: true,
  },
]

const researcherFormSchema = z.object({
  job_title: z.string().min(1, { message: "Job title is required" }),
  department: z.string().min(1, { message: "Department is required" }),
  orcid: z
    .string()
    .regex(/^\d{4}-\d{4}-\d{4}-\d{4}$/, { message: "Invalid ORCID format" })
    .optional()
    .or(z.literal("")),
  bio: z.string().optional(),
})

function isAtLeast18(dateOfBirth: string) {
  const [birthYear, birthMonth, birthDay] = dateOfBirth.split("-").map(Number)
  const today = new Date()
  const cutoffYear = today.getFullYear() - 18
  const currentMonth = today.getMonth() + 1

  return (
    birthYear < cutoffYear ||
    (birthYear === cutoffYear &&
      (birthMonth < currentMonth ||
        (birthMonth === currentMonth && birthDay <= today.getDate())))
  )
}

const volunteerFormSchema = z.object({
  phone_number: z.string().min(1, { message: "Phone number is required" }), // TODO: Validate phone number
  date_of_birth: z
    .iso.date({ error: "Date of birth is required" })
    .refine(isAtLeast18, { message: "You must be at least 18 years old" }),
})

export function RoleOnboardingForm({
  role,
  onComplete,
}: {
  role: "researcher" | "volunteer"
  onComplete: () => Promise<void>
}) {
  const { user } = useAuth()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const researcherForm = useForm<z.infer<typeof researcherFormSchema>>({
    resolver: zodResolver(researcherFormSchema),
    defaultValues: {
      job_title: "",
      department: "",
      orcid: "",
      bio: "",
    },
  })

  const volunteerForm = useForm<z.infer<typeof volunteerFormSchema>>({
    resolver: zodResolver(volunteerFormSchema),
    defaultValues: {
      phone_number: "",
      date_of_birth: "",
    },
  })

  async function handleResearcherSubmit(
    data: z.infer<typeof researcherFormSchema>
  ) {
    setSubmitError(null)
    if (!user) {
      setSubmitError("You must be signed in to complete onboarding.")
      return
    }

    try {
      const { error } = await supabase.from("researchers").upsert(
        {
          profile_id: user.id,
          job_title: data.job_title,
          department: data.department,
          orcid: data.orcid || null,
          bio: data.bio || null,
        },
        { onConflict: "profile_id" }
      )

      if (error) {
        setSubmitError(error.message)
        return
      }

      await onComplete()
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Failed to save researcher details."
      )
    }
  }

  async function handleVolunteerSubmit(
    data: z.infer<typeof volunteerFormSchema>
  ) {
    setSubmitError(null)
    if (!user) {
      setSubmitError("You must be signed in to complete onboarding.")
      return
    }

    try {
      const { error } = await supabase.from("volunteers").upsert(
        {
          profile_id: user.id,
          phone_number: data.phone_number,
          date_of_birth: data.date_of_birth,
        },
        { onConflict: "profile_id" }
      )

      if (error) {
        setSubmitError(error.message)
        return
      }

      await onComplete()
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Failed to save volunteer details."
      )
    }
  }

  return (
    <Card className="mx-auto w-full max-w-4xl">
      <CardHeader>
        <CardTitle>
          {role === "researcher" ? "Researcher details" : "Volunteer details"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={
            role === "researcher"
              ? researcherForm.handleSubmit(handleResearcherSubmit)
              : volunteerForm.handleSubmit(handleVolunteerSubmit)
          }
        >
          <FieldGroup>
            {role === "researcher"
              ? renderFormFields(researcherFormFields, researcherForm)
              : renderFormFields(volunteerFormFields, volunteerForm)}
            <Field>
              <FieldError errors={submitError ? [{ message: submitError }] : []} />
              <Button
                type="submit"
                disabled={
                  researcherForm.formState.isSubmitting ||
                  volunteerForm.formState.isSubmitting
                }
              >
                Continue
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}

function renderFormFields<T extends FieldValues>(
  fields: FormField[],
  form: UseFormReturn<T>
) {
  return fields.map((field) => (
    <Controller
      key={field.name}
      name={field.name as Path<T>}
      control={form.control}
      render={({ field: controllerField, fieldState }) => (
        <Field>
          <FieldLabel htmlFor={field.name}>
            {field.label}
          </FieldLabel>
          {renderFormField(field, {
            value: controllerField.value,
            onChange: controllerField.onChange,
          })}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  ))
}

function renderFormField(
  field: FormField,
  form: { value: unknown; onChange: (value: unknown) => void }
) {
  switch (field.type) {
    case "text":
      return (
        <Input
          id={field.name}
          type="text"
          placeholder={field.placeholder}
          value={form.value as string}
          onChange={form.onChange}
          required={field.required}
        />
      )
    case "textarea":
      return (
        <Textarea
          id={field.name}
          placeholder={field.placeholder}
          value={form.value as string}
          onChange={form.onChange}
          rows={4}
          required={field.required}
        />
      )
    case "date":
      return (
        <Input
          id={field.name}
          type="date"
          value={form.value as string}
          onChange={form.onChange}
          required={field.required}
        />
      )
    default:
      return null
  }
}
