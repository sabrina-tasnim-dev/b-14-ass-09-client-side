import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, House, MapPin, Store } from "lucide-react";
import { categories } from "@/components/home/PopularCategories";
import { serviceModeLabel } from "@/lib/services";

export default function ServiceCard({ service }) {
  const category = categories.find((item) => item.value === service.category);
  const ModeIcon = service.serviceMode === "shop-drop-off" ? Store : House;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-teal hover:shadow-lg hover:shadow-teal/10">
      <div className="relative aspect-4/3 w-full overflow-hidden">
        <Image
          src={service.image}
          alt={service.title}
          fill
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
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

        <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm text-ash">
          <p className="flex items-center gap-2">
            <Clock className="size-4 shrink-0 text-teal" aria-hidden="true" />
            {service.estimatedDuration}
          </p>
          <p className="flex items-center gap-2">
            <ModeIcon className="size-4 shrink-0 text-teal" aria-hidden="true" />
            {serviceModeLabel(service.serviceMode)}
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-teal" aria-hidden="true" />
            {service.serviceArea}
          </p>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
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
