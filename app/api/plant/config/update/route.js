import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  
  const filePath = path.join(process.cwd(), "config", "config.json");
  fs.writeFileSync(filePath, JSON.stringify(body, null, 2), "utf-8");

  return NextResponse.json({ success: true, updated: body });
}
