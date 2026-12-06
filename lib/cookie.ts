import type { NextRequest } from "next/server";

export const SESSION_COOKIE = "shelf_sid";

export function sessionCookieOptions(request: NextRequest) {
  const proto = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    // Safari drops Secure cookies on plain-http localhost, which is how the offline demo runs.
    secure: proto === "https",
    path: "/",
    maxAge: 4 * 60 * 60,
  };
}
