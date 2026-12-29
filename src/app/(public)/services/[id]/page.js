import { notFound } from "next/navigation";
import { categories } from "@/components/home/PopularCategories";
import { getServiceById, getRelatedServices } from "@/lib/services";
import ServiceBreadcrumb from "@/components/services/ServiceBreadcrumb";
import ServiceGallery from "@/components/services/ServiceGallery";
import ServiceInfoCard from "@/components/services/ServiceInfoCard";
import ServiceDescription from "@/components/services/ServiceDescription";
import TechnicianInfo from "@/components/services/TechnicianInfo";
import RelatedServices from "@/components/services/RelatedServices";

export async function generateMetadata({ params }) {
  const { id } = await params;

  let service;
  try {
    service = await getServiceById(id);
  } catch {
    // The API is unreachable: the page itself renders the error state, so
    // metadata only needs a neutral title instead of failing the request.
    return { title: "Service | FixMate" };
  }

  if (!service) {
    return { title: "Service Not Found | FixMate" };
  }

  return {
    title: `${service.title} | FixMate`,
    description: service.description,
  };
}

export default async function ServiceDetailsPage({ params }) {
  const { id } = await params;
  const service = await getServiceById(id);

  if (!service) {
    notFound();
  }

  // Related services are secondary: if that request fails, the main content
  // still renders and the section is simply skipped.
  let relatedServices = [];
  try {
    relatedServices = await getRelatedServices(service);
  } catch {
    relatedServices = [];
  }
  const category = categories.find((item) => item.value === service.category);
  const features = Array.isArray(service.features) ? service.features : [];

  return (
    <div className="py-8 sm:py-10 lg:py-12">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <ServiceBreadcrumb serviceTitle={service.title} />

        {/* Two columns on desktop: service content + booking panel. */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-10">
          <div className="lg:col-span-2">
            <ServiceGallery service={service} />

            <div className="mt-6">
              <span className="w-fit rounded-full bg-teal-light px-3 py-1 text-xs font-medium text-teal-hover">
                {category ? category.name : service.category}
              </span>
              <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl lg:text-4xl">
                {service.title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-ash sm:text-lg">
                {service.description}
              </p>

              {features.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {features.map((feature) => (
                    <li
                      key={feature}
                      className="rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-navy"
                    >
                      {feature}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="lg:sticky lg:top-20 lg:self-start">
            <ServiceInfoCard service={service} />
          </div>
        </div>

        <ServiceDescription service={service} />
        <TechnicianInfo service={service} />
        <RelatedServices services={relatedServices} />
      </div>
    </div>
  );
}
