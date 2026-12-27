# Zex Store — Security Specification (Phase 0 TDD)

## 1. Core Data Invariants
- Public visitors can read and download **only** `status == 'published'` applications and `app_versions` without signing in.
- No unapproved (`pending`, `rejected`, `unpublished`, `suspended`) APK listing is readable by non-owners or non-admins.
- Developers cannot set `role: 'admin'`, `featured: true`, `securityStatus: 'verified'`, or `status: 'published'` when creating or editing their own application.
- Developers can update/unpublish/delete **only** applications where `resource.data.developerId == request.auth.uid`.
- Public download events (`downloads`) and counter increments (`downloads + 1` on `applications`) require the target app to exist and have `status == 'published'`.
- PII (`users/{uid}` email, `reports` reporterEmail) is strictly readable only by the owner or verified admins (`shivraj123hi@gmail.com` with `email_verified == true` or `/admins/{uid}`).
- All timestamps (`createdAt`, `updatedAt`) on writes must equal `request.time`.
- All strings and arrays enforce explicit `.size()` caps; all document IDs enforce `isValidId()`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Self-Admin Escalation**: Creating `/users/u1` with `{ role: "admin" }` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection**: Creating `/applications/a1` with ghost field `{ isVerifiedByStaff: true }` -> `PERMISSION_DENIED`.
3. **Skip Moderation**: Developer creating `/applications/a1` with `{ status: "published" }` -> `PERMISSION_DENIED`.
4. **Cross-Developer Hijack**: Developer B updating Developer A's `/applications/a1` -> `PERMISSION_DENIED`.
5. **Unpublished Leak**: Anonymous visitor reading `/applications/pending_app` -> `PERMISSION_DENIED`.
6. **PII Blanket Read**: User B listing `/users` or getting `/users/userA` -> `PERMISSION_DENIED`.
7. **Report Scraping**: Normal developer reading `/reports` -> `PERMISSION_DENIED`.
8. **Fake Download Spike**: Updating `/applications/a1` with `{ downloads: 999999 }` instead of `existing + 1` -> `PERMISSION_DENIED`.
9. **Spoofed Review Author**: User A creating `/reviews/r1` with `{ userId: "userB" }` -> `PERMISSION_DENIED`.
10. **ID Poisoning**: Creating `/applications/a_1500_char_invalid!id` -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Creating `/applications/a1` with client-supplied past `createdAt` -> `PERMISSION_DENIED`.
12. **Monetization Flag Tamper**: Developer updating `/admin_settings/global` -> `PERMISSION_DENIED`.
