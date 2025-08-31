"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"

type VerifyResponse =
  | { valid: boolean; payload?: unknown; error?: string }
  | { data?: { valid: boolean; payload?: unknown; error?: string } }

type RefreshResponse =
  | { access_token?: string; refresh_token?: string; error?: string }
  | { data?: { access_token?: string; refresh_token?: string }; error?: string }

const ACCESS_TOKEN_KEY = "access_token"
const REFRESH_TOKEN_KEY = "refresh_token"

async function verifyAccessToken(accessToken: string | null): Promise<boolean> {
  if (!accessToken) return false
  try {
    const res = await fetch("/api/auth/check-token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token: accessToken }),
    })

    if (!res.ok) return false
    const json: VerifyResponse = await res.json()
    const valid =
      (json as any)?.valid ??
      (json as any)?.data?.valid ??
      false
    return Boolean(valid)
  } catch {
    return false
  }
}

async function refreshAccessToken(refreshToken: string | null): Promise<boolean> {
  if (!refreshToken) return false
  try {
    const res = await fetch("/api/auth/refresh", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${refreshToken}`,
      },
    })

    if (!res.ok) return false

    const json: RefreshResponse = await res.json()
    const newAccess =
      (json as any)?.data?.access_token ?? (json as any)?.access_token
    const newRefresh =
      (json as any)?.data?.refresh_token ?? (json as any)?.refresh_token

    if (!newAccess) return false

    localStorage.setItem(ACCESS_TOKEN_KEY, newAccess)
    if (newRefresh) {
      localStorage.setItem(REFRESH_TOKEN_KEY, newRefresh)
    }
    return true
  } catch {
    return false
  }
}

export function useWithAuth(options?: { loginPath?: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)

  const loginPath = options?.loginPath ?? "/login"

  const runAuthCheck = useCallback(async () => {
    setLoading(true)
    try {
      const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY)
      const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY)

      const valid = await verifyAccessToken(accessToken)
      if (valid) {
        setAuthenticated(true)
        return
      }

      const refreshed = await refreshAccessToken(refreshToken)
      if (refreshed) {
        const newAccess = localStorage.getItem(ACCESS_TOKEN_KEY)
        const validAfterRefresh = await verifyAccessToken(newAccess)
        if (validAfterRefresh) {
          setAuthenticated(true)
          return
        }
      }

      setAuthenticated(false)
      router.replace(loginPath)
    } finally {
      setLoading(false)
    }
  }, [router, loginPath])

  useEffect(() => {
    runAuthCheck()
  }, [runAuthCheck])

  return { loading, authenticated }
}
