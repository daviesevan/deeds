"use client";

import { CaretDown, SignOut } from "@phosphor-icons/react/ssr";
import { Badge } from "./badge";
import { useShellStore } from "./shell-store";
import { initialsFromName, type ProfileMenuAction, type ShellUser } from "./shell-types";

type ProfileMenuProps = {
  user: ShellUser;
  actions?: ProfileMenuAction[];
  onSignOut: () => void;
};

export function ProfileMenu({ user, actions = [], onSignOut }: ProfileMenuProps) {
  const activeMenu = useShellStore((s) => s.activeMenu);
  const toggleMenu = useShellStore((s) => s.toggleMenu);
  const closeOverlays = useShellStore((s) => s.closeOverlays);
  const isOpen = activeMenu === "profile";

  return (
    <div className="menu-anchor">
      <button
        type="button"
        className="profile-trigger"
        aria-label={`Account menu for ${user.name}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => toggleMenu("profile")}
      >
        <span className="profile-avatar" aria-hidden="true">
          {initialsFromName(user.name, user.email[0]?.toUpperCase() ?? "U")}
        </span>
        <span className="profile-name">{user.name || user.email}</span>
        <CaretDown size={12} aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="popover popover-sm" role="menu" aria-label="Account menu">
          <div className="popover-section" style={{ padding: "10px 12px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
              <strong style={{ fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis" }}>
                {user.name || "Deeds user"}
              </strong>
              {user.roleLabel && <Badge variant={user.roleVariant ?? "neutral"}>{user.roleLabel}</Badge>}
            </div>
            <p className="muted-text" style={{ fontSize: 12, overflow: "hidden", textOverflow: "ellipsis" }}>
              {user.email}
            </p>
            {user.subtitle && (
              <p className="muted-text" style={{ fontSize: 11.5, marginTop: 3, color: "var(--color-steel)" }}>
                {user.subtitle}
              </p>
            )}
          </div>

          {actions.length > 0 && (
            <div className="popover-section">
              {actions.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  role="menuitem"
                  className="menu-item"
                  onClick={() => {
                    closeOverlays();
                    action.onSelect();
                  }}
                >
                  <span className="menu-item-main">{action.label}</span>
                </button>
              ))}
            </div>
          )}

          <div className="popover-section">
            <button
              type="button"
              role="menuitem"
              className="menu-item"
              onClick={() => {
                closeOverlays();
                onSignOut();
              }}
            >
              <span className="menu-item-main">
                <SignOut size={15} aria-hidden="true" />
                <span>Sign out</span>
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
