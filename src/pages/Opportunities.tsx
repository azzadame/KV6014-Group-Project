import { type Opportunities, opportunityQuery } from "@/lib/queries.ts"
import { type ChangeEvent, useEffect, useState } from "react"
import { OpportunityCard } from "@/components/opportunities/opportunity-card.tsx"
import { SkeletonOpportunityCard } from "@/components/opportunities/skeleton-opportunity-card.tsx"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.tsx"
import { SearchAndFilter } from "@/components/search-and-filter.tsx"
import { Button } from "@/components/ui/button.tsx"
import { Link } from "react-router-dom"
import { useAuth } from "@/AuthContext.tsx"
import { supabase } from "@/lib/supabaseClient.ts"

const filters = [
  {
    label: "Opportunity Type",
    items: [
      { value: "remote", label: "Remote" },
      { value: "hybrid", label: "Hybrid" },
      { value: "in_person", label: "In-Person" },
    ]
  }
]

export default function Opportunities() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [opportunities, setOpportunities] = useState<Opportunities>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filtersState, setFiltersState] = useState<{ [key: string]: string }>({})
  const [filterActive, setFilterActive] = useState(false)
  const [researcherAccess, setResearcherAccess] = useState<{
    userId: string
    isResearcher: boolean
    error: string | null
  } | null>(null)

  useEffect(() => {
    const fetchOpportunities = async () => {
      const { data, error } = await opportunityQuery
      if (error) {
        console.error("Error fetching opportunities:", error)
      } else {
        setOpportunities(data)
      }
    }
    fetchOpportunities().then(() => setLoading(false)).catch((error) => {
      console.error("Error fetching opportunities:", error)
    })
  }, [])

  useEffect(() => {
    const userId = user?.id
    if (!userId) return

    let active = true
    supabase
      .from("researchers")
      .select("profile_id")
      .eq("profile_id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          setResearcherAccess({
            userId,
            isResearcher: false,
            error: error.message,
          })
          return
        }
        setResearcherAccess({
          userId,
          isResearcher: Boolean(data),
          error: null,
        })
      })

    return () => {
      active = false
    }
  }, [user?.id])

  const isResearcher =
    user !== null &&
    researcherAccess !== null &&
    researcherAccess.userId === user.id &&
    researcherAccess.isResearcher
  const researcherCheckError =
    user && researcherAccess && researcherAccess.userId === user.id
      ? researcherAccess.error
      : null

  function handleSearch(event: ChangeEvent<HTMLInputElement>) {
    setSearchTerm(event.target.value.toLowerCase())
  }

  function handleFilterChange(filterName: string, value: string) {
    setFiltersState((prev) => ({ ...prev, [filterName]: value }))
    setFilterActive(true)
  }

  function handleClearFilters() {
    setFiltersState({})
    setFilterActive(false)
  }

  const filteredOpportunities = opportunities.filter((opportunity) =>
    opportunity.title.toLowerCase().includes(searchTerm) ||
    opportunity.description?.toLowerCase().includes(searchTerm)
  ).filter((opportunity) => {
    return Object.entries(filtersState).every(([filterName, value]) => {
      if (filterName === "Opportunity Type") {
        return opportunity.location_type === value
      }
      return true
    })
  })

  return (
    <div>
      <div className="flex min-h-[calc(100vh-4rem)] w-full justify-center p-8">
        <div className="w-full max-w-(--breakpoint-xl) px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
            <h1 className="text-2xl font-bold">Opportunities</h1>
            <div className="flex flex-wrap items-center justify-end gap-2">
              {isResearcher && (
                <Button
                  nativeButton={false}
                  render={<Link to="/opportunities/create" />}
                >
                  Create Opportunity
                </Button>
              )}
              <SearchAndFilter
                searchTerm={searchTerm}
                handleSearch={handleSearch}
                filters={filters}
                filtersState={filtersState}
                handleFilterChange={handleFilterChange}
                handleClearFilters={handleClearFilters}
                filterActive={filterActive}
              />
            </div>
          </div>
          {researcherCheckError && (
            <p className="mb-4 text-sm text-destructive" role="alert">
              Could not check researcher permissions: {researcherCheckError}
            </p>
          )}
          {loading ? (
            <>
              <SkeletonOpportunityCard />
              <SkeletonOpportunityCard />
              <SkeletonOpportunityCard />
            </>
          ) : null}
          {filteredOpportunities.length === 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>No Opportunities Found</CardTitle>
                <CardDescription>Try adjusting your search or filter criteria.</CardDescription>
              </CardHeader>
            </Card>
          ) : (
            filteredOpportunities.map((opportunity) => (
              <OpportunityCard
                key={opportunity.id}
                opportunity={opportunity}
                className="mb-4"
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}