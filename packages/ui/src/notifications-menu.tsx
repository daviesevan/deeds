"use client";

import { Bell } from "@phosphor-icons/react/ssr";
import { useQuery } from "@tanstack/react-query";
import { Button, IconButton } from "./button";
import { useShellStore } from "./shell-store";
import { countUnreadNotifications, formatRelativeTime, type ShellNotification } from "./shell-types";

type NotificationsMenuProps = {
  scopeKey: string;
  fetchNotifications?: () => Promise<ShellNotification[]>;
};

export function NotificationsMenu({ scopeKey, fetchNotifications }: NotificationsMenuProps) {
  const activeMenu = useShellStore((s) => s.activeMenu);
  const toggleMenu = useShellStore((s) => s.toggleMenu);
  const lastReadIso = useShellStore((s) => s.lastReadByScope[scopeKey]);
  const markScopeRead = useShellStore((s) => s.markScopeRead);

  const isOpen = activeMenu === "notifications";

  const { data = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["notifications", scopeKey],
    queryFn: fetchNotifications ?? (async () => []),
    enabled: Boolean(fetchNotifications) && Boolean(scopeKey),
  });

  const unread = countUnreadNotifications(data, lastReadIso);
  const latestTimestamp = data[0]?.createdAt;

  function markAllRead() {
    markScopeRead(scopeKey, latestTimestamp ?? new Date().toISOString());
  }

  return (
    <div className="menu-anchor">
      <IconButton
        label={unread > 0 ? `Notifications (${unread} unread)` : "Notifications"}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => toggleMenu("notifications")}
      >
        <Bell size={16} weight={unread > 0 ? "fill" : "regular"} aria-hidden="true" />
        {unread > 0 && (
          <span className="notif-count" aria-hidden="true">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </IconButton>

      {isOpen && (
        <section className="popover" aria-label="Notifications">
          <div className="popover-header">
            <span className="popover-title">Notifications</span>
            {unread > 0 && (
              <Button variant="ghost" size="sm" onClick={markAllRead}>
                Mark all read
              </Button>
            )}
          </div>

          <div className="popover-body">
            {isLoading ? (
              <div className="popover-section" aria-busy="true" aria-label="Loading notifications">
                <div className="skeleton" style={{ height: 40, marginBottom: 6 }} />
                <div className="skeleton" style={{ height: 40 }} />
              </div>
            ) : isError ? (
              <div className="popover-section" style={{ padding: 10 }}>
                <p className="alert-error" role="alert">
                  Could not load activity notifications.
                </p>
                <div style={{ marginTop: 8 }}>
                  <Button variant="secondary" size="sm" onClick={() => refetch()}>
                    Retry
                  </Button>
                </div>
              </div>
            ) : data.length === 0 ? (
              <div className="popover-section" style={{ padding: "12px" }}>
                <p className="muted-text" style={{ fontSize: 12.5 }}>
                  No activity yet. Project and API key events will appear here.
                </p>
              </div>
            ) : (
              <ul className="notif-list">
                {data.map((item) => {
                  const isItemUnread = !lastReadIso || Date.parse(item.createdAt) > Date.parse(lastReadIso);
                  return (
                    <li key={item.id} className="notif-item" data-unread={isItemUnread ? "true" : "false"}>
                      <span className="notif-dot" data-tone={item.tone ?? "active"} aria-hidden="true" />
                      <div className="notif-content">
                        <p className="notif-summary">{item.title}</p>
                        <p className="notif-meta">{item.detail}</p>
                      </div>
                      <span className="notif-time">{formatRelativeTime(item.createdAt)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
