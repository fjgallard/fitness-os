# 0002. Rationale: Firestore data model, shared contracts, and access rules

## Context

Fitness OS is an invite only mobile web app for a small circle of friends built on an Nx monorepo with Angular, NestJS on Cloud Run, and Firebase (Firestore, Cloud Storage, Firebase Auth, and FCM). Feature 3 (Data model) must give Slices 1 through 6 a single coherent schema covering onboarding body stats, unit preferences, daily macro targets, meal logging (manual, search, staples, and AI breakdown), food history calendars, multiple daily weigh ins, habit checks, Goldilocks streaks and shields, Buddy Peek, pings, reaction stamps, Duo Quests, and push tokens.

Four forces shape the design:
- **Calendar stability across travel and goal changes**: Users travel across timezones and adjust their daily calorie or macro goals over time. Past calendar days in Food History and Weekly Build must stay pinned to the local date they were logged on and judged against the goal active on that day.
- **Mobile read efficiency vs write consistency**: Today, the 30 day Food History calendar, and Weekly Build need fast, bounded Firestore reads, while concurrent meal adds, edits, and retroactive history deletions must never leave daily totals or Buddy Peek out of sync.
- **Privacy inside a shared friend circle**: All invited users share one Buddy Circle with live Buddy Peek rings, streaks, and badges, yet body weight, height, personal body stats, meal notes, and meal photos must remain strictly private to each owner.
- **Server authoritative writes with live social reads**: Spec 0001 established that NestJS owns all authoritative writes while the Angular PWA attaches read only Firestore listeners for live Buddy Peek, pings, and Duo Quests.

Without settling this data model now, each vertical slice would invent incompatible collection paths, timestamp formats, or denormalization rules, causing breaking migrations and security rule gaps across Slices 1 through 6.

## Options considered

### Option 1: User subcollections with top level shared projections and server authoritative writes

Store all private per user records under `users/{uid}/` (`dailyLogs`, `mealEntries`, `staples`, `weightLogs`, `fcmTokens`), store shared circle and system records in top level collections (`invites`, `buddySnapshots`, `buddyInteractions`, `duoQuests`), maintain daily rollups and today's `buddySnapshots/{uid}` inside NestJS Firestore transactions, and allow invited clients read only Firestore access strictly to the three social collections.

**Pros**:
- Keeps `firestore.rules` tiny and auditable because private subcollections are completely blocked from direct client access while social projections contain zero private fields.
- Bounds Today, Food History, and Weekly Build to 1 to 30 small `dailyLogs` reads instead of scanning hundreds of `mealEntries`.
- Supports live Buddy Peek, incoming pings, and Duo Quests with three narrow client listeners.

**Cons**:
- Meal mutations require a Firestore transaction reading sibling entries for that day to recompute totals cleanly, adding small write latency.
- Denormalized `dailyLogs` and `buddySnapshots` require every write path to go through the shared transactional helper so rollups never drift.

### Option 2: Flat top level collections with a `userId` field on every document

Place `dailyLogs`, `mealEntries`, `staples`, `weightLogs`, and `fcmTokens` as top level collections alongside `users`, `invites`, `buddySnapshots`, `buddyInteractions`, and `duoQuests`, filtering every query and security rule by `userId`.

**Pros**:
- Makes cross user admin analytics or migrations simpler without Firestore collection group indexes.
- Uniform path structure across all collections.

**Cons**:
- Every per user query requires `userId` in its composite index, multiplying index definitions.
- Easier to accidentally omit a `userId` filter in a query or rule, widening the risk of cross user data exposure on personal health records.

### Option 3: User subcollections without `dailyLogs` rollups (compute totals on read)

Store `mealEntries`, `weightLogs`, and `dailyHabits` under `users/{uid}/`, and compute daily calorie totals, macro totals, and Goldilocks badges dynamically whenever Today, Food History, or Weekly Build loads.

**Pros**:
- Eliminates denormalized macro totals and the need to recompute rollups on meal edits or deletes.
- Slightly simpler write paths for single meal entries.

**Cons**:
- Rendering a 30 day Food History calendar or 30 day Weekly Build trend would scan 120 to 300+ `mealEntries` documents on every load.
- Still needs a per day document anyway to store `targetSnapshot`, manual habit toggles (`workoutDone`, `stepGoalDone`), and `shielded` state, so skipping totals saves little structure while hurting read performance.

## Rationale

Option 1 fits every force in Context with the fewest moving parts. Because Fitness OS serves a small invite only circle where NestJS already owns all authoritative writes (from Spec 0001), nesting private data under `users/{uid}/` lets `firestore.rules` enforce a simple default deny wall on all personal health data while exposing only the scrubbed `buddySnapshots/{uid}` projection, owned `buddyInteractions`, and participating `duoQuests` to invited clients.

Keeping `dailyLogs/{YYYY-MM-DD}` as a single per day document solves three needs at once: it snapshots `activeTargets` so later target edits never rewrite history, it holds daily habit checks alongside macro totals so Today and History read one document per day, and it feeds `buddySnapshots/{uid}` atomically inside the same Firestore transaction. Recomputing a day's totals from its sibling `mealEntries` inside that transaction is cheap (a user logs roughly 3 to 15 meals per day) and eliminates drift from retries, rapid edits, or retroactive History changes.

Storing canonical metric numbers (`kg`, `cm`, `grams`, `kcal`), pinning both UTC `Timestamp` and local `YYYY-MM-DD` keys, and keeping ISO 8601 strings in `libs/shared/contracts` keeps the contract library strictly universal while giving Firestore native range queries and clean timezone behavior.
