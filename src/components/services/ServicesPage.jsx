"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { categories } from "@/components/home/PopularCategories";
import {
  getServices,
  filterServices,
  sortServices,
  SERVICE_MODES,
} from "@/lib/services";
import ServicesPageHeader from "./ServicesPageHeader";
import ServiceFilters from "./ServiceFilters";
import ServicesGrid from "./ServicesGrid";
import ServicesEmptyState from "./ServicesEmptyState";
import ServicesErrorState from "./ServicesErrorState";
import ServicesPagination from "./ServicesPagination";
import ServicesPageSkeleton from "./ServicesPageSkeleton";

const PAGE_SIZE = 6;

const CATEGORY_VALUES = new Set(["all", ...categories.map((c) => c.value)]);
const MODE_VALUES = new Set(SERVICE_MODES.map((mode) => mode.value));
const SORT_VALUES = new Set(["default", "price-asc", "price-desc", "newest"]);

// Reads the current filters from the URL. Unknown values fall back to the
// defaults so a shared or outdated link still renders a sensible page.
function readFilters(searchParams) {
  const rawCategory = searchParams.get("category") ?? "all";
  const rawMode = searchParams.get("mode") ?? "all";
  const rawSort = searchParams.get("sort") ?? "default";
  const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);

  return {
    q: searchParams.get("q") ?? "",
    category: CATEGORY_VALUES.has(rawCategory) ? rawCategory : "all",
    mode: MODE_VALUES.has(rawMode) ? rawMode : "all",
    sort: SORT_VALUES.has(rawSort) ? rawSort : "default",
    available: searchParams.get("available") !== "0",
    page: Number.isNaN(rawPage) || rawPage < 1 ? 1 : rawPage,
  };
}

// Writes filters to the URL without reloading the page, so the current
// search/filter state survives a refresh or a shared link. `null` removes
// the parameter (keeps default URLs clean).
function updateParams(patch) {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(patch)) {
    if (value === null) params.delete(key);
    else params.set(key, value);
  }
  const query = params.toString();
  window.history.replaceState(
    null,
    "",
    query ? `?${query}` : window.location.pathname
  );
}

export default function ServicesPage() {
  const searchParams = useSearchParams();
  const filters = useMemo(() => readFilters(searchParams), [searchParams]);

  // Services arrive through props all the way down to ServiceCard, from the
  // public GET /api/services request made in getServices().
  const [services, setServices] = useState(null);
  const [error, setError] = useState(null);
  const [resetKey, setResetKey] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isActive = true;

    getServices()
      .then((data) => {
        if (isActive) setServices(data);
      })
      .catch((requestError) => {
        if (isActive) setError(requestError);
      });

    return () => {
      isActive = false;
    };
  }, [reloadKey]);

  const results = useMemo(() => {
    if (!services) return [];
    return sortServices(filterServices(services, filters), filters.sort);
  }, [services, filters]);

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(filters.page, totalPages);
  const pageServices = results.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function handleSearch(q) {
    updateParams({ q: q || null, page: null });
  }

  function handleFilterChange(patch) {
    updateParams({ ...patch, page: null });
  }

  function handleClearFilters() {
    window.history.replaceState(null, "", window.location.pathname);
    // Remounts the search box so a still-pending debounced search is cancelled.
    setResetKey((key) => key + 1);
  }

  function handlePageChange(pageNumber) {
    updateParams({ page: pageNumber > 1 ? String(pageNumber) : null });
    document
      .getElementById("services-results")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Clears the failed state and re-runs the request, showing the loading
  // skeleton again while the retry is in flight.
  function handleRetry() {
    setServices(null);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  if (services === null && !error) {
    return <ServicesPageSkeleton />;
  }

  return (
    <div className="py-12 sm:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <ServicesPageHeader />

        <div className="mt-8">
          <ServiceFilters
            filters={filters}
            resetKey={resetKey}
            onSearch={handleSearch}
            onFilterChange={handleFilterChange}
            onClear={handleClearFilters}
          />
        </div>

        <div id="services-results" className="mt-8 scroll-mt-20">
          {error ? (
            <ServicesErrorState
              message={error.message}
              onRetry={handleRetry}
            />
          ) : results.length === 0 ? (
            <ServicesEmptyState onClear={handleClearFilters} />
          ) : (
            <>
              <p className="text-sm text-ash">
                {results.length} service{results.length === 1 ? "" : "s"} found
              </p>
              <div className="mt-4">
                <ServicesGrid services={pageServices} />
              </div>
              <ServicesPagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
