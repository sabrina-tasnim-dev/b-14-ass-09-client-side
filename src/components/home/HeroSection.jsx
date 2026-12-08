import ImageSlider from "./ImageSlider";

const slides = [
  {
    src: "/hero/electrical-repair.jpg",
    alt: "Electrician in a hard hat wiring a wall-mounted electrical panel",
  },
  {
    src: "/hero/plumbing-repair.jpg",
    alt: "Plumber repairing exposed pipes inside a bathroom wall cavity",
  },
  {
    src: "/hero/appliance-repair.jpg",
    alt: "Technician using a screwdriver to repair a household appliance",
  },
  {
    src: "/hero/handyman-repair.jpg",
    alt: "Handyman marking a piece of timber beside a miter saw in a workshop",
  },
];

export default function HeroSection() {
  return (
    <section className="py-12 sm:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-5xl text-center">
          <h1 className="text-balance font-heading text-3xl font-bold tracking-tight text-navy sm:text-4xl lg:text-5xl">
            Expert Repair Services, Made Simple.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ash sm:text-lg">
            Find trusted professionals for your home and appliance repairs. Book
            easily, track your requests, and get the job done.
          </p>
        </div>

        <ImageSlider images={slides} className="mt-8 sm:mt-10 lg:p-8" />
      </div>
    </section>
  );
}
