import Link from "next/link";
import { ChevronRight, House } from "lucide-react";

// Home → Services → Current Service. Home and Services stay clickable,
// the current service is plain text with aria-current for screen readers.
export default function ServiceBreadcrumb({ serviceTitle }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-2 text-sm text-ash">
        <li className="flex items-center gap-1.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 transition duration-200 hover:text-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
          >
            <House className="size-3.5" aria-hidden="true" />
            Home
          </Link>
        </li>
        <li aria-hidden="true" className="text-line">
          <ChevronRight className="size-4" />
        </li>
        <li className="flex items-center gap-1.5">
          <Link
            href="/services"
            className="transition duration-200 hover:text-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
          >
            Services
          </Link>
        </li>
        <li aria-hidden="true" className="text-line">
          <ChevronRight className="size-4" />
        </li>
        <li
          aria-current="page"
          className="max-w-[14rem] truncate font-medium text-navy sm:max-w-xs"
        >
          {serviceTitle}
        </li>
      </ol>
    </nav>
  );
}
