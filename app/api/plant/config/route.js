import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    serverUrl: process.env.GAME_SERVER_URL || "http://localhost:3005"  // fallback for safety
  });
}
