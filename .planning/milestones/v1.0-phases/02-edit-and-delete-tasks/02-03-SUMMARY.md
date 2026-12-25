---
phase: 02-edit-and-delete-tasks
plan: 03
subsystem: ui
tags: [vanilla-js, dom, focus-management, accessibility, node-test, tdd, gap-closure]

# Dependency graph
requires:
  - phase: 02-edit-and-delete-tasks
    provides: "План 02-01: обработчик click удаления на #task-list, DOM-заглушка setup() и fire() в page.test.js"
provides:
  - "Слушатель mousedown на #task-list, отменяющий фокус по второму и следующим нажатиям двойного клика по «×» (G-02-1)"
  - "Хелперы mouseDown, clickWithMouse, pressOnFocus и метод active() в page.test.js"
affects: [повторная верификация фазы 2, 03 filters]

actuals:
  tokens: 988
  tasks: 1
  commits: 2
plan_head_before: 04998aa813caf94f5bfefe0a815ffb12e356ef62
plan_head_after: 038188f6b44b13668004a80a016fd2d42dfabb18

tech-stack:
  added: []
  patterns:
    - "Действия браузера по умолчанию, от которых зависит поведение, тесты моделируют хелпером поверх fire()"

key-files:
  created: []
  modified:
    - index.html
    - page.test.js

key-decisions:
  - "Фокус отменяется в отдельном слушателе mousedown (event.detail > 1 на .task-delete); слушатель флага byKeyboard и обработчик click удаления не менялись"

patterns-established:
  - "Заглушка ставит фокус на button или input только по неотменённому mousedown и не пишет его в журнал фокуса"

requirements-completed: [TASK-05]

coverage:
  - id: D1
    description: "После двойного клика по «×» нажатие Space или Enter не удаляет вторую задачу, фокус на сдвинувшуюся «×» не переходит"
    requirement: TASK-05
    verification:
      - kind: unit
        ref: "page.test.js#Space or Enter after a double click on a delete button deletes nothing more"
        status: pass
    human_judgment: true
    rationale: "Настоящий счётчик кликов, фокус по mousedown и кольцо фокуса заглушка воспроизводит только по модели; human-check плана ещё не выполнялся"
  - id: D2
    description: "Отменяется только второй и следующие mousedown на «×»; одиночное нажатие, текст и чекбокс не затронуты"
    requirement: TASK-05
    verification:
      - kind: unit
        ref: "page.test.js#only the second mousedown of a double click on a delete button is prevented"
        status: pass
    human_judgment: false

duration: 1min
completed: 2026-12-24
status: complete
---

# Phase 2 Plan 03: Gap Closure G-02-1 Summary

**Двойной клик по «×» больше не оставляет невидимый фокус на «×» сдвинувшейся строки: второй mousedown отменяется, и следующий Space или Enter ничего не удаляет**

## Performance

- **Duration:** около 1 min по часам от отметки старта (отметка поставлена после чтения контекста)
- **Started:** 2026-12-24T20:47:47Z
- **Completed:** 2026-12-24T20:48:43Z
- **Tasks:** 1
- **Files modified:** 2

## Accomplishments

- Пробел G-02-1 закрыт этим планом и ждёт повторной верификации.
- Сценарий верификатора (A, B, C; двойной клик по «×» A; Space или Enter) на заглушке оставляет B, C.
- Заглушка DOM теперь моделирует фокус, который браузер ставит по mousedown: именно из-за его отсутствия пробел не ловился.
- `node --test`: tests 79, pass 79, fail 0 (на старте было 77).

## Task Commits

1. **Task 1: двойной клик по «×» не оставляет невидимого фокуса** - `09240e7` (test), `038188f` (fix)

## Files Created/Modified

- `index.html` - слушатель mousedown между обработчиком click удаления и слушателем dblclick (5 строк)
- `page.test.js` - `active()` в `setup()`, три хелпера и два теста

## TDD Gate Compliance

Порядок соблюдён: `test(02-03)` `09240e7` → `fix(02-03)` `038188f`. REFACTOR не понадобился. Запись лежит в `.gsd/tdd-evidence/02-03/` (каталог в gitignore), поэтому её содержание повторено здесь.

**RED Task 1** (`red-task1.json`)

- command: `node --test --test-reporter=tap page.test.js`, exitCode: 1
- targetTest: `Space or Enter after a double click on a delete button deletes nothing more`, targetFile: `page.test.js`
- expected: AssertionError «the second mousedown must not focus the delete button that moved under the pointer»
- actual: ERR_ASSERTION с этим сообщением; tests 46, pass 44, fail 2
- verdict: `RED_EVIDENCE_OK` (`target_test_failed`)
- semanticAssessment: целевой тест выполнился и упал на запланированном assertion: тексты уже были B, C, а проверка фокуса не прошла, потому что `index.html` не отменял второй mousedown. Второй новый тест упал на своём assertion по той же причине (detail 2 не отменён), 44 прежних прошли. Ошибок загрузки, синтаксиса и фикстур нет.

**Замечание plan-checker о `pressOnFocus`.** После исправления в фокусе ничего нет, и `pressOnFocus` выходит сразу, поэтому повторная проверка текстов проходит тривиально. Тест держится на проверке фокуса; это записано комментарием в самом тесте. Дополнительно на временной копии вне репозитория из теста убрана проверка фокуса и запущен старый `index.html`: тест упал на `the " " key must delete nothing` (остался только C). Значит, до исправления нажатие действительно удаляло вторую задачу.

## Human Verification

`<human-check>` плана (сценарии 1-5 в Chrome или Edge по file://) не выполнялся. По `human_verify_mode: end-of-phase` его проводит верификатор в конце фазы. В настоящем браузере исправление в этом плане не запускалось.

## Decisions Made

См. `key-decisions`. В остальном план выполнен как написан.

## Deviations from Plan

None - plan executed exactly as written. Единственное дополнение: комментарий в целевом тесте по замечанию plan-checker (см. выше).

## Issues Encountered

None.

## Known Stubs

Нет.

## User Setup Required

None - внешних сервисов нет.

## Next Phase Readiness

- Нужна повторная верификация фазы 2: запрет P1 плана 02-01 и пробел G-02-1.
- Не проверено: настоящий браузер после исправления, Firefox и Safari (A-8), сенсорный двойной тап (A-9).
- `STATE.md` и `ROADMAP.md` не менялись: их обновляет оркестратор.

## Self-Check: PASSED

Коммиты `09240e7` и `038188f` есть в истории HEAD. `index.html`, `page.test.js`, `red-task1.json` и `red-task1.tap` есть на диске. `logic.js`, `logic.test.js`, `style.css` и файлы `.planning/` коммитами задачи не изменены.

---
*Phase: 02-edit-and-delete-tasks*
*Completed: 2026-12-24*
