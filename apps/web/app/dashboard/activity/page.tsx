"use client";

import { authClient } from "@deeds/auth/client";
import {
  Badge,
  Button,
  Card,
  formatRelativeTime,
  mapAuditEventToNotification,
  type AuditEventDTO,
} from "@deeds/ui";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { api } from "@/lib/api";
import styles from "../dashboard.module.css";

export default function ActivityPage() {
  const { data: activeOrg, isPending } = authClient.useActiveOrganization();

  const activityQuery = useQuery({
    queryKey: ["notifications", activeOrg ? `web:${activeOrg.id}` : ""],
    queryFn: async () => {
      const res = await api<{ data: AuditEventDTO[] }>("/notifications");
      return res.data.map(mapAuditEventToNotification);
    },
    enabled: Boolean(activeOrg),
  });

  if (isPending) {
    return <div className="skeleton" style={{ height: 140 }} aria-busy="true" />;
  }

  if (!activeOrg) {
    return (
      <Card>
        <h1 className={styles.title}>Select an organisation first</h1>
        <p className="muted-text" style={{ marginTop: 8 }}>
          Audit trails are strictly isolated per organisation.
        </p>
        <div style={{ marginTop: 16 }}>
          <Link href="/dashboard/organization" className="btn btn-primary">
            Choose organisation
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className={styles.stack}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Activity & residency</h1>
          <p className="muted-text">
            Append-only audit trail for {activeOrg.name}. Document content is never written to logs.
          </p>
        </div>
        <Badge variant="yellow">KE · Nairobi region</Badge>
      </div>

      <Card className="card-teal">
        <h2>In-country processing active</h2>
        <p style={{ margin: "6px 0 0", fontSize: 14 }}>
          All tenant queries run under row-level security (`deeds_app`) inside Kenya with PII-redacted telemetry.
        </p>
      </Card>

      <Card style={{ padding: 0, overflow: "hidden" }}>
        {activityQuery.isLoading ? (
          <div style={{ padding: "var(--space-xl)" }} aria-busy="true">
            <div className="skeleton" style={{ height: 52, marginBottom: 8 }} />
            <div className="skeleton" style={{ height: 52 }} />
          </div>
        ) : activityQuery.isError ? (
          <div style={{ padding: "var(--space-xl)" }}>
            <p className="alert-error" role="alert">
              {(activityQuery.error as Error).message}
            </p>
            <div style={{ marginTop: 12 }}>
              <Button variant="secondary" size="sm" onClick={() => activityQuery.refetch()}>
                Retry
              </Button>
            </div>
          </div>
        ) : !activityQuery.data || activityQuery.data.length === 0 ? (
          <div style={{ padding: "var(--space-xl)" }}>
            <p className="muted-text">No audit events recorded for this organisation yet.</p>
          </div>
        ) : (
          <ul className="notif-list">
            {activityQuery.data.map((item) => (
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
