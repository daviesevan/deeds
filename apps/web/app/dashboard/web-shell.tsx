"use client";

import { authClient } from "@deeds/auth/client";
import {
  AppShell,
  Badge,
  mapAuditEventToNotification,
  useShellStore,
  type AuditEventDTO,
  type BreadcrumbItem,
  type LinkRenderer,
  type ShellNavItem,
} from "@deeds/ui";
import { Buildings, CaretUpDown, Check, FolderSimple, Pulse } from "@phosphor-icons/react/ssr";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { api } from "@/lib/api";

const renderNextLink: LinkRenderer = ({ href, className, children, onClick, ...rest }) => (
  <Link href={href} className={className} onClick={onClick} {...rest}>
    {children}
  </Link>
);

const navItems: ShellNavItem[] = [
  { href: "/dashboard", label: "Projects", icon: <FolderSimple size={16} aria-hidden="true" />, exact: true },
  { href: "/dashboard/activity", label: "Activity", icon: <Pulse size={16} aria-hidden="true" /> },
  { href: "/dashboard/organization", label: "Organisation", icon: <Buildings size={16} aria-hidden="true" /> },
];

export function WebShell({
  userName,
  userEmail,
  children,
}: {
  userName: string;
  userEmail: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: activeOrg } = authClient.useActiveOrganization();

  const workspaceLabel = activeOrg?.name ?? "Workspace";

  const breadcrumbs: BreadcrumbItem[] = (() => {
    if (!activeOrg && pathname === "/dashboard") {
      return [{ label: "Workspace" }, { label: "Choose an organisation" }];
    }
    if (pathname.startsWith("/dashboard/activity")) {
      return [{ label: workspaceLabel, href: "/dashboard" }, { label: "Activity" }];
    }
    if (pathname.startsWith("/dashboard/organization")) {
      return [{ label: workspaceLabel, href: "/dashboard" }, { label: "Organisation" }];
    }
    return [{ label: workspaceLabel, href: "/dashboard" }, { label: "Projects" }];
  })();

  async function signOut() {
    queryClient.clear();
    await authClient.signOut();
    router.push("/sign-in");
  }

  return (
    <AppShell
      surface="web"
      brandHref="/dashboard"
      pathname={pathname}
      navItems={navItems}
      breadcrumbs={breadcrumbs}
      notificationScope={activeOrg ? `web:${activeOrg.id}` : ""}
      fetchNotifications={
        activeOrg
          ? async () => {
              const res = await api<{ data: AuditEventDTO[] }>("/notifications");
              return res.data.map(mapAuditEventToNotification);
            }
          : undefined
      }
      contextSlot={<OrganizationSwitcher activeOrgId={activeOrg?.id} activeOrgName={activeOrg?.name} />}
      metaSlot={<Badge variant="teal">Processed in Kenya</Badge>}
      user={{
        name: userName,
        email: userEmail,
        roleLabel: activeOrg ? "Member" : undefined,
        roleVariant: "purple",
        subtitle: activeOrg ? `Organisation: ${activeOrg.name}` : "No active organisation",
      }}
      profileActions={[
        {
          label: activeOrg ? "Switch or create organisation" : "Choose an organisation",
          onSelect: () => router.push("/dashboard/organization"),
        },
      ]}
      onSignOut={signOut}
      renderLink={renderNextLink}
    >
      {children}
    </AppShell>
  );
}

function OrganizationSwitcher({
  activeOrgId,
  activeOrgName,
}: {
  activeOrgId?: string;
  activeOrgName?: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: orgs } = authClient.useListOrganizations();
  const activeMenu = useShellStore((s) => s.activeMenu);
  const toggleMenu = useShellStore((s) => s.toggleMenu);
  const closeOverlays = useShellStore((s) => s.closeOverlays);
  const isOpen = activeMenu === "context";

  async function selectOrg(orgId: string) {
    closeOverlays();
    await authClient.organization.setActive({ organizationId: orgId });
    await queryClient.invalidateQueries();
  }

  const triggerTitle = activeOrgName ? `Organisation: ${activeOrgName}` : "Switch organisation";

  return (
    <div className="menu-anchor">
      <button
        type="button"
        className="org-switcher-btn"
        aria-label={triggerTitle}
        title={triggerTitle}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => toggleMenu("context")}
      >
        <span className="org-switcher-main">
          <Buildings size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span className="org-switcher-text">{activeOrgName ?? "Select org"}</span>
        </span>
        <CaretUpDown size={13} className="org-switcher-caret" aria-hidden="true" style={{ flexShrink: 0 }} />
      </button>

      {isOpen && (
        <div className="popover popover-left" role="menu" aria-label="Organisations">
          {orgs && orgs.length > 0 && (
            <div className="popover-section">
              {orgs.map((org) => {
                const current = org.id === activeOrgId;
                return (
                  <button
                    key={org.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={current}
                    className="menu-item"
                    onClick={() => selectOrg(org.id)}
                  >
                    <span className="menu-item-main" style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                      {org.name}
                    </span>
                    {current && <Check size={14} weight="bold" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}
          <div className="popover-section">
            <button
              type="button"
              role="menuitem"
              className="menu-item"
              onClick={() => {
                closeOverlays();
                router.push("/dashboard/organization");
              }}
            >
              <span className="menu-item-main">Manage or create…</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
