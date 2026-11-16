import { useLocation, useParams } from "react-router-dom"
import  { getOpportunityById, type Opportunity } from "@/lib/queries.ts"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button.tsx"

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
          <div className={"mb-4 flex justify-between"}>
            <h1 className="mb-4 text-3xl font-bold">{opportunity.title}</h1>
            <Button>Start Application</Button> {/* TODO: Move button to more optimal place */}
          </div>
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
              <p className="mb-4 text-lg">{opportunity.compensation_details}</p>
            </>
          ) : (
            <p className="mb-4 text-lg">
              No compensation information provided.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}