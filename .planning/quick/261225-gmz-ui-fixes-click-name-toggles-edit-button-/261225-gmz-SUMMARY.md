---
phase: quick-261225-gmz
plan: 01
subsystem: ui
tags: [vanilla-js, dom, label, focus-ring, accessibility, forced-colors, node-test, tdd]

requires:
  - phase: 03-filter-the-list
    provides: "фильтры, правила фокуса D-32/D-34, защита U-19, DOM-заглушка в page.test.js"
provides:
  - "Клик по тексту задачи переключает её через нативный label; правка открывается кнопкой «✎» и Enter на чекбоксе"
  - "Одно кольцо фокуса у текстовых полей, текст поля и «Добавить» по центру по вертикали"
affects: [page.test.js, index.html, style.css]

actuals:
  tokens: 11246
  tasks: 3
  commits: 4
plan_head_before: cc76f9f79ab8756c52896074bcc32e022842b8a5
plan_head_after: 38288c01f46f7ea67539580fdeba59b307738256

tech-stack:
  added: []
  patterns:
    - "Клик, пересланный браузером от label, узнаётся по запомненному чекбоксу (forwardedTo); признак указателя берётся из клика по label"
    - "Кольцо фокуса текстового поля: прозрачный outline, рамка и box-shadow цвета акцента"

key-files:
  created: []
  modified:
    - index.html
    - style.css
    - page.test.js
    - .planning/REQUIREMENTS.md
    - .planning/STATE.md

key-decisions:
  - "Текст задачи — label с for, равным id чекбокса; правка — кнопка «✎» и Enter на чекбоксе, двойной клик редактор не открывает"
  - "Зачёркивание остаётся нативным line-through: ни один его вариант не меняет положение линии (открытый вопрос ниже)"
  - "Кнопкам «✎» и «×» задан text-box: trim-both cap alphabetic без inline-flex"

requirements-completed: [TASK-04, TASK-06]

coverage:
  - id: D1
    description: "Клик по тексту переключает задачу; в фильтрах правила фокуса и U-19 действуют и для label"
    requirement: TASK-04
    verification:
      - kind: unit
        ref: "page.test.js#a click on the task label toggles the task and keeps the focus on its checkbox"
        status: pass
      - kind: unit
        ref: "page.test.js#the second click of a double click on a label under a filter is ignored"
        status: pass
      - kind: automated_ui
        ref: "tmp/gmz/cdp-mouse.js (настоящая мышь в headless Edge)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Правка открывается кнопкой «✎» и Enter на чекбоксе, двойной клик редактор не открывает"
    requirement: TASK-06
    verification:
      - kind: unit
        ref: "page.test.js#the edit button opens an editor with the caret at the end"
        status: pass
      - kind: automated_ui
        ref: "tmp/gmz/cdp-mouse.js (пункты e, f)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Одно кольцо фокуса у полей, центрирование текста и глифов"
    verification:
      - kind: unit
        ref: "page.test.js#style.css draws a visible focus ring"
        status: pass
      - kind: automated_ui
        ref: "tmp/gmz/shots/input.png, edit.png, keys.png, forced.png"
        status: pass
    human_judgment: true
    rationale: "Внешний вид оценивает пользователь в своём браузере"
  - id: D4
    description: "Положение зачёркивания выполненных задач"
    verification:
      - kind: automated_ui
        ref: "tmp/gmz/shots/strike.png и tmp/gmz/measure.js"
        status: fail
    human_judgment: true
    rationale: "Линия не проходит через середину строчных букв; нативный line-through сдвинуть нельзя, нужен выбор пользователя"

duration: ~10min
completed: 2026-12-25
status: complete
---

# Phase quick-261225-gmz Plan 01: UI fixes Summary

**Клик по тексту задачи переключает её через нативный label, правка перешла на кнопку «✎», у полей одно кольцо фокуса и центрированный текст; положение зачёркивания не изменено и вынесено в открытый вопрос.**

## Performance

- **Duration:** около 10 мин (время старта отдельно не записано, оценка по меткам файлов и коммитов)
- **Completed:** 2026-12-25
- **Tasks:** 3 из 3
- **Files modified:** 5

## Accomplishments

- Строка задачи: чекбокс (`id="task-box-{id}"`), `label`, «✎», «×». Слушателя двойного клика нет.
- Правила фокуса Фаз 2–3, защиты 02-03, IME и удержания Enter сохранены; U-19 распространена на клик по тексту.
- Одно кольцо фокуса у `#new-task` и `.task-edit`; вертикальный padding поля и «Добавить» равен 0.
- Тестов было 100, стало 105, все проходят.
- TASK-06 переформулирован, в STATE.md добавлены два решения.

## Task Commits

1. **Task 1 (RED):** `ed2838d` test(261225-gmz): add failing tests for label toggle and edit button
2. **Task 1 (GREEN):** `a75c8ce` feat(261225-gmz): toggle a task by its text and edit it with the ✎ button
3. **Task 2 (RED):** `4572ef9` test(261225-gmz): add failing tests for the field focus ring and centring
4. **Task 2 (GREEN):** `38288c0` fix(261225-gmz): draw one focus ring on text fields, centre their text and settle the strike-through
5. **Task 3:** без коммита; правки REQUIREMENTS.md и STATE.md оставлены для оркестратора

## TDD Gate Compliance

Оба RED-коммита предшествуют своим GREEN-коммитам. Записи лежат в `.gsd/tdd-evidence/261225-gmz/` (каталог игнорируется git).

- **Task 1:** `red-task1.json`, `node --test --test-reporter=tap page.test.js`, exit 1, 63 теста, 37 падают. Цель `a click on the task label toggles the task and keeps the focus on its checkbox`, вердикт `RED_EVIDENCE_OK`. Семантическая проверка: цель выполнилась и упала на первом assertion (у строки нет `label`), без ошибок загрузки и синтаксиса.
- **Task 2:** `red-task2.json`, та же команда, exit 1, 65 тестов, 3 падают. Цель `style.css draws a visible focus ring`, вердикт `RED_EVIDENCE_OK`. Семантическая проверка: падение на отсутствии `outline: 2px solid transparent` у правила поля; два других падения — запланированные проверки тени и центрирования.
- Тест `style.css strikes done tasks through natively` прошёл уже на RED: это охранная проверка, поведение зачёркивания не менялось.
- REFACTOR не понадобился.

## Browser Checks

**`run-probe.js` (Edge `--dump-dom`):**

`data-probe: label-toggle:ok;label-forward-control:ok;label-double-click:ok;edit-button:ok`

**`cdp-mouse.js` (настоящие события мыши, headless Edge), ошибок в консоли нет:**

| Проверка | Результат |
|----------|-----------|
| «Все»: клик по тексту | задача отмечена, фокус на её чекбоксе, `:focus-visible` = false; повторный клик снимает отметку |
| Пересланный клик по чекбоксу | `detail` 1, `pointerType` `mouse`, `isTrusted` true |
| «Активные», клик по тексту A | A уходит из вида, фокус на `body`, чекбокс B его не получает (по D-32) |
| Двойной клик в «Активных» и «Выполненных» | переключается ровно одна задача |
| Двойной клик в «Все» | задача переключается дважды, редактор не открывается, выделения нет |
| Клик по «✎», Enter, Enter на чекбоксе | редактор открывается и сохраняет, фокус на чекбоксе |
| Редактор открыт, клик по тексту другой строки или по другой «✎» | правка сохраняется, действие выполняется с того же клика |
| Протяжка мышью по тексту, затем Space в «Активных» | клик не пересылается, задача не меняется; Space убирает строку, фокус с кольцом на следующем чекбоксе |

## Strike-through

- **Шрифт** (CDP `CSS.getPlatformFontsForNode`): Segoe UI, 16px.
- **Метрики `segoeui.ttf`:** unitsPerEm 2048, yStrikeoutPosition 530, yStrikeoutSize 102, sxHeight 1024, sCapHeight 1434. Для 16px: зачёркивание по шрифту 4.14px над базовой линией, толщина 0.80px, половина x-height 4.00px, половина cap-height 5.60px.
- **Измерение по пикселям (64px, пересчёт на 16px):**

| Вариант | Середина линии над базовой |
|---------|----------------------------|
| текущий `line-through` | 5.75px |
| `text-decoration-thickness: from-font` | 5.88px |
| `text-decoration-thickness: 1px` | 5.63px |
| для сравнения: `underline`, поднятый `text-underline-offset: -0.32em` | 4.63px |

- **Вывод:** план предполагал, что положение задаёт метрика шрифта. Это не так: Edge ставит `line-through` по ascent шрифта, заметно выше середины строчных букв (5.75px против 4px). Замечание пользователя подтверждается измерением.
- **Выбор:** оставлен простой нативный `line-through` без новых объявлений, как предписывает план: толщина положение не меняет, а градиент или псевдоэлемент на многострочном `label` дал бы одну линию на весь блок. Причина записана в комментарии `style.css`.
- **Итог:** внешний вид зачёркивания после этой задачи тот же, что и до неё.

**Открытый вопрос для пользователя.** Если линия должна идти через середину строчных букв, это можно сделать нативным `text-decoration`: `text-decoration-line: underline; text-underline-offset: -0.32em; text-decoration-skip-ink: none; text-decoration-thickness: from-font`. Линия остаётся построчной; смещение можно подобрать точнее (при -0.32em получилось 4.63px). Цена: по смыслу это поднятое подчёркивание, и тесты с must_haves, требующие `line-through`, надо изменить.

## Screenshots

Каталог `C:/Users/kLim/.claude-gsd/jobs/5493419c/tmp/gmz/shots/` (вне репозитория).

- `input.png` — у поля «Новая задача» одно кольцо цвета акцента без серой рамки; текст поля, «Добавить» и кнопок фильтра по центру.
- `edit.png` — у поля правки такое же одно кольцо; текст, «✎» и «×» строки скрыты.
- `keys.png` — у кнопки фильтра прежнее кольцо с отступом.
- `forced.png`, `forced-edit.png` — эмуляция forced-colors: тень пропадает, прозрачный outline рисуется цветом системы. Вычисленные стили подтверждают это для обоих полей.
- `strike.png` — варианты зачёркивания.
- `glyph-cross-before.png`, `glyph-cross-after.png`, `glyph-pencil-*.png` — положение глифов до и после `text-box`.

**Измерения глифов** (смещение середины от центра кнопки):

| Кнопка | Без trim | С `text-box` |
|--------|----------|--------------|
| «×» (10.25×10.25px) | +3.38px | +1.38px |
| «✎» (13.5×13.25px) | +1.13px | +0.13px |

Остаток 1.38px у «×» связан с тем, что знак в шрифте стоит ниже середины заглавных букв. Размер «✎» оставлен 18px.

## Deviations from Plan

**1. [Отклонение от способа] `text-box` без `inline-flex`**
- **Found during:** Task 2, шаг 11
- **Issue:** вместе с `display: inline-flex`, как предлагал план, `text-box` не давал эффекта (смещения не менялись).
- **Fix:** объявление добавлено без смены `display`; в тест центрирования добавлена проверка этого объявления (в GREEN-коммите, отдельного RED для неё не было).
- **Commit:** `38288c0`

**2. [Rule 3] Проверки CSS читают стили без комментариев**
- **Issue:** `cssRule` не находит правило, перед которым стоит комментарий, а план требует комментарий над правилом зачёркивания.
- **Fix:** в page.test.js добавлена переменная `rules` без комментариев.
- **Commit:** `4572ef9`

**3. [Указание оркестратора] Нет docs-коммита в Task 3**
- Правки REQUIREMENTS.md и STATE.md не закоммичены.

## Known Behaviour

- Клик по `label` нативно ставит фокус на чекбокс и может прокрутить страницу, если первая строка длинной перенесённой задачи выше окна. Это свойство записано по плану и здесь отдельно не проверялось; кодом оно не обходится.
- `label` растянут на всю ширину строки до «✎», поэтому клик по пустому месту справа от короткого текста тоже переключает задачу.
- Если выделить текст задачи протяжкой, этот жест задачу не переключает.
- `text-box` поддерживают не все браузеры; там, где его нет, глифы остаются на прежнем месте.
- Замечено вне задачи: в режиме forced-colors нажатый фильтр отличается только жирностью шрифта. Не менялось.

## Known Stubs

Нет.

## User Verification Pending

Проверить в браузере: клик по тексту; «✎» и Enter на чекбоксе; двойной клик в «Активных»; одно кольцо у обоих полей; центрирование; решить вопрос о зачёркивании.

## Self-Check: PASSED

Коммиты `ed2838d`, `a75c8ce`, `4572ef9`, `38288c0` найдены в истории; изменённые файлы, записи RED и скриншоты на месте; `node --test` — 105 из 105.
