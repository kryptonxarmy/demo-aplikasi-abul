"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AppStoreProvider } from "@/src/store/appStore";

const navigation = [
  { href: "/booking", label: "Booking" },
  { href: "/inquiries", label: "Tanya-tanya" },
] as const;

export function AppLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return <AppStoreProvider>{children}</AppStoreProvider>;
  }

  return (
    <AppStoreProvider>
      <div className="app-shell">
        <header className="app-header">
          <Link href="/booking" className="app-brand">
            <span>AMORA</span>
            <small>GALERI</small>
          </Link>
          <nav aria-label="Navigasi utama" className="app-navigation">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={pathname === item.href ? "active" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <main>{children}</main>
      </div>
    </AppStoreProvider>
  );
}
