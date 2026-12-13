import { CircleCheckBig, History, LayoutDashboard } from "lucide-react"
import PaymentResultPage from "@/components/payment/PaymentResultPage"
import PaymentSummaryCard from "@/components/payment/PaymentSummaryCard"

export const metadata = {
  title: "Payment Successful | FixMate",
  description:
    "Demo confirmation screen shown after completing a FixMate booking checkout.",
}

const actions = [
  {
    href: "/dashboard/customer",
    label: "Back to Customer Dashboard",
    Icon: LayoutDashboard,
    variant: "default",
  },
  {
    href: "/dashboard/customer/payments",
    label: "View Payment History",
    Icon: History,
    variant: "outline",
  },
]

export default function PaymentSuccessPage() {
  return (
    <PaymentResultPage
      tone="success"
      Icon={CircleCheckBig}
      eyebrow="Payment Confirmation"
      title="Payment Successful"
      description="Your booking payment has been confirmed. Review the demo summary below, then head back to your dashboard."
      actions={actions}
    >
      <PaymentSummaryCard />
    </PaymentResultPage>
  )
}
