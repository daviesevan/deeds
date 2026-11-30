"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useShellStore } from "./shell-store";
import type {
  BreadcrumbItem,
  LinkRenderer,
  ProfileMenuAction,
  ShellNavItem,
  ShellNotification,
  ShellSurface,
  ShellUser,
} from "./shell-types";
import { ShellSidebar } from "./sidebar";
import { ShellTopBar } from "./top-bar";

export type AppShellProps = {
  surface: ShellSurface;
  brandHref?: string;
  pathname: string;
  navItems: ShellNavItem[];
  breadcrumbs: BreadcrumbItem[];
  user: ShellUser;
  profileActions?: ProfileMenuAction[];
  onSignOut: () => void;
  notificationScope: string;
  fetchNotifications?: () => Promise<ShellNotification[]>;
  contextSlot?: ReactNode;
  metaSlot?: ReactNode;
  renderLink?: LinkRenderer;
  children: ReactNode;
};

const defaultRenderLink: LinkRenderer = ({ href, className, children, onClick, ...rest }) => (
  <a href={href} className={className} onClick={onClick} {...rest}>
    {children}
  </a>
);

export function AppShell({
  surface,
  brandHref = "/",
  pathname,
  navItems,
  breadcrumbs,
  user,
  profileActions,
  onSignOut,
  notificationScope,
  fetchNotifications,
  contextSlot,
  metaSlot,
  renderLink = defaultRenderLink,
  children,
}: AppShellProps) {
  const sidebarCollapsed = useShellStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useShellStore((s) => s.toggleSidebar);
  const activeMenu = useShellStore((s) => s.activeMenu);
  const closeOverlays = useShellStore((s) => s.closeOverlays);
  const setBreadcrumbTail = useShellStore((s) => s.setBreadcrumbTail);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    closeOverlays();
    setBreadcrumbTail([]);
  }, [pathname, closeOverlays, setBreadcrumbTail]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && activeMenu) {
        closeOverlays();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        const target = e.target as HTMLElement | null;
        if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
        e.preventDefault();
        toggleSidebar();
      }
    }

    function onPointerDown(e: PointerEvent) {
      if (!activeMenu) return;
      const target = e.target as Element | null;
      if (!target?.closest(".menu-anchor")) {
        closeOverlays();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [activeMenu, closeOverlays, toggleSidebar]);

  return (
    <div ref={rootRef} className="shell" data-collapsed={sidebarCollapsed ? "true" : "false"}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <ShellSidebar
        surface={surface}
        brandHref={brandHref}
        pathname={pathname}
        navItems={navItems}
        contextSlot={contextSlot}
        renderLink={renderLink}
      />

      <div className="shell-body">
        <ShellTopBar
          breadcrumbs={breadcrumbs}
          renderLink={renderLink}
          notificationScope={notificationScope}
          fetchNotifications={fetchNotifications}
          user={user}
          profileActions={profileActions}
          onSignOut={onSignOut}
          metaSlot={metaSlot}
        />
        <main id="main-content" className="shell-main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
