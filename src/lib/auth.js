// Simple app-wide authentication for the lab.
// Credentials can be overridden with environment variables in production.
export const ADMIN_USER = process.env.ADMIN_USER || "admin";
export const ADMIN_PASS = process.env.ADMIN_PASS || "agripilot123";
// Opaque token stored in an httpOnly cookie after login; the middleware checks it.
export const AUTH_TOKEN = process.env.AUTH_TOKEN || "agri-a91f7c3d5e-secret-session";
export const AUTH_COOKIE = "agri_auth";
