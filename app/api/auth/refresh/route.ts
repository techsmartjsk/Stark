import { type NextRequest, NextResponse } from "next/server"

const { NEXT_PUBLIC_BACKEND_URL } = process.env

export async function POST(request: NextRequest) {
  try {
    const response = await fetch(`${NEXT_PUBLIC_BACKEND_URL}/auth/refresh/`, {
      method: "POST",
      headers: {
          "Content-Type": "application/json",
          "Authorization": `${request.headers.get("Authorization") || ""}`,
      }
    })

    const data = await response.json()

    return NextResponse.json({ data }, { status: response.status })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
