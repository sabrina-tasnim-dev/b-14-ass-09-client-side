import ImageSlider from "./ImageSlider";

const slides = [
  {
    src: "/hero/handyman-repair.jpg",
    alt: "Handyman marking a piece of timber beside a miter saw in a workshop",
    title: "Your Trusted Local Handyman",
    accent: "Handyman",
    description:
      "Reliable repair and home improvement services, all in one place.",
    cta: "Explore Services",
    href: "/services",
  },
  {
    src: "/hero/appliance-repair.jpg",
    alt: "Technician using a screwdriver to repair a household appliance",
    title: "Expert Appliance Repair Services",
    accent: "Appliance Repair",
    description:
      "Get your home appliances back in working condition with professional repair services.",
    cta: "Browse Services",
    href: "/services",
  },
  {
    src: "/hero/plumbing-repair.jpg",
    alt: "Plumber repairing exposed pipes inside a bathroom wall cavity",
    title: "Reliable Plumbing & Electrical Solutions",
    accent: "Plumbing & Electrical",
    description: "Find the right service for your everyday home repair needs.",
    cta: "Find a Service",
    href: "/services",
  },
  {
    src: "/hero/electrical-repair.jpg",
    alt: "Electrician in a hard hat wiring a wall-mounted electrical panel",
    title: "Book Your Repair Service with Ease",
    accent: "with Ease",
    description:
      "Submit a request, track your repair progress and pay securely after completion.",
    cta: "Get Started",
    href: "/services",
  },
];

export default function HeroSection() {
  return (
    <section className="py-12 sm:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <h1 className="sr-only">Expert Repair Services, Made Simple.</h1>

        <ImageSlider images={slides} />
      </div>
    </section>
  );
}
