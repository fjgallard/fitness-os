# 0002. Design the Firestore data model, shared contracts, and access rules

**Date**: 2027-01-01
**Status**: Proposed

## Summary

Fitness OS will store private user records inside per user Firestore subcollections (nested folders under each user document) and shared circle data in top level collections with a dedicated Buddy Peek projection (a small public summary card per friend). Every write goes through the NestJS API inside Firestore transactions so daily macro totals, snapshotted targets, and buddy progress stay in sync, while the Angular app gets read only live updates for Buddy Peek, pings, reactions, and Duo Quests. This layout supports all planned slices from onboarding through social quests without a breaking schema change later.

## Requirements

**User stories**:
- As an invited friend, I want my daily meals, weight logs, habits, and macro targets stored accurately in my local calendar day so that traveling or editing targets later never scrambles my history.
- As a friend in the shared Buddy Circle, I want to see live macro progress, streaks, pings, reactions, and Duo Quests for my circle without exposing anyone's private body weight or meal notes.
- As a developer building Slices 1 through 6, I want one shared set of Zod contracts, Firestore collection paths, composite indexes, and security rules so every vertical slice builds on a tested data foundation.

**Acceptance criteria**:
- **AC-1**: Universal Zod schemas in `libs/shared/contracts` define and validate all 10 domain records (`invites`, `users`, `dailyLogs`, `mealEntries`, `staples`, `weightLogs`, `fcmTokens`, `buddySnapshots`, `buddyInteractions`, `duoQuests`) with strict named exports and zero Node, Angular, or Firebase SDK imports.
- **AC-2**: Every time stamped contract field uses ISO 8601 UTC strings at the API boundary, while the NestJS repository layer converts those values to and from native Firestore `Timestamp` objects and pins calendar records to a `YYYY-MM-DD` `localDate` key derived from `users/{uid}.timezone`.
- **AC-3**: Canonical metric values (`kg`, `cm`, `grams`, `kcal`) are stored for all body stats, weights, and macros, with `users/{uid}.unitSystem` (`metric` or `imperial`) driving display conversion and meal entries preserving their human readable `servingLabel`.
- **AC-4**: Daily rollup documents (`users/{uid}/dailyLogs/{localDate}`) snapshot `users/{uid}.activeTargets` so future target edits never alter past Goldilocks evaluations, and meal writes update `mealEntries`, `dailyLogs/{localDate}`, and (when editing today) `buddySnapshots/{uid}` atomically inside a Firestore transaction.
- **AC-5**: Retroactive edits or deletions on past `mealEntries` recompute that past day's `dailyLogs/{localDate}` totals and `goldilocksStatus` against its stored `targetSnapshot`, recalculate `streakState` when inside the active streak window, and never overwrite `buddySnapshots/{uid}` with past day totals.
- **AC-6**: Invite codes in `invites/{code}` are single use and redeemed inside a Firestore transaction that verifies `status == 'active'` and records `redeemedBy` and `redeemedAt`, preventing concurrent double redemption.
- **AC-7**: `firestore.rules` enforces default deny on all client writes and private reads (`users/{uid}/**`, `invites/**`), while granting invited users (`request.auth.token.invited == true`) read only access to `buddySnapshots/{uid}`, their own `buddyInteractions` (`fromUserId` or `toUserId` matches `auth.uid`), and their own `duoQuests` (`auth.uid in resource.data.participantIds`).
- **AC-8**: `storage.rules` enforces `request.auth.token.invited == true`, confines meal media uploads to `users/{uid}/meals/{fileId}` (owner read and write only, max 10 MB, image or audio MIME types) and avatar uploads to `users/{uid}/avatars/{fileId}` (owner write, any invited user read, max 2 MB, image MIME types).
- **AC-9**: `firestore.indexes.json` declares all required composite indexes for calendar ranges, meal slot queries, weight trends, incoming buddy interactions, and active Duo Quests, and automated emulator tests verify both Firestore and Storage rules pass all allow and deny paths.

## Decision

**Chosen option**: Option 1: User subcollections with top level shared projections and server authoritative writes

Store private user records under `users/{uid}/` subcollections (`dailyLogs`, `mealEntries`, `staples`, `weightLogs`, `fcmTokens`), store system and shared circle records in top level collections (`invites`, `buddySnapshots`, `buddyInteractions`, `duoQuests`), enforce all writes through NestJS transactions with shared Zod contracts in `libs/shared/contracts`, and restrict client Firestore access to read only social listeners.

**Implementation skills**: `firebase-firestore` (`firebase`, `.gemini/config/plugins/firebase/skills/firebase_firestore/`) · `firestore-rules-creation` (`firebase`, `.gemini/config/plugins/firebase/skills/firestore_rules_creation/`)

## Rationale

Reasoning, context, and options considered: see [rationale.md](rationale.md).

## Feature design

**Data model sketch**:

| Collection path (PK) | References & cardinality | Fields (required unless marked nullable or optional) | Constraints & deletion |
|---|---|---|---|
| `invites/{code}` (PK: `code`) | `createdBy` → `users/{uid}`, `redeemedBy` → `users/{uid}` (1:1 on redeem) | `code: string`, `status: 'active' \| 'redeemed' \| 'revoked'`, `createdBy: string`, `redeemedBy: string \| null`, `createdAt: Timestamp`, `expiresAt: Timestamp \| null`, `redeemedAt: Timestamp \| null` | Uppercase single use code. Redeemed once in a transaction. |
| `users/{uid}` (PK: `uid`, Auth UID) | 1 per invited user | `displayName: string`, `avatarUrl: string \| null`, `unitSystem: 'metric' \| 'imperial'`, `timezone: string` (IANA), `onboardingCompleted: boolean`, `bodyStats: { heightCm: number, currentWeightKg: number, goalWeightKg: number \| null, goalType: 'lose' \| 'maintain' \| 'gain', activityLevel: 'sedentary' \| 'light' \| 'moderate' \| 'active' \| 'very_active', birthYear: number \| null, biologicalSex: 'female' \| 'male' \| 'other' \| null }`, `activeTargets: { calories: number, proteinG: number, carbsG: number, fatG: number, goldilocksCalorieBandPct: number, goldilocksProteinMinPct: number \| null }`, `streakState: { currentStreak: number, longestStreak: number, lastEvaluatedDate: string \| null, weeklyShieldAllowance: number, shieldsRemaining: number, shieldWeekStartDate: string \| null, shieldUsedDates: string[] }`, `earnedBadges: string[]`, `activeTitle: string \| null`, `notificationPrefs: { buddyPings: boolean, buddyReactions: boolean, dailyReminderEnabled: boolean, dailyReminderLocalTime: string \| null, quietHoursStart: string \| null, quietHoursEnd: string \| null }`, `createdAt: Timestamp`, `updatedAt: Timestamp` | Full account purge deletes `users/{uid}`, all subcollections, `buddySnapshots/{uid}`, and owned Cloud Storage files. |
| `users/{uid}/dailyLogs/{localDate}` (PK: `YYYY-MM-DD`) | Parent `users/{uid}` (1:N) | `localDate: string`, `totals: { calories: number, proteinG: number, carbsG: number, fatG: number, entryCount: number }`, `targetSnapshot: ActiveTargets`, `goldilocksStatus: 'hit' \| 'under' \| 'over' \| 'shielded' \| 'unlogged'`, `habits: { proteinAuto: boolean, weighInAuto: boolean, workoutDone: boolean, stepGoalDone: boolean }`, `updatedAt: Timestamp` | One doc per user per local calendar day. `targetSnapshot` frozen after day ends; updates on active today when user edits `activeTargets`. |
| `users/{uid}/mealEntries/{entryId}` (PK: auto ID) | Parent `users/{uid}` (1:N), logical ref `localDate` → `dailyLogs` (N:1), optional `stapleId` → `staples` (N:1) | `localDate: string`, `slot: 'breakfast' \| 'lunch' \| 'dinner' \| 'snacks'`, `name: string`, `calories: number`, `proteinG: number`, `carbsG: number`, `fatG: number`, `servingLabel: string`, `servingGrams: number \| null`, `source: 'manual' \| 'search' \| 'staple' \| 'ai_text' \| 'ai_photo' \| 'ai_voice'`, `stapleId: string \| null`, `externalFoodId: string \| null`, `mediaPath: string \| null`, `aiConfidence: 'high' \| 'medium' \| 'low' \| null`, `ingredients?: Array<{ name: string, calories: number, proteinG: number, carbsG: number, fatG: number, servingLabel: string }>`, `loggedAt: Timestamp`, `updatedAt: Timestamp` | Hard delete. Non negative macros. Every write transactionally updates `dailyLogs/{localDate}`. |
| `users/{uid}/staples/{stapleId}` (PK: auto ID) | Parent `users/{uid}` (1:N) | `name: string`, `defaultSlot: MealSlot \| null`, `calories: number`, `proteinG: number`, `carbsG: number`, `fatG: number`, `servingLabel: string`, `servingGrams: number \| null`, `logCount: number`, `lastLoggedAt: Timestamp \| null`, `createdAt: Timestamp`, `updatedAt: Timestamp` | Hard delete. `logCount` increments atomically when logged as a staple. |
| `users/{uid}/weightLogs/{logId}` (PK: auto ID) | Parent `users/{uid}` (1:N), logical ref `localDate` → `dailyLogs` (N:1) | `localDate: string`, `weightKg: number`, `contextTag: 'fasted' \| 'post_workout' \| 'evening'`, `note: string \| null`, `loggedAt: Timestamp` | Multiple entries per `localDate` allowed. Hard delete recomputes `habits.weighInAuto` on `dailyLogs/{localDate}`. |
| `users/{uid}/fcmTokens/{tokenId}` (PK: SHA 256 hash of token) | Parent `users/{uid}` (1:N) | `token: string`, `platform: 'ios_pwa' \| 'android_pwa' \| 'desktop_web'`, `userAgent: string \| null`, `createdAt: Timestamp`, `lastSeenAt: Timestamp` | Upserted by token hash to avoid duplicate tokens per device. Deleted when FCM returns invalid token. |
| `buddySnapshots/{uid}` (PK: `uid`) | `uid` → `users/{uid}` (1:1 projection) | `uid: string`, `displayName: string`, `avatarUrl: string \| null`, `activeTitle: string \| null`, `earnedBadges: string[]`, `localDate: string`, `calories: number`, `calorieTarget: number`, `proteinG: number`, `proteinTargetG: number`, `carbsG: number`, `carbsTargetG: number`, `fatG: number`, `fatTargetG: number`, `goldilocksStatus: GoldilocksStatus`, `currentStreak: number`, `lastActiveAt: Timestamp`, `updatedAt: Timestamp` | Never contains body weight, body stats, meal names, meal photos, or notes. Updated only for the user's current local day. |
| `buddyInteractions/{interactionId}` (PK: auto ID) | `fromUserId`, `toUserId` → `users/{uid}` (N:1 each) | `type: 'ping' \| 'reaction'`, `fromUserId: string`, `toUserId: string`, `localDate: string`, `code: string`, `createdAt: Timestamp`, `readAt: Timestamp \| null` | `fromUserId != toUserId`. Indexed for live inbox listener on `toUserId`. |
| `duoQuests/{questId}` (PK: auto ID) | `participantIds` (2 UIDs) → `users/{uid}` (N:M, 2 users per quest) | `questType: 'protein_pact' \| 'goldilocks_duo'`, `participantIds: [string, string]`, `startDate: string`, `endDate: string`, `status: 'pending' \| 'active' \| 'completed' \| 'expired'`, `progressByUser: Record<string, { completedDates: string[], count: number }>`, `createdBy: string`, `createdAt: Timestamp`, `updatedAt: Timestamp` | Exactly 2 distinct UIDs in `participantIds`. `endDate >= startDate`. |

**Composite indexes (`firestore.indexes.json`)**:
- `mealEntries` (subcollection): `(localDate ASC, loggedAt ASC)` for ordered Today and History meal lists.
- `mealEntries` (subcollection): `(localDate ASC, slot ASC, loggedAt ASC)` for slot filtered queries.
- `weightLogs` (subcollection): `(localDate DESC, loggedAt DESC)` for 7 day trend and History lookups.
- `staples` (subcollection): `(logCount DESC, lastLoggedAt DESC)` for Meal Mastery ordering.
- `buddyInteractions` (top level): `(toUserId ASC, createdAt DESC)` for live incoming pings and reactions listener.
- `buddyInteractions` (top level): `(fromUserId ASC, toUserId ASC, localDate ASC, type ASC)` for ping rate limit checks.
- `duoQuests` (top level): `(participantIds ARRAY_CONTAINS, status ASC, endDate DESC)` for active Duo Quests listener.

**State transitions**:
- `invites.status`: `active` → `redeemed` (on successful claim transaction) or `active` → `revoked` (admin revoke). Both `redeemed` and `revoked` are terminal.
- `dailyLogs.goldilocksStatus`: `unlogged` → `under` | `hit` | `over` (recomputed on any meal mutation for that `localDate`); `unlogged` | `under` | `over` → `shielded` (on end of day rollover when a weekly shield is consumed).
- `duoQuests.status`: `pending` → `active` (second participant accepts) → `completed` (both participants meet goal) or `expired` (past `endDate` without completion).

**API & contract surface** (this foundation slice exports universal contracts, Firestore path helpers, timestamp mappers, and repository interfaces consumed by Slices 1 through 6; no HTTP endpoints are added yet):

| Module / artifact | Export / responsibility | Key inputs | Key outputs | Auth / boundary | Key errors |
|---|---|---|---|---|---|
| `libs/shared/contracts` | Domain Zod schemas and inferred DTO types for all 10 entities | Raw JSON payloads | Validated typed DTOs (ISO 8601 UTC strings, canonical metric numbers) | Universal (`platform:universal`) | `ZodError` on invalid shape, negative macros, or bad `YYYY-MM-DD` |
| `apps/api/src/modules/persistence` | `FirestoreCollections` path builders and `TimestampMapper` (`toIsoString`, `fromIsoString`) | `uid`, `localDate`, `Timestamp` or ISO string | Typed Firestore document refs and converted timestamps | Node only (`platform:node`) | Invalid date format or IANA timezone error |
| `apps/api/src/modules/persistence` | Repository interfaces and transactional daily rollup helper contract (`recomputeDailyLogAndSnapshot`) | `uid`, `localDate`, mutation callback | Updated `DailyLog` and (if today) `BuddySnapshot` | Server authoritative via Firebase Admin SDK | Transaction contention retry, `404` missing user |
| `firestore.rules` | Client read only rules for `buddySnapshots`, `buddyInteractions`, `duoQuests`; default deny all else | `request.auth.uid`, `request.auth.token.invited` | Allow or deny | Firebase Auth custom claim `invited == true` | `PERMISSION_DENIED` |
| `storage.rules` | Direct upload rules for `users/{uid}/meals/{fileId}` and `users/{uid}/avatars/{fileId}` | `request.auth`, `request.resource.size`, `contentType` | Allow or deny | `invited == true`, owner scoped writes | `PERMISSION_DENIED` on wrong MIME, >10 MB meal, or >2 MB avatar |

**Value sourcing**:

| Action | Value produced / displayed | Source |
|---|---|---|
| Log a meal or weigh in | `localDate` (`YYYY-MM-DD`) | Derived from server UTC `now` converted via `users/{uid}.timezone` for live logs, or explicit `localDate` input param for Food History edits |
| Log a meal or weigh in | `loggedAt` / `updatedAt` | Server generated Firestore `Timestamp` at write time (serialized to ISO 8601 UTC string in API responses) |
| Onboarding / timezone update | `users/{uid}.timezone` | Client `Intl.DateTimeFormat().resolvedOptions().timeZone` input param during onboarding, updated only via explicit user profile update |
| Display weight or height | Imperial (`lbs`, `in`) or metric (`kg`, `cm`) values | Derived in `libs/shared/util` from canonical metric DB fields (`weightKg`, `heightCm`) and `users/{uid}.unitSystem` |
| Create or update `dailyLogs/{localDate}` | `targetSnapshot` | Copied from `users/{uid}.activeTargets` when the day's doc is created (and synced while `localDate` equals the user's current local day) |
| Recompute `dailyLogs/{localDate}` | `totals` and `goldilocksStatus` | Recomputed inside the Firestore transaction by summing all `users/{uid}/mealEntries` for `localDate` and comparing against `dailyLogs/{localDate}.targetSnapshot` |
| Update `buddySnapshots/{uid}` | Buddy Peek rings, streak, and active title | Projected inside the transaction from `dailyLogs/{todayLocalDate}` and `users/{uid}` (`displayName`, `avatarUrl`, `activeTitle`, `earnedBadges`, `streakState.currentStreak`) only when `localDate` equals the user's current local day |
| Evaluate `dailyLogs.habits.weighInAuto` | Boolean weigh in check | Derived inside the weigh in write or delete transaction from whether at least one `weightLogs` doc exists for `localDate` |
| Redeem invite | `invited: true` Auth claim and `invites/{code}.redeemedBy` | Verified Firebase Auth `uid` from Bearer token combined with single use `code` input param inside a Firestore transaction |

**Key invariants**:
- Every macro (`calories`, `proteinG`, `carbsG`, `fatG`) and `servingGrams` is non negative (`>= 0`); `weightKg` and `heightCm` are strictly positive (`> 0`).
- `dailyLogs/{localDate}.totals` always equals the exact sum of `users/{uid}/mealEntries` matching `localDate`, maintained inside a Firestore transaction.
- `buddySnapshots/{uid}` never stores `bodyStats`, `weightLogs`, meal names, meal photos, or personal notes, and only reflects the user's current local day.
- `invites/{code}` can transition from `active` to `redeemed` at most once.
- `duoQuests.participantIds` always contains exactly 2 distinct UIDs, and `buddyInteractions.fromUserId` never equals `toUserId`.
- All Firestore document writes originate from NestJS (Admin SDK); client SDK writes are unconditionally denied in `firestore.rules`.

**Security model**:
- **Sensitive personal health data**: Body weight, height, birth year, biological sex, meal logs, and meal photos are treated as private personal data. Only the authenticated owner can access them via NestJS endpoints guarded by the global default deny `APP_GUARD` requiring a verified Firebase ID token with custom claim `invited: true`.
- **Firestore rules (`firestore.rules`)**:
  - `allow write: if false;` across the entire database.
  - `match /buddySnapshots/{targetUid}`: `allow read: if isInvited();` (shared circle visibility for Buddy Peek).
  - `match /buddyInteractions/{interactionId}`: `allow read: if isInvited() && (resource.data.toUserId == request.auth.uid || resource.data.fromUserId == request.auth.uid);`.
  - `match /duoQuests/{questId}`: `allow read: if isInvited() && (request.auth.uid in resource.data.participantIds);`.
  - All other paths (`users/{uid}/**`, `invites/**`, fallback `/{document=**}`): `allow read, write: if false;`.
- **Storage rules (`storage.rules`)**:
  - `match /users/{uid}/meals/{fileId}`: `allow read, delete: if isOwner(uid);`, `allow create, update: if isOwner(uid) && request.resource.size <= 10 * 1024 * 1024 && (request.resource.contentType.matches('image/.*') || request.resource.contentType.matches('audio/.*'));`.
  - `match /users/{uid}/avatars/{fileId}`: `allow read: if isInvited();`, `allow delete: if isOwner(uid);`, `allow create, update: if isOwner(uid) && request.resource.size <= 2 * 1024 * 1024 && request.resource.contentType.matches('image/.*');`.
  - Note: During `/develop`, delegate authoring `firestore.rules` to the `firestore-rules-author` specialist subagent per project rules.

**Configuration required**:
- No new environment variables or third party credentials are required beyond the Firebase Admin and Emulator configuration established in [0001 Stack & architecture](../0001-stack-and-architecture/index.md).

**Critical test scenarios**:
- Happy path: Valid DTOs for all 10 entities parse cleanly through `libs/shared/contracts` Zod schemas and round trip ISO 8601 strings through `TimestampMapper` to Firestore `Timestamp` and back, verifies **AC-1**, **AC-2**, **AC-3**.
- Happy path: Transactional meal add, edit, and hard delete recompute `dailyLogs/{localDate}` totals and `goldilocksStatus` against `targetSnapshot` and update `buddySnapshots/{uid}` for today, verifies **AC-4**.
- Failure case: Retroactive edit on a past date recomputes that past `dailyLogs/{localDate}` without overwriting today's `buddySnapshots/{uid}`, verifies **AC-5**.
- Failure case: Two concurrent invite redemption attempts against the same `invites/{code}` allow exactly one success and reject the second with conflict, verifies **AC-6**.
- Auth / permission: Firestore rules emulator tests confirm unauthenticated and non invited users are denied everywhere, invited users can read `buddySnapshots`, own `buddyInteractions`, and own `duoQuests`, and all client writes plus reads of `users/{uid}/**` and `invites/**` are denied, verifies **AC-7**, **AC-9**.
- Auth / permission: Storage rules emulator tests confirm an invited user can upload a valid meal image under `users/{uid}/meals/{fileId}` and avatar under `users/{uid}/avatars/{fileId}`, buddies can read avatars but not meals, and oversized files or disallowed MIME types are rejected, verifies **AC-8**, **AC-9**.

## Build plan

Ordered for Fitness OS's **Tracer Bullet** build approach: establish the universal contract schemas first so both `apps/web` and `apps/api` compile against real types, wire the Firestore path builders, timestamp mappers, and transactional rollup foundation in `apps/api`, and lock down the Firestore indexes and Security Rules with automated emulator tests before Slice 1 begins.

1. Define and export all 10 domain Zod schemas and inferred TypeScript types (canonical metric fields, ISO 8601 UTC strings, `YYYY-MM-DD` local date validation, non negative macro constraints) in `libs/shared/contracts` with unit tests, satisfies **AC-1**, **AC-2**, **AC-3**.
2. Add Firestore collection path builders, `TimestampMapper`, repository interfaces, and the transactional `dailyLogs` plus `buddySnapshots` recompute and single use invite redemption helpers in `apps/api/src/modules/persistence`, with unit tests covering today writes, retroactive past day edits, and concurrent invite redemption, satisfies **AC-2**, **AC-4**, **AC-5**, **AC-6**.
3. Define `firestore.indexes.json` for all planned query paths and author production `firestore.rules` (delegating to `firestore-rules-author`) and `storage.rules` enforcing invited claims, social read scoping, and upload MIME or size caps, satisfies **AC-7**, **AC-8**, **AC-9**.
4. Add automated `@firebase/rules-unit-testing` suites for both `firestore.rules` and `storage.rules` against the Firebase Emulator Suite covering every allow and deny scenario, satisfies **AC-7**, **AC-8**, **AC-9**.

## Consequences

**Positive**:
- Today, Food History calendar, and Weekly Build read 1 to 30 small `dailyLogs` documents instead of scanning hundreds of `mealEntries`, keeping Firestore read costs and mobile load times low.
- One shared circle with `buddySnapshots/{uid}` removes circle membership management while strictly preventing private body stats, weights, and meal notes from leaking to buddies.
- Canonical metric storage and snapshotted `targetSnapshot` values protect historical trends and Goldilocks badges from unit toggles, timezone travel, and later target edits.

**Negative / tradeoffs**:
- Every meal mutation must run inside a Firestore transaction that reads sibling entries for that `localDate` and updates `dailyLogs/{localDate}` (and today's `buddySnapshots/{uid}`), adding modest write latency compared to bare single document writes.
- Firestore does not enforce relational foreign keys or cascading deletes, so full account purge and `stapleId` cleanup must be implemented and tested in NestJS.
- Changing from one shared circle to multiple private circles later would require adding a `circleId` field and updating `buddySnapshots` security rules.

**Neutral**:
- All future Slices 1 through 6 inherit these collection paths and Zod contracts directly; any new entity or field added mid build routes back through `/architect` to update this spec.

## Follow-up

- [ ] During `/develop data model`, delegate `firestore.rules` authoring to the `firestore-rules-author` specialist subagent per project rules.
- [ ] Add `firebase-firestore` and `firestore-rules-creation` pointers to `apps/api/AGENTS.md` (via `/sync` after implementation) so backend slices inherit Firestore conventions automatically.
- [ ] Confirm default `goldilocksCalorieBandPct` (for example 10 percent) and `weeklyShieldAllowance` (for example 1 or 2 shields) values during `/architect goldilocks zone, streaks & shields` (Slice 4).
