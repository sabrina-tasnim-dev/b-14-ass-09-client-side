import { Search, UserRound, CalendarCheck, Wrench } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Find a Service",
    description:
      "Explore the available repair services and choose the one that matches your problem.",
    icon: Search,
  },
  {
    number: "02",
    title: "Choose a Technician",
    description:
      "Look through the technicians offering that service and pick the one you prefer.",
    icon: UserRound,
  },
  {
    number: "03",
    title: "Submit a Booking Request",
    description:
      "Send your booking request with your contact details and repair information.",
    icon: CalendarCheck,
  },
  {
    number: "04",
    title: "Get Your Repair Completed",
    description:
      "Follow the request until the repair is finished and pay after the job is done.",
    icon: Wrench,
  },
];

function StepCard({ step, isLast }) {
  const Icon = step.icon;

  return (
    <div className="group relative rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition duration-200 hover:-translate-y-1 hover:border-teal/40 hover:bg-white/[0.08]">
      {/* Connector drawn in the gap between two cards, at the icon height. */}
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

export default function AboutHowItWorks() {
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
            The FixMate Process
          </p>
          <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
            How FixMate Works
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/70 sm:text-lg">
            The same straightforward flow you see on the homepage, from picking
            a service to getting the job done.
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
