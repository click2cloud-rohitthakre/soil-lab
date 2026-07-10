import { NextResponse } from "next/server";
import { ADMIN_USER, ADMIN_PASS, AUTH_TOKEN, AUTH_COOKIE } from "@/lib/auth";
import { findUser, verifyPassword } from "@/lib/users";

function setAuthCookie(res, displayName) {
  res.cookies.set(AUTH_COOKIE, AUTH_TOKEN, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
  // Non-secret display name so activity logs can show who acted.
  res.cookies.set("agri_user", displayName || "staff", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function POST(request) {
  const { username, password } = await request.json();

  // Registered users first, then the built-in admin fallback.
  const user = await findUser(username);
  const ok = user
    ? verifyPassword(password, user.password_hash)
    : username === ADMIN_USER && password === ADMIN_PASS;

  if (ok) {
    const res = NextResponse.json({ ok: true });
    setAuthCookie(res, user ? (user.name || user.username) : "admin");
    return res;
  }
  return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
}
