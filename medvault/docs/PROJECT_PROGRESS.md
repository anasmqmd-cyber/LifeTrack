# MedVault: Project Progress

Last updated: 2026-11-28 (second update)

## Completed
- Product requirements collected: original spec, UI/UX redesign spec, Product Vision.
- Architecture document v1 (superseded in part by the "Product Understanding, Feature Inventory and Revised Plan" document).
- `0001_medvault_core.sql` drafted and revised:
  - own `medvault` schema, additive statements only
  - vendor-neutral identity (`medvault.current_user_id()`, no FK to `auth.users`)
  - RLS on all tables, no DELETE policies
  - hard-delete and TRUNCATE blocked by triggers for every role; `record_versions` and `audit_logs` append-only
- Verified from Supabase documentation: database backups do not include Storage API files.
- Product Understanding, Feature Inventory and Revised Plan document delivered (covers the nine items requested in the Product Vision).

## Update: staging database and web shell
- User created GitHub and Supabase accounts (org name Medix) and a staging Supabase project.
- User reported that `0001_medvault_core.sql` and `0001_medvault_tests.sql` ran successfully on staging (reported by the user, not independently observed).
- Web app shell delivered as `medvault-web.zip` (Phase 2b): design tokens with light/dark/system, safe areas, bottom nav with central +, three-line menu, desktop side rail, screens with sample data (Home, Notes, Disease, Drugs, Labs, Search, History Quick Check, Quick Note editor, Settings).
- Tests actually run: 8 domain unit tests (review status, Quick Note title) passed using a minimal stand-in for Vitest. TypeScript syntax check found no syntax errors. NOT run: `npm install`, real Vitest, full type check, the dev server, any browser or iPhone test.

## Update: first Supabase wiring (written, not run)
- Added: Supabase client (medvault schema), email/password sign-in and sign-up, first-login workspace creation, Diseases list (add, trash, restore, draft/published, save version) and Quick Note saving to General Inbox. Updates use the row version so a stale edit is refused instead of overwriting.
- Not verified: none of this has run against the real project. Needs: `medvault` in Exposed schemas, then `npm install` and a browser test.
- Known gaps: note save is not atomic (title can exist without text); workspace creation can race if two tabs sign in first at the same time; no offline; Heart Failure and other screens still show sample data.

## Update: lively UI (v1.1, written, not run)
- Visual direction changed at the owner's request from calm/minimal to lively and information-rich (inspired by a reference screenshot, not copied): progress ring, quick-action tiles with coloured icon chips, review banner with gradient, floating pill tab bar (icons only, with aria-labels), card rows in lists. Disease and drug pages stay continuous for long reading.
- Accent colour setting (Teal default, Purple) in Settings; light/dark tokens for both.
- Sample-only values on Home: reminders progress, "3 pages need review", recent items. Review page is a stub until migration 0002.
- Checks run: import/export resolution (26 files, no problems), TypeScript syntax check (0 syntax errors), 8 domain tests via a stand-in runner. Not run: npm install, real build, browser, iPhone; contrast and dark-mode appearance not verified visually.

## Current status
- Phase 1 (audit): **not done**. No existing project has been provided or inspected.
- No application code exists. No React project was scaffolded.

## Not done
- Migration 0002 (sections, folders, brands, lab ranges and unit conversions, reminders, starter pack, review fields, provenance, relation types).
- All application phases (design system, library, notes, history, search, home, reminders, backups, offline sync).
- Backblaze B2 backup job and restore drill.
- Real-device iOS testing.

## Tests performed
- None executed against a database or a browser.
- Only a crude check that SQL parentheses balance and that no `auth.` references remain.
- Reason: the working environment had no Postgres and no network access.

## Known risks
- `0001` has never run on PostgreSQL. Policy statements are not idempotent; apply once through the Supabase CLI migration history, on a staging project first.
- Several statements use dynamic SQL in DO blocks; they need a real execution test.
- iOS may evict IndexedDB; sync design mitigates but is untested.
- iOS notification behavior for reminders is unverified.
- The Starter Library conflicts with the earlier "no prepopulated content" rule until approved.

## Decisions pending
See section 10 of the Revised Plan document (Starter Library scope, algorithms placement, Settings placement, selective cache, existing project, B2 job location, General Inbox).

## Next steps
1. Receive answers to the pending decisions and any existing project.
2. Audit the existing project if one exists.
3. Run `0001` on a staging Postgres and add SQL tests for RLS and delete protection.
4. Write migration 0002.
5. Build the design system and app shell.
