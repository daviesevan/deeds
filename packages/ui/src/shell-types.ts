import type { ReactNode } from "react";
import type { BadgeVariant } from "./badge";

export type ShellSurface = "web" | "admin";

export type ShellOverlayMenu = "notifications" | "profile" | "context" | null;

export type BreadcrumbItem = {
  label: string;
  href?: string;
  onClick?: () => void;
};

export type ShellNavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  exact?: boolean;
  badge?: string | number;
};

export type ShellNotification = {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
  tone?: "active" | "success" | "warn";
};

export type AuditEventDTO = {
  id: string;
  organization_id: string;
  organization_name?: string;
  actor_type: string;
  action: string;
  target_type?: string | null;
  target_id?: string | null;
  metadata?: Record<string, unknown>;
  created_at: string;
};

export type ShellUser = {
  name: string;
  email: string;
  roleLabel?: string;
  roleVariant?: BadgeVariant;
  subtitle?: string;
};

export type ProfileMenuAction = {
  label: string;
  onSelect: () => void;
};

export type LinkRendererProps = {
  href: string;
  className?: string;
  title?: string;
  "aria-label"?: string;
  "aria-current"?: "page";
  onClick?: () => void;
  children: ReactNode;
};

export type LinkRenderer = (props: LinkRendererProps) => ReactNode;

export function countUnreadNotifications(items: ShellNotification[], lastReadIso?: string): number {
  if (items.length === 0) return 0;
  if (!lastReadIso) return items.length;
  const cutoff = Date.parse(lastReadIso);
  if (Number.isNaN(cutoff)) return items.length;
  return items.filter((item) => Date.parse(item.createdAt) > cutoff).length;
}

export function mapAuditEventToNotification(event: AuditEventDTO): ShellNotification {
  const meta = event.metadata ?? {};
  const name = typeof meta.name === "string" ? meta.name : undefined;
  const prefix = typeof meta.prefix === "string" ? `${meta.prefix}…` : undefined;
  const orgPrefix = event.organization_name ? `${event.organization_name} · ` : "";

  switch (event.action) {
    case "project.created":
      return {
        id: event.id,
        title: name ? `Project "${name}" created` : "New project created",
        detail: `${orgPrefix}By ${event.actor_type}`,
        createdAt: event.created_at,
        tone: "success",
      };
    case "api_key.created":
      return {
        id: event.id,
        title: name ? `API key "${name}" issued` : "API key issued",
        detail: `${orgPrefix}${prefix ? `Key ${prefix} · ` : ""}By ${event.actor_type}`,
        createdAt: event.created_at,
        tone: "active",
      };
    case "api_key.revoked":
      return {
        id: event.id,
        title: name ? `API key "${name}" revoked` : "API key revoked",
        detail: `${orgPrefix}${prefix ? `Key ${prefix} · ` : ""}By ${event.actor_type}`,
        createdAt: event.created_at,
        tone: "warn",
      };
    default:
      return {
        id: event.id,
        title: event.action.replace(/\./g, " "),
        detail: `${orgPrefix}By ${event.actor_type}`,
        createdAt: event.created_at,
        tone: "active",
      };
  }
}

export function formatRelativeTime(iso: string, nowMs = Date.now()): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return "";
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 45) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86_400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604_800) return `${Math.floor(diffSec / 86_400)}d ago`;
  return new Date(ts).toLocaleDateString("en-KE", { day: "numeric", month: "short" });
}

export function initialsFromName(name: string, fallback = "U"): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
