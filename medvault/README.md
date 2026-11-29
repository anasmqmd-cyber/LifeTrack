# MedVault web (medvault-supabase-v1.1, lively UI)

Status: first Supabase wiring written. NOT yet run against the staging project, and `npm install` has not been run by the author. Treat everything below as "to be verified".

## What works in code (unverified on a device)
- Email/password sign-in and sign-up; first-login workspace creation (`create_workspace`).
- Diseases: list, add, rename, Draft/Published, Move to Trash, Restore, Save version (`snapshot_record`). Edits use `row_version`; a stale edit is refused (no overwrite).
- Quick Note saved to General Inbox (record + one text block); Inbox list.
- Lively design: progress ring, quick-action tiles, review banner, floating tab bar, card lists; Teal/Purple accent and light/dark/system in Settings; safe areas, three-line menu, desktop rail, home-screen manifest and icons.
- Still sample data only: Home, Drugs, Labs, Search, History, Heart Failure sample page.

## Before first run (Supabase staging)
1. SQL: `supabase/migrations/0001_medvault_core.sql` (run once), then `supabase/tests/0001_medvault_tests.sql`. (Already reported as passing on staging by the project owner.)
2. Project Settings > API: add `medvault` to Exposed schemas.
3. Authentication > Sign In / Providers > Email: turn off "Confirm email" for staging.

## Run (GitHub Codespaces)
1. `cp .env.example .env.local`  (public URL and publishable key only; never a secret or service_role key)
2. `npm install`
3. `npm test` and `npm run typecheck`
4. `npm run dev`, open the forwarded port in Safari.

## Manual test checklist
Sign up, sign in, add a disease, rename, set Published, Save version, Move to Trash, Restore, write a Quick Note, see it in Notes > General Inbox, sign out, sign in again.

## Not built
Migration 0002, content sections/blocks, links, sources, review fields in the UI, offline sync, PWA service worker, Arabic/RTL, reminders, image gallery, real search, backups/export.

## Files of record
`docs/PROJECT_PROGRESS.md`, `docs/HANDOFF.md`
