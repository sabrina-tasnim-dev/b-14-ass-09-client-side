import ServiceCard from "./ServiceCard";

// Three related services, reusing the same ServiceCard as the listing page
// so both pages stay in sync when the data source changes.
export default function RelatedServices({ services }) {
  if (services.length === 0) return null;

  return (
    <section
      aria-labelledby="related-services-heading"
      className="mt-12 sm:mt-16"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal">
            You may also like
          </p>
          <h2
            id="related-services-heading"
            className="mt-3 font-heading text-xl font-bold text-navy sm:text-2xl"
          >
            Related Services
          </h2>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </section>
  );
}
