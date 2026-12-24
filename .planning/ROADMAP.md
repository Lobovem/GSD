# Roadmap: Simple Todo

## Overview

Three vertical slices, each ending with a working page opened from disk and passing `node --test` tests. Phase 1 lays down the whole skeleton (`index.html` + classic-script `logic.js` with guarded `module.exports` + Node built-in tests) and delivers the core value: add a task, see it, mark it done. Phase 2 lets the user correct or remove tasks (edit, delete). Phase 3 adds the «Все» / «Активные» / «Выполненные» filter on top of the finished task model. The phases run in order because each one extends the same state model in `logic.js` and the same render path in `index.html`.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Add, See and Complete Tasks** - Working page from disk: add tasks, list them in order, mark done/undone; logic in `logic.js` covered by `node --test`
- [ ] **Phase 2: Edit and Delete Tasks** - User can delete a task and edit its text inline (double-click; Enter/blur saves, Esc cancels)
- [ ] **Phase 3: Filter the List** - User can switch between all / active / completed tasks, with the active filter highlighted and the list always up to date

## Phase Details

### Phase 1: Add, See and Complete Tasks
**Goal**: User opens `index.html` straight from disk and can add tasks, see them in the order added, and mark them done or not done; the logic behind it lives in `logic.js` and is tested with `node --test`
**Mode:** mvp
**Depends on**: Nothing (first phase)
**Requirements**: TASK-01, TASK-02, TASK-03, TASK-04, PLAT-01, PLAT-02, TEST-01
**Success Criteria** (what must be TRUE):
  1. Opening `index.html` directly from disk (file://) in a modern browser shows a working page with Russian UI text; no server, build step or dependencies are needed, and the page loads `logic.js` as a classic `<script>` (not an ES module)
  2. User can type a task and add it by pressing Enter or clicking «Добавить»; tasks appear in the list in the order they were added
  3. Submitting empty or whitespace-only text adds nothing to the list
  4. User can tick a task's checkbox to mark it done (its text is shown struck through) and untick it to make it active again
  5. Running `node --test` in the project root passes with no third-party packages; the tests `require` `logic.js` through its guarded `module.exports` and cover adding (including empty/whitespace rejection), ordering and toggling done
**Plans**: TBD
**UI hint**: yes

### Phase 2: Edit and Delete Tasks
**Goal**: User can correct a task's text or remove a task from the page, with the editing rules (save, cancel, no empty text) enforced in tested logic
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: TASK-05, TASK-06
**Success Criteria** (what must be TRUE):
  1. User can delete any task; it disappears from the list at once and the remaining tasks keep their order and done state
  2. User can double-click a task's text to edit it inline; pressing Enter or clicking away (blur) saves the new text
  3. Pressing Esc while editing cancels and restores the original text; clearing the text while editing does not save the edit, so the original text stays
  4. Delete and edit logic in `logic.js` (including rejection of empty edits) is covered by new `node --test` tests, and the whole suite still passes
**Plans**: TBD
**UI hint**: yes

### Phase 3: Filter the List
**Goal**: User can narrow the list to all, active or completed tasks, and the visible list always matches the chosen filter
**Mode:** mvp
**Depends on**: Phase 2
**Requirements**: FILT-01, FILT-02, FILT-03
**Success Criteria** (what must be TRUE):
  1. User can switch between «Все», «Активные» and «Выполненные»; the list then shows all tasks, only not-done tasks, or only done tasks respectively
  2. The currently selected filter is visually highlighted, and the highlight moves when the user picks another filter
  3. Under any filter, adding a task or changing a task's done state updates the visible list immediately (for example, ticking a task under «Активные» removes it from view at once, and a new task added under «Выполненные» does not appear there)
  4. Editing and deleting tasks still work while a filter is active
  5. Filtering logic in `logic.js` is covered by new `node --test` tests, and the whole suite still passes
**Plans**: TBD
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Add, See and Complete Tasks | 0/TBD | Not started | - |
| 2. Edit and Delete Tasks | 0/TBD | Not started | - |
| 3. Filter the List | 0/TBD | Not started | - |
