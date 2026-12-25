---
phase: 02-edit-and-delete-tasks
plan: 02
subsystem: ui
tags: [vanilla-js, dom, inline-editing, focus-management, accessibility, ime, node-test, tdd]

# Dependency graph
requires:
  - phase: 02-edit-and-delete-tasks
    provides: "Строка из чекбокса, span и «×» с data-id; делегированные обработчики на #task-list; DOM-заглушка setup(), fire(), setActive() (план 02-01)"
provides:
  - "editTask(state, id, text) в logic.js с защищённым экспортом"
  - "Редактор на месте: openEditor(id), closeEditor(save), поле input.task-edit"
  - "Правка двойным кликом и Enter на чекбоксе; сохранение по Enter и потере фокуса, отмена по Esc"
  - "Расширенная DOM-заглушка page.test.js: after(), remove(), style, setSelectionRange(), tasks()"
affects: [03 filters]

actuals:
  tokens: 5911
  tasks: 3
  commits: 6
plan_head_before: a0b6ac934d62ae84ddf9f0b949b0b2b0da5e5511
plan_head_after: 0a317e3ca2624578f5bf5c8830a73923c94cc053

tech-stack:
  added: []
  patterns:
    - "Редактор обновляет только свою строку и не вызывает render(), чтобы клик, которым пользователь ушёл из поля, попал в тот же узел"
    - "editing = null присваивается до изменений DOM: редактор закрывается ровно один раз"

key-files:
  created: []
  modified:
    - logic.js
    - index.html
    - style.css
    - logic.test.js
    - page.test.js

key-decisions:
  - "closeEditor не вызывает render(): узлы чекбоксов и других строк сохраняются (U-08)"
  - "blur проверяет, что поле принадлежит текущему редактору: запоздалый blur старого поля не закрывает новый"
  - "Повторный Enter (event.repeat) в поле правки игнорируется: удержание Enter на чекбоксе не закрывает только что открытый редактор (A-6)"

patterns-established:
  - "Blur в тестах подаётся прямо на поле: fire(field, 'blur'), потому что blur не всплывает"

requirements-completed: [TASK-06]

coverage:
  - id: D1
    description: "Чистая функция editTask: обрезка краёв, отклонение пустого, нестрокового и неизменённого текста, id, позиция и статус сохраняются, вход не мутируется"
    requirement: TASK-06
    verification:
      - kind: unit
        ref: "logic.test.js#editTask (9 тестов)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Двойной клик открывает поле правки с курсором в конце, Enter сохраняет текст в той же строке и возвращает фокус на чекбокс"
    requirement: TASK-06
    verification:
      - kind: unit
        ref: "page.test.js#double-clicking task text opens an editor with the caret at the end"
        status: pass
      - kind: unit
        ref: "page.test.js#Enter in the editor saves the trimmed text and focuses the checkbox"
        status: pass
      - kind: manual_procedural
        ref: "human-verify трассера (Task 1) в настоящем браузере, ответ пользователя approved"
        status: pass
    human_judgment: false
  - id: D3
    description: "Esc отменяет, потеря фокуса сохраняет один раз, пустая правка не сохраняется, открыт один редактор, клик при открытом редакторе не теряется"
    requirement: TASK-06
    verification:
      - kind: unit
        ref: "page.test.js#Escape cancels the edit and a later blur does not save it"
        status: pass
      - kind: unit
        ref: "page.test.js#blur saves the edit and leaves the focus where the user went"
        status: pass
      - kind: unit
        ref: "page.test.js#the editor closes only once when Enter is followed by a blur"
        status: pass
      - kind: unit
        ref: "page.test.js#an empty or whitespace-only edit keeps the original text"
        status: pass
      - kind: unit
        ref: "page.test.js#saving on blur keeps the other rows so the same click still toggles or deletes"
        status: pass
      - kind: unit
        ref: "page.test.js#only one editor is open at a time"
        status: pass
    human_judgment: true
    rationale: "Порядок mousedown, blur и click, blur при удалении поля и при переключении окна заглушка DOM не воспроизводит; human-check Task 2 ещё не выполнялся"
  - id: D4
    description: "Правка с клавиатуры через Enter на чекбоксе, игнор Enter и Esc при IME-композиции, выполненная задача после правки остаётся выполненной"
    requirement: TASK-06
    verification:
      - kind: unit
        ref: "page.test.js#Enter on a focused checkbox opens the editor and a held Enter does not"
        status: pass
      - kind: unit
        ref: "page.test.js#Enter and Escape during IME composition are ignored by the editor"
        status: pass
      - kind: unit
        ref: "page.test.js#a done task stays done after its text is edited"
        status: pass
      - kind: unit
        ref: "page.test.js#Space on a checkbox does not open the editor"
        status: pass
      - kind: unit
        ref: "page.test.js#double-clicking a checkbox or a delete button does not open the editor"
        status: pass
    human_judgment: true
    rationale: "Настоящие клавиатурные события, IME-композицию, кольцо фокуса и внешний вид проверяет человек; human-check Task 3 ещё не выполнялся"

duration: 38min
completed: 2026-12-24
status: complete
---

# Phase 2 Plan 02: Edit Tasks Summary

**Правка текста задачи на месте через чистую editTask: двойной клик или Enter на чекбоксе открывают поле, Enter и потеря фокуса сохраняют, Esc отменяет**

## Performance

- **Duration:** 38 min по часам, включая остановку на checkpoint
- **Started:** 2026-12-24T19:40:31Z
- **Completed:** 2026-12-24T20:18:49Z
- **Tasks:** 3
- **Files modified:** 5 (плюс `.planning/REQUIREMENTS.md`)

## Accomplishments

- Текст задачи можно исправить прямо в строке; статус и порядок задач не меняются.
- Пустая или пробельная правка молча оставляет исходный текст.
- Сохранение по потере фокуса обновляет только свою строку, поэтому клик по чекбоксу, «×» или «Добавить» выполняется с первого раза (проверено на заглушке DOM).
- Правка доступна без мыши; Enter и Esc во время IME-композиции не трогают правку.
- `node --test`: tests 73, pass 73, fail 0 (на старте плана было 49).

## Task Commits

1. **Task 1 (tracer): двойной клик, поле, Enter** - `3d04e6c` (test), `f53f10d` (feat)
2. **Task 2: Esc, потеря фокуса, один редактор** - `04de25d` (test), `361d03f` (feat)
3. **Task 3: клавиатура, IME, выполненные задачи** - `e12b259` (test), `0a317e3` (feat)

## Files Created/Modified

- `logic.js` - `editTask(state, id, text)` и её экспорт
- `index.html` - `editing`, `openEditor`, `closeEditor`, слушатели `dblclick` и `blur`, клавиши редактора и Enter на чекбоксе
- `style.css` - `.task-edit` и кольцо фокуса поля
- `logic.test.js` - 9 тестов `editTask`
- `page.test.js` - расширенная DOM-заглушка и 15 новых тестов

## TDD Gate Compliance

Все три задачи прошли RED → GREEN: `3d04e6c` → `f53f10d`, `04de25d` → `361d03f`, `e12b259` → `0a317e3`. Отдельного REFACTOR не было. Записи лежат в `.gsd/tdd-evidence/02-02/` (каталог в gitignore), поэтому их содержание повторено здесь.

**RED Task 1** (`red-task1.json`)

- command: `node --test --test-reporter=tap logic.test.js`, exitCode: 1
- targetTest: `editTask replaces the text of the task with the given id`, targetFile: `logic.test.js`
- expected: AssertionError «logic.js must export editTask»
- actual: ERR_ASSERTION с этим сообщением, `typeof editTask` равен `'undefined'`; tests 33, pass 24, fail 9
- verdict: `RED_EVIDENCE_OK` (`target_test_failed`)
- semanticAssessment: целевой тест выполнился и упал на запланированном assertion, потому что `logic.js` ещё не экспортировал `editTask`. Остальные 8 новых тестов падали по той же причине, 24 прежних проходили. Ошибок загрузки, синтаксиса и фикстур нет.
- Новые тесты страницы и CSS до реализации тоже падали: `page.test.js` tests 28, pass 24, fail 4.

**RED Task 2** (`red-task2.json`)

- command: `node --test --test-reporter=tap page.test.js`, exitCode: 1
- targetTest: `Escape cancels the edit and a later blur does not save it`, targetFile: `page.test.js`
- expected: AssertionError «Escape must close the editor»
- actual: ERR_ASSERTION с этим сообщением, поле осталось в строке; tests 35, pass 30, fail 5
- verdict: `RED_EVIDENCE_OK` (`target_test_failed`)
- semanticAssessment: редактор открылся, но Esc не обрабатывался, поэтому целевой тест упал на запланированном assertion. Ещё 4 новых теста падали из-за отсутствия слушателя `blur` и закрытия прежнего редактора. Два новых теста (одно закрытие после Enter и вывод правки как текста) прошли уже на RED: они проверяют отсутствие изменений и поведение Task 1. 28 прежних тестов проходили. Ошибок загрузки, синтаксиса и фикстур нет.

**RED Task 3** (`red-task3.json`)

- command: `node --test --test-reporter=tap page.test.js`, exitCode: 1
- targetTest: `Enter on a focused checkbox opens the editor and a held Enter does not`, targetFile: `page.test.js`
- expected: AssertionError на Enter по чекбоксу: редактора и `preventDefault` ещё нет
- actual: ERR_ASSERTION, `held.defaultPrevented` равен `false` вместо `true`; tests 40, pass 38, fail 2
- verdict: `RED_EVIDENCE_OK` (`target_test_failed`)
- semanticAssessment: целевой тест упал на первом запланированном assertion, потому что Enter на чекбоксе ещё не обрабатывался. Тест IME падал из-за отсутствия проверки `isComposing`. Три новых теста (Space, выполненная задача, двойной клик по чекбоксу и «×») прошли уже на RED: они проверяют отсутствие изменений и поведение Task 1 и 2. 35 прежних тестов проходили. Ошибок загрузки, синтаксиса и фикстур нет.

## Human Verification

- **Task 1 (human-verify трассера):** выполнено и пройдено. Пользователь проверил правку в настоящем браузере и ответил «approved»: двойной клик открывает поле; Enter сохраняет, фокус переходит на чекбокс; двойной клик по пустому месту строки открывает поле; длинный текст показан в одну строку, конец виден; в консоли нет ошибок. Проверка шла на коммите `f53f10d`; изменения Task 2 и Task 3 в редакторе покрыты тестами, но в браузере после них никто не проверял.
- **Task 2 (`<human-check>`):** ещё не выполнялся.
- **Task 3 (`<human-check>`, включая итоговую проверку фазы, пункт 5):** ещё не выполнялся.

По `human_verify_mode: end-of-phase` проверки Task 2 и Task 3 проводит верификатор в конце фазы.

## Decisions Made

См. `key-decisions`. В остальном план выполнен по CONTEXT и UI-SPEC.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] `tasks()` в `setup()` возвращает копию state**
- **Found during:** Task 1 (RED)
- **Issue:** по плану `tasks()` возвращает результат `vm.runInContext('listTasks(state)', context)` напрямую. Строгий `deepEqual` сравнивает прототипы, а у объектов из другого vm-контекста они другие, поэтому сравнение с литералом не прошло бы.
- **Fix:** `tasks()` копирует массив и задачи в контекст теста; по той же причине `options` фокуса копируется перед сравнением.
- **Files modified:** `page.test.js`
- **Committed in:** `3d04e6c`

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** только тестовый хелпер; объём не изменился.

## Issues Encountered

- После Task 1 выполнение остановлено на tracer feedback gate (#3299), потому что в `<verify>` трассера есть `<human-check>`. Пользователь ответил «approved».

## Known Stubs

Нет.

## User Setup Required

None - внешних сервисов нет.

## Next Phase Readiness

- Оба плана Фазы 2 выполнены; фазе нужны верификация и отложенные ручные проверки.
- **Для фильтров (Фаза 3):** `render()` пересоздаёт строки и сам редактор не закрывает. Клик или Tab к другому элементу сначала снимают фокус с поля и сохраняют правку. Вызов `render()` действием, которое не переносит фокус (например, активация вспомогательной технологией), не проверялся.
- Не проверено: Firefox и Safari (A-4).
- `STATE.md` и `ROADMAP.md` не менялись: их обновляет оркестратор.

## Self-Check: PASSED

Коммиты `3d04e6c`, `f53f10d`, `04de25d`, `361d03f`, `e12b259`, `0a317e3` есть в истории HEAD. Пять изменённых файлов и три RED-записи есть на диске. Все 15 новых тестов страницы и 9 тестов `editTask` есть в выводе `node --test` и проходят.

---
*Phase: 02-edit-and-delete-tasks*
*Completed: 2026-12-24*
