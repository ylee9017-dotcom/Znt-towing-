# ZNT Towing — Firestore Security Specification (Phase 0)

## Data Invariants
1. **Bookings PII Isolation**: Customer names, phone numbers, and pickup/destination addresses in `/bookings/{bookingId}` can ONLY be read, listed, updated, or deleted by verified admins (`isAdmin()`). Unauthenticated public submissions can only `create` a booking with `status == 'pending'`, valid field sizes, server timestamps (`request.time`), and atomic creation of a PII-free `/booking_status_lookup/{bookingId}` mirror document.
2. **PII-Free Status Lookup**: `/booking_status_lookup/{bookingId}` contains only `bookingId`, `status`, `service`, `preferredDate`, `preferredTime`, `isDemo`, `createdAt`, `updatedAt`. `list` is strictly denied (`allow list: if false;`), preventing enumeration.
3. **Admin Authorization**: Admin access requires `request.auth != null && request.auth.token.email_verified == true` AND either the bootstrapped owner email (`ylee9017@gmail.com`) or an active document in `/admin_users/{request.auth.uid}` (`active == true`). Public self-registration to `/admin_users` is strictly forbidden.
4. **Chat Session Privacy**: `/chat_sessions/{sessionId}` cannot be read or listed by non-admins. Session updates by the originating client require matching `sessionToken` and restrict `affectedKeys()`.
5. **Immutable Audit Fields & Server Timestamps**: `bookingId`, `createdAt`, and `source` cannot be mutated after creation. All `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
6. **Zero Shadow Fields**: Every collection enforces strict `keys().hasAll(...) && keys().hasOnly(...)` on `create` and `affectedKeys().hasOnly(...)` on `update`.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated `bookings` list**: `getDocs(collection(db, 'bookings'))` without admin auth -> DENIED.
2. **Non-admin authenticated `bookings` read**: Signed-in non-admin user attempts `getDoc(doc(db, 'bookings', 'ZNT-20261208-ABCD'))` -> DENIED.
3. **Unverified email admin spoof**: Auth token has `email: 'ylee9017@gmail.com'` with `email_verified: false` -> DENIED.
4. **Booking status injection on create**: Anonymous user creates `/bookings/{id}` with `status: 'confirmed'` instead of `'pending'` -> DENIED.
5. **Shadow field on booking create**: Anonymous user creates `/bookings/{id}` with extra field `isVerified: true` -> DENIED.
6. **Client timestamp forgery**: Booking create with `createdAt` != `request.time` -> DENIED.
7. **Orphan booking without status lookup**: Booking create without matching atomic `booking_status_lookup/{bookingId}` -> DENIED.
8. **Booking ID path poisoning**: Booking create with 300-character ID or invalid characters (`../hack`) -> DENIED.
9. **Resource exhaustion string**: Booking create with 50,000-char `problemDescription` -> DENIED.
10. **Self-promotion to admin**: Signed-in non-admin attempts `setDoc(doc(db, 'admin_users', uid), { active: true, role: 'owner' })` -> DENIED.
11. **Chat session enumeration**: Anonymous or non-admin user attempts `list` on `/chat_sessions` -> DENIED.
12. **Analytics PII injection**: Anonymous user creates `/analytics_events/{id}` with extra field `phone: '425-555-0100'` -> DENIED.
