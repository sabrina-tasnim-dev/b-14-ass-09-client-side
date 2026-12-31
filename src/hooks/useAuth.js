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
          cache: "no-store",
        })

        if (!response.ok) {
          if (!cancelled) {
            setAuth({
              status: "unauthenticated",
              user: null,
              signOut: async () => {},
            })
          }
          return
        }

        const session = await response.json()

        if (cancelled) return

        const user = session?.user ?? session?.session?.user ?? null

        if (!user) {
          setAuth({
            status: "unauthenticated",
            user: null,
            signOut: async () => {},
          })
          return
        }

        setAuth({
          status: "authenticated",
          user: {
            id: user.id ?? null,
            name: user.name ?? user.email ?? "User",
            email: user.email ?? "",
            image: user.image ?? null,
            role: user.role ?? "customer",
            phone: user.phone ?? "",
            area: user.area ?? "",
            bio: user.bio ?? "",
            createdAt: user.createdAt ?? null,
          },
          signOut: async () => {
            await fetch("/api/auth/sign-out", {
              method: "POST",
              credentials: "include",
            })

            if (!cancelled) {
              setAuth({
                status: "unauthenticated",
                user: null,
                signOut: async () => {},
              })
            }
          },
        })
      } catch {
        if (!cancelled) {
          setAuth({
            status: "unauthenticated",
            user: null,
            signOut: async () => {},
          })
        }
      }
    }

    loadSession()

    window.addEventListener("fixmate:profile-updated", loadSession)

    return () => {
      cancelled = true
      window.removeEventListener("fixmate:profile-updated", loadSession)
    }
  }, [])

  return auth
}