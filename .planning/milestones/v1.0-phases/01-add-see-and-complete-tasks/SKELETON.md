# Walking Skeleton — Simple Todo

**Phase:** 1
**Generated:** 2026-12-24

## Capability Proven End-to-End

Пользователь открывает `index.html` двойным кликом прямо с диска (file://), вводит задачу, нажимает Enter или «Добавить» — и задача появляется в списке; та же логика в `logic.js` проверяется `node --test` без сторонних пакетов.

Сквозной путь строит трассер плана 01-01 (Task 1). Остальные задачи фазы расширяют его, не меняя решений ниже.

## Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Framework | Нет: чистый HTML + CSS + ванильный JavaScript, классические `<script>` (не ES-модули) | PROJECT Constraints и PLAT-01; по file:// Chromium блокирует модульные скрипты по CORS (RESEARCH Pattern 1) |
| Data layer | Только память: неизменяемый объект `state` формы `{ tasks: [{ id, text, done }], nextId }`; запись — `addTask` / `toggleTask` возвращают новый state, чтение — `listTasks(state)`; no-op возвращает тот же объект | PROJECT: «State: in-memory only»; чистые функции тестируются без браузера; `nextId` не переиспользует id после будущего удаления (Фаза 2) |
| Logic/UI boundary | `logic.js` без DOM, функции верхнего уровня = глобальные имена в браузере, экспорт для Node через `if (typeof module !== 'undefined' && module.exports)`; inline-скрипт в конце `<body>` держит единственную переменную `let state` и функцию `render()` | Одна и та же логика работает в браузере и в `require` из тестов; inline-скрипт не переобъявляет имена `logic.js` (иначе SyntaxError или тихая подмена) |
| Rendering | Полная перерисовка `list.replaceChildren(...)` из `listTasks(state)`; текст только через `textContent`; события делегируются на `ul#task-list` (`change`) и `form#add-form` (`submit`); фокус после перерисовки восстанавливается по `data-id` | Состояние никогда не читается из DOM — фильтр Фазы 3 и правки Фазы 2 ложатся поверх без переделки; `textContent` закрывает DOM XSS |
| Styling | Один файл `style.css` через `<link rel="stylesheet">`, токены цвета в `:root`, без inline-`style`, без внешних ресурсов | D-04, UI-SPEC Design System |
| Auth | Нет: один локальный пользователь, нет сессий и сервера | PROJECT Out of Scope (бэкенд, учётные записи) |
| Deployment target | Открытие `index.html` двойным кликом (file://) в современном браузере; сервера и сборки нет | PROJECT Constraints → Runtime |
| Test runner | Встроенный `node --test` из корня; файлы `*.test.js` в корне, CommonJS `require`; без `package.json`; успех = сводка `tests` > 0 и `fail 0` | TEST-01; пустой прогон тоже выходит с кодом 0 (RESEARCH Pitfall 1) |
| Directory layout | Плоский корень: `index.html`, `style.css`, `logic.js`, `logic.test.js`, `page.test.js` | PROJECT Constraints → Structure; `node --test` находит `*.test.js` в корне без настройки |

## Stack Touched in Phase 1

- [ ] Project scaffold — файлы в корне, `node --test` как тест-раннер (фреймворка, сборки и линтера нет по ограничению PLAT-01)
- [ ] Routing — единственная «страница» `index.html`, открываемая по file://; маршрутов нет
- [ ] Database — заменена состоянием в памяти: запись через `addTask` (01-01) и `toggleTask` (01-02), чтение через `listTasks`
- [ ] UI — форма `#add-form` (submit → `addTask` → `render`) и чекбоксы в `#task-list` (change → `toggleTask` → `render`)
- [ ] Deployment — документированный локальный запуск: двойной клик по `index.html` (адрес `file://…/index.html`); проверка логики — `node --test` из корня репозитория

## Out of Scope (Deferred to Later Slices)

- Удаление и редактирование задач (TASK-05, TASK-06) — Фаза 2; там же решается конфликт клика по `<label>` (D-14) и двойного клика для редактирования (CONTEXT Deferred Ideas)
- Фильтр «Все» / «Активные» / «Выполненные» (FILT-01..03) — Фаза 3
- Сохранение между перезагрузками (PERS-01, localStorage) — v2; сейчас перезагрузка очищает список намеренно
- Счётчик оставшихся задач (TASK-07) — v2
- Сервер, бэкенд, учётные записи, npm, бандлеры, ES-модули, сторонние тестовые библиотеки, браузерные тест-инструменты в репозитории — исключены PROJECT Out of Scope
- Тёмная тема, анимации, тени — исключены UI-SPEC (`color-scheme: light`) и D-03

## Subsequent Slice Plan

Каждая следующая фаза добавляет один вертикальный срез поверх скелета, не меняя решений выше:

- Phase 2: пользователь удаляет задачу и редактирует её текст на месте — новые чистые функции в `logic.js` с тем же правилом `trim`/отклонения пустого, новые ветки в `render()` и делегированных обработчиках, новые тесты `node --test`
- Phase 3: пользователь переключает фильтр «Все» / «Активные» / «Выполненные» — выборка по фильтру в `logic.js` поверх того же `state`, кнопки фильтра в `index.html`, выделение активного фильтра в `style.css`, новые тесты
