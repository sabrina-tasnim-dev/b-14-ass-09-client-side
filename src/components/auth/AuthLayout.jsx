export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-line bg-white p-6 shadow-[0_1px_3px_rgba(36,59,83,0.08)] sm:p-8">
        {children}
      </div>
    </div>
  )
}
