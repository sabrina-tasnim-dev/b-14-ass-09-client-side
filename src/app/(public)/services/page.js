import { Suspense } from "react";
import ServicesPage from "@/components/services/ServicesPage";
import ServicesPageSkeleton from "@/components/services/ServicesPageSkeleton";

export const metadata = {
  title: "Services | FixMate",
  description:
    "Explore reliable repair and maintenance services for your home.",
};

export default function ServicesPageRoute() {
  // ServicesPage reads the URL with useSearchParams, which requires a
  // Suspense boundary in production builds. The fallback is the same
  // skeleton used for the loading state.
  return (
    <Suspense fallback={<ServicesPageSkeleton />}>
      <ServicesPage />
    </Suspense>
  );
}
