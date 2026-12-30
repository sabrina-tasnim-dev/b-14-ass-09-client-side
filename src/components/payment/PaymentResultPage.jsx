import Link from "next/link"
import { Info } from "lucide-react"
import { Button } from "@/components/ui/button"

const tones = {
  success: {
    accent: "bg-teal",
    icon: "bg-teal-light text-teal",
    ring: "ring-teal/20",
    eyebrow: "text-teal",
    action: "bg-teal text-white hover:bg-teal-hover",
  },
  cancel: {
    accent: "bg-orange",
    icon: "bg-orange/10 text-orange",
    ring: "ring-orange/20",
    eyebrow: "text-orange",
    action: "bg-navy text-white hover:bg-navy-dark",
  },
}

const outlineAction =
  "border-teal text-teal hover:bg-teal hover:text-white hover:border-teal"

// Shown on the demo result screens unless a caller replaces or suppresses
// it (the success page hides it once a real, verified payment is rendered).
const DEMO_DISCLAIMER = (
  <>
    <strong className="font-semibold text-navy">Demo preview.</strong>{" "}
    This page renders placeholder data for design purposes only. No real
    payment was processed, verified, or charged.
  </>
)

function ActionButton({ href, label, Icon, variant, tone }) {
  const styles = tones[tone]

  return (
    <Button
      render={<Link href={href} />}
      nativeButton={false}
      variant={variant}
      className={`h-10 gap-2 px-5 ${
        variant === "outline" ? outlineAction : styles.action
      }`}
    >
      <Icon aria-hidden="true" />
      {label}
    </Button>
  )
}

export default function PaymentResultPage({
  tone,
  Icon,
  eyebrow,
  title,
  description,
  note,
  actions = [],
  disclaimer = DEMO_DISCLAIMER,
  children,
}) {
  const styles = tones[tone]

  return (
    <div className="py-12 sm:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        <section className="relative overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <span
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-1 ${styles.accent}`}
          />

          <div className="px-5 pt-8 pb-7 sm:px-8 sm:pt-10 sm:pb-8">
            <header className="text-center">
              <span
                className={`mx-auto flex size-16 items-center justify-center rounded-full ring-4 ${styles.icon} ${styles.ring}`}
              >
                <Icon className="size-8" aria-hidden="true" />
              </span>

              <p
                className={`mt-5 text-xs font-semibold uppercase tracking-widest ${styles.eyebrow}`}
              >
                {eyebrow}
              </p>
              <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                {title}
              </h1>
              <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-ash">
                {description}
              </p>
              {note ? (
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ash">
                  {note}
                </p>
              ) : null}
            </header>

            {disclaimer ? (
              <p className="mt-6 flex items-start gap-2.5 rounded-xl border border-dashed border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ash">
                <Info
                  className="mt-0.5 size-4 shrink-0 text-teal"
                  aria-hidden="true"
                />
                <span>{disclaimer}</span>
              </p>
            ) : null}

            {children}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              {actions.map((action) => (
                <ActionButton key={action.href} tone={tone} {...action} />
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
