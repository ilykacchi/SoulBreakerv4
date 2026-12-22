# SOUL BREAKER Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership (`players/{uid}`)**: A pilot's private cloud save at `/players/{uid}` can only be read (`get`) or written (`create`, `update`) by a verified authenticated user (`request.auth.token.email_verified == true`) whose `request.auth.uid == uid`. Collection `list` and document `delete` are denied to prevent enumeration or accidental wipe.
2. **Zero PII Isolation**: Neither `/players/{uid}` nor `/leaderboardEntries/{uid}` stores `email`, `phone`, `address`, or auth tokens.
3. **Immutable Ownership & Server Timestamps**: `uid` cannot change on update, `updatedAt` must equal `request.time` on every create/update, and all IDs match `^[a-zA-Z0-9_\-]+$` within strict length bounds.
4. **Action-Scoped Updates & Strict Field Allowlists**: Both `create` (`hasAll` + `hasOnly`) and `update` (`affectedKeys().hasOnly(...)`) reject any shadow/ghost fields (`isAdmin`, `role`, `verified`, `playerDonated`, `donated`, etc.).
5. **Public Leaderboard Integrity (`leaderboardEntries/{uid}`)**: Explicitly supports authenticated guest (anonymous) and Google-signed-in pilots (`isSignedIn() && isOwner(uid)`) so itch.io players can post high scores without popup blocking, while still forbidding unauthenticated writes, cross-UID writes, invalid scores, XSS callsigns, and non-public entries (`isPublic == true` enforced on `create`, `update`, `get`, and `list`).

## 2. The "Dirty Dozen" Adversarial Payloads
All 12 payloads below MUST be rejected (`PERMISSION_DENIED`):

1. **Unauthenticated Write**: Creating `/players/user1` or `/leaderboardEntries/user1` with `request.auth == null`.
2. **Unverified Email Spoof on Cloud Save**: Creating `/players/user1` with `request.auth.uid == "user1"` and `email_verified == false`.
3. **Cross-Owner Save Hijack**: Updating `/players/victimUid` or `/leaderboardEntries/victimUid` while signed in as `attackerUid`.
4. **UID Spoofing Inside Payload**: Creating `/players/attackerUid` with `data.uid == "victimUid"`.
5. **Shadow Field Injection (PlayerSave)**: Updating `/players/user1` with an extra undeclared field `isAdmin: true`.
6. **Collection Enumeration (`list` on `/players`)**: Querying `list` on `/players` even when authenticated.
7. **Timestamp Forgery**: Writing `/players/user1` or `/leaderboardEntries/user1` with a client-supplied `updatedAt` != `request.time`.
8. **Path ID Poisoning**: Creating `/players/bad$id..123` violating `isValidId()`.
9. **Callsign Regex Bypass / Overflow**: Writing `/leaderboardEntries/user1` with `callsign: "bad callsign with spaces and >16 chars"` or XSS `<script>`.
10. **Negative / Non-Integer Score Poisoning**: Writing `/leaderboardEntries/user1` with `highScore: -99999` or `highScore: "99999"`.
11. **Unbounded Array / Map Flooding**: Writing `/players/user1` with `unlockedSkins` array > 150 items or `unlockedMedals` > 30 items.
12. **Hidden Non-Public Leaderboard Scraping**: Creating `/leaderboardEntries/user1` with `isPublic: false` or `list` returning records where `isPublic != true`.
