import { useEffect, useState, type FormEvent } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { useAuth } from "@/AuthContext.tsx"
import { supabase } from "@/lib/supabaseClient.ts"
import { Button } from "@/components/ui/button.tsx"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field.tsx"
import { Input } from "@/components/ui/input.tsx"
import { Textarea } from "@/components/ui/textarea.tsx"

type InstitutionOption = {
  id: string
  name: string
  verified_at: string | null
}

type AccessResult = {
  userId: string
  isResearcher: boolean
  institutions: InstitutionOption[]
  error: string | null
}

function getOptionalText(formData: FormData, name: string) {
  const value = formData.get(name)
  return typeof value === "string" && value.trim() ? value.trim() : null
}

function getOptionalNumber(formData: FormData, name: string) {
  const value = getOptionalText(formData, name)
  return value === null ? null : Number(value)
}

function getOptionalDateTime(formData: FormData, name: string) {
  const value = getOptionalText(formData, name)
  return value === null ? null : new Date(value).toISOString()
}

export default function CreateOpportunity() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [accessResult, setAccessResult] = useState<AccessResult | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [created, setCreated] = useState(false)

  useEffect(() => {
    if (!user) return

    let active = true
    async function loadAccess(userId: string) {
      const [researcherResult, membershipResult] = await Promise.all([
        supabase
          .from("researchers")
          .select("profile_id")
          .eq("profile_id", userId)
          .maybeSingle(),
        supabase
          .from("institution_members")
          .select("institution_id")
          .eq("researcher_id", userId)
          .eq("status", "active"),
      ])

      if (!active) return
      if (researcherResult.error) {
        setAccessResult({
          userId,
          isResearcher: false,
          institutions: [],
          error: researcherResult.error.message,
        })
        return
      }
      if (membershipResult.error) {
        setAccessResult({
          userId,
          isResearcher: false,
          institutions: [],
          error: membershipResult.error.message,
        })
        return
      }

      if (!researcherResult.data) {
        setAccessResult({
          userId,
          isResearcher: false,
          institutions: [],
          error: null,
        })
        return
      }

      const institutionIds = [
        ...new Set(membershipResult.data.map((membership) => membership.institution_id)),
      ]

      if (institutionIds.length === 0) {
        setAccessResult({
          userId,
          isResearcher: true,
          institutions: [],
          error: null,
        })
        return
      }

      const { data, error } = await supabase
        .from("institutions")
        .select("id, name, verified_at")
        .in("id", institutionIds)
        .order("name")

      if (!active) return
      if (error) {
        setAccessResult({
          userId,
          isResearcher: true,
          institutions: [],
          error: error.message,
        })
      } else {
        setAccessResult({
          userId,
          isResearcher: true,
          institutions: data.filter((institution) => institution.verified_at !== null),
          error: null,
        })
      }
    }

    loadAccess(user.id).catch((error: unknown) => {
      if (!active) return
      setAccessResult({
        userId: user.id,
        isResearcher: false,
        institutions: [],
        error: error instanceof Error ? error.message : "Could not load researcher access.",
      })
    })

    return () => {
      active = false
    }
  }, [user])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)
    if (!user) {
      setSubmitError("You must be signed in to create an opportunity.")
      return
    }

    const formData = new FormData(event.currentTarget)
    const compensationAmountText = getOptionalText(formData, "compensation_amount")
    const compensationCurrency = getOptionalText(formData, "compensation_currency")
      ?.toUpperCase() ?? null
    if (Boolean(compensationAmountText) !== Boolean(compensationCurrency)) {
      setSubmitError("Enter both a compensation amount and a 3-letter currency, or leave both blank.")
      return
    }
    if (compensationCurrency && !/^[A-Z]{3}$/.test(compensationCurrency)) {
      setSubmitError("Compensation currency must be a 3-letter code, such as USD.")
      return
    }

    const minimumAge = getOptionalNumber(formData, "minimum_age")
    const maximumAge = getOptionalNumber(formData, "maximum_age")
    if (minimumAge !== null && maximumAge !== null && minimumAge > maximumAge) {
      setSubmitError("Minimum age cannot be greater than maximum age.")
      return
    }

    const startDate = getOptionalDateTime(formData, "start_date")
    const endDate = getOptionalDateTime(formData, "end_date")
    if (
      startDate &&
      endDate &&
      new Date(startDate).getTime() > new Date(endDate).getTime()
    ) {
      setSubmitError("End date must be on or after the start date.")
      return
    }

    const locationType = formData.get("location_type")
    if (
      locationType !== "in_person" &&
      locationType !== "remote" &&
      locationType !== "hybrid"
    ) {
      setSubmitError("Select an opportunity location type.")
      return
    }

    setSubmitting(true)
    try {
      const { error } = await supabase.from("opportunities").insert({
        institution_id: String(formData.get("institution_id")),
        created_by: user.id,
        title: String(formData.get("title")).trim(),
        summary: String(formData.get("summary")).trim(),
        description: getOptionalText(formData, "description"),
        status: "open",
        location_type: locationType,
        location: getOptionalText(formData, "location"),
        duration: getOptionalText(formData, "duration"),
        compensation_amount:
          compensationAmountText === null ? null : Number(compensationAmountText),
        compensation_currency: compensationCurrency,
        compensation_details: getOptionalText(formData, "compensation_details"),
        minimum_age: minimumAge,
        maximum_age: maximumAge,
        eligibility_criteria: getOptionalText(formData, "eligibility_criteria"),
        application_deadline: getOptionalDateTime(formData, "application_deadline"),
        start_date: startDate,
        end_date: endDate,
      })

      if (error) {
        setSubmitError(error.message)
        return
      }
      setCreated(true)
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Could not create the opportunity."
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!accessResult || accessResult.userId !== user.id) {
    return <p className="p-8 text-center">Checking researcher access...</p>
  }

  if (accessResult.error) {
    return (
      <div className="flex justify-center p-8">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle>Could not check access</CardTitle>
            <CardDescription role="alert">{accessResult.error}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  if (!accessResult.isResearcher) {
    return (
      <div className="flex justify-center p-8">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle>Researcher access required</CardTitle>
            <CardDescription>
              Only researcher accounts can create opportunities.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button nativeButton={false} render={<Link to="/opportunities" />}>
              Back to Opportunities
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (accessResult.institutions.length === 0) {
    return (
      <div className="flex justify-center p-8">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle>Verified institution membership required</CardTitle>
            <CardDescription>
              To publish an opportunity, you need an active membership at a verified
              institution. Contact an institution administrator if your institution
              should be verified.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button nativeButton={false} render={<Link to="/opportunities" />}>
              Back to Opportunities
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (created) {
    return (
      <div className="flex justify-center p-8">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle>Opportunity created</CardTitle>
            <CardDescription>
              Your opportunity is now open and visible to participants.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button nativeButton={false} render={<Link to="/opportunities" />}>
              Back to Opportunities
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] justify-center p-8">
      <Card className="h-fit w-full max-w-3xl">
        <CardHeader>
          <CardTitle>Create an opportunity</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="institution_id">Institution</FieldLabel>
                <select
                  id="institution_id"
                  name="institution_id"
                  required
                  defaultValue=""
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="" disabled>Select a verified institution</option>
                  {accessResult.institutions.map((institution) => (
                    <option key={institution.id} value={institution.id}>
                      {institution.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field>
                <FieldLabel htmlFor="title">Title</FieldLabel>
                <Input id="title" name="title" required maxLength={200} />
              </Field>
              <Field>
                <FieldLabel htmlFor="summary">Summary</FieldLabel>
                <Textarea id="summary" name="summary" required maxLength={1000} />
              </Field>
              <Field>
                <FieldLabel htmlFor="description">Description</FieldLabel>
                <Textarea id="description" name="description" rows={6} />
              </Field>
              <Field>
                <FieldLabel htmlFor="location_type">Opportunity type</FieldLabel>
                <select
                  id="location_type"
                  name="location_type"
                  required
                  defaultValue=""
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="" disabled>Select a type</option>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="in_person">In-person</option>
                </select>
              </Field>
              <Field>
                <FieldLabel htmlFor="location">Location</FieldLabel>
                <Input id="location" name="location" placeholder="Optional for remote opportunities" />
              </Field>
              <Field>
                <FieldLabel htmlFor="duration">Duration</FieldLabel>
                <Input id="duration" name="duration" placeholder="e.g. 2 hours" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="minimum_age">Minimum age</FieldLabel>
                  <Input id="minimum_age" name="minimum_age" type="number" min="0" step="1" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="maximum_age">Maximum age</FieldLabel>
                  <Input id="maximum_age" name="maximum_age" type="number" min="0" step="1" />
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="eligibility_criteria">Eligibility criteria</FieldLabel>
                <Textarea id="eligibility_criteria" name="eligibility_criteria" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="compensation_amount">Compensation amount</FieldLabel>
                  <Input
                    id="compensation_amount"
                    name="compensation_amount"
                    type="number"
                    min="0"
                    step="0.01"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="compensation_currency">Currency code</FieldLabel>
                  <Input
                    id="compensation_currency"
                    name="compensation_currency"
                    placeholder="GBP, USD, EUR"
                    maxLength={3}
                  />
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="compensation_details">Compensation details</FieldLabel>
                <Textarea id="compensation_details" name="compensation_details" />
                <FieldDescription>
                  Enter both an amount and 3-letter currency code.
                </FieldDescription>
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="application_deadline">Application deadline</FieldLabel>
                  <Input
                    id="application_deadline"
                    name="application_deadline"
                    type="datetime-local"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="start_date">Start date</FieldLabel>
                  <Input id="start_date" name="start_date" type="datetime-local" />
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="end_date">End date</FieldLabel>
                <Input id="end_date" name="end_date" type="datetime-local" />
              </Field>
              {submitError && (
                <p className="text-sm text-destructive" role="alert">
                  {submitError}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Creating..." : "Create Opportunity"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => navigate("/opportunities")}
                >
                  Cancel
                </Button>
              </div>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
