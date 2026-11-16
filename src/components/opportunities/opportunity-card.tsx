import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx"
import { Badge } from "@/components/ui/badge.tsx"
import type { Opportunity } from "@/lib/queries.ts"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx"
import { Link } from "react-router-dom"

export function OpportunityCard({ opportunity, className }: { opportunity: Opportunity; className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="hover:underline">
          <Link
            to={`/opportunities/${opportunity.id}`}
            state={{ opportunityData: opportunity }}
          >
            {opportunity.title}
          </Link>
        </CardTitle>
        <CardDescription>
          <Link to={`/institutions/${opportunity.institution?.slug}`} className="ml-auto inline-block text-sm underline-offset-4 hover:underline">
            {opportunity.institution?.name}
          </Link>
          <span aria-hidden="true"> &bull; </span>
          <Link to={`/researchers/${opportunity.created_by?.id}`} className="ml-auto inline-block text-sm underline-offset-4 hover:underline">
            {opportunity.created_by?.first_name}{" "}
            {opportunity.created_by?.last_name}
          </Link>
        </CardDescription>
        <CardAction className="flex gap-2">
          <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            {opportunity.duration}
          </Badge>
          {opportunity.location && (
            <Badge className="bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
              {opportunity.location}
            </Badge>
          )}
          {opportunity.location_type === "remote" && (
            <Badge className="bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300">
              Remote
            </Badge>
          )}
          {opportunity.location_type === "hybrid" && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Badge className="bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300 underline decoration-dotted">
                    Hybrid
                  </Badge>
                }
              />
              <TooltipContent>
                <p>Hybrid opportunities take place remotely and at a physical location.</p>
              </TooltipContent>
            </Tooltip>
          )}
        </CardAction>
      </CardHeader>
      <CardContent>
        <p>{opportunity.summary}</p>
      </CardContent>
    </Card>
  )
}
