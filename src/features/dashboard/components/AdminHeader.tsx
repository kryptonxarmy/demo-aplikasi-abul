"use client";

import { useRouter } from "next/navigation";

export function AdminHeader() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <header className="admin-header">
      <div>
        <span>Amora Galeri</span>
        <strong>Photographer workspace</strong>
      </div>
      <button type="button" onClick={handleLogout}>
        Logout
      </button>
    </header>
  );
}
