# Firestore Security Specification — ENIGMA Producciones Workspace

## 1. Data Invariants
1. **Default Deny**: All paths are denied by default (`match /{document=**} { allow read, write: if false; }`).
2. **Verified Authentication**: Every write requires `request.auth != null && request.auth.token.email_verified == true`.
3. **Bootstrapped Admin & Role Lookup**: Admin access is granted to verified user `inteleyen@gmail.com` or UIDs present in `/admins/$(request.auth.uid)`.
4. **Strict Ownership & PII Isolation**:
   - `/users/{userId}` can only be read or modified by its owner (`request.auth.uid == userId`) or an admin (`isAdmin()`).
   - Users cannot escalate their own `role` to `'admin'` unless `isAdmin()` is true.
5. **Strict Key & Size Validation (Anti-Update-Gap)**:
   - Every collection has a dedicated `isValid[Entity](data)` helper enforcing `hasAll`, `hasOnly`, string `.size()` bounds, regex ID patterns (`^[a-zA-Z0-9_\-]+$`), and `ownerId == request.auth.uid`.
6. **Temporal & Immutable Integrity**:
   - `createdAt == request.time` on creation; `createdAt == existing().createdAt` and `updatedAt == request.time` on updates.
   - `ownerId` and `id` are immutable across all updates.
7. **Query Enforcement on List**:
   - Every `allow list` rule evaluates `resource.data.ownerId == request.auth.uid || isAdmin()`, preventing unauthorized blanket reads.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write**: `auth = null`, creating `/quotes/q1` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: `auth = { uid: 'u1', token: { email: 'inteleyen@gmail.com', email_verified: false } }` -> `PERMISSION_DENIED`.
3. **Self-Assigned Admin Role**: Non-admin user creating `/users/u1` with `role: 'admin'` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Updating `/quotes/q1` with extra key `isApprovedBySystem: true` -> `PERMISSION_DENIED`.
5. **Identity Spoofing on Create**: User `u1` creating `/clients/c1` with `ownerId: 'u2'` -> `PERMISSION_DENIED`.
6. **Owner Mutation on Update**: User `u1` updating `/clients/c1` changing `ownerId` to `'u2'` -> `PERMISSION_DENIED`.
7. **CreatedAt Tampering on Create**: Client sending forged past `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
8. **CreatedAt Mutation on Update**: Changing `createdAt` during an update -> `PERMISSION_DENIED`.
9. **ID Poisoning Attack**: Document ID with special characters or length > 128 -> `PERMISSION_DENIED`.
10. **Denial-of-Wallet Oversized Payload**: `clientName` string exceeding 240 chars -> `PERMISSION_DENIED`.
11. **PII Cross-User Read**: Authenticated user `u2` attempting `get` on `/users/u1` -> `PERMISSION_DENIED`.
12. **Unfiltered List Scraping**: Non-owner user `u2` attempting `list` on `/quotes` without matching `ownerId` -> `PERMISSION_DENIED`.
