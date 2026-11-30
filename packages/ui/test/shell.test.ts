import assert from "node:assert/strict";
import test from "node:test";
import { useShellStore } from "../src/shell-store.ts";
import {
  countUnreadNotifications,
  initialsFromName,
  mapAuditEventToNotification,
} from "../src/shell-types.ts";

test("useShellStore enforces mutually exclusive overlays and tenant-scoped read markers", () => {
  useShellStore.setState({
    sidebarCollapsed: false,
    mobileNavOpen: false,
    activeMenu: null,
    lastReadByScope: {},
    breadcrumbTail: [],
  });

  useShellStore.getState().toggleSidebar();
  assert.equal(useShellStore.getState().sidebarCollapsed, true);
  useShellStore.getState().toggleSidebar();
  assert.equal(useShellStore.getState().sidebarCollapsed, false);

  useShellStore.getState().toggleMenu("notifications");
  assert.equal(useShellStore.getState().activeMenu, "notifications");

  // Opening profile must close notifications so two popovers never stack.
  useShellStore.getState().toggleMenu("profile");
  assert.equal(useShellStore.getState().activeMenu, "profile");

  // Opening mobile navigation drawer closes any open popover.
  useShellStore.getState().setMobileNavOpen(true);
  assert.equal(useShellStore.getState().mobileNavOpen, true);
  assert.equal(useShellStore.getState().activeMenu, null);

  useShellStore.getState().closeOverlays();
  assert.equal(useShellStore.getState().mobileNavOpen, false);

  // Marking org A read must not affect org B or admin scope.
  useShellStore.getState().markScopeRead("web:org_a", "2026-11-30T10:00:00Z");
  assert.equal(useShellStore.getState().lastReadByScope["web:org_a"], "2026-11-30T10:00:00Z");
  assert.equal(useShellStore.getState().lastReadByScope["web:org_b"], undefined);
});

test("countUnreadNotifications counts strictly newer events", () => {
  const items = [
    { id: "3", title: "Key revoked", detail: "By user", createdAt: "2026-11-30T10:15:00Z" },
    { id: "2", title: "Key issued", detail: "By user", createdAt: "2026-11-30T10:00:00Z" },
    { id: "1", title: "Project created", detail: "By user", createdAt: "2026-11-30T09:45:00Z" },
  ];

  assert.equal(countUnreadNotifications(items), 3);
  assert.equal(countUnreadNotifications(items, "2026-11-30T10:00:00Z"), 1);
  assert.equal(countUnreadNotifications(items, "2026-11-30T10:15:00Z"), 0);
  assert.equal(countUnreadNotifications([], "2026-11-30T10:00:00Z"), 0);
});

test("mapAuditEventToNotification formats tenant and cross-tenant staff events", () => {
  const ev = mapAuditEventToNotification({
    id: "ev_1",
    organization_id: "org_1",
    organization_name: "Acme Microfinance",
    actor_type: "user",
    action: "api_key.created",
    metadata: { name: "Production", prefix: "dk_abc1234" },
    created_at: "2026-11-30T10:00:00Z",
  });

  assert.equal(ev.title, 'API key "Production" issued');
  assert.equal(ev.detail, "Acme Microfinance · Key dk_abc1234… · By user");
  assert.equal(ev.tone, "active");
  assert.equal(initialsFromName("Davies Evan Odenyo"), "DO");
  assert.equal(initialsFromName("Wanjiku"), "WA");
});
