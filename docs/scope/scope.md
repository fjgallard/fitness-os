# Scope: Fitness OS

A mobile first macros tracker for you and a small invite only circle of friends, combining daily calorie and macro logging with gamification (Goldilocks zone, Pulse Streaks, shields, and Meal Mastery), trends, and social accountability (Buddy Circle, pings, reactions, and Duo Quests). Visual design is anchored in the Fitness OS Google Stitch project (MacroPulse screens as the core app plus the FitnessOS onboarding flow).

**Build approach:** Tracer Bullet (vertical slices, each feature built end to end through every layer, working).
**Workflow:** Beta (after `/develop`, run `/check verify` then `/test`). The project default level of rigor. `/architect` is the recommended first stop for a feature with a real decision, but skippable when you already know the build. Any feature can carry its own tag (e.g. `· GA`) to do more or less.

_These are recommendations to keep your build orderly, not requirements. Skip anything that does not fit: if you already know how to build a feature, use `/develop` and skip `/architect`. You decide when a feature is `done`._

## At a glance

| # | Feature | Phase | Status |
|---|---------|-------|--------|
| 1 | Stack & architecture | Foundation | in-progress |
| 2 | Coding standards & tooling | Foundation | in-progress |
| 3 | Data model | Foundation | planned |
| 4 | Design system & UI foundation | Foundation | planned |
| 5 | Core daily logging loop | Slice 1 | planned |
| 6 | Meal editing & staple mastery | Slice 2 | planned |
| 7 | Food database search | Slice 2 | planned |
| 8 | AI meal estimation | Slice 2 | planned |
| 9 | Food history calendar | Slice 3 | planned |
| 10 | Daily habits & weight log | Slice 3 | planned |
| 11 | Goldilocks zone, streaks & shields | Slice 4 | planned |
| 12 | Weekly build, trends & target editor | Slice 4 | planned |
| 13 | Buddy circle & buddy peek | Slice 5 | planned |
| 14 | Push reminders & buddy notifications | Slice 5 | planned |
| 15 | Error tracking & habit metrics | Slice 6 | planned |

## Foundations

### 1. Stack & architecture · in-progress
Decide the stack for an installable mobile first web app (frontend, backend, database, auth, AI integration, push delivery) and scaffold a runnable skeleton so every later slice builds on real structure.
**Spec:** [0001](../specs/0001-stack-and-architecture/index.md) · **Code:** `apps/web`, `apps/api`, `libs/shared`
**Done when:** the stack is recorded in a spec and the empty scaffold boots locally and passes build.
- [x] Decide the stack (spec): `/architect stack & architecture`
- [x] Scaffold from the decision: `/develop stack & architecture`
- [ ] Verify it: `/check verify stack & architecture`
- [x] Test it: `/test stack & architecture`

### 2. Coding standards & tooling · in-progress
Capture conventions and tooling choices into root `AGENTS.md` from the real scaffolded project, then install linting, formatting, type checking, and commit checks.
**Code:** `eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `nx.json`, `package.json`, `.github/workflows/ci.yml`
**Done when:** root `AGENTS.md` reflects the real stack, and lint, format, type check, and hooks run clean.
- [ ] Capture conventions and tooling choices: `/audit`
- [x] Install the tooling: `/develop tooling`
- [ ] Check it runs clean: `/test`

### 3. Data model · needs a decision
Core entities every feature builds on: users, invite access, body stats and unit preferences, daily calorie and macro targets, meal entries, saved staple foods, weight logs, daily habit checks, streak and shield state, buddy circles, pings and reaction stamps, and duo quests.
**Done when:** entities, relationships, and access rules support all planned slices without a breaking migration.
- [ ] Design it (spec): `/architect data model`

### 4. Design system & UI foundation · needs a decision
Translate the Stitch Matcha Sage Expressive design system into `design.md` and build reusable mobile first primitives (surfaces, macro progress bars, scalloped badges, pills, sheets, and floating bottom navigation) with accessible focus, contrast, and reduced motion support.
**Done when:** `design.md` covers color, typography, spacing, shapes, and components, and base primitives render cleanly at mobile widths.
- [ ] Design it (spec): `/architect design system & UI foundation`

## Slice 1: Core tracking loop

### 5. Core daily logging loop · needs a decision
The walking skeleton and first real vertical slice: sign in with invite only access, complete onboarding (body stats, goal, metric or imperial units, and daily macro targets), land on the Today dashboard, quick add a meal entry, and see today's calorie and macro bars update from the real database.
**Done when:** an invited user can sign in, finish onboarding, quick add a food item to a meal slot, refresh the page, and see accurate calorie and macro totals on Today.
- [ ] Design it (spec): `/architect core daily logging loop`

## Slice 2: Food logging depth

### 6. Meal editing & staple mastery
Edit or delete logged meal items, view meal breakdowns, track repeat staple meals (Meal Mastery counts), and relog a staple meal in one tap.
**Done when:** a user can edit or delete any meal entry with totals recalculating immediately, and repeat meals appear as one tap staples with log counts.
- [ ] Build it: `/develop meal editing & staple mastery`

### 7. Food database search · needs a decision
Search foods by name inside Add Food, adjust serving size in grams or common portions, and log results into any meal slot alongside quick manual entry.
**Done when:** a user can search for common foods, scale the portion, and log accurate calories and macros with empty and error states handled.
- [ ] Design it (spec): `/architect food database search`

### 8. AI meal estimation · needs a decision
Describe a meal in plain text, snap a photo, or dictate by voice to get an ingredient breakdown with confidence indicators, apply quick portion tweaks or ingredient adjustments, and log all items to the chosen meal slot.
**Done when:** a user can submit text, photo, or voice input, review and tweak estimated ingredients and portions, and save them to a meal slot with graceful failure handling.
- [ ] Design it (spec): `/architect ai meal estimation`

## Slice 3: History, habits & weight

### 9. Food history calendar
Browse past days on a monthly calendar showing logged and Goldilocks day indicators, tap any date to view its calorie and macro summary, and add, edit, or delete entries for that day.
**Done when:** a user can switch months, inspect any past day's entries and totals, and add, edit, or delete entries with calendar badges updating accurately.
- [ ] Build it: `/develop food history calendar`

### 10. Daily habits & weight log
Track daily habits on Today (automatic protein and weigh in checks, plus manual workout and step goal toggles) and log body weight in lbs or kg with context tags (Fasted, Post Workout, Evening) and a 7 day trend.
**Done when:** a user can toggle daily habits, record a weigh in in their preferred unit, and see their 7 day weight trend update on both Log Weight and Today.
- [ ] Build it: `/develop daily habits & weight log`

## Slice 4: Gamification & weekly trends

### 11. Goldilocks zone, streaks & shields · needs a decision
Evaluate whether a day hits the Goldilocks target zone, track Pulse Streaks and weekly shield protection across user timezones, and display earned titles and badges on Today and Weekly Build.
**Done when:** daily logs accurately trigger Goldilocks status, consecutive days advance the streak, shields protect missed days within the weekly budget, and rollover respects the user's timezone.
- [ ] Design it (spec): `/architect goldilocks zone, streaks & shields`

### 12. Weekly build, trends & target editor
Show 7 day and 30 day calorie and macro averages, a daily calorie trend chart against the target line, and an editor to update daily calorie and macro targets anytime.
**Done when:** a user can switch between 7 day and 30 day trend views, inspect daily bars against their target, and save updated targets that immediately apply to Today.
- [ ] Build it: `/develop weekly build, trends & target editor`

## Slice 5: Social buddy circle & notifications

### 13. Buddy circle & buddy peek · needs a decision
Invite friends into a private buddy circle, show active buddies on Today, open Buddy Peek to view a friend's live macro rings and streak, send assist pings, drop reaction stamps, and track shared Duo Quests such as Protein Pact.
**Done when:** friends can join a circle via invite, view each other's daily macro progress, send pings and reaction stamps that persist, and see shared Duo Quest progress update live.
- [ ] Design it (spec): `/architect buddy circle & buddy peek`

### 14. Push reminders & buddy notifications · needs a decision
Send installable web push notifications when a buddy sends an assist ping or reaction stamp, plus optional daily logging reminders, with per user notification preferences.
**Done when:** an opted in user receives push alerts for buddy pings and scheduled reminders, and can mute or customize alerts from settings.
- [ ] Design it (spec): `/architect push reminders & buddy notifications`

## Slice 6: Observability & habit metrics

### 15. Error tracking & habit metrics · needs a decision
Capture client and server runtime errors and record lightweight habit metrics (daily logging rate, streak retention, AI estimator usage) so you can keep the app reliable and see how friends use it.
**Done when:** unhandled errors are reported with useful context, and core habit events are recorded without leaking personal meal notes.
- [ ] Design it (spec): `/architect error tracking & habit metrics`

## Deferred
Out of scope for the current build pass, kept so the plan stays honest.
- **Device health sync**: auto sync steps and workouts from phone health apps into Daily Habits · needs a decision
- **Billing & paid plans**: subscription or freemium tiers · needs a decision · GA
- **Public landing page & SEO**: marketing pages, metadata, sitemap, and privacy or terms pages · needs a decision

## Legend

**The decision box.** Every feature carries one sub task whose label ends with `(spec)` when it needs a design decision. Its wording varies (`Design it (spec)` normally, `Decide the stack (spec)` on Stack & architecture), so skills locate it by that `(spec)` suffix.

**Feature lifecycle**: the scope updates as a feature moves through the pipeline:

| State | Set by | The feature shows |
|---|---|---|
| `planned` · needs a decision | `/scope` | one box: `Design it (spec): /architect <feature>` |
| `in-progress` (designed) | `/architect` at spec capture | `Design it` ticked; spec linked; `Build it: /develop <feature>` with 2 to 5 milestones; the tier's closing boxes (`Verify it` Alpha+, `Test it` Beta+, `Review it` + `Document it` GA) |
| `in-progress` (building) | `/develop` | milestone boxes tick one by one; code pointer filled |
| `in-progress` (verified) | `/check verify` | `Build it` and milestones ticked; `Verify it` ticked |
| `done` | you, when you decide it is; `/sync` reconciles | boxes you ran ticked, skipped ones marked skipped; at Beta tier, `/test` is the suggested point to call a feature done |

- **Next step** is always the first unticked box.
- **needs a decision** means `/architect` is recommended first; otherwise go straight to `/develop` (or `/audit` for Coding standards & tooling).
- **Status** moves `planned` → `in-progress` → `done`, plus `existing` and `dropped`.
- **Workflow** (header line) sets what runs after `/develop`: **Prototype** = build self check only; **Alpha** = `/check verify`; **Beta** = `/check verify` then `/test`; **GA** = adds `/check review` then `/document`.
