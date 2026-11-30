import { Card, Logo } from "@deeds/ui";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SignOutButton } from "./sign-out-button";
import styles from "./page.module.css";

type Organization = { id: string; name: string; slug: string; members: number; projects: number; created_at: string };

export default async function AdminHome() {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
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

  const res = await fetch(`${process.env.API_URL ?? "http://localhost:8080"}/v1/admin/organizations`, {
    headers: { cookie: requestHeaders.get("cookie") ?? "" },
    cache: "no-store",
  });
  const orgs: Organization[] | null = res.ok ? (await res.json()).data : null;

  return (
    <main className={styles.page}>
      <div className={styles.topbar}>
        <div className={styles.header}>
          <Logo width={32} height={35} aria-hidden />
          <h1 className={styles.title}>Deeds Admin</h1>
        </div>
        <SignOutButton />
      </div>
      <Card className={styles.card}>
        <h2>Organisations</h2>
        {orgs === null ? (
          <p className="error-text" role="alert">Could not load organisations from the API ({res.status}).</p>
        ) : orgs.length === 0 ? (
          <p className={styles.muted}>No organisations yet.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Slug</th>
                <th scope="col">Members</th>
                <th scope="col">Projects</th>
                <th scope="col">Created</th>
              </tr>
            </thead>
            <tbody>
              {orgs.map((org) => (
                <tr key={org.id}>
                  <td>{org.name}</td>
                  <td>{org.slug}</td>
                  <td>{org.members}</td>
                  <td>{org.projects}</td>
                  <td>{new Date(org.created_at).toLocaleDateString("en-KE")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </main>
  );
}
