import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { getAdminSession } from "@/src/lib/adminAuth";

export const instant = false;

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return children;
}
