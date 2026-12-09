import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import Logo from "@/components/shared/Logo";
import contact from "@/data/contact";
import { categories } from "@/components/home/PopularCategories";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
];

// Reuses the homepage category slugs so links match /services?category=...
const categoryLinks = categories.map((category) => ({
  label: category.name,
  href: `/services?category=${category.value}`,
}));

// TODO: replace "#" with FixMate's real social profile URLs.
const socialLinks = [
  { label: "Facebook", href: "#", Icon: FaFacebookF },
  { label: "Instagram", href: "#", Icon: FaInstagram },
  { label: "LinkedIn", href: "#", Icon: FaLinkedinIn },
  { label: "X", href: "#", Icon: FaXTwitter },
];

const contactItems = [
  {
    label: "Email",
    value: contact.email,
    href: `mailto:${contact.email}`,
    Icon: Mail,
  },
  {
    label: "Phone",
    value: contact.phone,
    href: `tel:${contact.phone.replace(/[^\d+]/g, "")}`,
    Icon: Phone,
  },
  { label: "Address", value: contact.address, href: null, Icon: MapPin },
];

const linkClass =
  "inline-block rounded text-sm text-teal transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40";

function FooterHeading({ children }) {
  return (
    <h2 className="font-heading text-sm font-semibold uppercase tracking-widest text-navy">
      {children}
      <span aria-hidden="true" className="mt-2 block h-1 w-8 rounded-full bg-teal" />
    </h2>
  );
}

function FooterLinkList({ label, links }) {
  return (
    <nav aria-label={label}>
      <FooterHeading>{label}</FooterHeading>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 sm:gap-8 lg:grid-cols-[1.6fr_1fr_1.2fr_1.4fr]">
          {/* Brand */}
          <div className="max-w-sm">
            <Logo
              linkClassName="focus-visible:ring-teal/40"
              wordmarkClassName="text-navy"
            />

            <p className="mt-4 text-sm leading-relaxed text-ash">
              Your trusted platform for finding skilled professionals for home
              repairs and maintenance.
            </p>

            <ul
              className="mt-5 flex flex-wrap items-center gap-3"
              aria-label="Social media"
            >
              {socialLinks.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={`FixMate on ${label}`}
                    className="flex size-9 items-center justify-center rounded-lg border border-line text-ash transition-colors hover:border-teal hover:text-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <FooterLinkList label="Quick Links" links={quickLinks} />

          <FooterLinkList
            label="Popular Categories"
            links={categoryLinks}
          />

          <nav aria-label="Contact Information">
            <FooterHeading>Contact Information</FooterHeading>
            <ul className="mt-4 space-y-3">
              {contactItems.map(({ label, value, href, Icon }) => (
                <li key={label} className="flex items-start gap-3">
                  <Icon
                    className="mt-0.5 size-4 shrink-0 text-teal"
                    aria-hidden="true"
                  />
                  {href ? (
                    <a href={href} className={linkClass}>
                      {value}
                    </a>
                  ) : (
                    <span className="text-sm leading-relaxed text-ash">
                      {value}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-2 px-4 py-6 text-center sm:flex-row sm:justify-between sm:px-6 sm:text-left">
          <p className="text-sm text-ash">
            © 2026 FixMate. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
