---
phase: 03-filter-the-list
plan: 01
subsystem: ui
tags: [vanilla-js, dom, filtering, focus-management, accessibility, node-test, tdd]

# Dependency graph
requires:
  - phase: 02-edit-and-delete-tasks
    provides: "render() с closeEditor(true), фокус после удаления (D-19), защита от второго mousedown на «×», DOM-заглушка в page.test.js"
provides:
  - "filterTasks(state, filter) в logic.js"
  - "Три кнопки фильтра «Все», «Активные», «Выполненные» с aria-pressed; тексты пустого вида по фильтру"
  - "Фокус по видимым строкам и защита от двойного клика, когда строка уходит из вида"
  - "Узел filters, filter(), pressed() и toggleWith() в page.test.js"
affects: [верификация фазы 3]

actuals:
  tokens: 7698
  tasks: 3
  commits: 6
plan_head_before: 3e3b7c700d327fa0a7addf787b71b3a57c627b42
plan_head_after: 633e64da373db3b6309ff6c1d1eb41947a8c27a7

tech-stack:
  added: []
  patterns:
    - "Фильтр только сужает вывод: state не меняется, currentFilter хранится отдельно в index.html"
    - "Способ переключения чекбокса берётся из click перед change и сбрасывается в обработчике change"

key-files:
  created: []
  modified:
    - logic.js
    - logic.test.js
    - index.html
    - style.css
    - page.test.js

key-decisions:
  - "Кнопки фильтра статичны в разметке: render() меняет только aria-pressed и hidden, поэтому фокус на кнопке сохраняется"
  - "Выбор следующей и предыдущей строки после переключения и удаления идёт по filterTasks, а не по listTasks"
  - "Вне «Все» второй click и mousedown двойного клика по чекбоксу отменяются (U-19)"

patterns-established:
  - "Перенос фокуса после действия не указателем: соседняя видимая строка, иначе нажатая кнопка фильтра, иначе поле «Новая задача»"

requirements-completed: [FILT-01, FILT-02, FILT-03]

coverage:
  - id: D1
    description: "filterTasks отбирает все, активные или выполненные задачи, не меняя state"
    requirement: FILT-01
    verification:
      - kind: unit
        ref: "logic.test.js#filterTasks keeps only tasks that match the filter"
        status: pass
      - kind: unit
        ref: "logic.test.js#filterTasks returns copies and does not change the state"
        status: pass
    human_judgment: false
  - id: D2
    description: "Три кнопки фильтра показывают нужные строки, нажатая выделена и объявлена через aria-pressed, без задач панели нет"
    requirement: FILT-02
    verification:
      - kind: unit
        ref: "page.test.js#switching filters shows only matching tasks and presses one button"
        status: pass
      - kind: unit
        ref: "page.test.js#index.html renders a filter group of three buttons"
        status: pass
      - kind: manual_procedural
        ref: "03-01-PLAN.md Task 1 human-check (трассер), подтверждён пользователем на коммите 5b1a26a"
        status: pass
    human_judgment: false
  - id: D3
    description: "После добавления, отметки, правки и удаления вид соответствует фильтру; открытая правка сохраняется при переключении"
    requirement: FILT-03
    verification:
      - kind: unit
        ref: "page.test.js#every action keeps the visible rows equal to the filtered tasks"
        status: pass
      - kind: unit
        ref: "page.test.js#switching the filter or hiding the edited row saves the open edit first"
        status: pass
    human_judgment: true
    rationale: "Настоящий порядок blur и click при переключении фильтра заглушка DOM не воспроизводит; human-check задачи 2 не выполнялся"
  - id: D4
    description: "Тексты «Нет активных задач» и «Нет выполненных задач», возврат панели с тем же фильтром, кнопки в одну строку от 320px"
    requirement: FILT-03
    verification:
      - kind: unit
        ref: "page.test.js#the empty view names the filter when no task matches"
        status: pass
      - kind: unit
        ref: "page.test.js#the filter group hides with the last task and keeps the chosen filter"
        status: pass
      - kind: unit
        ref: "page.test.js#style.css keeps the filter buttons on one line from 320px"
        status: pass
    human_judgment: true
    rationale: "Ширину 320px и перенос кнопок при крупном шрифте проверяет только браузер; human-check задачи 2 не выполнялся"
  - id: D5
    description: "Когда строка уходит из вида, фокус не теряется после действия не указателем, а двойной клик переключает одну задачу"
    requirement: FILT-03
    verification:
      - kind: unit
        ref: "page.test.js#keyboard toggle that hides a row focuses the next checkbox, then the previous one, then the pressed filter"
        status: pass
      - kind: unit
        ref: "page.test.js#keyboard delete under a filter moves the focus along visible rows, then to the pressed filter"
        status: pass
      - kind: unit
        ref: "page.test.js#the second click of a double click on a checkbox under a filter is ignored"
        status: pass
    human_judgment: true
    rationale: "Настоящие клавиатурные события, счётчик кликов, кольцо фокуса и pointerType заглушка воспроизводит только по модели; human-check задачи 3 не выполнялся"

duration: 10min
completed: 2026-12-25
status: complete
---

# Phase 3 Plan 01: Filter the List Summary

**Список сужается до всех, активных или выполненных задач тремя кнопками; вид остаётся верным после любого действия, а фокус не теряется, когда строка уходит из вида**

## Performance

- **Duration:** около 10 min по часам, включая ожидание на checkpoint трассера
- **Started:** 2026-12-25T09:17:35Z
- **Completed:** 2026-12-25T09:27:55Z
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments

- `filterTasks(state, filter)` в `logic.js`: `active` и `done` сравнивают `done` строго, неизвестное значение ведёт себя как `all`.
- Группа «Все», «Активные», «Выполненные» между формой и списком; нажатая кнопка выделена фоном, насыщенностью и `aria-pressed`; без задач группа скрыта.
- Пустой вид называет фильтр; при ширине до 359px боковой отступ кнопок 4px.
- После действия не указателем, убравшего строку, фокус идёт на соседнюю видимую строку или на нажатую кнопку фильтра; двойной клик по чекбоксу вне «Все» переключает одну задачу.
- `node --test`: tests 100, pass 100, fail 0 (на старте было 79).

## Task Commits

1. **Task 1: сквозной путь фильтра (tracer)** - `1844093` (test), `5b1a26a` (feat)
2. **Task 2: пустой вид, сохранение правки, повторное нажатие, узкий экран** - `846abc9` (test), `e75e95d` (feat)
3. **Task 3: фокус и один жест, когда строка уходит из вида** - `73894b8` (test), `633e64d` (feat)

## Files Created/Modified

- `logic.js` - `filterTasks` и его экспорт
- `logic.test.js` - 7 тестов `filterTasks`
- `index.html` - разметка группы, `currentFilter`, `render()`, обработчики фильтра, `click`, `mousedown`, `change` и удаления
- `style.css` - правила `.filters`, кольцо фокуса кнопок фильтра, `@media (max-width: 359px)`
- `page.test.js` - 14 новых тестов, 2 дополненных статических, узел `filters` в заглушке, `filter()`, `pressed()`, `toggleWith()`

## TDD Gate Compliance

Порядок соблюдён для всех трёх задач: `test(03-01)` перед своим `feat(03-01)`. REFACTOR не понадобился. Записи лежат в `.gsd/tdd-evidence/03-01/` (каталог в gitignore), поэтому их содержание повторено здесь. Все три получили `RED_EVIDENCE_OK` (`target_test_failed`).

**RED Task 1** (`red-task1.json`)

- command: `node --test --test-reporter=tap logic.test.js`, exitCode: 1
- targetTest: `filterTasks keeps only tasks that match the filter`, targetFile: `logic.test.js`
- expected: AssertionError «logic.js must export filterTasks»
- actual: ERR_ASSERTION, `undefined` вместо `function`; tests 40, pass 33, fail 7
- semanticAssessment: целевой тест выполнился и упал на первом assertion об экспорте: функции ещё не было. Шесть других тестов `filterTasks` упали с TypeError по той же причине, 33 прежних прошли. Ошибок загрузки, синтаксиса и фикстур нет.

**RED Task 2** (`red-task2.json`)

- command: `node --test --test-reporter=tap page.test.js`, exitCode: 1
- targetTest: `the empty view names the filter when no task matches`, targetFile: `page.test.js`
- expected: AssertionError на тексте `#empty`: «Нет выполненных задач»
- actual: ERR_ASSERTION, `#empty` показывает «Задач пока нет»; tests 54, pass 50, fail 4
- semanticAssessment: целевой тест выполнился и упал на запланированном assertion, так как `render()` не менял `textContent`. Ещё три новых теста упали на своих assertion. Два теста (`every action keeps the visible rows equal to the filtered tasks`, `switching the filter or hiding the edited row saves the open edit first`) прошли уже на RED, как и допускал план: их поведение дал трассер. Ошибок загрузки и фикстур нет.

**RED Task 3** (`red-task3.json`)

- command: `node --test --test-reporter=tap page.test.js`, exitCode: 1
- targetTest: `keyboard toggle that hides a row focuses the next checkbox, then the previous one, then the pressed filter`, targetFile: `page.test.js`
- expected: AssertionError «focus must move to the next checkbox»
- actual: ERR_ASSERTION с этим сообщением; tests 60, pass 55, fail 5
- semanticAssessment: целевой тест выполнился и упал на запланированном assertion: строка ушла из вида, а фокус никуда не перенесён. Ещё четыре новых теста упали; тест удаления с клавиатуры упал с TypeError из `index.html`. Тест удаления мышью прошёл уже на RED, так как проверяет отсутствие переноса. Ошибок загрузки, синтаксиса и фикстур нет.

## Human Verification

**Task 1 (tracer): выполнено и пройдено.** Пользователь проверил трассер в настоящем браузере на коммите `5b1a26a` и ответил «approved»; ответ передал оркестратор. Подтверждено:

- без задач панель фильтров скрыта;
- три фильтра показывают нужные строки по порядку;
- стили нажатой кнопки и наведения верны;
- Tab проходит по кнопкам фильтра, кольцо фокуса видно;
- после Space и Enter фокус остаётся на кнопке;
- ошибок в консоли нет.

Задачи 2 и 3 после этой проверки меняли `render()` и обработчики; в браузере эти изменения не проверялись.

**Tasks 2 и 3: не выполнялись.** По `human_verify_mode: end-of-phase` их `<human-check>` проводит верификатор в конце фазы.

Замечание к шагу 3 задачи 3: между кликами по «E» и «F» нужна пауза. «F» встаёт на место «E», и быстрый клик в ту же точку браузер может счесть вторым кликом двойного, а такой клик вне «Все» игнорируется (U-19).

## Decisions Made

См. `key-decisions`. Две мелочи в тестах, которых нет в плане:

- заглушка задаёт `#empty` начальный текст «Задач пока нет», как в статичной разметке;
- тест двойного клика использует локальный `press()`, чтобы проверить `defaultPrevented` и у `mousedown`, и у `click`.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

Между коммитами `5b1a26a` и `633e64d` удаление с клавиатуры в отфильтрованном виде могло дать TypeError: следующая строка бралась из `listTasks`. Это было запланировано на задачу 3, воспроизведено на её RED и исправлено в `633e64d`.

`jq` не установлен, поэтому гейт `ready-ids` из `executor-ready-ids-gate.md` ничего не отметил. Тот же запрос `requirements.ready-ids` выполнен напрямую: все три ID готовы, заблокированных нет, после этого они отмечены через `requirements.mark-complete`.

## Known Stubs

Нет.

## User Setup Required

None - внешних сервисов нет.

## Next Phase Readiness

- Фаза 3 готова к верификации; остались human-check задач 2 и 3.
- Следствие U-19: в «Активных» и «Выполненных» быстрые клики подряд в одну точку отмечают только первую задачу.
- Не проверено: Firefox и Safari, Roboto, сенсорный экран, NVDA.
- `STATE.md` и `ROADMAP.md` не менялись: их обновляет оркестратор.

## Self-Check: PASSED

Файлы и записи RED есть на диске, коммиты `1844093`, `5b1a26a`, `846abc9`, `e75e95d`, `73894b8`, `633e64d` есть в истории HEAD. `STATE.md` и `ROADMAP.md` не менялись.

---
*Phase: 03-filter-the-list*
*Completed: 2026-12-25*
