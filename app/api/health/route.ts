import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    ok: true,
    service: "drive-oracle",
    timestamp: new Date().toISOString(),
  });
}
