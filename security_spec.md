# Security Specification — Laal's Kitchen

## Data Invariants
1. Public visitors may browse `categories`, `menuItems`, `gallery`, and `settings` (`store` doc), but cannot modify them.
2. Only verified admins (`request.auth.token.email == 'amit7724098@gmail.com' && request.auth.token.email_verified == true` or an existing `/admins/{uid}` document) may write catalog collections or read/manage `orders`.
3. Any customer may submit a new order to `/orders/{orderId}` ONLY with `status == 'pending'`, `createdAt == request.time`, `updatedAt == request.time`, bounded `items` (1–30 entries), valid phone/name lengths, and matching allowlisted keys.
4. Customer PII (`customerName`, `customerPhone`, `deliveryAddress`) in `/orders` is strictly isolated — `get`, `list`, `update`, and `delete` are denied to non-admins.
5. Every document ID on single-doc operations must pass `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `size <= 128`).
6. No client can create, modify, or delete `/admins/{uid}` documents.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated write to `/menuItems/item1` -> DENIED
2. Authenticated non-admin write to `/settings/store` -> DENIED
3. Spoofed email (`amit7724098@gmail.com` with `email_verified: false`) writing `/categories/cat1` -> DENIED
4. Non-admin `get` or `list` on `/orders` (PII leak attempt) -> DENIED
5. Customer creating order with `status: 'accepted'` (state shortcutting) -> DENIED
6. Customer creating order with backdated `createdAt` -> DENIED
7. Customer creating order with shadow field `{ isPaid: true }` -> DENIED
8. Customer creating order with `items: []` or >30 items -> DENIED
9. Customer creating order with 5000-char `deliveryAddress` -> DENIED
10. Document ID poisoning (`id` > 128 chars or containing spaces/symbols) -> DENIED
11. Admin updating `/menuItems/item1` with negative `price: -50` -> DENIED
12. Any client attempting to write `/admins/{uid}` -> DENIED
