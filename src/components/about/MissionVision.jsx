import { Target, Telescope } from "lucide-react";

const goals = [
  {
    title: "Our Mission",
    description:
      "Make it easier for customers to find suitable repair professionals and request home services.",
    icon: Target,
    theme: "navy",
  },
  {
    title: "Our Vision",
    description:
      "Create a convenient and accessible platform for connecting customers with skilled service providers.",
    icon: Telescope,
    theme: "teal",
  },
];

function GoalCard({ goal }) {
  const Icon = goal.icon;
  const isNavy = goal.theme === "navy";

  return (
    <article
      className={`group flex h-full flex-col rounded-3xl border p-6 transition duration-200 hover:-translate-y-1 hover:shadow-xl sm:p-8 ${
        isNavy
          ? "border-navy bg-navy text-white shadow-lg shadow-navy/15 hover:shadow-navy/25"
          : "border-teal/25 bg-teal-light text-navy shadow-lg shadow-teal/10 hover:shadow-teal/20"
      }`}
    >
      <span
        className={`flex size-14 items-center justify-center rounded-2xl transition duration-200 ${
          isNavy
            ? "bg-teal text-white group-hover:bg-teal-hover"
            : "bg-white text-teal group-hover:bg-teal group-hover:text-white"
        }`}
      >
        <Icon className="size-7" aria-hidden="true" />
      </span>

      <h3
        className={`mt-6 font-heading text-xl font-bold tracking-tight sm:text-2xl ${
          isNavy ? "text-white" : "text-navy"
        }`}
      >
        {goal.title}
      </h3>

      <p
        className={`mt-3 text-sm leading-relaxed sm:text-base ${
          isNavy ? "text-white/75" : "text-ash"
        }`}
      >
        {goal.description}
      </p>

      <div className="mt-auto pt-8">
        <span
          aria-hidden="true"
          className="block h-1 w-16 rounded-full bg-teal transition duration-200 group-hover:w-24"
        />
      </div>
    </article>
  );
}

export default function MissionVision() {
  return (
    <section className="bg-surface py-12 sm:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal sm:text-sm">
            Mission &amp; Vision
          </p>
          <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl lg:text-4xl">
            What Drives FixMate
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ash sm:text-lg">
            Two simple ideas shape everything we build for customers and
            technicians.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:gap-8 md:grid-cols-2">
          {goals.map((goal) => (
            <GoalCard key={goal.title} goal={goal} />
          ))}
        </div>
      </div>
    </section>
  );
}
