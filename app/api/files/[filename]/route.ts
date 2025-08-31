import { type NextRequest, NextResponse } from "next/server"

const { NEXT_PUBLIC_BACKEND_URL } = process.env

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params

    const response = await fetch(`${NEXT_PUBLIC_BACKEND_URL}/files/${filename}`, {
      method: "GET",
      headers: {
        Authorization: `${request.headers.get("Authorization") || ""}`,
      },
    })

    if (!response.ok) {
      return NextResponse.json({ error: "Failed to fetch file" }, { status: response.status })
    }

    const arrayBuffer = await response.arrayBuffer()

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": response.headers.get("Content-Type") || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    console.error("Error downloading file:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
