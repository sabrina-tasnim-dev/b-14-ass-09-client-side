import PaymentsPage from "@/components/dashboard/customer/PaymentsPage"

export const metadata = {
  title: "Payment History | FixMate",
  description: "Keep track of your completed repair service payments.",
}

// Payment history is loaded client-side from GET /api/payments so the page
// can show loading, error/retry and empty states for the signed-in customer.
export default function CustomerPaymentsRoute() {
  return <PaymentsPage />
}
