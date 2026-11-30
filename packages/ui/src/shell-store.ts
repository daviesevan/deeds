import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import type { BreadcrumbItem, ShellOverlayMenu } from "./shell-types";

const memoryStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export type ShellState = {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  activeMenu: ShellOverlayMenu;
  lastReadByScope: Record<string, string>;
  breadcrumbTail: BreadcrumbItem[];
  toggleSidebar: () => void;
  setMobileNavOpen: (open: boolean) => void;
  toggleMenu: (menu: Exclude<ShellOverlayMenu, null>) => void;
  closeOverlays: () => void;
  markScopeRead: (scope: string, timestamp?: string) => void;
  setBreadcrumbTail: (items: BreadcrumbItem[]) => void;
};

export const useShellStore = create<ShellState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      activeMenu: null,
      lastReadByScope: {},
      breadcrumbTail: [],
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setMobileNavOpen: (open) => set({ mobileNavOpen: open, activeMenu: null }),
      toggleMenu: (menu) =>
        set((state) => ({
          activeMenu: state.activeMenu === menu ? null : menu,
        })),
      closeOverlays: () => set({ activeMenu: null, mobileNavOpen: false }),
      markScopeRead: (scope, timestamp = new Date().toISOString()) =>
        set((state) => ({
          lastReadByScope: { ...state.lastReadByScope, [scope]: timestamp },
        })),
      setBreadcrumbTail: (items) => set({ breadcrumbTail: items }),
    }),
    {
      name: "deeds-shell",
      storage: createJSONStorage(() => (typeof window !== "undefined" ? window.localStorage : memoryStorage)),
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        lastReadByScope: state.lastReadByScope,
      }),
    },
  ),
);
