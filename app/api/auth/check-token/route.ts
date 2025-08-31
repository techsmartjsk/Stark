import { type NextRequest, NextResponse } from "next/server"

const { NEXT_PUBLIC_BACKEND_URL } = process.env

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json()

    if (!token) {
      return NextResponse.json({ error: "Token not found" }, { status: 400 })
    }

    const response = await fetch(`${NEXT_PUBLIC_BACKEND_URL}/auth/check-token`, {
      method: "POST",
      headers: {
          "Content-Type": "application/json",
      },
      body: JSON.stringify({ token }),
    })

    const data = await response.json()

    return NextResponse.json({ data }, { status: response.status })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
