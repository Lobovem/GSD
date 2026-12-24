---
phase: 02-edit-and-delete-tasks
plan: 01
subsystem: ui
tags: [vanilla-js, dom, focus-management, accessibility, node-test, tdd]

# Dependency graph
requires:
  - phase: 01-add-see-and-complete-tasks
    provides: "createState, addTask, listTasks, toggleTask; render() по state; флаг byKeyboard и возврат фокуса по data-id"
provides:
  - "deleteTask(state, id) в logic.js с защищённым экспортом"
  - "Строка задачи без метки: чекбокс, span#task-text-{id}, button.task-delete"
  - "Фокус после удаления с клавиатуры или вспомогательной технологией (D-19), игнор автоповтора Enter и второго клика двойного клика"
  - "DOM-заглушка page.test.js: setup(), fire(), setActive(), document.activeElement"
affects: [02-02 edit tasks, 03 filters]

actuals:
  tokens: 6540
  tasks: 2
  commits: 4
plan_head_before: c6b84a0a144a1842564d01c49321959159ade7b2
plan_head_after: ed577005e1f02c6f399ea41b4783385ff733ad4e

tech-stack:
  added: []
  patterns:
    - "Делегированный click на #task-list: id из data-id, затем чистая функция, затем render()"
    - "Способ активации кнопки определяется по event.pointerType, запасной путь — event.detail"

key-files:
  created: []
  modified:
    - logic.js
    - index.html
    - style.css
    - logic.test.js
    - page.test.js

key-decisions:
  - "Указатель отличается от клавиатуры и вспомогательной технологии по pointerType, а не по activeElement: клик мышью в Chromium тоже фокусирует кнопку"
  - "Второй клик двойного клика по «×» (detail больше 1) игнорируется (A-1)"
  - "Коммиты в ветку по умолчанию gsd-test разрешены пользователем (вариант A): git.allow_default_branch_commits в .planning/config.json"

patterns-established:
  - "Тесты страницы подают события через fire() на заглушке из setup(), а не вызывают обработчики напрямую"
  - "Фокус в тестах проверяется по новой записи журнала: старая запись от add() не должна засчитываться"

requirements-completed: [TASK-05]

coverage:
  - id: D1
    description: "Чистая функция deleteTask: порядок и статус остальных сохраняются, id не переиспользуются, вход не мутируется"
    requirement: TASK-05
    verification:
      - kind: unit
        ref: "logic.test.js#deleteTask (8 тестов)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Строка из чекбокса, текста и «×»; клик мышью по «×» удаляет задачу; одиночный клик по тексту ничего не делает"
    requirement: TASK-05
    verification:
      - kind: unit
        ref: "page.test.js#clicking the delete button removes only that task"
        status: pass
      - kind: unit
        ref: "page.test.js#a single click on task text neither toggles nor focuses the checkbox"
        status: pass
      - kind: unit
        ref: "page.test.js#each row names its delete button after the task"
        status: pass
      - kind: manual_procedural
        ref: "human-verify трассера (Task 1) в настоящем браузере, ответ пользователя approved"
        status: pass
    human_judgment: false
  - id: D3
    description: "Фокус после удаления с клавиатуры или вспомогательной технологией, удаление мышью фокус не переносит, один жест удаляет одну задачу"
    requirement: TASK-05
    verification:
      - kind: unit
        ref: "page.test.js#keyboard delete focuses the next delete button, then the previous one, then the new-task field"
        status: pass
      - kind: unit
        ref: "page.test.js#a non-pointer activation of a focused delete button keeps the focus off the body"
        status: pass
      - kind: unit
        ref: "page.test.js#mouse delete leaves the focus alone until the list is empty"
        status: pass
      - kind: unit
        ref: "page.test.js#without pointerType a delete click falls back to event.detail"
        status: pass
      - kind: unit
        ref: "page.test.js#a held Enter on a delete button is ignored"
        status: pass
      - kind: unit
        ref: "page.test.js#the second click of a double click on a delete button is ignored"
        status: pass
    human_judgment: true
    rationale: "Настоящие клавиатурные события, автоповтор, pointerType активации скринридером и кольцо фокуса заглушка DOM не воспроизводит; human-check Task 2 ещё не выполнялся"

duration: 6min
completed: 2026-12-24
status: complete
---

# Phase 2 Plan 01: Delete Tasks Summary

**Удаление задачи кнопкой «×» через чистую deleteTask, строка без метки и сохранение фокуса при удалении с клавиатуры или вспомогательной технологией**

## Performance

- **Duration:** 6 min по часам, включая две остановки на checkpoint
- **Started:** 2026-12-24T19:32:30Z
- **Completed:** 2026-12-24T19:38:45Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments

- Любую задачу можно удалить кнопкой «×»: она сразу исчезает, остальные сохраняют порядок и статус.
- Строка задачи перестала быть меткой (D-15); обработчик click, фокусировавший чекбокс при клике по строке, удалён (D-16).
- После удаления с клавиатуры или вспомогательной технологией фокус переходит на «×» следующей строки, иначе предыдущей; из опустевшего списка — в поле «Новая задача».
- `node --test`: tests 49, pass 49, fail 0 (на старте было 33).

## Task Commits

1. **Task 1 (tracer): сквозной путь удаления** - `65bfcb0` (test), `191a6dc` (feat)
2. **Task 2: фокус и один жест — одна задача** - `595e707` (test), `ed57700` (feat)

Коммит `c6b84a0` (настройка config, сделан оркестратором) в список коммитов плана не входит. Поэтому `plan_head_before` равен `c6b84a0`, а не стартовому `f14a22c`: от `f14a22c` счётчик дал бы 5, а не 4.

## Files Created/Modified

- `logic.js` - `deleteTask(state, id)` и её экспорт
- `index.html` - новая разметка строки, обработчики click и keydown для удаления
- `style.css` - стили строки перенесены на `.tasks li`, добавлены `.task-delete` и кольцо фокуса
- `logic.test.js` - 8 тестов `deleteTask`
- `page.test.js` - новая DOM-заглушка, тесты разметки, удаления и фокуса

## TDD Gate Compliance

Обе задачи прошли RED → GREEN: `test(02-01)` `65bfcb0` → `feat(02-01)` `191a6dc`, затем `test(02-01)` `595e707` → `feat(02-01)` `ed57700`. Отдельного REFACTOR не было. Записи лежат в `.gsd/tdd-evidence/02-01/` (каталог в gitignore), поэтому их содержание повторено здесь.

**RED Task 1** (`red-task1.json`)

- command: `node --test --test-reporter=tap logic.test.js`, exitCode: 1
- targetTest: `deleteTask removes only the task with the given id`, targetFile: `logic.test.js`
- expected: AssertionError «logic.js must export deleteTask»
- actual: ERR_ASSERTION, `typeof deleteTask` равен `'undefined'`; tests 24, pass 16, fail 8
- verdict: `RED_EVIDENCE_OK` (`target_test_failed`)
- semanticAssessment: целевой тест выполнился и упал на запланированном assertion, потому что `logic.js` ещё не экспортировал `deleteTask`. Остальные 7 новых тестов падали с TypeError по той же причине, 16 старых проходили. Ошибок загрузки, синтаксиса и фикстур нет.

**RED Task 2** (`red-task2.json`)

- command: `node --test --test-reporter=tap page.test.js`, exitCode: 1
- targetTest: `keyboard delete focuses the next delete button, then the previous one, then the new-task field`, targetFile: `page.test.js`
- expected: AssertionError «focus must move to the delete button of row 1»
- actual: ERR_ASSERTION с этим сообщением, обработчик фокус не переносил; tests 25, pass 19, fail 6
- verdict: `RED_EVIDENCE_OK` (`target_test_failed`)
- semanticAssessment: задача уже удалялась (предыдущая проверка текста прошла), тест упал на проверке журнала фокуса. Остальные 5 новых тестов падали на своих assertion из-за отсутствия переноса фокуса и защит, 19 прежних проходили. Ошибок загрузки, синтаксиса и фикстур нет.

## Human Verification

- **Task 1 (human-verify трассера):** выполнено и пройдено. Пользователь проверил удаление мышью в настоящем браузере и ответил «approved»: все ожидаемые результаты подтверждены. Проверка шла на коммите `191a6dc`; изменения Task 2 в обработчике click покрыты тестами.
- **Task 2 (`<human-check>`):** ещё не выполнялся. По `human_verify_mode: end-of-phase` его проводит верификатор в конце фазы.

## Decisions Made

См. `key-decisions`. В остальном план выполнен по CONTEXT и UI-SPEC.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Тест удаления мышью проходил по неверной причине**
- **Found during:** Task 2 (RED)
- **Issue:** проверка «фокус в поле «Новая задача»» засчитывала старую запись журнала от `input.focus()` из `add()` и проходила без реализации.
- **Fix:** добавлено требование новой записи журнала (`logged + 1`); RED-запись снята заново.
- **Files modified:** `page.test.js`
- **Verification:** на RED тест упал, после GREEN проходит.
- **Committed in:** `595e707`

---

**Total deviations:** 1 auto-fixed (1 bug в тесте)
**Impact on plan:** тест стал проверять то, что заявлено в behavior; объём не изменился.

## Issues Encountered

- Перед первым коммитом сработала защита ветки по умолчанию (#3819): `gsd-test` указана в `origin/HEAD`. Выполнение остановлено, пользователь выбрал вариант A, оркестратор добавил `git.allow_default_branch_commits: true` (`c6b84a0`). Защита ветки по умолчанию в этом проекте теперь отключена и для следующих запусков GSD.
- После Task 1 выполнение остановлено на tracer feedback gate (#3299), потому что в `<verify>` трассера есть `<human-check>`.

## Known Stubs

Нет.

## User Setup Required

None - внешних сервисов нет.

## Next Phase Readiness

- **01-UAT:** пункты 3 и 5 в `01-UAT.md` устарели из-за D-15: клик по тексту больше не переключает задачу, и клика по строке, фокусирующего чекбокс, нет. Поведение кольца фокуса после клика по самому чекбоксу и Space сохраняется. Файл `01-UAT.md` не изменялся.
- **Для 02-02:** второй слушатель `keydown` на `#task-list` расширяется клавишами редактора; слушатель `byKeyboard` не менялся; в `page.test.js` есть `setup()`, `fire()` и `setActive()`.
- Не проверено: `pointerType` при активации скринридером (A-3), Firefox и Safari (A-4).
- `STATE.md` и `ROADMAP.md` не менялись: их обновляет оркестратор.

## Self-Check: PASSED

Коммиты `65bfcb0`, `191a6dc`, `595e707`, `ed57700` есть в истории HEAD. Пять изменённых файлов и обе RED-записи есть на диске.

---
*Phase: 02-edit-and-delete-tasks*
*Completed: 2026-12-24*
