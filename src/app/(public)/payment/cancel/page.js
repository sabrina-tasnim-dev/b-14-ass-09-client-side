import { CircleX, ClipboardList, LayoutDashboard } from "lucide-react"
import PaymentResultPage from "@/components/payment/PaymentResultPage"

export const metadata = {
  title: "Payment Cancelled | FixMate",
  description:
    "Demo screen shown when a FixMate booking checkout is cancelled before completion.",
}

const actions = [
  {
    href: "/dashboard/customer",
    label: "Back to Customer Dashboard",
    Icon: LayoutDashboard,
    variant: "default",
  },
  {
    href: "/dashboard/customer/bookings",
    label: "Back to My Bookings",
    Icon: ClipboardList,
    variant: "outline",
  },
]

export default function PaymentCancelPage() {
  return (
    <PaymentResultPage
      tone="cancel"
      Icon={CircleX}
      eyebrow="Payment Attempt"
      title="Payment Cancelled"
      description="No worries — your payment was not completed and no charges were made. You can return to your bookings and try again whenever you are ready."
      actions={actions}
    />
  )
}
