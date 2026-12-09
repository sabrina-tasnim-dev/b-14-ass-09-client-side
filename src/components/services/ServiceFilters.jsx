import { ChevronDown, X } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { categories } from "@/components/home/PopularCategories";
import { SERVICE_MODES } from "@/lib/services";
import ServiceSearch from "./ServiceSearch";

const categoryOptions = [
  { name: "All Services", value: "all" },
  ...categories,
];

function FilterPill({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-teal/40",
        active
          ? "border-teal bg-teal text-white"
          : "border-line bg-white text-ash hover:border-teal hover:text-teal"
      )}
    >
      {children}
    </button>
  );
}

function FieldLabel({ children }) {
  return (
    <span className="block text-xs font-semibold uppercase tracking-widest text-ash">
      {children}
    </span>
  );
}

// The white search + filter card. Every change is forwarded to ServicesPage,
// which writes it to the URL query string.
export default function ServiceFilters({
  filters,
  resetKey,
  onSearch,
  onFilterChange,
  onClear,
}) {
  return (
    <section
      className="rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-6"
      aria-label="Search and filters"
    >
      <ServiceSearch key={resetKey} value={filters.q} onSearch={onSearch} />

      <div className="mt-5">
        <FieldLabel>Category</FieldLabel>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {categoryOptions.map((option) => (
            <FilterPill
              key={option.value}
              active={filters.category === option.value}
              onClick={() =>
                onFilterChange({
                  category: option.value === "all" ? null : option.value,
                })
              }
            >
              {option.name}
            </FilterPill>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-5 border-t border-line pt-5">
        <div>
          <FieldLabel>Service Mode</FieldLabel>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {SERVICE_MODES.map((mode) => (
              <FilterPill
                key={mode.value}
                active={filters.mode === mode.value}
                onClick={() =>
                  onFilterChange({
                    mode: mode.value === "all" ? null : mode.value,
                  })
                }
              >
                {mode.label}
              </FilterPill>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="services-sort"
            className="block text-xs font-semibold uppercase tracking-widest text-ash"
          >
            Sort By
          </label>
          <div className="relative mt-2.5">
            <select
              id="services-sort"
              value={filters.sort}
              onChange={(event) =>
                onFilterChange({
                  sort: event.target.value === "default" ? null : event.target.value,
                })
              }
              className="w-full appearance-none rounded-lg border border-line bg-white py-2 pl-3 pr-9 text-sm text-navy transition-colors outline-none focus-visible:border-teal focus-visible:ring-2 focus-visible:ring-teal/40 sm:w-48"
            >
              <option value="default">Default</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest First</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ash"
              aria-hidden="true"
            />
          </div>
        </div>

        <div>
          <FieldLabel>Availability</FieldLabel>
          <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-sm text-navy">
            <Checkbox
              checked={filters.available}
              onCheckedChange={(checked) =>
                onFilterChange({ available: checked ? null : "0" })
              }
            />
            Available services only
          </label>
        </div>

        <div className="sm:ml-auto">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="h-8 text-ash hover:text-navy"
          >
            <X aria-hidden="true" />
            Clear Filters
          </Button>
        </div>
      </div>
    </section>
  );
}
