import { useEffect, useState } from "react"
import { Link, Navigate } from "react-router-dom"
import { useAuth } from "@/AuthContext.tsx"
import { supabase } from "@/lib/supabaseClient.ts"
import type { Tables } from "@/lib/database.types.ts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx"

type Study = Pick<Tables<"opportunities">, "id" | "title" | "status">
type Participant = Pick<Tables<"profiles">, "id" | "first_name" | "last_name">

type CurrentStudiesData = {
  userId: string
  isResearcher: boolean
  isVolunteer: boolean
  researcherStudyIds: string[]
  studies: Map<string, Study>
  acceptedApplications: Tables<"applications">[]
  participants: Map<string, Participant>
  error: string | null
}

export default function CurrentStudies() {
  const { user } = useAuth()
  const [data, setData] = useState<CurrentStudiesData | null>(null)

  useEffect(() => {
    if (!user) return

    let active = true
    async function loadCurrentStudies(userId: string) {
      const [
        applicationsResult,
        researcherResult,
        volunteerResult,
        teamResult,
      ] = await Promise.all([
        supabase
          .from("applications")
          .select("*")
          .eq("status", "accepted"),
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
        supabase
          .from("opportunity_teams")
          .select("opportunity_id")
          .eq("researcher_id", userId),
      ])

      if (applicationsResult.error) throw new Error(applicationsResult.error.message)
      if (researcherResult.error) throw new Error(researcherResult.error.message)
      if (volunteerResult.error) throw new Error(volunteerResult.error.message)
      if (teamResult.error) throw new Error(teamResult.error.message)

      const acceptedApplications = applicationsResult.data
      const teamOpportunityIds = [
        ...new Set(teamResult.data.map((team) => team.opportunity_id)),
      ]
      const opportunityIds = [
        ...new Set([
          ...teamOpportunityIds,
          ...acceptedApplications
            .filter((application) => application.volunteer_id === userId)
            .map((application) => application.opportunity_id),
        ]),
      ]

      let opportunities: Study[] = []
      if (opportunityIds.length > 0) {
        const { data: opportunityData, error } = await supabase
          .from("opportunities")
          .select("id, title, status")
          .in("id", opportunityIds)
        if (error) throw new Error(error.message)
        opportunities = opportunityData.filter(
          (opportunity) =>
            opportunity.status === "open" || opportunity.status === "closed"
        )
      }

      const researcherStudyIds = teamOpportunityIds.filter((id) =>
        opportunities.some((opportunity) => opportunity.id === id)
      )
      const participantIds = [
        ...new Set(
          acceptedApplications
            .filter((application) => researcherStudyIds.includes(application.opportunity_id))
            .map((application) => application.volunteer_id)
        ),
      ]

      let participants: Participant[] = []
      if (participantIds.length > 0) {
        const { data: participantData, error } = await supabase
          .from("profiles")
          .select("id, first_name, last_name")
          .in("id", participantIds)
        if (error) throw new Error(error.message)
        participants = participantData
      }

      if (!active) return
      setData({
        userId,
        isResearcher: Boolean(researcherResult.data),
        isVolunteer: Boolean(volunteerResult.data),
        researcherStudyIds,
        studies: new Map(opportunities.map((opportunity) => [opportunity.id, opportunity])),
        acceptedApplications,
        participants: new Map(participants.map((participant) => [participant.id, participant])),
        error: null,
      })
    }

    loadCurrentStudies(user.id).catch((error: unknown) => {
      if (!active) return
      setData({
        userId: user.id,
        isResearcher: false,
        isVolunteer: false,
        researcherStudyIds: [],
        studies: new Map(),
        acceptedApplications: [],
        participants: new Map(),
        error: error instanceof Error ? error.message : "Could not load current studies.",
      })
    })

    return () => {
      active = false
    }
  }, [user])

  if (!user) return <Navigate to="/login" replace />

  if (!data || data.userId !== user.id) {
    return <p className="p-8 text-center">Loading current studies...</p>
  }

  if (data.error) {
    return (
      <div className="flex justify-center p-8">
        <Card className="w-full max-w-3xl">
          <CardHeader>
            <CardTitle>Could not load current studies</CardTitle>
            <CardDescription role="alert">{data.error}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  const researcherStudies = data.isResearcher
    ? data.researcherStudyIds
        .map((studyId) => data.studies.get(studyId))
        .filter((study): study is Study => study !== undefined)
    : []

  const participantApplications = data.isVolunteer
    ? data.acceptedApplications.filter(
        (application) => application.volunteer_id === user.id
      )
    : []

  return (
    <div className="flex min-h-[calc(100vh-4rem)] justify-center p-8">
      <div className="w-full max-w-(--breakpoint-xl) space-y-10 px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold">Current Studies</h1>

        {data.isResearcher && (
          <section>
            {researcherStudies.length === 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>No current studies</CardTitle>
                  <CardDescription>
                    Studies with accepted participants will appear here.
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : (
              <div className="space-y-4">
                {researcherStudies.map((study) => {
                  const acceptedParticipants = data.acceptedApplications.filter(
                    (application) => application.opportunity_id === study.id
                  )

                  return (
                    <Card key={study.id}>
                      <CardHeader>
                        <CardTitle>
                          <Link
                            className="underline-offset-4 hover:underline"
                            to={`/opportunities/${study.id}`}
                          >
                            {study.title}
                          </Link>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <details>
                          <summary className="cursor-pointer font-medium">
                            Participants
                          </summary>
                          {acceptedParticipants.length === 0 ? (
                            <p className="mt-3 text-sm text-muted-foreground">
                              No participants have been accepted yet.
                            </p>
                          ) : (
                            <ul className="mt-3 space-y-2">
                              {acceptedParticipants.map((application) => {
                                const participant = data.participants.get(
                                  application.volunteer_id
                                )
                                const name = participant
                                  ? `${participant.first_name} ${participant.last_name}`.trim()
                                  : "Participant"

                                return (
                                  <li key={application.id} className="border-t pt-2">
                                    <Link
                                      className="underline-offset-4 hover:underline"
                                      to={`/researchers/${application.volunteer_id}`}
                                      state={{ profileName: name }}
                                    >
                                      {name}
                                    </Link>
                                  </li>
                                )
                              })}
                            </ul>
                          )}
                        </details>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {data.isVolunteer && (
          <section>
            {participantApplications.length === 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>No accepted studies</CardTitle>
                  <CardDescription>
                    Studies that accept your application will appear here.
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : (
              <div className="space-y-4">
                {participantApplications.map((application) => {
                  const study = data.studies.get(application.opportunity_id)

                  return (
                    <Card key={application.id}>
                      <CardHeader>
                        <CardTitle>
                          {study ? (
                            <Link
                              className="underline-offset-4 hover:underline"
                              to={`/opportunities/${study.id}`}
                            >
                              {study.title}
                            </Link>
                          ) : (
                            "Accepted study"
                          )}
                        </CardTitle>
                        <CardDescription>
                          Accepted {new Date(application.updated_at).toLocaleDateString()}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {!data.isResearcher && !data.isVolunteer && (
          <Card>
            <CardHeader>
              <CardTitle>No study role found</CardTitle>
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
