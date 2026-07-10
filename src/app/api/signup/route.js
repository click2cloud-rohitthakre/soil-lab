import { NextResponse } from "next/server";
import { ADMIN_USER, AUTH_TOKEN, AUTH_COOKIE } from "@/lib/auth";
import { findUser, createUser } from "@/lib/users";

export async function POST(request) {
  const b = await request.json();
  const username = (b.username || "").trim();
  const password = b.password || "";
  const name = (b.name || "").trim();

  if (username.length < 3) {
    return NextResponse.json({ error: "Username must be at least 3 characters." }, { status: 400 });
  }
  if (password.length < 4) {
    return NextResponse.json({ error: "Password must be at least 4 characters." }, { status: 400 });
  }
  if (username.toLowerCase() === ADMIN_USER.toLowerCase() || (await findUser(username))) {
    return NextResponse.json({ error: "That username is already taken." }, { status: 409 });
  }

  await createUser(username, password, name);

  // Auto sign-in after successful signup.
  const res = NextResponse.json({ ok: true });
  const cookieOpts = { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 };
  res.cookies.set(AUTH_COOKIE, AUTH_TOKEN, cookieOpts);
  res.cookies.set("agri_user", name || username, cookieOpts);
  return res;
}
