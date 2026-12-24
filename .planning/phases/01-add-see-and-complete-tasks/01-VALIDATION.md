---
phase: "1"
slug: "add-see-and-complete-tasks"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-24"
---

# Phase 1 — Validation Strategy

> Контракт проверки фазы: как часто и чем проверяется работа во время выполнения. Источник — `01-RESEARCH.md` §Validation Architecture.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test` + `node:assert/strict` (Node 24.15.0) |
| **Config file** | none — `package.json` не нужен |
| **Quick run command** | `node --test logic.test.js` |
| **Full suite command** | `node --test` |
| **Estimated runtime** | ~1 seconds |

Запуск из корня проекта. Пустой прогон `node --test` тоже даёт код 0, поэтому критерий успеха: `tests` > 0 и `fail 0` в итоговой сводке.

---

## Sampling Rate

- **After every task commit:** Run `node --test logic.test.js`
- **After every plan wave:** Run `node --test` (`tests` > 0, `fail 0`)
- **Before `/gsd-verify-work`:** Full suite must be green + ручной чек-лист M1–M8 пройден
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

Карта по задачам после выполнения (аудит 2026-12-24: `node --test` — tests 29, pass 29, fail 0).

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 01-01-T1 | 01 | 1 | TASK-01, TASK-03 | — | N/A | unit + smoke | `node --test` (addTask appends…, identical text, Cyrillic/emoji, wires the add form) | ✅ | ✅ green |
| 01-01-T1 | 01 | 1 | PLAT-01 | — | Текст задачи только через `textContent`; без сети и хранилища | smoke | `node --test page.test.js` (renders task text only as text, never sends or stores) | ✅ | ✅ green |
| 01-01-T1 | 01 | 1 | PLAT-02 | — | N/A | smoke | `node --test page.test.js` (only local resources as classic scripts, UTF-8, Russian UI) | ✅ | ✅ green |
| 01-01-T2 | 01 | 1 | TASK-02 | — | N/A | unit + smoke | `node --test` (ignores empty/whitespace, non-string, empty-state hint, noscript) | ✅ | ✅ green |
| 01-02-T1 | 02 | 2 | TASK-04 | — | N/A | unit + smoke | `node --test` (toggleTask flips/twice/order/unknown id, label-wrapped checkbox) | ✅ | ✅ green |
| 01-02-T2 | 02 | 2 | TASK-04 | — | N/A | smoke | `node --test page.test.js` (focus returns to toggled checkbox, visible focus ring) | ✅ | ✅ green |
| all | 01, 02 | 1–2 | TEST-01 | — | N/A | unit | `node --test` (logic.js DOM-free, guarded module.exports; tests > 0, fail 0) | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `logic.test.js` — тесты для TASK-01..04, TEST-01
- [x] `page.test.js` — smoke-проверки разметки для PLAT-01, PLAT-02
- Установка фреймворка не нужна (встроенный `node:test`).

---

## Manual-Only Verifications

Открыть `index.html` двойным кликом (адрес `file://`), открыть консоль (F12).

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| M1 Загрузка страницы | PLAT-01, PLAT-02 | Нет браузерного инструмента, зависимости запрещены | Русские тексты без искажений, «Задач пока нет», курсор в поле, консоль пуста |
| M2 Добавление по Enter | TASK-01, TASK-03 | То же | «A» Enter, «B» Enter → порядок A, B; поле пустое, фокус в нём; страница не перезагрузилась |
| M3 Добавление кнопкой | TASK-01 | То же | «C» + клик «Добавить» → C в конце, фокус в поле |
| M4 Пустой ввод | TASK-02 | То же | Enter на пустом поле и на пробелах → ничего не добавлено, поле пустое |
| M5 Отметка выполнения | TASK-04 | То же | Клик по тексту и по чекбоксу → отмечается/снимается; зачёркнуто и серое; позиция не меняется |
| M6 Клавиатура | TASK-04 | То же | Tab до чекбокса, Space → переключается, фокус остаётся на том же чекбоксе |
| M7 Длинный текст и HTML | TASK-01 | То же | `<b>x</b>` виден буквально; длинное слово переносится; 320px без горизонтальной прокрутки |
| M8 Перезагрузка | — | То же | F5 → список пуст (так задумано) |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-12-24 (validate-phase): все требования покрыты автотестами; M1–M8 остаются ручными по замыслу

## Validation Audit 2026-12-24

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
