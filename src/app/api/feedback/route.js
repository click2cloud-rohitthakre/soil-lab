import { NextResponse } from "next/server";
import { dbAll, dbRun } from "@/lib/db";

function cookieVal(h, name) {
  const raw = h.get("cookie") || "";
  const m = raw.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : "";
}

export async function GET() {
  const rows = await dbAll("SELECT * FROM feedback ORDER BY id DESC LIMIT 50");
  const up = rows.filter((r) => r.rating > 0).length;
  const down = rows.filter((r) => r.rating < 0).length;
  return NextResponse.json({ feedback: rows, up, down });
}

export async function POST(request) {
  let b = {};
  try { b = await request.json(); } catch {}
  const context = String(b.context || "general").slice(0, 40);
  const rating = b.rating > 0 ? 1 : b.rating < 0 ? -1 : 0;
  const comment = String(b.comment || "").slice(0, 500);
  const username = cookieVal(request.headers, "agri_user") || "staff";
  await dbRun(
    "INSERT INTO feedback (context, rating, comment, username) VALUES (?, ?, ?, ?)",
    [context, rating, comment, username]
  );
  return NextResponse.json({ ok: true });
}
