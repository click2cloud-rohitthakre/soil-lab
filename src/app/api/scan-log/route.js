import { NextResponse } from "next/server";
import { dbAll, dbRun } from "@/lib/db";

function clientIp(h) {
  return (
    h.get("cf-connecting-ip") ||
    h.get("x-real-ip") ||
    (h.get("x-forwarded-for") || "").split(",")[0] ||
    ""
  ).trim();
}

function parseDevice(ua) {
  if (!ua) return "Unknown device";
  const mobile = /Mobile|Android|iPhone|iPad|iPod/i.test(ua);
  let os = "";
  if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "Mac";
  else if (/Linux/i.test(ua)) os = "Linux";
  let br = "";
  if (/Edg\//.test(ua)) br = "Edge";
  else if (/Chrome\//.test(ua) && !/Edg/.test(ua)) br = "Chrome";
  else if (/Firefox\//.test(ua)) br = "Firefox";
  else if (/Safari\//.test(ua) && !/Chrome/.test(ua)) br = "Safari";
  return `${mobile ? "📱 Mobile" : "💻 Desktop"}${os ? " · " + os : ""}${br ? " · " + br : ""}`;
}

function cookieVal(h, name) {
  const raw = h.get("cookie") || "";
  const m = raw.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : "";
}

// Reverse-geocode lat/lng → a human place + landmark (free, OpenStreetMap Nominatim).
async function reverseGeocode(lat, lng) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`;
    const r = await fetch(url, { headers: { "User-Agent": "AgriPilot.ai-SoilLab/1.0" }, signal: AbortSignal.timeout(7000) });
    if (!r.ok) return "";
    const d = await r.json();
    const a = d.address || {};
    const parts = [
      a.neighbourhood || a.suburb || a.hamlet || a.village || a.town || a.city_district,
      a.city || a.town || a.village || a.county,
      a.state_district,
      a.state,
    ].filter(Boolean);
    // De-duplicate consecutive repeats.
    const uniq = parts.filter((p, i) => p !== parts[i - 1]);
    return uniq.slice(0, 3).join(", ") || d.display_name || "";
  } catch {
    return "";
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const limit = Math.min(50, Number(searchParams.get("limit")) || 12);
  const rows = await dbAll("SELECT * FROM scan_logs ORDER BY id DESC LIMIT ?", [limit]);
  return NextResponse.json({ logs: rows });
}

export async function POST(request) {
  let b = {};
  try { b = await request.json(); } catch {}
  const h = request.headers;
  const type = ["leaf", "soil", "pesticide"].includes(b.type) ? b.type : "scan";
  const ip = clientIp(h);
  const ua = h.get("user-agent") || "";
  const device = parseDevice(ua);
  const username = cookieVal(h, "agri_user") || "staff";
  const lat = b.lat != null && b.lat !== "" ? Number(b.lat) : null;
  const lng = b.lng != null && b.lng !== "" ? Number(b.lng) : null;
  const place = lat != null && lng != null ? await reverseGeocode(lat, lng) : "";

  await dbRun(
    "INSERT INTO scan_logs (type, username, ip, device, user_agent, lat, lng, place) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [type, username, ip, device, ua.slice(0, 300), lat, lng, place]
  );
  return NextResponse.json({ ok: true, place });
}
