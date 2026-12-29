"use client"

import { useEffect, useState } from "react"

const initialAuth = {
  status: "loading",
  user: null,
  signOut: async () => {},
}

export function useAuth() {
  const [auth, setAuth] = useState(initialAuth)

  useEffect(() => {
    let cancelled = false

    async function loadSession() {
      try {
        const response = await fetch("/api/auth/get-session", {
          credentials: "include",
        })
        if (!response.ok) {
          if (!cancelled) {
            setAuth({ status: "unauthenticated", user: null, signOut: async () => {} })
          }
          return
        }
        const session = await response.json()
        if (cancelled) return
        const user = session?.user ?? session?.session?.user ?? null
        if (user) {
          setAuth({
            status: "authenticated",
            user: {
              id: user.id ?? null,
              name: user.name ?? user.email ?? "User",
              email: user.email ?? "",
              image: user.image ?? null,
              role: user.role ?? "customer",
            },
            signOut: async () => {
              await fetch("/api/auth/sign-out", { method: "POST", credentials: "include" })
              setAuth({ status: "unauthenticated", user: null, signOut: async () => {} })
            },
          })
        } else {
          setAuth({ status: "unauthenticated", user: null, signOut: async () => {} })
        }
      } catch {
        if (!cancelled) {
          setAuth({ status: "unauthenticated", user: null, signOut: async () => {} })
        }
      }
    }

    loadSession()
    return () => {
      cancelled = true
    }
  }, [])

  return auth
}
