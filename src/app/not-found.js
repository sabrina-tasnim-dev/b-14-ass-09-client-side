import Link from "next/link";
import { ArrowRight, FileX2, Home, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/shared/Logo";

export const metadata = {
  title: "Page Not Found | FixMate",
  description:
    "The page you're looking for doesn't exist or may have been moved.",
};

export default function NotFound() {
  return (
    <section className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-10 sm:py-12">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[16%] left-[8%] hidden size-2.5 rounded-full bg-teal/40 lg:block"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[14%] right-[10%] hidden size-4 rounded-full bg-teal-light lg:block"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[18%] left-[16%] hidden size-3 rounded-full bg-teal-light lg:block"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-[8%] bottom-[16%] hidden size-2.5 rounded-full bg-teal/30 lg:block"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -left-28 hidden size-56 -translate-y-1/2 rounded-full bg-teal-light/40 xl:block"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 -right-24 hidden size-48 rounded-full bg-teal-light/30 xl:block"
      />

      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-white px-5 py-8 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)] sm:px-8 sm:py-10">
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-teal"
        />

        <div className="flex justify-center">
          <Logo wordmarkClassName="text-navy" />
        </div>

        <div className="relative mx-auto mt-7 w-fit">
          <span
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 size-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-light sm:size-40"
          />

          <div className="relative -rotate-3 rounded-xl border border-line bg-white px-5 py-4 shadow-[0_1px_3px_rgba(36,59,83,0.08)]">
            <div className="rounded-lg border-2 border-dashed border-teal/30 px-4 py-3">
              <FileX2 className="mx-auto size-7 text-teal" aria-hidden="true" />
              <span className="mx-auto mt-3 block h-1.5 w-14 rounded-full bg-line" />
              <span className="mx-auto mt-2 block h-1.5 w-9 rounded-full bg-line" />
            </div>
          </div>

          <span
            aria-hidden="true"
            className="absolute -right-3 -bottom-3 flex size-9 items-center justify-center rounded-full bg-teal text-white ring-4 ring-white"
          >
            <Wrench className="size-4.5" />
          </span>

          <span
            aria-hidden="true"
            className="absolute top-1 -left-3 size-2 rounded-full bg-teal/50"
          />
          <span
            aria-hidden="true"
            className="absolute right-1 bottom-5 size-1.5 rounded-full bg-teal/40"
          />
        </div>

        <p className="mt-6 font-heading text-7xl leading-none font-extrabold tracking-tight text-navy sm:text-8xl">
          4<span className="text-teal">0</span>4
        </p>

        <h1 className="mt-4 font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          Oops! Page Not Found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-ash sm:text-lg">
          The page you&apos;re looking for doesn&apos;t exist or may have been
          moved.
        </p>

        <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Button
            render={<Link href="/" />}
            nativeButton={false}
            className="h-11 w-full gap-2 bg-teal px-6 text-white shadow-sm hover:bg-teal-hover sm:w-auto"
          >
            <Home aria-hidden="true" />
            Back to Home
          </Button>
          <Button
            render={<Link href="/services" />}
            nativeButton={false}
            variant="outline"
            className="h-11 w-full gap-2 border-teal px-6 text-teal hover:border-teal hover:bg-teal hover:text-white sm:w-auto"
          >
            Browse Services
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}
