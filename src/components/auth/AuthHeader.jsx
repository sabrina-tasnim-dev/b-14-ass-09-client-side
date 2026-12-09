import Logo from "@/components/shared/Logo"

export default function AuthHeader({ title, description }) {
  return (
    <div className="mb-8 text-center">
      <Logo
        linkClassName="gap-2 focus-visible:ring-teal/50"
        wordmarkClassName="text-navy"
      />
      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-navy">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ash">{description}</p>
    </div>
  )
}
