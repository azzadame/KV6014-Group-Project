import { useEffect, useState } from "react"
import { Link, Navigate } from "react-router-dom"
import { useAuth } from "@/AuthContext.tsx"
import { supabase } from "@/lib/supabaseClient.ts"
import type { Json, Tables } from "@/lib/database.types.ts"
import { Button } from "@/components/ui/button.tsx"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx"

type OpportunitySummary = Pick<Tables<"opportunities">, "id" | "title">
type ApplicantProfile = Pick<Tables<"profiles">, "id" | "first_name" | "last_name">

type ApplicationsData = {
  userId: string
  isResearcher: boolean
  isVolunteer: boolean
  applications: Tables<"applications">[]
  opportunities: Map<string, OpportunitySummary>
  profiles: Map<string, ApplicantProfile>
  questions: Map<string, string>
  error: string | null
}

function formatStatus(status: Tables<"applications">["status"]) {
  return status.replaceAll("_", " ")
}

function formatAnswer(value: Json | undefined) {
  if (value === undefined || value === null || value === "") return "No response"
  if (typeof value === "string") return value
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}

function getAnswers(answers: Json, questions: Map<string, string>) {
  if (!Array.isArray(answers)) return []

  return answers.flatMap((answer) => {
    if (answer === null || Array.isArray(answer) || typeof answer !== "object") {
      return []
    }

    return Object.entries(answer).map(([questionId, value]) => ({
      prompt: questions.get(questionId) ?? "Response",
      value: formatAnswer(value),
    }))
  })
}

export default function Applications() {
  const { user } = useAuth()
  const [data, setData] = useState<ApplicationsData | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [reviewError, setReviewError] = useState<{
    applicationId: string
    message: string
  } | null>(null)

  useEffect(() => {
    if (!user) return

    let active = true
    async function loadApplications(userId: string) {
      const [applicationsResult, researcherResult, volunteerResult] =
        await Promise.all([
          supabase
            .from("applications")
            .select("*")
            .order("submitted_at", { ascending: false }),
          supabase
            .from("researchers")
            .select("profile_id")
            .eq("profile_id", userId)
            .maybeSingle(),
          supabase
            .from("volunteers")
            .select("profile_id")
            .eq("profile_id", userId)
            .maybeSingle(),
        ])

      if (applicationsResult.error) throw new Error(applicationsResult.error.message)
      if (researcherResult.error) throw new Error(researcherResult.error.message)
      if (volunteerResult.error) throw new Error(volunteerResult.error.message)
      const applications = applicationsResult.data

      const opportunityIds = [...new Set(applications.map((application) => application.opportunity_id))]
      const volunteerIds = [...new Set(applications.map((application) => application.volunteer_id))]
      let opportunities: OpportunitySummary[] = []
      let profiles: ApplicantProfile[] = []
      let screeningQuestions: Pick<
        Tables<"screening_questions">,
        "id" | "opportunity_id" | "prompt"
      >[] = []

      if (opportunityIds.length > 0) {
        const result = await supabase
          .from("opportunities")
          .select("id, title")
          .in("id", opportunityIds)
        if (result.error) throw new Error(result.error.message)
        opportunities = result.data

        const questionsResult = await supabase
          .from("screening_questions")
          .select("id, opportunity_id, prompt")
          .in("opportunity_id", opportunityIds)
        if (questionsResult.error) throw new Error(questionsResult.error.message)
        screeningQuestions = questionsResult.data
      }

      if (volunteerIds.length > 0) {
        const result = await supabase
          .from("profiles")
          .select("id, first_name, last_name")
          .in("id", volunteerIds)
        if (result.error) throw new Error(result.error.message)
        profiles = result.data
      }

      if (!active) return
      setData({
        userId,
        isResearcher: Boolean(researcherResult.data),
        isVolunteer: Boolean(volunteerResult.data),
        applications,
        opportunities: new Map(opportunities.map((opportunity) => [opportunity.id, opportunity])),
        profiles: new Map(profiles.map((profile) => [profile.id, profile])),
        questions: new Map(screeningQuestions.map((question) => [question.id, question.prompt])),
        error: null,
      })
    }

    loadApplications(user.id).catch((error: unknown) => {
      if (!active) return
      setData({
        userId: user.id,
        isResearcher: false,
        isVolunteer: false,
        applications: [],
        opportunities: new Map(),
        profiles: new Map(),
        questions: new Map(),
        error: error instanceof Error ? error.message : "Could not load applications.",
      })
    })

    return () => {
      active = false
    }
  }, [user])

  async function updateApplicationStatus(
    applicationId: string,
    status: "accepted" | "rejected"
  ) {
    if (!user) return
    setUpdatingId(applicationId)
    setReviewError(null)

    try {
      const { data: updatedApplication, error } = await supabase
        .from("applications")
        .update({ status })
        .eq("id", applicationId)
        .select("id")
        .maybeSingle()

      if (error) {
        setReviewError({ applicationId, message: error.message })
        return
      }
      if (!updatedApplication) {
        setReviewError({
          applicationId,
          message: "You may not have permission to review this application.",
        })
        return
      }

      setData((current) =>
        current?.userId === user.id
          ? {
              ...current,
              applications: current.applications.map((application) =>
                application.id === applicationId
                  ? { ...application, status }
                  : application
              ),
            }
          : current
      )
    } catch (error) {
      setReviewError({
        applicationId,
        message:
          error instanceof Error ? error.message : "Could not update application status.",
      })
    } finally {
      setUpdatingId(null)
    }
  }

  if (!user) return <Navigate to="/login" replace />

  if (!data || data.userId !== user.id) {
    return <p className="p-8 text-center">Loading applications...</p>
  }

  if (data.error) {
    return (
      <div className="flex justify-center p-8">
        <Card className="w-full max-w-3xl">
          <CardHeader>
            <CardTitle>Could not load applications</CardTitle>
            <CardDescription role="alert">{data.error}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  const myApplications = data.isVolunteer
    ? data.applications.filter((application) => application.volunteer_id === user.id)
    : []
  const studyApplications = data.isResearcher
    ? data.applications.filter(
        (application) =>
          application.volunteer_id !== user.id &&
          application.status !== "accepted" &&
          application.status !== "rejected"
      )
    : []

  return (
    <div className="flex min-h-[calc(100vh-4rem)] justify-center p-8">
      <div className="w-full max-w-(--breakpoint-xl) space-y-10 px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold">Applications</h1>

        {data.isVolunteer && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">My Applications</h2>
            {myApplications.length === 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>No applications submitted</CardTitle>
                  <CardDescription>
                    Applications you submit to studies will appear here.
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : (
              <div className="space-y-4">
                {myApplications.map((application) => {
                  const opportunity = data.opportunities.get(application.opportunity_id)
                  return (
                    <Card key={application.id}>
                      <CardHeader>
                        <CardTitle>
                          {opportunity ? (
                            <Link
                              className="underline-offset-4 hover:underline"
                              to={`/opportunities/${opportunity.id}`}
                            >
                              {opportunity.title}
                            </Link>
                          ) : (
                            "Study"
                          )}
                        </CardTitle>
                        <CardDescription>
                          Submitted {new Date(application.submitted_at).toLocaleString()}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p>
                          Status: <span className="capitalize">{formatStatus(application.status)}</span>
                        </p>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {data.isResearcher && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">Applications to My Studies</h2>
            {studyApplications.length === 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>No applications to review</CardTitle>
                  <CardDescription>
                    Applications to studies where you are a team member will appear here.
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : (
              <div className="space-y-4">
                {studyApplications.map((application) => {
                  const opportunity = data.opportunities.get(application.opportunity_id)
                  const profile = data.profiles.get(application.volunteer_id)
                  const applicantName = profile
                    ? `${profile.first_name} ${profile.last_name}`.trim()
                    : "Applicant"
                  const canReview = ["submitted", "in_review", "shortlisted"].includes(
                    application.status
                  )

                  return (
                    <Card key={application.id}>
                      <CardHeader>
                        <CardTitle>
                          {opportunity?.title ?? "Study application"}
                        </CardTitle>
                        <CardDescription>
                          {applicantName} · submitted{" "}
                          {new Date(application.submitted_at).toLocaleString()}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p>
                          Status: <span className="capitalize">{formatStatus(application.status)}</span>
                        </p>
                        {getAnswers(application.answers, data.questions).length > 0 && (
                          <div className="space-y-3">
                            <h3 className="font-semibold">Screening responses</h3>
                            {getAnswers(application.answers, data.questions).map(
                              (answer, index) => (
                                <div key={`${application.id}-${index}`}>
                                  <p className="text-sm font-medium">{answer.prompt}</p>
                                  <p className="text-sm text-muted-foreground">{answer.value}</p>
                                </div>
                              )
                            )}
                          </div>
                        )}
                        {canReview && (
                          <div className="flex flex-wrap gap-2">
                            <Button
                              disabled={updatingId === application.id}
                              onClick={() =>
                                updateApplicationStatus(application.id, "accepted")
                              }
                            >
                              {updatingId === application.id ? "Updating..." : "Approve"}
                            </Button>
                            <Button
                              variant="destructive"
                              disabled={updatingId === application.id}
                              onClick={() =>
                                updateApplicationStatus(application.id, "rejected")
                              }
                            >
                              Deny
                            </Button>
                          </div>
                        )}
                        {reviewError?.applicationId === application.id && (
                          <p className="text-sm text-destructive" role="alert">
                            {reviewError.message}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {!data.isVolunteer && !data.isResearcher && (
          <Card>
            <CardHeader>
              <CardTitle>No application role found</CardTitle>
              <CardDescription>
                Complete onboarding as a participant or researcher to use this page.
              </CardDescription>
            </CardHeader>
          </Card>
        )}
      </div>
    </div>
  )
}
