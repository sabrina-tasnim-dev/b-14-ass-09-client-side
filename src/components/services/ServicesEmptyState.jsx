import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ServicesEmptyState({ onClear }) {
  return (
    <div className="rounded-2xl border border-line bg-white px-6 py-14 text-center shadow-sm">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-teal-light text-teal">
        <SearchX className="size-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-heading text-lg font-semibold text-navy">
        No services found
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ash">
        {
          "We couldn't find any services matching your current search and filters. Try different keywords, or clear the filters to browse everything."
        }
      </p>
      <Button type="button" onClick={onClear} className="mt-6 h-9 px-4">
        Clear Filters
      </Button>
    </div>
  );
}
