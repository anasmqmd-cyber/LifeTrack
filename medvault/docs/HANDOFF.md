# MedVault: Handoff

Use this to continue in a new session. State as of 2026-11-28.

## Project in one paragraph
MedVault is a personal medical knowledge system (PWA) for one doctor, designed for iPhone first. Stack: React, TypeScript, Vite, Tailwind, Supabase (Postgres, Auth, Storage), Dexie for offline, Zod, Vitest, Playwright. The user owns all content; the system provides structure, safety and speed.

## Authoritative requirements
1. Product Vision document (the idea of the app). Navigation is fixed: bottom bar Home, Drugs, + (new note), Notes, Labs; three-line menu Diseases, History, Reminders, Search.
2. UI/UX redesign spec: iPhone-first, native iOS feel, Apple minimalism, continuous reference pages (not card dashboards), reading mode separate from edit mode, light and dark.
3. Original technical spec: data safety rules, additive migrations only, never destroy data, do not claim features complete unless implemented and tested.

## User decisions already made
Supabase Cloud; dedicated `medvault` schema; one table for history and examination templates with a `kind` column; fractional positioning for ordering; Markdown export with Obsidian `[[wiki links]]`. Added requirements: references on every record, clinical connections, review status and dates, full portable export and restore.

## Files
- `0001_medvault_core.sql`: core schema, untested.
- Architecture document v1 and "Product Understanding, Feature Inventory and Revised Plan" (Claude Docs).
- `PROJECT_PROGRESS.md`: status.

## Rules for whoever continues
- Do not start building before the pending decisions are answered and the existing-project question is settled.
- Never run destructive SQL. Migrations are additive.
- Report after each phase: completed, incomplete, tests performed, known risks.
- Do not mark a feature done without a passing test.
- Supabase database backups do not cover Storage files; a separate Storage backup is required.
- Keep the Starter Library structure-only and separate from personal notes.
- Reply to the user in Arabic in chat when they write in Arabic; deliverables in English.

## Open questions
Starter Library scope; algorithms placement; Settings and Sync status placement; selective offline cache; whether an existing project exists; where the B2 backup job runs; General Inbox as a folder.

## Next actions
Answer the open questions, audit any existing project, run `0001` on staging with SQL tests, then migration 0002, then design system and app shell.
