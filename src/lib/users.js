// Server-only user helpers (uses node:crypto — do NOT import from middleware/edge).
import crypto from "node:crypto";
import { dbGet, dbRun } from "./db";

export function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pw, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(pw, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, hash] = stored.split(":");
  const h = crypto.scryptSync(pw, salt, 64).toString("hex");
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(h, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function findUser(username) {
  return dbGet("SELECT * FROM users WHERE lower(username) = lower(?)", [String(username).trim()]);
}

export async function createUser(username, password, name) {
  const info = await dbRun(
    "INSERT INTO users (username, password_hash, name) VALUES (?, ?, ?)",
    [String(username).trim(), hashPassword(password), name || null]
  );
  return info.lastInsertRowid;
}
