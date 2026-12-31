
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getServices } from "@/lib/services";
import { categories } from "@/components/home/PopularCategories";

function FeaturedServiceCard({ service }) {
  const category = categories.find(
    (item) => item.value === service.category
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-teal hover:shadow-lg hover:shadow-teal/10">
      <div className="relative aspect-4/3 w-full overflow-hidden">
        <Image
          src={service.image}
          alt={service.title}
          fill
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
          className="object-cover transition duration-300 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <span className="w-fit rounded-full bg-teal-light px-3 py-1 text-xs font-medium text-teal-hover">
          {category ? category.name : service.category}
        </span>

        <h3 className="mt-3 font-heading text-lg font-semibold text-navy">
          {service.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ash">
          {service.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="text-base font-semibold text-navy">
            From ${service.basePrice}
          </span>

          <Link
            href={`/services/${service.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal px-3.5 py-2 text-sm font-medium text-teal transition duration-200 hover:bg-teal hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
          >
            View Details
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function FeaturedServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    getServices()
      .then((data) => {
        if (active) {
          setServices(data.slice(0, 4));
        }
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="py-12 sm:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal">
            Our Services
          </p>

          <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl lg:text-4xl">
            Featured Repair Services
          </h2>

          <p className="mt-4 text-base leading-relaxed text-ash sm:text-lg">
            Explore reliable repair and maintenance services for your everyday
            needs.
          </p>

          <Link
            href="/services"
            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-teal px-5 py-2.5 text-sm font-semibold text-teal transition duration-200 hover:bg-teal hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 focus-visible:ring-offset-2"
          >
            View All Services
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading &&
            Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="aspect-4/3 animate-pulse rounded-2xl bg-line"
              />
            ))}

          {!loading &&
            !error &&
            services.map((service) => (
              <FeaturedServiceCard key={service.id} service={service} />
            ))}
        </div>

        {!loading && error && (
          <p className="mt-8 text-center text-sm text-ash">
            Unable to load featured services right now.
          </p>
        )}

        {!loading && !error && services.length === 0 && (
          <p className="mt-8 text-center text-sm text-ash">
            No services are available right now.
          </p>
        )}
      </div>
    </section>
  );
}
