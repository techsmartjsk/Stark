import { type NextRequest, NextResponse } from "next/server"

const { NEXT_PUBLIC_BACKEND_URL } = process.env

export async function POST(request: NextRequest) {
  try {
    const { username, email, password } = await request.json()

    if (!username || !email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    const response = await fetch(`${NEXT_PUBLIC_BACKEND_URL}/auth/register`, {
      method: "POST",
      headers: {
          "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password, username }),
    })

    const data = await response.json()

    return NextResponse.json({ data }, { status: response.status })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
