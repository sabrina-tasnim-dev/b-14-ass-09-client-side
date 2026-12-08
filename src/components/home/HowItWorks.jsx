import { Search, CalendarCheck, MapPin, Wrench } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Find a Service",
    description:
      "Explore available repair services and choose the one you need.",
    icon: Search,
  },
  {
    number: "02",
    title: "Book a Technician",
    description:
      "Submit your booking request with your contact details and repair information.",
    icon: CalendarCheck,
  },
  {
    number: "03",
    title: "Track Your Request",
    description:
      "Follow your booking status as the technician accepts and completes the job.",
    icon: MapPin,
  },
  {
    number: "04",
    title: "Get It Repaired",
    description:
      "Get your repair completed and pay securely after the job is finished.",
    icon: Wrench,
  },
];

function StepCard({ step, isLast }) {
  const Icon = step.icon;

  return (
    <div className="group relative rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition duration-200 hover:-translate-y-1 hover:border-teal/40 hover:bg-white/[0.08]">
      {/* Connector drawn in the gap between two cards, at the icon height.
          It is hidden on tablet and reversed on hover so it stays aligned. */}
      {isLast ? null : (
        <span
          aria-hidden="true"
          className="absolute left-full top-[52px] hidden h-0.5 w-6 bg-white/30 transition-transform duration-200 group-hover:translate-y-1 lg:block"
        />
      )}

      {/* Mobile connector: short vertical line in the gap under the icon. */}
      {isLast ? null : (
        <span
          aria-hidden="true"
          className="absolute left-[52px] top-full h-6 w-0.5 bg-white/30 transition-transform duration-200 group-hover:translate-y-1 md:hidden"
        />
      )}

      <div className="flex items-center justify-between gap-3">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-teal text-white shadow-lg shadow-teal/20 transition duration-200 group-hover:bg-teal-hover">
          <Icon className="size-7" aria-hidden="true" />
        </span>
        <span className="font-heading text-4xl font-bold leading-none text-orange">
          {step.number}
        </span>
      </div>

      <h3 className="mt-5 font-heading text-lg font-semibold text-white">
        {step.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-white/70">
        {step.description}
      </p>
    </div>
  );
}

export default function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-navy py-12 sm:py-14 lg:py-16">
      {/* Soft background glows for a little depth. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-20 -top-24 size-64 rounded-full bg-teal/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-20 size-64 rounded-full bg-orange/10 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-light">
            How It Works
          </p>
          <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
            Your Repair Journey, Made Simple
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/70 sm:text-lg">
            From finding the right service to getting your repair completed,
            FixMate makes the entire process simple and convenient.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <StepCard
              key={step.number}
              step={step}
              isLast={index === steps.length - 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
