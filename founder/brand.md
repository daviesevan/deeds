# Deeds — Brand, Product Lens & HCI Shell Contract

 Grounded in `PR.md`, `DESIGN.md`, and the three founder lenses (Offers, Monopoly, Product). Every element in the shared App Shell earns its pixels from a specific buyer need or HCI principle.

## 1. Promise & Positioning

- **One-line promise:** *Every Kenyan document turned into cited, verifiable data — without leaving Kenya.*
- **Tagline options:**
  1. *Documents into data, inside Kenya.* (working pitch)
  2. *Cited to the page. Hosted in Nairobi.*
  3. *Parse Kenyan documents without crossing a border.*

## 2. Voice

1. **Verifiable** — Do name exact counts, prefixes (`dk_…`), timestamps, and residency region (`KE · Nairobi`). Don't use vague AI hype or decorative filler alerts.
2. **Accountable** — Do surface errors inline with `role="alert"` and keep audit events visible in the notification bell. Don't hide failures or fabricate states.
3. **Calm** — Do keep chrome flat (`1px` hairlines, zero hover jitter, clear hierarchy). Don't compete with dense tables, API keys, or document review views.

## 3. Intentional Founder & HCI Decisions in the App Shell

| Decision | Founder Lens | HCI Principle | Implementation |
| --- | --- | --- | --- |
| **Shared `<AppShell>` with explicit surface mode (`web` vs `admin`)** | **Product lens:** Own the whole experience without seams across customer and staff tools. | **Mode-error prevention (Norman/Raskin) & Jakob's Law:** Identical spatial layout preserves muscle memory; high-salience mode badge prevents cross-tenant mistakes. | `web` renders `KE · Nairobi` residency tag (`badge-tag-yellow`); `admin` renders `Staff` badge (`badge-tag-coral`) in the brand header. |
| **Canary yellow confined to wordmark tile & unread count** | **Monopoly/Brand lens:** Signature visual anchor without visual fatigue. | **Pre-attentive processing (Treisman):** A scarce chromatic pop (`#ffd02f`) draws the eye immediately to unread operational events. | `--color-brand-yellow` appears only on the 28px wordmark mark, unread notification count (`badge-promo`), and soft yellow residency chip. Primary CTAs are ink-black pills (`#1c1c1e`). |
| **Audit-backed notifications (not vanity alerts)** | **Offers lens:** Increase perceived likelihood and compliance trust (`SEC-4`). | **Visibility of system status (Nielsen #1):** Immediate feedback when keys or projects are created/revoked. | Backed by Postgres `audit_log` via TanStack Query; unread state tracked per scope in Zustand so mutations immediately reflect in the bell. |
| **Breadcrumbs + icon-only collapsible rail (`< 1024px` `<dialog>` drawer)** | **Offers lens:** Cut effort to reach API keys (< 10 min to first parse). | **Spatial orientation, Hick's Law, & Fitts's Law:** Compact `13–14px` workspace density; max 3–4 top-level destinations; edge-aligned pill targets. | `<Breadcrumbs>` with `aria-current="page"`; `208px` rail collapses via button or `⌘B` / `Ctrl+B` to a `52px` icon-only rail (Phosphor Icons + native tooltips) on desktop and focus-trapped `<dialog>` below `1024px`. |
| **Mutually exclusive popovers & no-hover policy** | **Product lens:** Craft in unseen details. | **Cognitive load reduction & WCAG 2.2 AA:** One overlay at a time; Escape and outside-click dismiss; 30px desktop / 36px touch circular icon buttons (`>= 24×24px` AA). | Zustand `activeMenu` guarantees opening Notifications closes Profile/Org switcher; `:focus-visible` uses `2px solid #4262ff` (`5.14:1` contrast). |

## 4. Verified Color Jobs & Contrast (`DESIGN.md`)

- **Canvas & Chrome:** `--color-canvas` (`#ffffff`) and `--color-surface` (`#f7f8fa`) separated by `--color-hairline` (`#e0e2e8`) — flat Level 0 elevation; popovers use Level 4 `--shadow-modal`.
- **Primary Ink & Active Nav Pill:** `--color-primary` (`#1c1c1e`) with `--color-on-primary` (`#ffffff`) -> **17.1:1** (WCAG AAA).
- **Brand Mark & Unread Badge:** `--color-brand-yellow` (`#ffd02f`) with `--color-primary` (`#1c1c1e`) -> **11.6:1** (WCAG AAA).
- **Residency Tag (`web`):** `--color-surface-yellow` (`#fff8e0`) with `--color-yellow-dark` (`#746019`) -> **5.8:1** (WCAG AA).
- **Staff Mode & Error Callouts (`admin` / alerts):** `--color-coral-light` (`#ffc6c6`) / `--color-brand-red` (`#fbd4d4`) with `--color-coral-dark` (`#600000`) -> **8.9:1+** (WCAG AAA).
- **Secondary & Breadcrumb Ancestor Text:** `--color-slate` (`#555a6a`, **6.9:1**) and `--color-steel` (`#6b6f7e`, **5.05:1**) — both pass WCAG AA (`>= 4.5:1`). `--color-muted` (`#a5a8b5`) is strictly limited to disabled controls and input placeholders per `DESIGN.md`.
- **Typography:** `"Roobert PRO"` geometric stack (`400`, `500`, `600` only; never `700`). Note: `Roobert PRO` requires commercial licensing before public marketing launch; open fallback `"Noto Sans"` serves un-licensed environments.
