---
phase: "2"
slug: "edit-and-delete-tasks"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-24"
---

# Phase 2 — Validation Strategy

> Контракт проверки фазы, восстановлен после выполнения (State B: RESEARCH.md для фазы не создавался, исследование отключено). Источник — PLAN, SUMMARY и фактический набор тестов.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Node built-in `node:test` + `node:assert` (без зависимостей) |
| **Config file** | none — `node --test` находит `logic.test.js` и `page.test.js` в корне |
| **Quick run command** | `node --test` |
| **Full suite command** | `node --test` |
| **Estimated runtime** | ~2 seconds |

---

## Sampling Rate

- **After every task commit:** Run `node --test`
- **After every plan wave:** Run `node --test`
- **Before `/gsd-verify-work`:** Full suite must be green (79/79 после плана 02-03)
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 02-01-01 | 01 | 1 | TASK-05 | T-02-01, T-02-02 | aria-label «×» и текст только через textContent/setAttribute; удаляется только задача с данным id | unit + page (node:vm) | `node --test` (`deleteTask …` ×8, `clicking the delete button removes only that task`, `each row names its delete button after the task`, `index.html renders each task as a checkbox, its text and a delete button`) | ✅ | ✅ green |
| 02-01-02 | 01 | 1 | TASK-05 | T-02-02 | одно нажатие — одна задача; фокус не теряется в body | page (node:vm) | `node --test` (`keyboard delete focuses the next delete button…`, `a non-pointer activation of a focused delete button keeps the focus off the body`, `mouse delete leaves the focus alone until the list is empty`, `without pointerType a delete click falls back to event.detail`, `a held Enter on a delete button is ignored`, `the second click of a double click on a delete button is ignored`) | ✅ | ✅ green |
| 02-02-01 | 02 | 2 | TASK-06 | T-02-05 | новый текст только через textContent; trim; пустой текст не сохраняется | unit + page (node:vm) | `node --test` (`editTask …` ×9, `double-clicking task text opens an editor with the caret at the end`, `Enter in the editor saves the trimmed text and focuses the checkbox`, `edited text is shown as text, never as HTML`) | ✅ | ✅ green |
| 02-02-02 | 02 | 2 | TASK-06 | T-02-06 | Esc отменяет; blur сохраняет ровно один раз; один редактор | page (node:vm) | `node --test` (`Escape cancels the edit and a later blur does not save it`, `blur saves the edit and leaves the focus where the user went`, `the editor closes only once when Enter is followed by a blur`, `an empty or whitespace-only edit keeps the original text`, `saving on blur keeps the other rows…`, `only one editor is open at a time`) | ✅ | ✅ green |
| 02-02-03 | 02 | 2 | TASK-06 | T-02-06 | Enter на чекбоксе открывает правку; IME не мешает; выполненная задача остаётся выполненной | page (node:vm) | `node --test` (`Enter on a focused checkbox opens the editor and a held Enter does not`, `Space on a checkbox does not open the editor`, `Enter and Escape during IME composition are ignored by the editor`, `a done task stays done after its text is edited`, `double-clicking a checkbox or a delete button does not open the editor`) | ✅ | ✅ green |
| 02-REVIEW-FIX | — | — | TASK-05, TASK-06 | T-02-06 | WR-01..WR-04: сохранение открытой правки перед перестройкой, удержание Enter в поле «Новая задача», keyCode 229 | page (node:vm) | `node --test` (`an action that leaves the focus in the editor still shows the saved text`, `deleting the edited task through its hidden button removes its row`, `a held Enter that moved the focus to the new-task field does not add the draft`, `the new-task field blocks only a repeated Enter`) | ✅ | ✅ green |
| 02-03-01 | 03 | 1 | TASK-05 | T-02-08 | двойной клик по «×» не оставляет скрытый фокус на соседней «×»; Space/Enter после него ничего не удаляет | page (node:vm) | `node --test` (`Space or Enter after a double click on a delete button deletes nothing more`, `only the second mousedown of a double click on a delete button is prevented`) | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Удаление мышью, внешний вид «×», перенос длинного текста, 320px | TASK-05 | Реальная вёрстка и события браузера; в node:vm только заглушка DOM | Выполнено пользователем 2026-12-24 (tracer 02-01, approved) |
| Двойной клик → поле → Enter, длинный текст в одну строку | TASK-06 | Реальный фокус, каретка и вёрстка | Выполнено пользователем 2026-12-24 (tracer 02-02, approved) |
| Фокус после удаления с клавиатуры, удержание Enter, кольцо фокуса | TASK-05 | Настоящие события клавиатуры и автоповтор | Итоговая ручная проверка фазы (Tab на «×», Enter/Space, удержание Enter) |
| Esc, сохранение по клику в сторону, один редактор, Enter на чекбоксе | TASK-06 | Реальная последовательность blur/click в браузере | Итоговая ручная проверка фазы |
| IME в Safari (`keyCode 229`) и экранные дикторы | TASK-06 | Нет Safari/IME/диктора в окружении | Необязательно; проверить при наличии macOS/Safari или NVDA |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-24

## Validation Audit

| Metric | Value |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
