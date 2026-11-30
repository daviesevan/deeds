"use client";

import { List } from "@phosphor-icons/react/ssr";
import type { ReactNode } from "react";
import { Breadcrumbs } from "./breadcrumbs";
import { IconButton } from "./button";
import { NotificationsMenu } from "./notifications-menu";
import { ProfileMenu } from "./profile-menu";
import { useShellStore } from "./shell-store";
import type {
  BreadcrumbItem,
  LinkRenderer,
  ProfileMenuAction,
  ShellNotification,
  ShellUser,
} from "./shell-types";

type ShellTopBarProps = {
  breadcrumbs: BreadcrumbItem[];
  renderLink: LinkRenderer;
  notificationScope: string;
  fetchNotifications?: () => Promise<ShellNotification[]>;
  user: ShellUser;
  profileActions?: ProfileMenuAction[];
  onSignOut: () => void;
  metaSlot?: ReactNode;
};

export function ShellTopBar({
  breadcrumbs,
  renderLink,
  notificationScope,
  fetchNotifications,
  user,
  profileActions,
  onSignOut,
  metaSlot,
}: ShellTopBarProps) {
  const setMobileNavOpen = useShellStore((s) => s.setMobileNavOpen);
  const breadcrumbTail = useShellStore((s) => s.breadcrumbTail);
  const mergedBreadcrumbs = breadcrumbTail.length > 0 ? [...breadcrumbs, ...breadcrumbTail] : breadcrumbs;

  return (
    <header className="shell-topbar">
      <div className="shell-topbar-left">
        <IconButton
          label="Open navigation menu"
          className="shell-mobile-trigger"
          onClick={() => setMobileNavOpen(true)}
        >
          <List size={17} aria-hidden="true" />
        </IconButton>
        <Breadcrumbs items={mergedBreadcrumbs} renderLink={renderLink} />
      </div>

      <div className="shell-topbar-right">
        {metaSlot && <div className="shell-topbar-meta">{metaSlot}</div>}
        <NotificationsMenu scopeKey={notificationScope} fetchNotifications={fetchNotifications} />
        <ProfileMenu user={user} actions={profileActions} onSignOut={onSignOut} />
      </div>
    </header>
  );
}
