import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet.tsx"
import { Button } from "@/components/ui/button.tsx"
import { Filter } from "lucide-react"
import { Input } from "@/components/ui/input.tsx"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx"
import type { ChangeEvent } from "react"
import { Label } from "@/components/ui/label.tsx"

type filterItem = {
  value: string
  label: string
}

type filters = {
  label: string
  items: filterItem[]
}

export function SearchAndFilter({
  searchTerm,
  handleSearch,
  filters,
  filtersState,
  handleFilterChange,
  handleClearFilters,
  filterActive,
}: {
  searchTerm: string
  handleSearch: (e: ChangeEvent<HTMLInputElement>) => void
  filters: filters[]
  filtersState: { [_: string]: string }
  handleFilterChange: (filterName: string, value: string) => void
  handleClearFilters: () => void
  filterActive: boolean
}) {
  return (
    <div className="flex gap-2">
      <Input
        placeholder="Search opportunities..."
        value={searchTerm}
        onChange={handleSearch}
      />
      <Sheet>
        <SheetTrigger
          render={
            <Button
              variant="outline"
              className={filterActive ? "text-blue-700 dark:text-blue-300" : ""}
            >
              <Filter /> Filters
            </Button>
          }
        />
        <SheetContent className="rounded-l-lg">
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>
              Adjust the filters to refine your search.
            </SheetDescription>
          </SheetHeader>
          <div className="p-4 pt-0">
            {filters.map((filter) => (
              <div key={filter.label} className="mb-4">
                <Label
                  key={filter.label}
                  htmlFor={filter.label}
                  className="mb-2 block text-sm font-medium"
                >
                  {filter.label}
                </Label>
                <Select
                  id={filter.label}
                  key={filter.label}
                  items={filter.items}
                  value={filtersState[filter.label] ?? null}
                  onValueChange={(value) =>
                    handleFilterChange(filter.label, String(value))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>{filter.label}</SelectLabel>
                      {filter.items.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            ))}
            <Button
              variant="outline"
              onClick={handleClearFilters}
            >
              Clear Filters
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
