"use client";

import { Badge, Button, Card } from "@deeds/ui";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api";
import styles from "../page.module.css";

export type Organization = {
  id: string;
  name: string;
  slug: string;
  members: number;
  projects: number;
  created_at: string;
};

export function OrganizationsView() {
  const [query, setQuery] = useState("");

  const orgsQuery = useQuery({
    queryKey: ["admin", "organizations"],
    queryFn: async () => (await api<{ data: Organization[] }>("/admin/organizations")).data,
  });

  const term = query.trim().toLowerCase();
  const filtered = (orgsQuery.data ?? []).filter(
    (org) => !term || org.name.toLowerCase().includes(term) || org.slug.toLowerCase().includes(term),
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-lg)" }}>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.title}>Organisations</h1>
          <p className="muted-text">Regulated customer workspaces provisioned on Deeds.</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)" }}>
          {orgsQuery.data && <Badge variant="neutral">{orgsQuery.data.length} total</Badge>}
          <input
            type="search"
            className="search-pill"
            aria-label="Filter organisations by name or slug"
            placeholder="Filter by name or slug…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {orgsQuery.isLoading ? (
        <div className="skeleton" style={{ height: 180 }} aria-busy="true" aria-label="Loading organisations" />
      ) : orgsQuery.isError ? (
        <Card>
          <p className="alert-error" role="alert">
            {(orgsQuery.error as Error).message}
          </p>
          <div style={{ marginTop: "var(--space-sm)" }}>
            <Button variant="secondary" size="sm" onClick={() => orgsQuery.refetch()}>
              Retry
            </Button>
          </div>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <p className="muted-text">
            {term ? `No organisations match "${query}".` : "No organisations yet."}
          </p>
        </Card>
      ) : (
        <div className="data-table-wrap">
          <table className="data-table">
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
              {filtered.map((org) => (
                <tr key={org.id}>
                  <td style={{ fontWeight: 500 }}>{org.name}</td>
                  <td style={{ color: "var(--color-slate)" }}>{org.slug}</td>
                  <td>{org.members}</td>
                  <td>{org.projects}</td>
                  <td style={{ color: "var(--color-slate)" }}>
                    {new Date(org.created_at).toLocaleDateString("en-KE")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
