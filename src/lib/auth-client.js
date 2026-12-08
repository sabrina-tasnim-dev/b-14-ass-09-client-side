export async function signIn({ email, password, rememberMe = false }) {
  const response = await fetch("/api/auth/sign-in", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password, rememberMe }),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.message ?? "Unable to sign in. Please try again.")
  }

  return data
}

export async function signUp({
  name,
  email,
  phone,
  password,
  role = "customer",
}) {
  const response = await fetch("/api/auth/sign-up", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ name, email, phone, password, role }),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.message ?? "Unable to create account. Please try again.")
  }

  return data
}
