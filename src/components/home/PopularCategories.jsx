import Link from "next/link";
import {
  Smartphone,
  Laptop,
  Snowflake,
  Refrigerator,
  Tv,
  WashingMachine,
  Zap,
  ArrowRight,
} from "lucide-react";
import { SERVICE_CATEGORIES } from "@/lib/services";

const CATEGORY_PRESENTATION = {
  smartphone: {
    description: "Screen, battery and hardware repairs for all phone models.",
    icon: Smartphone,
  },
  "laptop-pc": {
    description: "Diagnostics, upgrades and repairs for laptops and desktops.",
    icon: Laptop,
  },
  ac: {
    description: "Cooling repair, servicing and installation for every room.",
    icon: Snowflake,
  },
  refrigerator: {
    description: "Fix cooling issues, leaks and thermostat faults fast.",
    icon: Refrigerator,
  },
  tv: {
    description: "Backlight, display, audio and power repairs for all TVs.",
    icon: Tv,
  },
  "washing-machine": {
    description: "Motor, drainage and control board repairs for washers.",
    icon: WashingMachine,
  },
  electrical: {
    description: "Safe wiring, lighting and power outlet solutions.",
    icon: Zap,
  },
};

// Category values are URL-friendly and match the /services?category=... links.
// Exported so the Footer, service cards, and /services filters share them.
export const categories = SERVICE_CATEGORIES.map(({ value, label }) => ({
  name: label,
  value,
  ...CATEGORY_PRESENTATION[value],
}));

function CategoryCard({ category }) {
  const Icon = category.icon;

  return (
    <Link
      href={`/services?category=${category.value}`}
      className="group flex flex-col rounded-2xl border border-line bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-1
       hover:border-teal hover:shadow-lg hover:shadow-teal/10 focus-visible:-translate-y-1 focus-visible:border-teal 
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 sm:p-6"
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-teal-light text-teal transition duration-200 group-hover:bg-teal group-hover:text-white sm:size-12">
        <Icon className="size-5 sm:size-6" aria-hidden="true" />
      </span>

      <h3 className="mt-4 font-heading text-base font-semibold text-navy sm:text-lg">
        {category.name}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-ash">
        {category.description}
      </p>

      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-teal">
        View services
        <ArrowRight
          className="size-4 transition duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}

export default function PopularCategories() {
  return (
    <section className="py-12 sm:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xl font-semibold uppercase tracking-widest text-teal">
            Our Services
          </p>
          <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl lg:text-4xl">
            Explore Services by Category
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ash sm:text-lg">
            Find the right professional for your home repair and maintenance
            needs.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 h-full">
          {categories.map((category) => (
            <CategoryCard key={category.value} category={category} />
          ))}
        </div>
      </div>
    </section>
  );
}
