"use client";

import { authClient } from "@deeds/auth/client";
import {
  AppShell,
  Badge,
  mapAuditEventToNotification,
  type AuditEventDTO,
  type BreadcrumbItem,
  type LinkRenderer,
  type ShellNavItem,
} from "@deeds/ui";
import { Buildings, Pulse, ShieldCheck } from "@phosphor-icons/react/ssr";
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
  { href: "/", label: "Organisations", icon: <Buildings size={16} aria-hidden="true" />, exact: true },
  { href: "/activity", label: "Audit feed", icon: <Pulse size={16} aria-hidden="true" /> },
];

export function AdminShell({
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

  const breadcrumbs: BreadcrumbItem[] = pathname.startsWith("/activity")
    ? [{ label: "Deeds Admin", href: "/" }, { label: "Audit feed" }]
    : [{ label: "Deeds Admin", href: "/" }, { label: "Organisations" }];

  async function signOut() {
    queryClient.clear();
    await authClient.signOut();
    router.push("/sign-in");
  }

  return (
    <AppShell
      surface="admin"
      brandHref="/"
      pathname={pathname}
      navItems={navItems}
      breadcrumbs={breadcrumbs}
      notificationScope="admin:global"
      fetchNotifications={async () => {
        const res = await api<{ data: AuditEventDTO[] }>("/admin/notifications");
        return res.data.map(mapAuditEventToNotification);
      }}
      metaSlot={
        <Badge variant="coral">
          <ShieldCheck size={13} weight="fill" aria-hidden="true" />
          Staff view
        </Badge>
      }
      user={{
        name: userName,
        email: userEmail,
        roleLabel: "Staff",
        roleVariant: "coral",
        subtitle: "Cross-tenant back-office",
      }}
      onSignOut={signOut}
      renderLink={renderNextLink}
    >
      {children}
    </AppShell>
  );
}
