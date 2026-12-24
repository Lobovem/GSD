<!-- GSD:project-start source:PROJECT.md -->

## Project

**Simple Todo**

A simple single-page todo list in plain HTML/CSS/JS that opens directly in a browser — no build step, no server. It exists primarily as a sandbox for trying out the GSD workflow end to end; the product itself is intentionally small.

**Core Value:** User can add a task, see it in the list, and mark it done — instantly, in a single page opened from disk.

### Constraints

- **Tech stack**: Plain HTML + CSS + vanilla JavaScript — no dependencies, no build
- **Structure**: `index.html` (markup/UI) + `style.css` (styles) + `logic.js` (pure logic, classic `<script>`, guarded `module.exports` for Node) + tests `logic.test.js` / `page.test.js` in the repo root
- **Testing**: Node built-in `node --test` only
- **Runtime**: Must work by opening `index.html` directly in a modern browser (file://)
- **State**: In-memory only — reload clears tasks (by design)

<!-- GSD:project-end -->

<!-- GSD:stack-start source:STACK.md -->

## Technology Stack

Technology stack not yet documented. Will populate after codebase mapping or first phase.
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->

## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->

## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->

## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->

## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-fast` for a trivial task inline, with no subagents and no PLAN.md
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->

## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->

## Documentation Language

All documents in `.planning/` are written in Russian (prose, descriptions, goals, decisions, success criteria, notes).

Keep in English:
- Section headings (`## Requirements`, `### Phase 1: ...`, `<decisions>` tags, etc.)
- Keys and field labels (`**Goal**:`, `**Status:**`, `Phase:`, frontmatter keys)
- Requirement and decision IDs (`TASK-01`, `D-01`, etc.)
- Statuses and phase names used by tooling (`Pending`, `Ready to plan`, `Not started`, `passed`)
- Code, file paths, commands and identifiers

This keeps the GSD tooling's parsers working while the content is readable in Russian.
