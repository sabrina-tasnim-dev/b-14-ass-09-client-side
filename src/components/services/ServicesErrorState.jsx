import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

// Failed fetch state for the services listing. Mirrors ServicesEmptyState so
// the page keeps the same card layout when the API cannot be reached.
export default function ServicesErrorState({ message, onRetry }) {
  return (
    <div className="rounded-2xl border border-line bg-white px-6 py-14 text-center shadow-sm">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-heading text-lg font-semibold text-navy">
        We couldn&apos;t load the services
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ash">
        {message ||
          "Something went wrong while fetching the service list. Please try again."}
      </p>
      <Button type="button" onClick={onRetry} className="mt-6 h-9 px-4">
        Try Again
      </Button>
    </div>
  );
}
