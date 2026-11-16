import { type Opportunities, opportunityQuery } from "@/lib/queries.ts"
import { type ChangeEvent, useEffect, useState } from "react"
import { OpportunityCard } from "@/components/opportunities/opportunity-card.tsx"
import { SkeletonOpportunityCard } from "@/components/opportunities/skeleton-opportunity-card.tsx"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.tsx"
import { SearchAndFilter } from "@/components/search-and-filter.tsx"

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
  const [loading, setLoading] = useState(true)
  const [opportunities, setOpportunities] = useState<Opportunities>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filtersState, setFiltersState] = useState<{ [key: string]: string }>({})
  const [filterActive, setFilterActive] = useState(false)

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
          <div className="flex justify-between gap-2">
            <h1 className="mb-8 text-2xl font-bold">Opportunities</h1>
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