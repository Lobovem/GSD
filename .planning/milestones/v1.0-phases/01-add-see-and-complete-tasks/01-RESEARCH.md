# Phase 1: Add, See and Complete Tasks - Research

**Researched:** 2026-12-24
**Domain:** Статическая страница на ванильном HTML/CSS/JS (file://) + чистая логика, тестируемая `node --test`
**Confidence:** HIGH (для Chromium и Node 24.15.0; Firefox и Safari не проверялись)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Page look & layout
- **D-01:** Раскладка — центрированная карточка шириной ~480px на светло-сером фоне.
- **D-02:** Заголовок страницы — «Список дел»; тот же текст в `<title>`.
- **D-03:** Стиль — чистый минимализм: системный шрифт, умеренные отступы, тонкие границы, простой hover. Без теней и анимаций.
- **D-04:** CSS живёт в отдельном файле `style.css`, подключённом через `<link rel="stylesheet">` (работает с file://). Это третий файл в дополнение к `index.html` + `logic.js`; PROJECT.md (Constraints → Structure) обновлён.

#### Adding flow
- **D-05:** После успешного добавления поле ввода очищается и фокус остаётся в нём (в том числе после клика по кнопке «Добавить»).
- **D-06:** Сохраняемый текст обрезается по краям (`trim`); пробелы внутри сохраняются. Обрезка — часть логики в `logic.js` и покрыта тестами.
- **D-07:** У поля ввода `maxlength="200"`.
- **D-08:** Плейсхолдер поля — «Новая задача».

#### Empty states & feedback
- **D-09:** При пустом списке показывается приглушённый серый текст «Задач пока нет»; исчезает при появлении первой задачи.
- **D-10:** Попытка добавить пустой текст или только пробелы молча игнорируется — без подсветки и сообщений; фокус остаётся в поле.
- **D-11:** Если введены только пробелы и отправлено — поле очищается (задача не добавляется).

#### Done-task appearance
- **D-12:** Выполненная задача: текст зачёркнут (`line-through`) и приглушён серым цветом.
- **D-13:** Выполненные задачи остаются на своём месте — порядок всегда порядок добавления (TASK-03).
- **D-14:** Клик по тексту задачи тоже переключает чекбокс (текст обёрнут в `<label>` или связан с чекбоксом).

### Claude's Discretion
- Модель данных и API `logic.js` (форма объекта задачи, генерация id, чистые функции vs мутирующие) — на усмотрение планировщика, при условии тестируемости через `node --test`.
- Точные цвета, отступы и размеры в рамках «чистого минимализма».
- Структура тестовых файлов (например, `logic.test.js` в корне или `test/`), лишь бы `node --test` в корне их находил.

### Deferred Ideas (OUT OF SCOPE)
- **Конфликт для Фазы 2:** D-14 (клик по тексту переключает чекбокс) пересекается с TASK-06 (двойной клик по тексту — редактирование): двойной клик по `<label>` дважды переключит чекбокс. Нужно решить при обсуждении Фазы 2 (например, отменять переключение при dblclick или отвязать текст от чекбокса).

Точные цвета, размеры, тексты и поведение уже закреплены в утверждённом `01-UI-SPEC.md`. Планировщик берёт их оттуда.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| TASK-01 | Добавить задачу по Enter или кнопке «Добавить» | Один `<form>` + событие `submit` + `preventDefault()` (Pattern 3) |
| TASK-02 | Пустой и пробельный текст не добавляется | `trim()` в `addTask`, возврат того же state (Pattern 2) |
| TASK-03 | Все задачи в порядке добавления | Массив с добавлением в конец; `render()` не сортирует |
| TASK-04 | Чекбокс, зачёркивание выполненной | `toggleTask` + класс `done` + восстановление фокуса (Pattern 4) |
| PLAT-01 | Без зависимостей и сборки, `logic.js` классическим скриптом | Pattern 1; статический тест `page.test.js` |
| PLAT-02 | Интерфейс на русском | `lang="ru"`, `<meta charset="utf-8">`; статический тест |
| TEST-01 | `node --test`, защищённый `module.exports` | Pattern 1, Validation Architecture |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

Источник: `.claude/CLAUDE.md` [VERIFIED: прочитан в этой сессии]

- Только HTML + CSS + ванильный JavaScript: без зависимостей и без сборки.
- `index.html` (разметка/UI) + `logic.js` (чистая логика, классический `<script>`, защищённый `module.exports`). `style.css` добавлен решением D-04.
- Тесты только встроенным `node --test`.
- Должно работать при открытии `index.html` напрямую (file://) в современном браузере.
- Состояние только в памяти; перезагрузка очищает задачи.
- Правки в репозитории только через GSD-команды.
- Документы `.planning/` на русском; заголовки, ключи, ID, статусы, код и команды на английском.
- Project skills не найдены.

## Summary

Стек полностью зафиксирован, устанавливать нечего. Основные риски лежат не в коде логики, а в стыках: классический скрипт делит глобальную область с inline-скриптом, полная перерисовка списка теряет фокус, CSS `display` перебивает `hidden`, а `node --test` при нуле найденных тестов завершается с кодом 0.

Все ключевые паттерны проверены прототипом во временной папке вне репозитория: 5 тестов на Node 24.15.0 прошли, а страница по file:// прогнана в headless Chrome 159 и Edge 159 через DevTools Protocol с настоящими событиями клавиатуры и мыши (финальная версия примеров ниже перепроверена в Chrome; Edge проверял предыдущую версию без `[hidden]`-правила, `noscript`, `viewport` и guard в `change`).

**Primary recommendation:** чистые иммутабельные функции в `logic.js`, одна переменная `state` и одна функция `render()` в inline-скрипте в конце `<body>`; тесты `logic.test.js` и `page.test.js` в корне.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Модель задач, `trim`, отклонение пустого, переключение | Browser: `logic.js` (без DOM) | Node (тесты) | Тестируется без браузера |
| Ввод, отрисовка, фокус, пустое состояние | Browser: inline-скрипт `index.html` | — | Всё, что касается DOM |
| Оформление, зачёркивание | Browser: `style.css` | — | D-04, без inline-`style` |
| Хранение | Память (переменная `state`) | — | По требованию сохранения нет |

Серверных, сетевых и storage-уровней в фазе нет.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| HTML / CSS / JavaScript | браузерные | Страница | Зафиксировано в CLAUDE.md |
| `node:test` | Node 24.15.0 [VERIFIED: `node --version`] | Запуск тестов | Встроен в Node |
| `node:assert/strict` | то же | Проверки | Строгое сравнение по умолчанию |

### Alternatives Considered

Не рассматривались: стек зафиксирован.

**Installation:** не требуется. `package.json` не нужен: без него `.js` в этом проекте загружается как CommonJS [VERIFIED: probe Node 24.15.0]. Не добавлять.

## Package Legitimacy Audit

Внешние пакеты не устанавливаются. **Packages removed due to [SLOP] verdict:** none. **Packages flagged as suspicious [SUS]:** none.

## Architecture Patterns

### System Architecture Diagram

```
file:// index.html ──> style.css
        │
        ├─> <script src="logic.js">   (глобальные функции)
        └─> inline <script>: state = createState(); render()

Enter / «Добавить» ─> form "submit" ─> preventDefault ─> addTask(state, value)
                                         │ пусто после trim? -> тот же state
                                         v
                                очистить поле, фокус в поле ─┐
Клик по тексту / чекбоксу / Space ─> "change" на ul ─> toggleTask(state, id)
                                                             │
                                                             v
                                  render(): listTasks(state) -> li/label/checkbox/span
                                            empty.hidden = length > 0
                                  после toggle: фокус на чекбокс с тем же data-id
```

### Recommended Project Structure

```
/
├── index.html       # разметка + связывание DOM с логикой (inline script)
├── style.css        # все стили
├── logic.js         # чистая логика, без document/window
├── logic.test.js    # тесты логики
└── page.test.js     # статические проверки index.html (PLAT-01, PLAT-02)
```

### Pattern 1: Classic script with guarded export

**What:** функции объявляются на верхнем уровне (в браузере они становятся глобальными), экспорт выполняется только там, где есть `module`. Форма guard взята из `01-CONTEXT.md:73`: ``if (typeof module !== 'undefined' && module.exports) { ... }`` [VERIFIED: .planning/phases/01-add-see-and-complete-tasks/01-CONTEXT.md:73].

**Правила:**
- `typeof module` обязателен: прямое обращение к `module` в браузере даст `ReferenceError`.
- Никаких `export`/`import` и `type="module"`: по file:// Chromium блокирует модульный скрипт по CORS [VERIFIED: probe Chrome/Edge 159].
- Все top-level имена `logic.js` занимают глобальную область. Inline-скрипт не должен объявлять такие же: `const addTask` даёт `SyntaxError: Identifier 'addTask' has already been declared`, и весь inline-скрипт не выполняется [VERIFIED: probe Chrome/Edge 159], а повторная `function addTask` молча заменяет логику [VERIFIED: probe `node:vm`]. Обработчики называть иначе (`onSubmit`, `onToggle`) или делать анонимными.

### Pattern 2: Pure immutable logic API

**What:** state передаётся аргументом и возвращается новым; операция без эффекта возвращает тот же объект, что удобно проверять через `assert.strictEqual`. Это рекомендация в рамках Claude's Discretion, а не существующий код.

```js
// logic.js
'use strict';

function createState() {
  return { tasks: [], nextId: 1 };
}

function addTask(state, text) {
  const trimmed = String(text).trim();
  if (trimmed === '') return state;
  const task = { id: state.nextId, text: trimmed, done: false };
  return { tasks: [...state.tasks, task], nextId: state.nextId + 1 };
}

function toggleTask(state, id) {
  return {
    ...state,
    tasks: state.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
  };
}

function listTasks(state) {
  return state.tasks.slice();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { createState, addTask, toggleTask, listTasks };
}
```

Расширение без переделки (в Фазе 1 не реализовывать): Фаза 2 добавляет `removeTask(state, id)` и `editTask(state, id, text)` с тем же правилом `trim`/пусто; Фаза 3 добавляет `listTasks(state, filter = 'all')`. `nextId` в state не переиспользует id после удаления, поэтому `tasks.length + 1` и `Date.now()` не нужны.

### Pattern 3: One form, one submit path

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Список дел</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main class="card">
    <noscript><p>Список дел не работает без JavaScript. Включите JavaScript в браузере и обновите страницу.</p></noscript>
    <h1>Список дел</h1>
    <form id="add-form">
      <input id="new-task" type="text" maxlength="200" autocomplete="off" autofocus
             aria-label="Новая задача" placeholder="Новая задача">
      <button type="submit">Добавить</button>
    </form>
    <p id="empty" class="empty">Задач пока нет</p>
    <ul id="task-list" class="tasks"></ul>
  </main>
  <script src="logic.js"></script>
  <script>
    /* Pattern 4 */
  </script>
</body>
</html>
```

Скрипты стоят в конце `<body>`, поэтому DOM уже существует. Отдельные обработчики `keydown` для Enter и `click` для кнопки не нужны.

### Pattern 4: State -> render, focus restore

```js
'use strict';
let state = createState();
const form = document.getElementById('add-form');
const input = document.getElementById('new-task');
const list = document.getElementById('task-list');
const empty = document.getElementById('empty');

function render() {
  const tasks = listTasks(state);
  list.replaceChildren(...tasks.map((task) => {
    const li = document.createElement('li');
    if (task.done) li.className = 'done';
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = task.done;
    box.dataset.id = String(task.id);
    const span = document.createElement('span');
    span.textContent = task.text;
    label.append(box, span);
    li.append(label);
    return li;
  }));
  empty.hidden = tasks.length > 0;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  state = addTask(state, input.value);
  input.value = '';   // D-05 и D-11: очищать всегда
  input.focus();      // D-05: после клика по кнопке фокус иначе не в поле
  render();
});

list.addEventListener('change', (event) => {
  if (!event.target.matches('input[type="checkbox"]')) return;
  const id = Number(event.target.dataset.id);   // dataset всегда строка
  state = toggleTask(state, id);
  render();
  list.querySelector(`input[data-id="${id}"]`)?.focus();
});

render();
```

Минимум CSS, влияющий на поведение (остальное по UI-SPEC):

```css
[hidden] { display: none !important; }
.tasks label { display: flex; gap: 8px; padding: 8px; }
.tasks span { min-width: 0; overflow-wrap: anywhere; white-space: pre-wrap; }
.done span { text-decoration: line-through; color: #6B7280; }
```

### Anti-Patterns to Avoid
- **`innerHTML` с текстом задачи:** XSS и искажение ввода вида `<b>`. Только `textContent`.
- **Состояние в DOM** (читать `li` как источник истины): сломает фильтр Фазы 3.
- **`form.submit()`:** обходит событие `submit`; для программной отправки `form.requestSubmit()` [ASSUMED].
- **Обработчик на каждом чекбоксе:** делегирование `change` на `ul` переживает перерисовку.
- **DOM-код в `logic.js`:** `require` в Node упадёт на `document`.
- **Заготовки фильтра, удаления, редактирования:** вне фазы.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Отправка по Enter | `keydown` с проверкой `key === 'Enter'` | `<form>` + `submit` | Один путь для Enter и кнопки |
| Переключение по клику на текст | `click` на `span` | обёртка `<label>` | Нативно, без двойных срабатываний |
| Чекбокс | кастомный `div` | `<input type="checkbox">` + `accent-color` | Клавиатура и доступность бесплатно |
| Экранирование текста | своя функция escape | `textContent` | Нечего ошибиться |
| Ограничение длины | проверка в обработчике | `maxlength="200"` (D-07) | Нативно |
| Тестовый DOM | самодельный fake `document` | ручная проверка в браузере | jsdom запрещён, а подделка проверяет саму себя |

## Common Pitfalls

### Pitfall 1: Vacuous green test run
**What goes wrong:** `node --test` в папке без тестов печатает `tests 0` и выходит с кодом 0 [VERIFIED: probe Node 24.15.0].
**How to avoid:** в acceptance criteria проверять `tests` > 0 и `fail 0`, а не только код выхода.

### Pitfall 2: Test file not discovered
**What goes wrong:** без аргументов запускаются `*.test.js`, `*-test.js`, `*_test.js`, `test-*.js`, `test.js` и всё внутри `test/` (также `.cjs`, `.mjs` и TS-варианты) [CITED: nodejs.org/docs/latest-v24.x/api/test.html]. Не найдены: `logic.spec.js`, `logic.tests.js`, `tests.js`, `tests/`, `__tests__/`; пропущены `node_modules/`, `.claude/`, `.planning/` [VERIFIED: probe Node 24.15.0].
**How to avoid:** имена `logic.test.js` и `page.test.js` в корне. Тесты в CommonJS (`require`); в `.mjs` `require` недоступен.

### Pitfall 3: `"type": "module"` above the project
**What goes wrong:** с таким `package.json` выше по дереву `require('./logic.js')` вернул объект без экспортов, без ошибки на этапе `require` [VERIFIED: probe Node 24.15.0]. Сейчас `package.json` нет ни в `D:\Work\gsd-sandbox`, ни в `D:\Work`, ни в `D:\` [VERIFIED: `ls`].
**Warning signs:** `TypeError: createState is not a function`.

### Pitfall 4: Page reload on submit
**What goes wrong:** без `preventDefault()`, а также при любой ошибке в скрипте до назначения обработчика, отправка формы перезагружает страницу и задачи исчезают.
**Warning signs:** страница «мигает», список пуст; смотреть консоль (F12).

### Pitfall 5: `hidden` overridden by CSS
**What goes wrong:** `.empty { display: block }` показывает элемент, несмотря на `hidden` [CITED: developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden] [VERIFIED: probe Chrome/Edge 159].
**How to avoid:** правило `[hidden] { display: none !important; }`. Проверять computed style или глазами, а не свойство `hidden`.

### Pitfall 6: Focus lost after re-render
**What goes wrong:** после `replaceChildren` активным становится `BODY` [VERIFIED: probe Chrome/Edge 159].
**How to avoid:** фокус по `data-id` (Pattern 4). Проверено: после клика мышью кольцо фокуса не появляется, после Space появляется; прокрутка страницы не прыгает.

### Pitfall 7: Label-wrapped checkbox
**What goes wrong:** (a) `label` по умолчанию строчный, поэтому без `display: flex` кликабельна не вся ширина строки; (b) двойной клик по тексту даёт два события `change` [VERIFIED: probe Chrome/Edge 159]. Пункт (b) для Фазы 1 нормален и относится к отложенному конфликту Фазы 2.
**How to avoid:** слушать `change`, а не `click` на `label` (клик по `label` порождает ещё и клик по чекбоксу).

### Pitfall 8: `trim()` and `maxlength` limits
**What goes wrong:** `trim()` убирает неразрывный и идеографический пробелы, но не zero-width space U+200B [VERIFIED: probe Node 24.15.0]. `maxlength` ограничивает ввод пользователя (250 -> 200), но не присваивание из скрипта [VERIFIED: probe Chrome/Edge 159].
**How to avoid:** ничего не добавлять сверх D-06/D-07; не писать тестов, ожидающих обрезку до 200 в `logic.js`.

## Code Examples

Оба файла выполнены на прототипе: 5 тестов прошли [VERIFIED: probe Node 24.15.0].

### logic.test.js
```js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createState, addTask, toggleTask, listTasks } = require('./logic.js');

test('addTask trims and appends in order, keeping inner spaces', () => {
  let state = createState();
  state = addTask(state, '  первая  задача ');
  state = addTask(state, 'вторая');
  assert.deepEqual(listTasks(state), [
    { id: 1, text: 'первая  задача', done: false },
    { id: 2, text: 'вторая', done: false },
  ]);
});

test('addTask ignores empty and whitespace-only text', () => {
  const state = createState();
  for (const text of ['', '   ', '\t\n', '\u00a0']) {
    assert.strictEqual(addTask(state, text), state);
  }
});

test('toggleTask flips only the target and does not mutate the input', () => {
  const before = addTask(addTask(createState(), 'a'), 'b');
  const after = toggleTask(before, 2);
  assert.deepEqual(listTasks(after).map((t) => t.done), [false, true]);
  assert.deepEqual(listTasks(before).map((t) => t.done), [false, false]);
  assert.deepEqual(toggleTask(after, 2), before);
});
```

### page.test.js
```js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

test('index.html loads logic.js as a classic script and style.css', () => {
  assert.match(html, /<script src="logic\.js"><\/script>/);
  assert.match(html, /<link rel="stylesheet" href="style\.css">/);
  assert.doesNotMatch(html, /type="module"/);
  assert.doesNotMatch(html, /(src|href)="(https?:)?\/\//);
});

test('index.html declares Russian UI and UTF-8', () => {
  assert.match(html, /<html lang="ru">/);
  assert.match(html, /<meta charset="utf-8">/);
  for (const copy of ['<title>Список дел</title>', 'Добавить', 'Новая задача', 'Задач пока нет']) {
    assert.ok(html.includes(copy), copy);
  }
});
```

## Walking Skeleton Guidance

Рекомендуемая нарезка (MVP, `tdd_mode: true` в config: сначала падающий тест):

1. **Сквозной скелет:** тест на `addTask` -> `logic.js` -> `index.html` с формой и списком; задача добавляется на странице, открытой с диска.
2. **Выполнение:** тест на `toggleTask` -> чекбокс, класс `done`, фокус.
3. **Контракт UI:** `style.css` по UI-SPEC, пустое состояние, `noscript`, `page.test.js`, ручная проверка.

«Деплой» скелета здесь означает открытие файла с диска. БД, сервера и маршрутов нет.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Jest/Mocha для маленьких проектов | встроенный `node:test` | стабилен с Node 20 [ASSUMED] | Без зависимостей |
| `innerHTML = ''` + `appendChild` | `replaceChildren()` | — [ASSUMED] | Одна операция |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Firefox и Safari ведут себя так же, как Chromium (фокус, `label`, file://) | Summary, Pitfalls | Мелкие расхождения в фокусе; проверить вручную, если эти браузеры важны |
| A2 | `form.submit()` не вызывает событие `submit`, `requestSubmit()` вызывает | Anti-Patterns | Низкий: в плане ни то ни другое не используется |
| A3 | История версий `node:test` и `replaceChildren` | State of the Art | Нет влияния |
| A4 | Соответствие категорий ASVS 4.0.3 выбрано по памяти | Security Domain | Только формулировки |

## Open Questions

Блокирующих вопросов нет. Для обсуждения Фазы 2: конфликт D-14 и двойного клика подтверждён прототипом (Pitfall 7).

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | TEST-01 | ✓ | 24.15.0 | — |
| Google Chrome | ручная проверка | ✓ | 159.0.8154.113 | Edge |
| Microsoft Edge | ручная проверка | ✓ | 159.0.4402.78 | Chrome |
| Firefox | дополнительная проверка | ✗ (не найден в стандартном пути) | — | не требуется |

**Missing dependencies with no fallback:** нет.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | `node:test` + `node:assert/strict` (Node 24.15.0) |
| Config file | none |
| Quick run command | `node --test logic.test.js` |
| Full suite command | `node --test` |

Запускать из корня проекта. Явно указанный отсутствующий файл даёт код 1; передача каталога (`node --test test/`) тоже завершается ошибкой [VERIFIED: probe Node 24.15.0].

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| TASK-01 | Добавление (логика) | unit | `node --test logic.test.js` | ❌ Wave 0 |
| TASK-01 | Enter и кнопка на странице | manual | шаги M2, M3 | manual-only |
| TASK-02 | Отклонение пустого/пробельного | unit + manual | `node --test logic.test.js`; M4 | ❌ Wave 0 |
| TASK-03 | Порядок добавления | unit + manual | `node --test logic.test.js`; M2 | ❌ Wave 0 |
| TASK-04 | Переключение; зачёркивание | unit + manual | `node --test logic.test.js`; M5 | ❌ Wave 0 |
| PLAT-01 | Классический скрипт, нет внешних ресурсов | smoke + manual | `node --test page.test.js`; M1 | ❌ Wave 0 |
| PLAT-02 | Русские тексты, `lang`, charset | smoke + manual | `node --test page.test.js`; M1 | ❌ Wave 0 |
| TEST-01 | Набор проходит, тестов > 0 | unit | `node --test` | ❌ Wave 0 |

`manual-only`: в репозитории нет браузерного инструмента, а зависимости запрещены.

### Sampling Rate
- **Per task commit:** `node --test logic.test.js`
- **Per wave merge:** `node --test` (`tests` > 0, `fail 0`)
- **Phase gate:** полный набор зелёный и пройден чек-лист M1-M8 до `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `logic.test.js` — TASK-01..04, TEST-01
- [ ] `page.test.js` — PLAT-01, PLAT-02
- Установка фреймворка не нужна; `conftest`-аналоги не нужны.

### Manual Verification (file://)

Открыть `index.html` двойным кликом (адрес начинается с `file://`), открыть консоль (F12).

| # | Действие | Ожидание |
|---|----------|----------|
| M1 | Открыть страницу | Русские тексты без «кракозябр», «Задач пока нет», курсор в поле, консоль пуста |
| M2 | Ввести «A», Enter; ввести «B», Enter | Порядок A, B; поле пустое, фокус в нём; подсказка скрыта; страница не перезагрузилась |
| M3 | Ввести «C», кликнуть «Добавить» | C в конце; фокус вернулся в поле |
| M4 | Enter на пустом поле; ввести пробелы, Enter | Ничего не добавлено, без сообщений; поле пустое |
| M5 | Клик по тексту B, затем по его чекбоксу | Отмечается и снимается; зачёркнуто и серое; B остаётся на месте |
| M6 | Tab до чекбокса, Space несколько раз | Переключается; кольцо фокуса остаётся на том же чекбоксе |
| M7 | Добавить `<b>x</b>` и длинное слово без пробелов; ширина 320px в DevTools | Теги видны буквально; перенос строк; горизонтальной прокрутки нет |
| M8 | F5 | Список пуст (так задумано) |

### Optional automated browser check

Не часть репозитория и не замена тестам: проверяющий агент может прогнать M1-M7 скриптом во временной папке без зависимостей [VERIFIED: выполнено в этой сессии на Chrome и Edge 159]:

1. `spawn` браузера с `--headless=new --remote-debugging-port=0 --user-data-dir=<temp>`.
2. Порт взять из первой строки `<temp>/DevToolsActivePort`; `fetch('http://127.0.0.1:<port>/json/list')`; подключиться встроенным `WebSocket` Node к `webSocketDebuggerUrl` цели типа `page`.
3. `Page.navigate` на `pathToFileURL(index.html)`; `Input.insertText`, `Input.dispatchKeyEvent` (для Enter: `type: 'keyDown'`, `text: '\r'`, `windowsVirtualKeyCode: 13`), `Input.dispatchMouseEvent`; проверки через `Runtime.evaluate`; ошибки через `Runtime.exceptionThrown` и `Log.entryAdded`; ширина 320px через `Emulation.setDeviceMetricsOverride`.
4. Завершить через `Browser.close`.

## Security Domain

`security_enforcement: true`, ASVS level 1 (config).

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | пользователей нет |
| V3 Session Management | no | сессий нет |
| V4 Access Control | no | всё локально |
| V5 Input Validation | yes | `trim` + отклонение пустого в `logic.js`; `maxlength`; вывод через `textContent` |
| V6 Cryptography | no | не используется |

### Known Threat Patterns for static vanilla JS

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| DOM XSS через текст задачи | Tampering / Elevation | `createElement` + `textContent`; без `innerHTML`, `eval` |
| Подмена стороннего ресурса | Tampering | нет CDN и внешних ресурсов (проверяет `page.test.js`) |

CSP через `<meta>` в фазе не нужна: она заблокировала бы inline-скрипт без дополнительной настройки [ASSUMED].

## Sources

### Primary (HIGH confidence)
- Локальные прогоны: Node 24.15.0 (обнаружение тестов, коды выхода, экспорт, `trim`); headless Chrome 159 и Edge 159 по file://
- `01-CONTEXT.md`, `01-UI-SPEC.md`, `REQUIREMENTS.md`, `ROADMAP.md`, `.claude/CLAUDE.md`

### Secondary (MEDIUM confidence)
- https://nodejs.org/docs/latest-v24.x/api/test.html — шаблоны обнаружения тестов
- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden — `display` перебивает `hidden`

### Tertiary (LOW confidence)
- Пункты Assumptions Log

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — зафиксирован, версии проверены локально
- Architecture: HIGH — прототип прошёл в Node и Chromium
- Pitfalls: HIGH для Chromium и Node 24; вне их не проверено

**Research date:** 2026-12-24
**Valid until:** 2027-01-23
