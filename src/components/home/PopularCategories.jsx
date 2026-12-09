import Link from "next/link";
import {
  Snowflake,
  Droplets,
  Zap,
  Refrigerator,
  PaintRoller,
  Wrench,
  ArrowRight,
} from "lucide-react";

// Category values are URL-friendly and match the /services?category=... links.
// Exported so the Footer can reuse the same category links.
export const categories = [
  {
    name: "Air Conditioning",
    value: "air-conditioning",
    description: "Cooling repair, servicing and installation for every room.",
    icon: Snowflake,
  },
  {
    name: "Plumbing",
    value: "plumbing",
    description: "Fix leaks, blocked drains and faulty pipes fast.",
    icon: Droplets,
  },
  {
    name: "Electrical",
    value: "electrical",
    description: "Safe wiring, lighting and power outlet solutions.",
    icon: Zap,
  },
  {
    name: "Appliance Repair",
    value: "appliance-repair",
    description: "Get your fridge, washer and kitchen appliances working again.",
    icon: Refrigerator,
  },
  {
    name: "Painting",
    value: "painting",
    description: "Fresh coats and smooth finishes for walls and furniture.",
    icon: PaintRoller,
  },
  {
    name: "Home Maintenance",
    value: "home-maintenance",
    description: "General upkeep and handyman help for your whole home.",
    icon: Wrench,
  },
];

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
