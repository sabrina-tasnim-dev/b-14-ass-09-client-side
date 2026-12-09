import Image from "next/image";
import { ShieldCheck, CalendarCheck, ClipboardCheck, CreditCard } from "lucide-react";

const benefits = [
  {
    number: "01",
    title: "Admin-Reviewed Services",
    description:
      "Explore services that have been reviewed and approved by the FixMate admin team.",
    icon: ShieldCheck,
  },
  {
    number: "02",
    title: "Easy Booking Process",
    description:
      "Find the service you need and submit your repair request in just a few simple steps.",
    icon: CalendarCheck,
  },
  {
    number: "03",
    title: "Track Your Repair Requests",
    description:
      "Stay informed about your booking as its status changes throughout the repair process.",
    icon: ClipboardCheck,
  },
  {
    number: "04",
    title: "Secure Online Payments",
    description: "Pay online through Stripe after your repair job has been completed.",
    icon: CreditCard,
  },
];

function BenefitItem({ benefit }) {
  const Icon = benefit.icon;

  return (
    <article className="group rounded-2xl border border-line bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-teal hover:shadow-lg hover:shadow-teal/10">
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

export default function WhyChooseFixMate() {
  
return (
  <section className="py-12 sm:py-14 lg:py-16">
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">

        {/* Left: heading above the image */}
        <div className="flex flex-col">
          <p className="text-xl font-semibold uppercase tracking-widest text-teal">
            Why FixMate
          </p>

          <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl lg:text-4xl">
            Why Choose FixMate for Your Home Repairs?
          </h2>

          <div className="relative mt-6 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-line shadow-xl shadow-navy/10 lg:aspect-auto lg:min-h-[280px] lg:flex-1">
            <Image
              src="/why-choose/technician-repair.jpg"
              alt="Technician repairing an air conditioning unit"
              fill
              sizes="(max-width: 1023px) calc(100vw - 2rem), 50vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Right: description and benefits */}
        <div className="flex flex-col">
          <p className="text-base leading-relaxed text-ash sm:text-lg">
            We make finding and booking repair services easier with a simple
            process, transparent service information and convenient booking
            management.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:flex-1">
            {benefits.map((benefit) => (
              <BenefitItem
                key={benefit.number}
                benefit={benefit}
              />
            ))}
          </div>
        </div>

      </div>
    </div>
  </section>
);

}
