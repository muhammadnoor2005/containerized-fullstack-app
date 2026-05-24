import { NextResponse } from "next/server";

const backendUrl = process.env.BACKEND_INTERNAL_URL || "http://localhost:7000";

export async function GET() {
  const response = await fetch(`${backendUrl}/status`, { cache: "no-store" });
  const data = await response.json();

  return NextResponse.json(data, { status: response.status });
}
