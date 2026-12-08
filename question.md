# Restoflow — Clarifying Questions (Pre-Phase 1)

## Backend / Schema
1. **Package Manager & Monorepo Shape:** Should we use `pnpm` workspaces (with a root `pnpm-workspace.yaml` for `apps/*` and `services/*`) or `npm` workspaces / independent `package.json` files?
2. **Menu Item Images:** In `image_45bac5.jpg`, the Counter POS menu item cards show small thumbnail illustrations/photos next to each item, whereas Section 5 of `restoflow-final.md` only lists `tenantLogos` and `staffAvatars` as EdgeStore buckets. Should menu items have an optional `imageUrl` field (with a `menuImages` EdgeStore bucket), or should they use category icons / optional URLs without an extra EdgeStore bucket?
3. **Order-to-Table & Walk-In Relationship:** In the Counter POS UI (`Table T-01 - Order #RF-2408`), orders are associated with a table, while Section 4.5 describes post-meal counter checkout. Should `tableId` (and optional `bookingId`) on an order be optional so staff can check out both seated table orders and walk-in/takeaway orders?
4. **Sequential Receipt Number Scope:** Section 4.5 requires a unique sequential receipt number (e.g., `#RF-2408`). Should the sequence counter be per-tenant (shared across all branches of a restaurant) or per-branch?

## Auth / Tenancy
5. **Super Admin Bootstrapping:** Section 2 notes that `SUPER_ADMIN` has no tenant. Should we seed the initial `SUPER_ADMIN` account via a Prisma seed script reading `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` from `.env`, and have `apps/super-admin` authenticate against the same `/api/auth/login` endpoint?
6. **Tenant Identifier Format (`NEXT_PUBLIC_TENANT_ID`):** On the Login screen in `image_45bac5.jpg`, the badge displays `Tenant ID: kacchibhai.restoflow.app`, while Section 1 lists both `NEXT_PUBLIC_TENANT_ID` and `NEXT_PUBLIC_APP_DOMAIN`. Should `NEXT_PUBLIC_TENANT_ID` store the MongoDB tenant ID (or the subdomain string), and should the public branding API accept either?
7. **Staff Role Promotion / Demotion:** In the Staff & Profiles UI, `Role Type` is an editable dropdown (`COUNTER` / `GENERAL`). If an `ADMIN` promotes an existing `GENERAL` staff member to `COUNTER`, should the form require setting an email and password; and if demoted to `GENERAL`, should their login account be disabled/revoked?

## POS / Bookings / Finance
8. **Booking `ADVANCE` Credit at Checkout:** Section 4.6 specifies that an `ADVANCE` booking fee is credited against the final bill. When checking out a `SEATED` table that has an active booking with an `ADVANCE` fee, should the POS automatically deduct `advanceAmount` from the food total to compute the remaining `payableAmount` (so split payments sum to `payableAmount`), and display both `foodTotal` and `advanceCredited` on the receipt?
9. **Void / Refund Permissions & Booking Side Effects:** Can `COUNTER` staff void/refund any order in their assigned branch regardless of age, or only within the current business day (with `ADMIN` allowed anytime)? Also, if a voided order was linked to a `COMPLETED` booking, should the booking remain `COMPLETED`?
10. **Configurable Business-Day Cutoff Hour:** Section 4.7 specifies `Asia/Dhaka` with a configurable business-day cutoff hour (default `4`). Should this cutoff hour be stored on the `Tenant` model (editable by `ADMIN`, defaulting to `4`), or passed via `.env` / query parameter?

## Frontend / Motion
11. **Counter vs. Admin Shell Layout:** In `image_45bac5.jpg`, the Admin Dashboard renders the Deep Forest Green (`#14532D`) sidebar (`Dashboard`, `Branches`, `Staff & Profiles`, `Menu Items`, `Tables & Bookings`, `Financial Reports`), while the Counter POS view renders a clean top bar without the Admin sidebar. Should `COUNTER` users see a focused shell with only `Counter POS` and `Tables & Bookings` navigation (without Admin-only tabs), while `ADMIN` users see the full 6-item sidebar?
12. **Currency & Formatting:** All monetary values in `image_45bac5.jpg` use Bangladeshi Taka (`৳`, e.g., `৳342,850` and `৳1,228.50`). Should `৳` (BDT) be the fixed display currency across the entire UI?
