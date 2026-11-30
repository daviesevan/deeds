import { Card } from "@deeds/ui";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { auth } from "@/lib/auth";
import styles from "../page.module.css";
import { SignOutButton } from "../sign-out-button";
import { AdminShell } from "./admin-shell";

export default async function ConsoleLayout({ children }: { children: ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/sign-in");
  }

  const isStaff = (session.user.role ?? "").split(",").includes("admin");
  if (!isStaff) {
    return (
      <main className={styles.page}>
        <h1 className={styles.title}>Staff access only</h1>
        <Card className={styles.card}>
          <p className={styles.muted}>{session.user.email} is not a Deeds staff account.</p>
          <SignOutButton />
        </Card>
      </main>
    );
  }

  return (
    <AdminShell userName={session.user.name} userEmail={session.user.email}>
      {children}
    </AdminShell>
  );
}
