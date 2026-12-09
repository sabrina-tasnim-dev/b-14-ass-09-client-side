import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function BecomeTechnician() {
  return (
    <section className="py-12 sm:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="grid items-center gap-8 rounded-3xl border border-teal/20 bg-teal-light/50 p-6 shadow-lg shadow-teal/10 sm:p-10 lg:grid-cols-2 lg:gap-12 lg:p-12">
          {/* Left: label, heading, description and actions */}
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-teal">
              Join FixMate
            </p>

            <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl lg:text-4xl">
              Are You a Skilled Technician?
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ash sm:text-base">
              Grow your service business with FixMate. Join our platform,
              showcase your repair services and connect with customers looking
              for professional help.
            </p>

            <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <Link
                href="/sign-up"
                className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-teal px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-teal/25 transition duration-200 hover:-translate-y-0.5 hover:bg-teal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
              >
                Join as a Technician
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>

              <p className="text-sm text-ash">
                Already have an account?{" "}
                <Link
                  href="/sign-in"
                  className="font-semibold text-teal transition hover:text-teal-hover hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          {/* Right: technician photo */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/70 shadow-lg">
            <Image
              src="/hero/electrical-repair.jpg"
              alt="Electrician in a hard hat wiring a wall-mounted electrical panel"
              fill
              sizes="(max-width: 1023px) calc(100vw - 3rem), 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
