import Image from "next/image";
import { BadgeCheck, CalendarCheck, ClipboardList } from "lucide-react";

const highlights = [
  { label: "Reviewed service listings", icon: BadgeCheck },
  { label: "Simple booking requests", icon: CalendarCheck },
  { label: "Clear request statuses", icon: ClipboardList },
];

export default function OurStory() {
  return (
    <section className="bg-white py-12 sm:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Left: story photo */}
          <div className="relative order-2 lg:order-1">
            <span
              aria-hidden="true"
              className="absolute -left-4 -top-4 size-24 rounded-3xl bg-teal-light sm:size-28"
            />

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-line shadow-xl shadow-navy/10">
              <Image
                src="/why-choose/technician-repair.jpg"
                alt="Technician using a drill to repair an outdoor air conditioning unit"
                fill
                sizes="(max-width: 1023px) calc(100vw - 2rem), 50vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* Right: story copy */}
          <div className="order-1 lg:order-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal sm:text-sm">
              Who We Are
            </p>

            <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl lg:text-4xl">
              Our Story
            </h2>

            <p className="mt-5 text-base leading-relaxed text-ash sm:text-lg">
              FixMate exists to solve a problem every household knows: finding a
              reliable repair professional for the things that break. Searching
              through endless options, making calls and guessing who can actually
              do the job takes time and rarely feels certain.
            </p>

            <p className="mt-4 text-base leading-relaxed text-ash sm:text-lg">
              So FixMate works as a meeting point. Customers can browse reviewed
              repair services, pick a technician and send a booking request in
              one clear flow. Technicians, in turn, reach people who are
              actively looking for their skills. One simple process connects
              both sides of the repair.
            </p>

            <ul className="mt-7 flex flex-wrap gap-3">
              {highlights.map(({ label, icon: Icon }) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-navy transition duration-200 hover:border-teal hover:text-teal"
                >
                  <Icon className="size-4 text-teal" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
