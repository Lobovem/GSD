---
phase: 01-add-see-and-complete-tasks
plan: 02
subsystem: ui
tags: [vanilla-js, html, css, node-test, tdd, accessibility, file-protocol]

requires:
  - phase: 01-add-see-and-complete-tasks (план 01-01)
    provides: "createState, addTask, listTasks, связка state -> render() в index.html, тестовая обвязка node --test"
provides:
  - "toggleTask(state, id) в logic.js и защищённый экспорт четырёх функций"
  - "Строка задачи label > checkbox + span: отметка чекбоксом, кликом по тексту и клавишей Space"
  - "Восстановление фокуса по id задачи и кольцо :focus-visible на поле, кнопке и чекбоксе"
affects: ["Phase 2: Edit and Delete Tasks", "Phase 3: Filter the List"]

actuals:
  tokens: 1933
  tasks: 2
  commits: 3
plan_head_before: 6defaeac5536c6e0ce753500aeb4ac9dfb18c1cc
plan_head_after: 004461c9129ca2aa7c09aa2d7abd3d20fa721ee7

tech-stack:
  added: []
  patterns:
    - "Делегирование события change на ul#task-list вместо обработчиков на каждой строке"
    - "После перерисовки фокус возвращается по data-id, а не по индексу"

key-files:
  created: []
  modified:
    - logic.js
    - index.html
    - style.css
    - logic.test.js
    - page.test.js

key-decisions:
  - "toggleTask с неизвестным id возвращает тот же объект state (допущение A-1)"
  - "Строковые стили перенесены с li на label, чтобы кликабельной была вся строка"

patterns-established:
  - "Операция над задачей: чистая функция в logic.js, затем render() и возврат фокуса по id"

requirements-completed: [TASK-04, TASK-03, TEST-01]

coverage:
  - id: D1
    description: "toggleTask меняет done только у задачи с данным id, не мутирует вход, сохраняет порядок, для неизвестного id возвращает тот же state"
    requirement: "TASK-04"
    verification:
      - kind: unit
        ref: "logic.test.js#toggleTask flips done only for the task with the given id"
        status: pass
      - kind: unit
        ref: "logic.test.js#toggleTask does not mutate the input state"
        status: pass
      - kind: unit
        ref: "logic.test.js#toggleTask twice restores the task to active"
        status: pass
      - kind: unit
        ref: "logic.test.js#toggleTask keeps insertion order"
        status: pass
      - kind: unit
        ref: "logic.test.js#toggleTask with an unknown id returns the same state"
        status: pass
    human_judgment: false
  - id: D2
    description: "Отметка чекбоксом и кликом по тексту: выполненная задача зачёркнута, серая и остаётся на месте; hover строки"
    requirement: "TASK-04"
    verification:
      - kind: integration
        ref: "page.test.js#index.html renders each task as a label-wrapped checkbox"
        status: pass
      - kind: automated_ui
        ref: "разовый прогон headless Chrome 159 по file:// через DevTools Protocol (скрипт вне репозитория)"
        status: pass
    human_judgment: true
    rationale: "Внешний вид проверяет человек по human-check Task 1 (M5); прогон в headless-браузере его не заменяет"
  - id: D3
    description: "Клавиатура: порядок Tab, Space переключает, фокус остаётся на том же чекбоксе, кольцо фокуса видно"
    requirement: "TASK-04"
    verification:
      - kind: integration
        ref: "page.test.js#focus returns to the toggled checkbox after re-render"
        status: pass
      - kind: integration
        ref: "page.test.js#style.css draws a visible focus ring"
        status: pass
      - kind: automated_ui
        ref: "разовый прогон headless Chrome 159 по file:// через DevTools Protocol (скрипт вне репозитория)"
        status: pass
    human_judgment: true
    rationale: "Отображение кольца фокуса проверяет человек по human-check Task 2 (M6)"
  - id: D4
    description: "Длинный текст и HTML-подобный ввод, ширина 320px, очистка после перезагрузки"
    verification:
      - kind: automated_ui
        ref: "разовый прогон headless Chrome 159 по file:// через DevTools Protocol (скрипт вне репозитория)"
        status: pass
    human_judgment: true
    rationale: "Шаги M7 и M8 из human-check Task 2 входят в пакет проверки в конце фазы"

duration: 2min
completed: 2026-12-24
status: complete
---

# Phase 1 Plan 02: Add, See and Complete Tasks Summary

**Задачу можно отметить выполненной чекбоксом, кликом по тексту или клавишей Space: она зачёркивается и остаётся на месте, фокус не теряется при перерисовке**

## Performance

- **Duration:** 2 min
- **Started:** 2026-12-24T16:17:41Z
- **Completed:** 2026-12-24T16:19:27Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments

- `toggleTask` в `logic.js`: чистая функция, покрыта пятью тестами
- Каждая строка списка состоит из `label` с чекбоксом и текстом; выполненная задача зачёркнута и приглушена
- После переключения фокус возвращается на тот же чекбокс; у поля, кнопки и чекбокса есть кольцо `:focus-visible`
- `node --test`: tests 29, pass 29, fail 0

## Task Commits

1. **Task 1: отметка выполнения** - `6f26d74` (test), `3eb92b4` (feat)
2. **Task 2: клавиатура и кольцо фокуса** - `004461c` (feat)

## Files Created/Modified

- `logic.js` - `toggleTask` и расширенный `module.exports`
- `index.html` - строка `label > checkbox + span`, обработчик `change`, возврат фокуса
- `style.css` - строка-label, чекбокс 16px, зачёркивание, hover, кольцо фокуса
- `logic.test.js` - пять тестов `toggleTask`
- `page.test.js` - три новые статические проверки, `toggleTask` в списке запрещённых к переобъявлению имён

## Decisions Made

- `toggleTask` с неизвестным id возвращает тот же объект `state` (A-1).
- Отступы и минимальная высота строки перенесены с `li` на `label`, поэтому клик работает по всей строке.

## Human Verification

Не выполнялась. По режиму `end-of-phase` шаги из human-check обеих задач (M5-M8 и ширина 320px) входят в общий пакет проверки в конце фазы вместе с M4 из плана 01-01.

Дополнительно страница один раз прогнана в headless Chrome 159 по file://. Наблюдалось:
- без задач чекбоксов нет; клик по тексту B отмечает задачу, клик по чекбоксу снимает отметку, порядок не меняется;
- порядок Tab: поле, кнопка, чекбоксы сверху вниз, кольцо 2px `#2563EB` с offset 4px; после клика мышью кольца нет;
- Space переключает задачу, фокус и кольцо остаются на том же чекбоксе;
- при 320px нет горизонтальной прокрутки, кнопка не переносится, чекбокс 16×16px у первой строки, `<b>x</b>` виден буквально;
- после перезагрузки список пуст; ошибок в консоли нет.

## TDD Gate Compliance

Task 1 прошла последовательность RED -> GREEN; REFACTOR не понадобился. Task 2 по плану без RED-гейта (glue и стили): тесты написаны до реализации и падали (pass 27, fail 2), но отдельного `test`-коммита нет.

| Task | RED commit | GREEN commit | Verdict |
|------|------------|--------------|---------|
| 1 | `6f26d74` | `3eb92b4` | RED_EVIDENCE_OK |

**RED, Task 1** (запись в игнорируемом `.gsd/tdd-evidence/01-02/`)
- Command: `node --test --test-reporter=tap logic.test.js` (exit 1; tests 16, pass 11, fail 5)
- Target: `toggleTask flips done only for the task with the given id` (`logic.test.js`)
- semanticAssessment: target выполнился и упал на плановой проверке `AssertionError` (`logic.js must export toggleTask`). Остальные 4 новых теста упали с `TypeError` по той же причине, 11 прежних прошли. Ошибок загрузки, синтаксиса и фикстур нет.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Assertion на экспорт в target-тесте**
- **Found during:** Task 1 (RED)
- **Issue:** без экспорта тест упал бы с `TypeError`, а не на assertion, как требует контракт RED в `tdd.md`
- **Fix:** первой строкой target-теста добавлен `assert.strictEqual(typeof toggleTask, 'function', ...)`
- **Files modified:** `logic.test.js`
- **Verification:** `gsd_run check tdd-red-evidence` вернул RED_EVIDENCE_OK
- **Committed in:** `6f26d74`

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** объём не расширен.

## Issues Encountered

`jq` в системе не установлен: JSON-ответы команд обновления ROADMAP и требований разобраны через `node` с теми же условиями остановки.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Планы фазы 1 выполнены; впереди проверка фазы и ручной пакет M4-M8.
- Для Фазы 2: двойной клик по тексту дважды переключает чекбокс (D-14 против TASK-06), решить при обсуждении.
- Firefox и Safari не проверялись (A-4).

---
*Phase: 01-add-see-and-complete-tasks*
*Completed: 2026-12-24*

## Self-Check: PASSED

Файлы: logic.js, index.html, style.css, logic.test.js, page.test.js - FOUND. Коммиты: 6f26d74, 3eb92b4, 004461c - FOUND. `node --test`: tests 29, pass 29, fail 0.
