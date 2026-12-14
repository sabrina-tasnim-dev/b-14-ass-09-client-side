import { CircleX, ClipboardList, LayoutDashboard } from "lucide-react"
import PaymentResultPage from "@/components/payment/PaymentResultPage"

export const metadata = {
  title: "Payment Cancelled | FixMate",
  description:
    "Demo screen shown when a FixMate booking checkout is cancelled before completion.",
}

const actions = [
  {
    href: "/dashboard/customer/bookings",
    label: "Back to My Bookings",
    Icon: ClipboardList,
    variant: "default",
  },
  {
    href: "/dashboard/customer",
    label: "Go to Dashboard",
    Icon: LayoutDashboard,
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
      description="Your payment was not completed. No amount has been charged."
      note="No problem — you can try again later from your bookings whenever you are ready."
      actions={actions}
    />
  )
}
