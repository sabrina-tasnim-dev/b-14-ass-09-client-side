import Link from "next/link"
import Image from "next/image"
import { Wrench } from "lucide-react"
import ApprovalStatusBadge from "@/components/dashboard/technician/ApprovalStatusBadge"
import { formatCurrency } from "@/lib/customer-dashboard"

function ServiceRow({ service }) {
  return (
    <li className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-surface">
      <span className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-line">
        <Image
          src={service.image}
          alt={service.title}
          fill
          sizes="40px"
          className="object-cover"
        />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-navy">
          {service.title}
        </p>
        <p className="mt-0.5 truncate text-xs capitalize text-ash">
          {service.category.replace("-", " ")}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <span className="text-sm font-semibold text-navy">
            {formatCurrency(service.basePrice)}
          </span>
          <ApprovalStatusBadge approvalStatus={service.approvalStatus} />
        </div>
      </div>
    </li>
  )
}

function EmptyServices() {
  return (
    <div className="px-6 py-10 text-center">
      <Wrench className="mx-auto size-10 text-ash" aria-hidden="true" />
      <h3 className="mt-3 text-sm font-semibold text-navy">No services yet</h3>
      <p className="mx-auto mt-1 max-w-xs text-xs text-ash">
        Add your first service to start receiving repair requests from
        customers.
      </p>
    </div>
  )
}

export default function MyServicesOverview({ services }) {
  return (
    <section
      className="rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="My services overview"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-navy">
            My Services Overview
          </h2>
          <p className="mt-0.5 text-xs text-ash">
            {services.length} recently added
          </p>
        </div>
        <Link
          href="/dashboard/technician/my-services"
          className="shrink-0 text-sm font-medium text-teal-hover underline-offset-4 transition-colors hover:text-teal hover:underline outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-teal/50"
        >
          View All Services
        </Link>
      </div>

      {services.length === 0 ? (
        <EmptyServices />
      ) : (
        <ul className="divide-y divide-line">
          {services.map((service) => (
            <ServiceRow key={service.id} service={service} />
          ))}
        </ul>
      )}
    </section>
  )
}
