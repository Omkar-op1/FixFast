import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function middleware(req) {
  const token = req.cookies.get("token")?.value;
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const secret = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret) {
    return NextResponse.json({ message: "Authentication is not configured" }, { status: 503 });
  }

  try {
    const decoded = jwt.verify(token, secret);
    req.headers.set("user-id", decoded.id);
    req.headers.set("user-role", decoded.role);
    return NextResponse.next();
  } catch (error) {
    return NextResponse.json({ message: "Invalid token" }, { status: 401 });
  }
}

// Apply middleware only to protected routes
export const config = {
  matcher: "/api/protected/:path*",
};
