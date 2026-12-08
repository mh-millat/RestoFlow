# Restoflow — Answers to Clarifying Questions

## Backend / Schema
1. **Answer:** Use `npm` workspaces (root `package.json` with `"workspaces": ["apps/*", "services/*"]`) so everything works out-of-the-box with standard Node/npm without extra global package manager setup.
2. **Answer:** Add an optional `imageUrl` field to `MenuItem` and include a third EdgeStore bucket `menuImages` (alongside `tenantLogos` and `staffAvatars`) so Admin can optionally upload food photos, while falling back cleanly to a minimal food category icon if `imageUrl` is empty.
3. **Answer:** Yes—make `tableId` and `bookingId` optional on `Order` so Counter POS can seamlessly handle both seated table checkouts and walk-in/takeaway orders.
4. **Answer:** Keep the sequential receipt number counter per-tenant (`#RF-1001`, `#RF-1002`, etc., stored atomically per tenant) so receipt numbers are globally unique across all branches of a restaurant.

## Auth / Tenancy
5. **Answer:** Yes—seed the initial `SUPER_ADMIN` account via `prisma/seed.ts` reading `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` from `.env`, and authenticate `apps/super-admin` against the shared `/api/auth/login` endpoint.
6. **Answer:** `NEXT_PUBLIC_TENANT_ID` should hold the MongoDB `Tenant.id` (while `NEXT_PUBLIC_APP_DOMAIN` holds the subdomain like `kacchibhai.restoflow.app`), and the public branding endpoint (`GET /api/public/tenant/:identifier`) should accept either the MongoDB `id` or `subdomain`.
7. **Answer:** Yes—promoting `GENERAL` to `COUNTER` requires providing login email + password (creating/enabling their `User` login), and demoting `COUNTER` to `GENERAL` revokes/disables their login access (`canLogin = false` / removes credentials) while preserving their historical order records.

## POS / Bookings / Finance
8. **Answer:** Yes—when checking out a `SEATED` table with an active booking that has an `ADVANCE` fee, automatically deduct `advanceAmount` from `foodTotal` to calculate `payableAmount` (split payments must sum to `payableAmount`), and display `foodTotal`, `advanceCredited`, and `netPayable` clearly on the receipt.
9. **Answer:** `COUNTER` staff can void/refund orders within their assigned branch for the current business day (and `ADMIN` can void/refund any order across their tenant's branches anytime), always requiring a non-empty `reason`. Voiding an order keeps any linked booking in `COMPLETED` status.
10. **Answer:** Store `cutoffHour` (Int, default `4`) on the `Tenant` model so `ADMIN` can configure it in settings, while also allowing an optional `cutoffHour` query override on the financial report endpoint.

## Frontend / Motion
11. **Answer:** Yes—`ADMIN` users see the full 6-item Deep Forest Green (`#14532D`) sidebar (`Dashboard`, `Branches`, `Staff & Profiles`, `Menu Items`, `Tables & Bookings`, `Financial Reports`), whereas `COUNTER` users see the focused top-bar Counter layout (`Counter POS` & `Tables & Bookings`) shown in the bottom-left screen of `image_45bac5.jpg`.
12. **Answer:** Yes—use Bangladeshi Taka (`৳`) as the fixed display currency across the entire UI, formatted cleanly with comma separators (e.g., `৳342,850` and `৳1,228.50`).
