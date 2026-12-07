import { Link, useLocation, useParams } from "react-router-dom"
import {
  getOpportunityById,
  type Opportunity,
} from "@/lib/queries.ts"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button.tsx"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx"

export default function Opportunity() {
  const location = useLocation()
  const { id } = useParams()

  const passedOpportunity = location.state?.opportunityData as Opportunity | undefined

  const [opportunity, setOpportunity] = useState<Opportunity | null>(passedOpportunity || null)
  const [loading, setLoading] = useState(!passedOpportunity)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (passedOpportunity) return

    async function fetchOpportunity() {
      if (!id) {
        setError("No opportunity ID provided.")
        setLoading(false)
        return
      }

      const { data, error } = await getOpportunityById(id)
      if (error) {
        setError(error.message)
        setLoading(false)
        return
      }
      setOpportunity(data)
      setLoading(false)
    }

    fetchOpportunity().catch(console.error)
  }, [id, passedOpportunity])

  const additionalTeamMembers =
    opportunity?.team?.filter((member) => member.role === "member") || []


  if (loading) {
    return (
      <p>Loading opportunity...</p> // TODO: Replace with skeleton
    )
  }

  if (!opportunity) {
    return null // TODO: Replace with error message
  }

  if (error) {
    return null // TODO: Replace with error message
  }

  return (
    <div>
      <div className="h-70 w-full border-b border-gray-300 bg-gray-200 dark:border-neutral-600 dark:bg-neutral-800" />
      {/* Placeholder for the opportunity banner */}
      <div className="flex w-full justify-center p-8">
        <div className="w-full max-w-(--breakpoint-xl) px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex justify-between">
            <h1 className="mb-4 text-3xl font-bold">{opportunity.title}</h1>
            <Button
              nativeButton={false}
               {/* TODO: Disable Button if already applied*/}
              render={
                <Link
                  to={`/opportunities/${opportunity.id}/apply`}
                />
              }
            >
              Start Application
            </Button>
            {/* TODO: Move button to more optimal place */}
          </div>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
            <div>
              <p className="mb-4 text-lg">{opportunity.description}</p>
              <h2 className="mb-4 text-xl font-bold">Eligibility Criteria</h2>
              <p className="mb-4 text-lg">{opportunity.eligibility_criteria}</p>
              <h2 className="mb-4 text-xl font-bold">Compensation</h2>
              {opportunity.compensation_amount ? (
                <>
                  <p className="mb-4 text-lg">
                    {opportunity.compensation_amount}{" "}
                    {opportunity.compensation_currency}
                  </p>
                  <p className="mb-4 text-lg">
                    {opportunity.compensation_details}
                  </p>
                </>
              ) : (
                <p className="mb-4 text-lg">
                  No compensation information provided.
                </p>
              )}
            </div>
            <Card> {/* TODO: Improve the design */}
              <CardHeader>
                <CardTitle>Opportunity Information</CardTitle>
              </CardHeader>
              <CardContent>
                <h3 className="text-md font-semibold">Duration</h3>
                <p>{opportunity.duration}</p>
                {opportunity.location && (
                  <>
                    <h3 className="text-md font-semibold">Location</h3>
                    <p>{opportunity.location}</p>
                  </>
                )}
                <h3 className="text-md font-semibold">Lead Researcher</h3>
                <p>
                  <Link
                    className="underline-offset-4 hover:underline"
                    to={`/researchers/${opportunity.created_by?.id}`}
                  >
                    {opportunity.created_by?.first_name}{" "}
                    {opportunity.created_by?.last_name}
                  </Link>
                </p>
                <h3 className="text-md font-semibold">Institution</h3>
                <p>
                  <Link
                    className="underline-offset-4 hover:underline"
                    to={`/institutions/${opportunity.institution?.slug}`}
                  >
                    {opportunity.institution?.name}
                  </Link>
                </p>
                {additionalTeamMembers.length > 0 && (
                  <>
                    <h3 className="text-md font-semibold">
                      Additional Team Members
                    </h3>
                    {additionalTeamMembers.map(({ researcher }) => (
                      <p key={researcher.profile.id}>
                        <Link
                          className="underline-offset-4 hover:underline"
                          to={`/researchers/${researcher.profile.id}`}
                        >
                          {researcher.profile.first_name}{" "}
                          {researcher.profile.last_name}
                        </Link>
                      </p>
                    ))}
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}