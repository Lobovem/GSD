---
phase: 02-edit-and-delete-tasks
fixed_at: 2026-12-24T20:27:13Z
review_path: D:/Work/gsd-sandbox/.planning/phases/02-edit-and-delete-tasks/02-REVIEW.md
iteration: 1
findings_in_scope: 5
fixed: 5
skipped: 0
status: all_fixed
---

# Phase 2: Code Review Fix Report

**Fixed at:** 2026-12-24T20:27:13Z
**Source review:** D:/Work/gsd-sandbox/.planning/phases/02-edit-and-delete-tasks/02-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 5
- Fixed: 5
- Skipped: 0

WR-05 имеет категорию `necessity`, и при `fix_scope: critical_warning` такие находки по умолчанию не входят в объём. Она включена по прямому указанию оркестратора: удалять проверки, только если они заведомо мёртвые и тесты остаются зелёными. IN-01 и IN-02 вне объёма и остаются в REVIEW.md.

## Fixed Issues

Статус `fixed: requires human verification` означает, что тесты проходят, но поведение в настоящем браузере после исправления не проверялось.

### WR-01: `render()` при открытом редакторе оставляет на экране старый текст

**Status:** fixed: requires human verification
**Files modified:** `index.html`, `page.test.js`
**Commit:** 9ab1b5e
**Applied fix:** `render()` сначала вызывает `closeEditor(true)` и только потом читает state. `replaceChildren()` в DOM-заглушке теперь посылает `blur`, если удаляется элемент с фокусом.

Дополнение к предложению ревью. С одним лишь этим вызовом `click()` по скрытой кнопке «×» редактируемой строки приводил к `TypeError` внутри `render()`: задача уже удалена, и `closeEditor()` не находит её в state. В заглушке это воспроизведено тестом. До исправления то же исключение возникало в обработчике `blur`. Поэтому в `closeEditor()` добавлен выход `if (!saved) return;`.

**Тесты до исправления (падали оба):**
- `an action that leaves the focus in the editor still shows the saved text`: в state `'a'` вместо `'NEW'`;
- `deleting the edited task through its hidden button removes its row`: `TypeError`; продолжал падать и с одним `closeEditor(true)` в `render()`.

Как и отмечено в ревью, при удалении таким способом фокус по-прежнему оказывается в `body`.

### WR-02: удержание Enter на последней «×» добавляет черновик из поля «Новая задача»

**Status:** fixed: requires human verification
**Files modified:** `index.html`, `page.test.js`
**Commit:** 08b7797
**Applied fix:** обработчик `keydown` на поле «Новая задача» вызывает `preventDefault()` для повторного Enter.
**Тесты до исправления (падали оба):** `a held Enter that moved the focus to the new-task field does not add the draft`, `the new-task field blocks only a repeated Enter`. Отправку формы по Enter тест моделирует сам: заглушка этого не умеет.

### WR-03: проверка только `isComposing` не покрывает IME в Safari (U-07)

**Status:** fixed: requires human verification
**Files modified:** `index.html`, `page.test.js`
**Commit:** b3374f0
**Applied fix:** редактор игнорирует клавиши при `event.isComposing || event.keyCode === 229`. В тест IME добавлен вариант `{ isComposing: false, keyCode: 229 }`; до исправления тест на нём падал. В Safari исправление не проверялось (допущение A-4).

### WR-04: DOM-заглушка не посылает `blur` при удалении поля, и тесты не ловят отмену Esc

**Status:** fixed
**Files modified:** `page.test.js`
**Commit:** 0b674f1
**Applied fix:** `remove()` в заглушке посылает `blur`, если удаляется элемент с фокусом, и учитывает, что обработчик мог уже удалить узел. Общий помощник `blurIfRemoved()` появился в коммите WR-01.
**Проверка:** на временной копии `editing = null` перенесён после `field.remove()`. Со старой заглушкой `page.test.js` проходил 44 из 44, с новой падает `Escape cancels the edit and a later blur does not save it`.

### WR-05: Impossible-state guard: проверки существования строки и задачи, которая всегда есть

**Status:** fixed: requires human verification
**Files modified:** `index.html`
**Commit:** 161594c
**Applied fix:** удалены `if (!span || !task) return;`, `if (index === -1) return;` и `?.` перед `.focus` на кнопке удаления следующей строки.

Почему проверки мёртвые: строки строит только `render()` из state; после добавления, удаления и переключения он вызывается сразу, а `editTask` не меняет набор id. События от узлов, убранных из списка, до `#task-list` не доходят.

Не тронуто: такой же `?.focus` на чекбоксе в обработчике `change` (в находке не назван, и `page.test.js` сверяет эту строку дословно). Новый выход `if (!saved) return;` из WR-01 не мёртвый: его покрывает тест.

## Verification

- Проверки выполнялись в основном рабочем каталоге `D:/Work/gsd-sandbox`, ветка `gsd-test` (`workflow.use_worktrees: false`, worktree не создавался).
- `node --test` после всех исправлений: 77 тестов, 77 pass, 0 fail (до исправлений было 73).
- Синтаксис inline-скрипта и `page.test.js` проверен через `node --check`.
- Браузерные проверки не проводились.

Что проверить вручную:
- WR-01: открыть редактор, изменить текст и выполнить в консоли `.click()` по «×» другой строки: на экране должен быть новый текст.
- WR-02: при непустом черновике удерживать Enter на «×» единственной задачи: черновик остаётся в поле.
- WR-03: в Safari с IME подтвердить и отменить композицию в поле правки: редактор остаётся открытым.
- WR-05: двойной клик по тексту, Enter на чекбоксе и удаление с клавиатуры работают без ошибок в консоли.

---

_Fixed: 2026-12-24T20:27:13Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
