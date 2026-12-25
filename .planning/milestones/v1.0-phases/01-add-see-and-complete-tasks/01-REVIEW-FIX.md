---
phase: 01-add-see-and-complete-tasks
fixed_at: 2026-12-24T16:36:08Z
review_path: D:/Work/gsd-sandbox/.planning/phases/01-add-see-and-complete-tasks/01-REVIEW.md
iteration: 2
findings_in_scope: 3
fixed: 3
skipped: 0
status: all_fixed
---

# Phase 1: Code Review Fix Report

**Fixed at:** 2026-12-24T16:36:08Z
**Source review:** D:/Work/gsd-sandbox/.planning/phases/01-add-see-and-complete-tasks/01-REVIEW.md
**Iteration:** 2

**Summary:**
- Findings in scope: 3
- Fixed: 3 (из них WR-01 и WR-02 требуют проверки человеком)
- Skipped: 0

`IN-01` не входит в `fix_scope: critical_warning`, не исправлялась и остаётся в `01-REVIEW.md`.

## Fixed Issues

### WR-01: Обработчик `mouseup` переносит фокус на чекбокс без клика по задаче

**Status:** fixed: requires human verification
**Files modified:** `index.html`, `page.test.js`
**Commit:** 631a1a2
**Applied fix:** `mouseup` заменён на `click`, клики по самому чекбоксу пропускаются. В `page.test.js` убран запрет `addEventListener('click'`, тест на мышь переписан: проверяет, что `click` по строке фокусирует чекбокс без прокрутки и без переключения, клик по чекбоксу пропускается, а обработчика `mouseup` нет.

### WR-02: После клика мышью клавиатурное переключение идёт без кольца фокуса

**Status:** fixed: requires human verification
**Files modified:** `index.html`, `page.test.js`
**Commit:** 24a2c64
**Applied fix:** Добавлен флаг `byKeyboard`: `keydown` в списке включает его, `mousedown` выключает; обработчик `change` берёт `byKeyboard || event.target.matches(':focus-visible')`. Добавлен тест на последовательность мышь, клавиатура, мышь; до исправления он падал.

### WR-03: Тесты не защищают выбор задачи и восстановление фокуса

**Files modified:** `page.test.js`
**Commit:** ed96da4
**Applied fix:** Добавлен тест из ревью с двумя задачами, в тест на клик добавлена проверка `focusVisible === false`. На временных копиях повторены пять мутаций из ревью и ещё пять для нового кода (пропуск клика по чекбоксу, оба обработчика флага, сам флаг, замена `click` на `mouseup`): каждая роняет набор.

## Remaining Notes

- Выделение текста мышью внутри строки задачи не переключает её, но переносит фокус на её чекбокс (без кольца), и следующий Space переключит эту задачу. До `b0f2139` фокус уходил на `body`. Так было и после итерации 1; в таблице ревью этот случай не описан и здесь не исправлялся. Возможное исправление: в обработчике `click` ничего не делать, если `getSelection().isCollapsed` равно `false`.
- Firefox, Safari и касание на телефоне не проверялись. Если браузер не поддерживает опцию `focusVisible`, после клика мышью может появиться кольцо фокуса.

## Iteration History

**Iteration 1** (2026-12-24T16:29:09Z): 3 находки, 3 исправлены, 0 пропущено. Полный отчёт: `01-REVIEW-FIX.iter1.md`.

| ID | Что исправлено | Commit |
|---|---|---|
| WR-01 | Поведенческий тест, выполняющий inline-скрипт | f4b04c7 |
| WR-02 | `listTasks` возвращает копии задач | d67195a |
| WR-03 | Клик по строке задачи не сдвигает прокрутку (внесло регрессии, исправленные в WR-01 и WR-02 этой итерации) | b0f2139 |

## Verification

Все проверки выполнены в основном рабочем каталоге (`D:/Work/gsd-sandbox`, ветка `gsd-test`): `workflow.use_worktrees` равно `false`, отдельный worktree не создавался.

- `node --test` после каждого исправления: fail 0. Итог: 33 теста, 33 pass.
- Headless Edge 159, события мыши и клавиатуры через CDP, временные копии вне репозитория. Сравнивались `d67195a` (до итерации 1), `b0f2139` и текущий `HEAD`:
  - Прокрутка: клик по строке, у которой чекбокс за краем окна (снизу, сверху, перенесённая на несколько строк задача), не меняет `scrollY` на `HEAD`; на `d67195a` страница прыгала (например, 993 -> 673).
  - Клик по тексту задачи переключает её (D-14), фокус остаётся на переключённом чекбоксе.
  - Кольцо фокуса: после клика мышью нет, после Space есть, переход по Tab показывает кольцо.
  - Перетаскивание из поля ввода на строку, правый и средний клик: фокус ведёт себя как на `d67195a`.

---

_Fixed: 2026-12-24T16:36:08Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 2_
