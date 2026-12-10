import PaymentsPage from "@/components/dashboard/customer/PaymentsPage"
import { customer, payments } from "@/data/customer-dashboard"
import { getCustomerPayments } from "@/lib/customer-dashboard"

export const metadata = {
  title: "Payment History | FixMate",
  description: "Keep track of your completed repair service payments.",
}

export default function CustomerPaymentsRoute() {
  const customerPayments = getCustomerPayments(payments, customer)

  return <PaymentsPage payments={customerPayments} />
}
