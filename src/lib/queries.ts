import { supabase } from "@/lib/supabaseClient.ts"
import type { QueryData } from "@supabase/supabase-js"

const opportunitySelect = `
  *,
  institution:institution_id (
    name,
    slug
  ),
  created_by:profiles (
    id,
    first_name,
    last_name
  ),
  team:opportunity_teams (
    role,
    researcher:researchers (
      profile:profiles (
        id,
        first_name,
        last_name
      )
    )
  )
`

export const opportunityQuery = supabase
  .from("opportunities")
  .select(opportunitySelect)

export type Opportunities = QueryData<typeof opportunityQuery>
export type Opportunity = Opportunities[number]

export const getOpportunityById = (id: string) => {
  return supabase
    .from("opportunities")
    .select(opportunitySelect)
    .eq("id", id)
    .single()
}
