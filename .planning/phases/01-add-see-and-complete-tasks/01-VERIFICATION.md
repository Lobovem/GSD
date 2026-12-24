---
phase: 01-add-see-and-complete-tasks
verified: 2026-12-24T16:49:49Z
status: human_needed
score: 32/36 must-haves verified
covered_files:
  - ".planning/phases/01-add-see-and-complete-tasks/01-01-PLAN.md"
  - ".planning/phases/01-add-see-and-complete-tasks/01-01-SUMMARY.md"
  - ".planning/phases/01-add-see-and-complete-tasks/01-02-PLAN.md"
  - ".planning/phases/01-add-see-and-complete-tasks/01-02-SUMMARY.md"
  - "index.html"
  - "logic.js"
  - "logic.test.js"
  - "page.test.js"
  - "style.css"
covered_digest: "v4:sha256:be89f6661fd751f6018b6b45dda23be8375286b706af9459f7221fdd79fa007e"
behavior_unverified: 2
overrides_applied: 1
overrides:
  - must_have: "У поля ввода, кнопки и чекбокса при :focus-visible видно кольцо outline 2px solid #2563EB с outline-offset 4px; нативное кольцо не убирается без этой замены"
    reason: "По просьбе пользователя кольцо поля ввода прилегает к рамке (outline-offset 0), у кнопки и чекбокса остаётся 4px (cf981ff); UI-SPEC обновлён (2ffef37)"
    accepted_by: "Lobov Evgeniy"
    accepted_at: "2026-12-24T00:00:00Z"
behavior_unverified_items:
  - truth: "На странице отправка пустого поля или одних пробелов молча ничего не добавляет: без подсветки и сообщений, поле очищается, фокус остаётся в поле"
    test: "Открыть index.html с диска, нажать Enter на пустом поле, затем ввести три пробела и кликнуть «Добавить»"
    expected: "Задач не появилось, сообщений и подсветки нет, поле пустое, фокус в поле"
    why_human: "Отклонение проверено тестами логики, но ни один тест в репозитории не отправляет пустой ввод через обработчик страницы; фокус в заглушке DOM не проверяется"
  - truth: "Клик по тексту задачи тоже переключает чекбокс: строка «чекбокс + текст» обёрнута в label на всю ширину строки"
    test: "Добавить задачу, кликнуть по её тексту, затем ещё раз"
    expected: "Первый клик отмечает задачу (галочка, зачёркивание), второй снимает отметку"
    why_human: "Переключение делает нативная активация label в браузере; заглушка DOM её не воспроизводит, а обработчик click на списке добавлен после выполнения плана (631a1a2)"
human_verification:
  - test: "Открыть index.html двойным кликом (адрес начинается с file://), открыть консоль (F12). Ввести «A», нажать Enter; ввести «B», нажать Enter; ввести «C» и кликнуть «Добавить» (ручные шаги M1–M3 из 01-VALIDATION.md)"
    expected: "Заголовок «Список дел» без искажённой кириллицы, курсор в поле сразу после открытия; задачи A, B, C в порядке добавления; после каждого добавления поле пустое и фокус в нём (в том числе после клика по кнопке); страница не перезагружалась; карточка по центру на светло-сером фоне; консоль без ошибок"
    why_human: "Загрузку по file:// и реальные события клавиатуры и мыши node --test не воспроизводит. Пользователь уже одобрил эти шаги на коммите 1b4c006; с тех пор страница изменилась (noscript, пустое состояние, чекбоксы, новые обработчики), поэтому это короткая повторная проверка"
  - test: "Открыть index.html с диска (file://). Посмотреть на пустой список; нажать Enter на пустом поле; ввести три пробела и кликнуть «Добавить»; затем добавить «A» (ручной шаг M4 из 01-VALIDATION.md)"
    expected: "До добавления под формой виден приглушённый серый текст «Задач пока нет» по центру; пустой и пробельный ввод ничего не добавляет, сообщений и подсветки нет, поле пустое, фокус в поле; после «A» подсказка исчезает и не занимает места"
    why_human: "Видимость элемента с учётом каскада CSS и фокус в браузере статические тесты не проверяют"
  - test: "Открыть index.html с диска (file://), добавить «A», «B», «C». Кликнуть по тексту «B»; затем кликнуть по его чекбоксу; навести курсор на строку (ручной шаг M5 из 01-VALIDATION.md)"
    expected: "Клик по тексту отмечает B: чекбокс синий и отмечен, текст зачёркнут и серый; клик по чекбоксу снимает отметку и возвращает обычный вид; B всё время между A и C; строка при наведении светло-серая, курсор — указатель; консоль без ошибок"
    why_human: "Нативное поведение label и чекбокса, цвет accent-color и hover видны только в браузере"
  - test: "Открыть index.html с диска (file://), консоль F12. Добавить две задачи. Нажимать Tab от поля: поле → кнопка «Добавить» → чекбоксы сверху вниз. На первом чекбоксе нажать Space несколько раз. Добавить задачу с текстом `<b>x</b>` и задачу из одного слова без пробелов длиной около 120 символов, отметить длинную выполненной. В DevTools включить ширину 320px. Нажать F5 (шаги M6, M7, M8)"
    expected: "Порядок Tab: поле, кнопка, чекбоксы сверху вниз, у каждого видно синее кольцо 2px с отступом; Space переключает задачу, и кольцо остаётся на том же чекбоксе; `<b>x</b>` виден буквально, без жирного шрифта; длинное слово переносится внутри строки, зачёркнуто во всех строках, чекбокс у первой строки; при 320px кнопка «Добавить» не переносится и горизонтальной прокрутки нет; после F5 список пуст и виден «Задач пока нет»; консоль без ошибок"
    why_human: "Фокус после перерисовки, :focus-visible, перенос текста и отсутствие горизонтальной прокрутки — поведение движка браузера. Учесть принятое отклонение: у поля ввода кольцо прилегает к рамке без отступа (overrides), это не ошибка"
  - test: "Поведение после исправлений ревью: добавить столько задач, чтобы страница прокручивалась; прокрутить так, чтобы чекбокс строки оказался за краем окна, и кликнуть по видимому тексту строки. Затем кликнуть мышью по задаче, нажать Space, снова кликнуть мышью"
    expected: "Клик по строке не сдвигает прокрутку; после клика мышью кольца фокуса нет, после Space оно появляется на том же чекбоксе, после следующего клика мышью снова пропадает"
    why_human: "Исправления b0f2139, 631a1a2 и 24a2c64 проверены только заглушкой DOM и прогонами агентов в headless Edge; человек их не проверял (01-REVIEW-FIX.md помечает WR-01 и WR-02 как требующие проверки)"
  - test: "unverified-prohibition — human review recommended (judgment): «MUST NOT передавать состояние выполнения только цветом и MUST NOT лишать клавиатурного пользователя видимого фокуса». Отметить задачу и управлять списком только с клавиатуры"
    expected: "Выполненная задача всегда имеет отмеченный чекбокс и зачёркнутый текст; кольцо фокуса видно на поле, кнопке и чекбоксах; отметка доступна с клавиатуры. Зафиксировать решение: запрет соблюдён или нет"
    why_human: "Запрет уровня judgment: по коду он выглядит соблюдённым (зачёркивание, checked, кольца фокуса, outline нигде не снят), но окончательное решение принимает человек"
  - test: "unverified-prohibition — human review recommended (test-tier без wired check): «MUST NOT передавать текст задач или данные об использовании за пределы устройства». Открыть DevTools, вкладку Network, поработать со страницей и проверить Application (localStorage, cookies)"
    expected: "Загружаются только index.html, style.css, logic.js (и, возможно, запрос favicon самим браузером); других запросов нет; хранилища пусты. Зафиксировать решение: запрет соблюдён или нет"
    why_human: "В плане нет дескриптора check_*, поэтому по правилу fail-closed запрет не считается подтверждённым автоматически. Тесты «page code never sends or stores task text» и «loads only local resources» проходят, поиск по исходникам сетевых API не нашёл"
---

# Phase 1: Add, See and Complete Tasks Verification Report

**Phase Goal:** Пользователь открывает `index.html` прямо с диска и может добавлять задачи, видеть их в порядке добавления и отмечать выполненными или невыполненными; логика лежит в `logic.js` и проверяется `node --test`
**Verified:** 2026-12-24T16:49:49Z
**Status:** human_needed
**Re-verification:** No — initial verification

Проверка проведена в обычном (не MVP) режиме: `**Mode:** mvp` убран из ROADMAP.md (461150f).

Пробелов в коде не найдено: ни одна истина не FAILED, все артефакты и связи на месте. Фаза не может получить `passed`, потому что часть поведения видна только в браузере и человек её ещё не проверял.

## Goal Achievement

### Observable Truths

Строки 1–5 — Success Criteria из ROADMAP (в них влиты совпадающие truths планов), строки 6–36 — остальные truths из планов 01-01 и 01-02.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: `index.html` работает по file://, интерфейс русский, без сервера, сборки и зависимостей, `logic.js` — классический скрипт | VERIFIED | `<script src="logic.js">`, нет `package.json`, нет внешних ресурсов; M1 одобрен пользователем на 1b4c006; текущий inline-скрипт выполняется без ошибок в тестах `vm` |
| 2 | SC2: добавление по Enter и кнопкой, порядок добавления, поле очищается, фокус остаётся | VERIFIED | Один обработчик `submit` (`preventDefault`, `addTask`, очистка, `focus`, `render`); M2–M3 одобрены на 1b4c006, тело обработчика с тех пор не менялось (`git diff 1b4c006 HEAD`) |
| 3 | SC3: пустой и пробельный текст ничего не добавляет | VERIFIED | `logic.js:8-10`; тесты «addTask ignores empty and whitespace-only text», «ignores non-string input» |
| 4 | SC4: галочка отмечает (зачёркивание), снятие возвращает в активные | VERIFIED | Обработчик `change` -> `toggleTask` -> `render`; тесты «inline script adds and toggles a task», «toggles the chosen task» (отметка и снятие); правило `.tasks li.done span` |
| 5 | SC5: `node --test` без сторонних пакетов, `require` через защищённый экспорт; покрыты добавление, отклонение, порядок, переключение | VERIFIED | tests 33, pass 33, fail 0 (Node 24.15.0) |
| 6 | `addTask` на пустом state даёт ровно одну задачу | VERIFIED | Тест «addTask on an empty state yields exactly one task» |
| 7 | Обрезка `trim`, внутренние пробелы, кириллица и эмодзи без изменений, длину ограничивает только `maxlength="200"` | VERIFIED | Тесты на trim, NBSP, эмодзи; `logic.js` текст не укорачивает |
| 8 | Ввод только из Unicode-пробелов отклоняется | VERIFIED | Тот же тест, вход `\u00A0\u00A0` |
| 9 | На странице пустая отправка молча ничего не добавляет, поле очищается, фокус в поле | PRESENT_BEHAVIOR_UNVERIFIED | `index.html:49-55` очищает и фокусирует безусловно; тест репозитория эту ветку на странице не выполняет |
| 10 | Одинаковые тексты — разные задачи с разными id | VERIFIED | Тест «keeps tasks with identical text as separate tasks» |
| 11 | `listTasks` пустого state = `[]`; при нуле задач виден серый «Задач пока нет» | VERIFIED | Тест логики; тест `vm` проверяет `empty.hidden === false` на старте; `.empty` использует `--color-text-muted` |
| 12 | При одной и более задачах подсказка скрыта `hidden`, CSS не перебивает; счётчика нет | VERIFIED | Тест `vm` (`empty.hidden === true`); `[hidden] { display: none !important }` |
| 13 | Отправка синхронна, две подряд дают две задачи, страница не перезагружается | VERIFIED | Тест «toggles the chosen task» отправляет две подряд и получает две строки; `preventDefault` есть; M2 одобрен |
| 14 | `logic.js` без DOM, защищённый `module.exports`, нет переобъявления имён | VERIFIED | Тесты «logic.js is DOM-free…» и «wires the add form» |
| 15 | `<html lang="ru">` и `<meta charset="utf-8">` | VERIFIED | `index.html:2,4`; файл в UTF-8 |
| 16 | Все видимые строки на русском | VERIFIED | Тест «visible UI text is Russian» |
| 17 | Текст задачи только через `textContent` | VERIFIED | `index.html:42`; HTML-синков нет; разовый прогон: `<b>x</b>` остаётся строкой |
| 18 | Длинный текст переносится без обрезки | VERIFIED | `.tasks span`: `min-width: 0; overflow-wrap: anywhere; white-space: pre-wrap`; визуально — M7 |
| 19 | Порядок строк, линия 1px `#E5E7EB`, мин. высота 40px | VERIFIED | `.tasks li + li`, `.tasks label { min-height: 40px }` |
| 20 | Карточка 480px по центру, форма в одну строку, от 320px нет горизонтальной прокрутки | UNCERTAIN | CSS-объявления на месте; отсутствие прокрутки — результат вёрстки, человек не проверял |
| 21 | `maxlength="200"`, длинный ввод прокручивается в поле | VERIFIED | Атрибут есть; прокрутка — штатное поведение `input` |
| 22 | Растёт вся страница, внутренней прокрутки нет | VERIFIED | Нет `max-height` и `overflow: auto/scroll` |
| 23 | «Список дел» и «Задач пока нет» помещаются от 320px | UNCERTAIN | Требует просмотра при 320px |
| 24 | Минимализм: системный шрифт, границы 1px, без теней и анимаций | VERIFIED | `style.css`; тест «follows the card style contract» |
| 25 | Перезагрузка очищает список, хранилищ нет | VERIFIED | `state` только в переменной; API хранилищ в коде нет |
| 26 | [A-2] Успех прогона = tests > 0 и fail 0 | VERIFIED | 33 / 0 |
| 27 | Клик по тексту переключает чекбокс (label на всю строку) | PRESENT_BEHAVIOR_UNVERIFIED | `label.append(box, span)` есть; нативную активацию label тесты не выполняют |
| 28 | Выполненные остаются на месте | VERIFIED | Тест «toggleTask keeps insertion order»; `render` не сортирует |
| 29 | `toggleTask` меняет только задачу с этим id, не мутирует вход | VERIFIED | Два теста `toggleTask` |
| 30 | [A-1] Неизвестный id — тот же state; двойное переключение возвращает `done=false` | VERIFIED | Два теста |
| 31 | Чекбоксы есть только внутри строк задач | VERIFIED | Создаются только в `render()` |
| 32 | Чекбокс 16×16, `flex: none`, у первой строки | VERIFIED | `style.css:124-131`, `align-items: flex-start` |
| 33 | Зачёркивание на всех строках текста, не на чекбоксе | VERIFIED | Правило только для `span` |
| 34 | После Space фокус на том же чекбоксе; порядок Tab: поле, кнопка, чекбоксы | VERIFIED | Тесты восстановления фокуса по `data-id`; порядок DOM, `tabindex` нет; визуально — M6 |
| 35 | Кольцо `:focus-visible` 2px `#2563EB` с offset 4px на поле, кнопке и чекбоксе | PASSED (override) | Override: по просьбе пользователя у поля ввода offset 0 (cf981ff), UI-SPEC обновлён (2ffef37) — принято Lobov Evgeniy 2026-12-24 |
| 36 | Hover `#F9FAFB`, `cursor: pointer`, `accent-color`, без анимаций | VERIFIED | `style.css:110-131` |

**Score:** 32/36 truths verified (2 present, behavior-unverified; 2 uncertain). В числе 32 — одна PASSED (override).

### Required Artifacts

`verify.artifacts`: 5/5 для каждого плана.

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `logic.js` | `createState`, `addTask`, `listTasks`, `toggleTask`, защищённый экспорт | VERIFIED | Реализованы, подключены из `index.html` и `logic.test.js` |
| `index.html` | Форма, пустое состояние, список, noscript, inline-скрипт | VERIFIED | Подключает `logic.js` и `style.css` |
| `style.css` | Стили по UI-SPEC | VERIFIED | Подключён через `<link>` |
| `logic.test.js` | Тесты логики | VERIFIED | 16 тестов проходят |
| `page.test.js` | Статические и поведенческие проверки страницы | VERIFIED | 17 тестов проходят |

### Key Link Verification

`verify.key-links`: 4/4 (01-01) и 3/3 (01-02).

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `index.html` | `logic.js` | `addTask(state, input.value)`, `listTasks(state)` | WIRED | Результат присваивается `state` и отрисовывается |
| `index.html` | `logic.js` | `change` -> `toggleTask(state, id)` -> `render()` | WIRED | `id` через `Number(dataset.id)` |
| `index.html` | `style.css` | `<link rel="stylesheet">` | WIRED | |
| `style.css` | `index.html` | `li.done` -> `.tasks li.done span` | WIRED | Класс ставится в `render()` |
| `logic.test.js` | `logic.js` | `require('./logic.js')` | WIRED | |
| `page.test.js` | `index.html` | `readFileSync` и выполнение скрипта в `vm` | WIRED | |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `index.html` (список) | `tasks` | `input.value` -> `addTask` -> `state.tasks` -> `listTasks` -> `textContent` | Да | FLOWING |
| `index.html` (отметка) | `box.checked`, `li.className` | `change` -> `toggleTask` -> `task.done` | Да | FLOWING |
| `index.html` (подсказка) | `empty.hidden` | `tasks.length` | Да | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Весь набор тестов | `node --test` (один прогон) | tests 33, pass 33, fail 0 | PASS |
| Пустые отправки через inline-скрипт (разовый прогон верификатора на заглушке DOM) | `node -e` с `vm` | `''`, `'   '`, NBSP: 0 строк, поле пустое, подсказка видна | PASS |
| Добавление, порядок, отметка и снятие на той же заглушке | `node -e` с `vm` | Порядок A, B, `<b>x</b>`, `C  c`; отметка B и снятие не меняют порядок | PASS |

Разовые прогоны и headless-прогоны агентов — только вспомогательное свидетельство: они не являются тестами репозитория и не заменяют проверку в браузере, поэтому статусы строк 9 и 27 не повышены.

### Probe Execution

Step 7c: SKIPPED — проб (`scripts/*/tests/probe-*.sh`) в проекте нет, планы их не объявляют.

### Requirements Coverage

Все семь ID фазы объявлены во frontmatter планов (01-01: TASK-01, TASK-02, TASK-03, PLAT-01, PLAT-02, TEST-01; 01-02: TASK-04, TASK-03, TEST-01). REQUIREMENTS.md закрепляет за Phase 1 ровно эти семь ID. ORPHANED нет.

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| TASK-01 | 01-01 | Добавление по Enter или кнопкой «Добавить» | SATISFIED | Truth 2; M1–M3 одобрены на 1b4c006 |
| TASK-02 | 01-01 | Пустой и пробельный текст не добавляется | SATISFIED | Truths 3, 8; поведение поля на странице — human (truth 9) |
| TASK-03 | 01-01, 01-02 | Список в порядке добавления | SATISFIED | Truths 2, 28 |
| TASK-04 | 01-02 | Отметка и снятие, зачёркивание | SATISFIED | Truth 4; клик по тексту и внешний вид — human |
| PLAT-01 | 01-01 | Без зависимостей и сборки, классический скрипт | SATISFIED | Truths 1, 14 |
| PLAT-02 | 01-01 | Русский интерфейс | SATISFIED | Truths 15, 16 |
| TEST-01 | 01-01, 01-02 | `node --test`, защищённый `module.exports` | SATISFIED | Truths 5, 14, 26 |

### Prohibitions

| Prohibition | Tier | Verdict | Disposition |
|-------------|------|---------|-------------|
| Текст задач и данные об использовании не покидают устройство | test | Нарушений не найдено; дескриптора check_* нет | unverified, flagged — в human_verification |
| Состояние выполнения не только цветом, видимый фокус не убирается | judgment | Нарушений по коду не найдено (оценка LLM, не окончательная) | unverified, flagged — в human_verification |

### Anti-Patterns Found

`TBD`, `FIXME`, `XXX`, `TODO`, `HACK`, заглушек и пустых реализаций в пяти файлах нет (совпадения по слову `placeholder` — HTML-атрибут и CSS-псевдоэлемент).

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `logic.js` | 9-10 | `trim()` пропускает символы нулевой ширины (U+200B и т. п.) (IN-01 из ревью) | Info | Можно создать визуально пустую задачу; TASK-02 говорит о пробелах и не нарушен |
| `index.html` | 60-63 | После выделения текста в строке фокус остаётся на её чекбоксе (IN-02) | Info | Следующий Space переключит задачу; отменяется повторным Space |
| `index.html` | 60-63 | Обработчик `click` добавлен вопреки тексту плана 01-02 («нет `addEventListener('click'`») | Info | Обоснованное исправление ревью, must-have не нарушает, покрыто тестом |
| `01-VALIDATION.md` | frontmatter | `nyquist_compliant: false`, а в Sign-Off отмечено, что установлено `true` | Info | Расхождение в документации, на цель фазы не влияет |

Замечания UI-ревью (нет объявления изменений для скринридеров, при отключённом JS форма выглядит рабочей) вне must-haves фазы. Firefox, Safari и сенсорный ввод не проверялись (A-4).

### Human Verification Required

Полные шаги и ожидания — в `human_verification` во frontmatter. Браузер: Chrome или Edge, открывать по file://.

1. **M1–M3, повторно** — добавление по Enter и кнопкой (одобрено на 1b4c006, после этого страница менялась).
2. **M4** — пустое состояние и пустой или пробельный ввод (закрывает truth 9).
3. **M5** — отметка кликом по тексту и по чекбоксу, hover (закрывает truth 27).
4. **M6–M8 и 320px** — клавиатура, кольца фокуса, длинный текст, `<b>x</b>`, F5 (закрывает truths 20, 23). Кольцо поля ввода без отступа — принятое отклонение.
5. **Фокус и прокрутка после исправлений ревью** — клик по строке без прыжка, кольцо после мыши и клавиатуры.
6. **Запрет (judgment): доступность** — unverified-prohibition, human review recommended.
7. **Запрет (test-tier): приватность** — unverified-prohibition, human review recommended.

### Gaps Summary

Пробелов нет. Цель фазы подтверждена кодом и тестами настолько, насколько это возможно без браузера; статус `human_needed` вызван непроверенными вручную M4–M8, шириной 320px, поведением фокуса и прокрутки после ревью и двумя запретами, ожидающими решения человека.

---

_Verified: 2026-12-24T16:49:49Z_
_Verifier: Claude (gsd-verifier)_
