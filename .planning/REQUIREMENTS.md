# Requirements: Simple Todo

**Defined:** 2026-12-24
**Core Value:** User can add a task, see it in the list, and mark it done — instantly, in a single page opened from disk.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Tasks

- [ ] **TASK-01**: User can add a task by typing text and pressing Enter or clicking «Добавить»
- [ ] **TASK-02**: Empty or whitespace-only text is not added as a task
- [ ] **TASK-03**: User sees all added tasks in the list, in the order they were added
- [ ] **TASK-04**: User can mark a task done and undo it (checkbox); a done task is visually distinct (struck through)
- [ ] **TASK-05**: User can delete a task
- [ ] **TASK-06**: User can edit a task's text by double-clicking it; Enter or blur saves, Esc cancels; clearing the text while editing does not save the edit

### Filters

- [ ] **FILT-01**: User can switch the filter between «Все» / «Активные» / «Выполненные»
- [ ] **FILT-02**: The active filter is visually highlighted
- [ ] **FILT-03**: New tasks and status changes are reflected immediately under the current filter

### Platform

- [ ] **PLAT-01**: App runs with no dependencies and no build step by opening the file in a modern browser; markup lives in `index.html`, logic lives in a separate `logic.js` loaded as a classic `<script>` (not an ES module)
- [ ] **PLAT-02**: UI text is in Russian

### Testing

- [ ] **TEST-01**: Logic in `logic.js` is covered by tests using Node's built-in `node --test` (no third-party test libraries); `logic.js` exposes its functions via a guarded `module.exports` so tests can `require` it while the browser ignores the export

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Tasks

- **TASK-07**: User sees a counter of remaining (active) tasks

### Persistence

- **PERS-01**: Tasks survive page reload (localStorage)

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Persistence (localStorage/files/DB) in v1 | User chose in-memory only; reload clears tasks by design |
| Backend, server, accounts | Static page is enough for a GSD sandbox |
| Frameworks, npm, bundlers, ES modules | Must open via file:// with zero tooling |
| Third-party test libraries | Built-in `node --test` only |
| Due dates, priorities, tags, drag-and-drop | Beyond "simple todo" |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| TASK-01 | Phase 1 | Pending |
| TASK-02 | Phase 1 | Pending |
| TASK-03 | Phase 1 | Pending |
| TASK-04 | Phase 1 | Pending |
| TASK-05 | Phase 2 | Pending |
| TASK-06 | Phase 2 | Pending |
| FILT-01 | Phase 3 | Pending |
| FILT-02 | Phase 3 | Pending |
| FILT-03 | Phase 3 | Pending |
| PLAT-01 | Phase 1 | Pending |
| PLAT-02 | Phase 1 | Pending |
| TEST-01 | Phase 1 | Pending |

**Coverage:**
- v1 requirements: 12 total
- Mapped to phases: 12
- Unmapped: 0 ✓

Note: PLAT-01, PLAT-02 and TEST-01 are cross-cutting. Each is owned by Phase 1, where the file layout and the `node --test` harness are set up. Phases 2 and 3 keep them true: new logic gets new tests and new UI text is in Russian.

---
*Requirements defined: 2026-12-24*
*Last updated: 2026-12-24 after roadmap creation*
