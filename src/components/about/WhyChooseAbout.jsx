import {
  ShieldCheck,
  CalendarCheck,
  ClipboardCheck,
  Wallet,
} from "lucide-react";

const benefits = [
  {
    number: "01",
    title: "Admin-Reviewed Services",
    description:
      "Services are checked and approved by the FixMate admin team before customers can book them.",
    icon: ShieldCheck,
  },
  {
    number: "02",
    title: "Easy Booking Process",
    description:
      "Find the service you need, choose a technician and submit your repair request in a few steps.",
    icon: CalendarCheck,
  },
  {
    number: "03",
    title: "Repair Request Tracking",
    description:
      "See how your request is doing as its status changes while the technician works on it.",
    icon: ClipboardCheck,
  },
  {
    number: "04",
    title: "Payment After Service Completion",
    description:
      "Pay for the service once the repair work has been completed, not before it starts.",
    icon: Wallet,
  },
];

function BenefitItem({ benefit }) {
  const Icon = benefit.icon;

  return (
    <article className="group h-full rounded-2xl border border-line bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-teal hover:shadow-lg hover:shadow-teal/10">
      <div className="flex items-center justify-between gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-teal-light text-teal transition duration-200 group-hover:bg-teal group-hover:text-white">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="font-heading text-lg font-bold text-navy/30 transition duration-200 group-hover:text-teal">
          {benefit.number}
        </span>
      </div>

      <h3 className="mt-4 font-heading text-base font-semibold text-navy">
        {benefit.title}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ash">
        {benefit.description}
      </p>
    </article>
  );
}

export default function WhyChooseAbout() {
  return (
    <section className="bg-white py-12 sm:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal sm:text-sm">
            Why FixMate
          </p>
          <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl lg:text-4xl">
            Why Choose FixMate?
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ash sm:text-lg">
            A repair process built around clear information, simple booking and
            payment that follows the work.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => (
            <BenefitItem key={benefit.number} benefit={benefit} />
          ))}
        </div>
      </div>
    </section>
  );
}
