import Navbar from "@/components/shared/Navbar"

// Standalone layout for the payment result pages: navbar only, no footer.
export default function PaymentLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
    </>
  )
}
