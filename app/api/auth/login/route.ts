import { type NextRequest, NextResponse } from "next/server"

const { NEXT_PUBLIC_BACKEND_URL } = process.env

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    const response = await fetch(`${NEXT_PUBLIC_BACKEND_URL}/auth/login/`, {
      method: "POST",
      headers: {
          "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()

    return NextResponse.json({ data }, { status: response.status })
  } catch (error) {
    console.log("Error", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
