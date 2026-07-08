"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }
  return (
    <button
      onClick={logout}
      className="shrink-0 text-sm text-white/90 hover:text-white hover:bg-leaf-600 px-3 py-1.5 rounded transition-colors whitespace-nowrap"
      title="Sign out"
    >
      ⏻ Logout
    </button>
  );
}
