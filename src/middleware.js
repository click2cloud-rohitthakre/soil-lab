import { NextResponse } from "next/server";
import { AUTH_TOKEN, AUTH_COOKIE } from "@/lib/auth";

// Paths that never require auth.
function isPublic(pathname) {
  return (
    pathname === "/login" ||
    pathname === "/api/login" ||
    pathname === "/api/signup" ||
    pathname === "/api/device/ingest" ||
    pathname === "/api/weather/ingest" ||
    pathname === "/api/water/ingest" ||
    pathname.startsWith("/r/") ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico" ||
    pathname === "/manifest.webmanifest" ||
    pathname.endsWith(".svg") ||
    pathname.endsWith(".png") ||
    pathname.endsWith(".mp4") ||
    pathname.endsWith(".ico")
  );
}

export function middleware(req) {
  const { pathname } = req.nextUrl;
  if (isPublic(pathname)) return NextResponse.next();

  const authed = req.cookies.get(AUTH_COOKIE)?.value === AUTH_TOKEN;
  if (authed) return NextResponse.next();

  // Unauthenticated API calls get a 401; pages redirect to the login screen.
  if (pathname.startsWith("/api")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = pathname && pathname !== "/" ? `?next=${encodeURIComponent(pathname)}` : "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
