# Simple Todo

## What This Is

A simple single-page todo list in plain HTML/CSS/JS that opens directly in a browser — no build step, no server. It exists primarily as a sandbox for trying out the GSD workflow end to end; the product itself is intentionally small.

## Core Value

User can add a task, see it in the list, and mark it done — instantly, in a single page opened from disk.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] User can add a task by typing text and submitting
- [ ] User can mark a task as done / not done
- [ ] User can delete a task
- [ ] User can edit a task's text
- [ ] User can filter the list: all / active / completed
- [ ] Logic is separated into `logic.js` and covered by `node --test` tests

### Out of Scope

- Persistence (localStorage, files, DB) — user explicitly chose in-memory only; tasks reset on reload
- Backend / server / accounts — static page is enough for a sandbox
- Build tooling and frameworks (React, Vite, npm) — plain HTML/CSS/JS chosen to keep it trivial to run
- Remaining-tasks counter — not selected for v1
- Due dates, priorities, tags, drag-and-drop reordering — beyond "simple todo"

## Context

- Greenfield: repo contains only an initial commit.
- Purpose is to exercise GSD (planning → execution → verification) on a low-risk project, so the process matters more than the feature set.
- User communicates in Russian; UI language not specified (default to Russian or neutral labels — decide during planning).

## Constraints

- **Tech stack**: Plain HTML + CSS + vanilla JavaScript — no dependencies, no build
- **Structure**: `index.html` (markup/UI) + `logic.js` (pure logic, classic `<script>`, guarded `module.exports` for Node)
- **Testing**: Node built-in `node --test` only
- **Runtime**: Must work by opening `index.html` directly in a modern browser (file://)
- **State**: In-memory only — reload clears tasks (by design)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Static web page, vanilla JS | Simplest possible stack for a GSD sandbox | — Pending |
| No persistence | User choice; keeps scope minimal | — Pending |
| Features: add, toggle, delete, edit, filter | User-selected v1 scope | — Pending |
| Logic in separate classic-script `logic.js`, tested with `node --test` | Testable logic without build tooling or ES modules (file:// friendly) | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-12-24 after initialization*
