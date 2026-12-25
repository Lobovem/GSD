---
phase: "3"
slug: "filter-the-list"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-25"
---

# Phase 3 — Validation Strategy

> Контракт проверки фазы восстановлен после выполнения (State B: RESEARCH.md для фазы не создавался, исследование отключено). Источники: PLAN, SUMMARY и фактический набор тестов.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Встроенные в Node `node:test` и `node:assert`, без зависимостей |
| **Config file** | нет: `node --test` сам находит `logic.test.js` и `page.test.js` в корне |
| **Quick run command** | `node --test` |
| **Full suite command** | `node --test` |
| **Estimated runtime** | ~2 seconds |

---

## Sampling Rate

- **After every task commit:** запуск `node --test`
- **After every plan wave:** запуск `node --test`
- **Before `/gsd-verify-work`:** весь набор зелёный (100/100 после плана 03-01)
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 03-01-01 | 01 | 1 | FILT-01, FILT-02 | T-03-02, T-03-04 | `filterTasks` чистая, возвращает копии; ровно одна кнопка с `aria-pressed="true"`; фильтр не попадает в адрес и хранилища | unit + page (node:vm) | `node --test` (`filterTasks …` ×7, `index.html renders a filter group of three buttons`, `switching filters shows only matching tasks and presses one button`) | ✅ | ✅ green |
| 03-01-02 | 01 | 1 | FILT-01, FILT-03 | T-03-01, T-03-02 | фиксированные тексты пустого вида через textContent; видимые строки всегда равны отфильтрованным задачам; открытая правка сохраняется перед сменой фильтра | page (node:vm) + static CSS | `node --test` (`the empty view names the filter when no task matches`, `the filter group hides with the last task and keeps the chosen filter`, `every action keeps the visible rows equal to the filtered tasks`, `switching the filter or hiding the edited row saves the open edit first`, `pressing the pressed filter keeps the view`, `style.css keeps the filter buttons on one line from 320px`) | ✅ | ✅ green |
| 03-01-03 | 01 | 1 | FILT-03 | T-03-03 | фокус не теряется, когда строка уходит из вида; двойной клик по чекбоксу под фильтром переключает одну задачу | page (node:vm) | `node --test` (`keyboard toggle that hides a row focuses the next checkbox, then the previous one, then the pressed filter`, `keyboard delete under a filter moves the focus along visible rows, then to the pressed filter`, `the second click of a double click on a checkbox under a filter is ignored`, `a toggle with no click before it counts as a non-pointer toggle`) | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Существующая инфраструктура покрывает все требования фазы.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Вид кнопок фильтра, наведение, кольцо фокуса, порядок Tab | FILT-01, FILT-02 | Нужны реальная вёрстка и фокус браузера | Пользователь проверил 2026-12-25 (tracer 03-01, approved) |
| Тексты пустого вида, добавление в «Выполненных», 320px и увеличенный шрифт | FILT-01, FILT-03 | Нужны реальная ширина и метрики шрифта | Итоговая ручная проверка фазы |
| Фокус после ухода строки из вида, двойной клик по чекбоксу под фильтром | FILT-03 | Нужны настоящие события мыши и клавиатуры | Итоговая ручная проверка фазы |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-25

## Validation Audit 2026-12-25

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |

Все требования FILT-01..03 покрыты автоматическими тестами (`node --test`: 100/100). Пробелов, которые требовали бы новых тестов, нет. Замечание ревью IN-01 (шаг удаления под «Выполненными» в тесте инварианта иногда не выполняется) не создаёт пробела: удаление под фильтром отдельно покрыто тестом `keyboard delete under a filter …`.
