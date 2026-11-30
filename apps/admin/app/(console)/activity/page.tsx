"use client";

import {
  Button,
  Card,
  formatRelativeTime,
  mapAuditEventToNotification,
  type AuditEventDTO,
} from "@deeds/ui";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import styles from "../../page.module.css";

export default function AdminActivityPage() {
  const feedQuery = useQuery({
    queryKey: ["notifications", "admin:global"],
    queryFn: async () => {
      const res = await api<{ data: AuditEventDTO[] }>("/admin/notifications");
      return res.data.map(mapAuditEventToNotification);
    },
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-lg)" }}>
      <div>
        <h1 className={styles.title}>Audit feed</h1>
        <p className="muted-text">
          Cross-tenant project and API key events across all organisations (PII-redacted).
        </p>
      </div>

      <Card style={{ padding: 0, overflow: "hidden" }}>
        {feedQuery.isLoading ? (
          <div style={{ padding: "var(--space-xl)" }} aria-busy="true">
            <div className="skeleton" style={{ height: 52, marginBottom: 8 }} />
            <div className="skeleton" style={{ height: 52 }} />
          </div>
        ) : feedQuery.isError ? (
          <div style={{ padding: "var(--space-xl)" }}>
            <p className="alert-error" role="alert">
              {(feedQuery.error as Error).message}
            </p>
            <div style={{ marginTop: 12 }}>
              <Button variant="secondary" size="sm" onClick={() => feedQuery.refetch()}>
                Retry
              </Button>
            </div>
          </div>
        ) : !feedQuery.data || feedQuery.data.length === 0 ? (
          <div style={{ padding: "var(--space-xl)" }}>
            <p className="muted-text">No audit events recorded yet.</p>
          </div>
        ) : (
          <ul className="notif-list">
            {feedQuery.data.map((item) => (
              <li key={item.id} className="notif-item">
                <span className="notif-dot" data-tone={item.tone ?? "active"} aria-hidden="true" />
                <div className="notif-content">
                  <p className="notif-summary">{item.title}</p>
                  <p className="notif-meta">{item.detail}</p>
                </div>
                <span className="notif-time">{formatRelativeTime(item.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
