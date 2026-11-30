"use client";

import { SidebarSimple, X } from "@phosphor-icons/react/ssr";
import { useEffect, useRef, type ReactNode } from "react";
import { Badge } from "./badge";
import { IconButton } from "./button";
import { Logo } from "./logo";
import { useShellStore } from "./shell-store";
import type { LinkRenderer, ShellNavItem, ShellSurface } from "./shell-types";

type ShellSidebarProps = {
  surface: ShellSurface;
  brandHref: string;
  pathname: string;
  navItems: ShellNavItem[];
  contextSlot?: ReactNode;
  renderLink: LinkRenderer;
};

function isNavItemActive(item: ShellNavItem, pathname: string): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function ShellSidebar({
  surface,
  brandHref,
  pathname,
  navItems,
  contextSlot,
  renderLink,
}: ShellSidebarProps) {
  const sidebarCollapsed = useShellStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useShellStore((s) => s.toggleSidebar);
  const mobileNavOpen = useShellStore((s) => s.mobileNavOpen);
  const setMobileNavOpen = useShellStore((s) => s.setMobileNavOpen);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (mobileNavOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileNavOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileNavOpen]);

  const surfaceBadge =
    surface === "admin" ? (
      <Badge variant="coral" className="shell-brand-badge">
        Staff
      </Badge>
    ) : (
      <Badge variant="yellow" className="shell-brand-badge">
        KE
      </Badge>
    );

  const renderNavList = (inDrawer: boolean) => {
    const iconOnly = sidebarCollapsed && !inDrawer;
    return (
      <ul className="shell-nav">
        {navItems.map((item) => {
          const active = isNavItemActive(item, pathname);
          return (
            <li key={item.href}>
              {renderLink({
                href: item.href,
                className: "shell-nav-item",
                title: iconOnly ? item.label : undefined,
                "aria-label": iconOnly ? item.label : undefined,
                "aria-current": active ? "page" : undefined,
                onClick: inDrawer ? () => setMobileNavOpen(false) : undefined,
                children: (
                  <>
                    <span className="shell-nav-item-main">
                      {item.icon}
                      <span className="shell-nav-text">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <Badge variant={active ? "promo" : "neutral"} className="shell-nav-count">
                        {item.badge}
                      </Badge>
                    )}
                  </>
                ),
              })}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <>
      <aside className="shell-sidebar" aria-label="Primary navigation">
        <div className="shell-sidebar-top">
          <div className="shell-brand">
            {renderLink({
              href: brandHref,
              className: "shell-brand-link",
              title: sidebarCollapsed ? "Deeds" : undefined,
              "aria-label": sidebarCollapsed ? "Deeds" : undefined,
              children: (
                <>
                  <span className="shell-wordmark-tile">
                    <Logo width={16} height={17} aria-hidden />
                  </span>
                  <span className="shell-brand-name">Deeds</span>
                </>
              ),
            })}
            {surfaceBadge}
          </div>

          {contextSlot && <div className="shell-context-slot">{contextSlot}</div>}

          <nav className="shell-nav-section" aria-label={surface === "admin" ? "Staff back-office" : "Workspace"}>
            <div className="shell-nav-label">{surface === "admin" ? "Back-office" : "Workspace"}</div>
            {renderNavList(false)}
          </nav>
        </div>

        <div className="shell-sidebar-footer">
          <button
            type="button"
            className="shell-collapse-btn"
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!sidebarCollapsed}
            title={sidebarCollapsed ? "Expand sidebar (⌘B)" : "Collapse sidebar (⌘B)"}
            onClick={toggleSidebar}
          >
            <SidebarSimple size={16} weight={sidebarCollapsed ? "fill" : "regular"} aria-hidden="true" />
            <span className="shell-collapse-label">Collapse</span>
          </button>
        </div>
      </aside>

      <dialog
        ref={dialogRef}
        className="shell-drawer"
        aria-label="Navigation menu"
        onClose={() => setMobileNavOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setMobileNavOpen(false);
        }}
      >
        <div className="shell-drawer-inner">
          <div className="shell-sidebar-top">
            <div className="shell-brand">
              {renderLink({
                href: brandHref,
                className: "shell-brand-link",
                onClick: () => setMobileNavOpen(false),
                children: (
                  <>
                    <span className="shell-wordmark-tile">
                      <Logo width={16} height={17} aria-hidden />
                    </span>
                    <span className="shell-brand-name">Deeds</span>
                  </>
                ),
              })}
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                {surfaceBadge}
                <IconButton label="Close navigation menu" onClick={() => setMobileNavOpen(false)}>
                  <X size={16} aria-hidden="true" />
                </IconButton>
              </div>
            </div>

            {contextSlot && <div className="shell-context-slot">{contextSlot}</div>}

            <nav className="shell-nav-section" aria-label="Mobile navigation">
              <div className="shell-nav-label">{surface === "admin" ? "Back-office" : "Workspace"}</div>
              {renderNavList(true)}
            </nav>
          </div>
        </div>
      </dialog>
    </>
  );
}
