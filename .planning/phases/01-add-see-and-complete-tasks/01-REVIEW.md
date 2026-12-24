---
phase: 01-add-see-and-complete-tasks
reviewed: 2026-12-24T00:00:00Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - index.html
  - style.css
  - logic.js
  - logic.test.js
  - page.test.js
findings:
  critical: 0
  warning: 3
  info: 1
  total: 4
  necessity: 0
status: issues_found
---

# Phase 1: Code Review Report

**Reviewed:** 2026-12-24
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Summary

Проверены `index.html`, `style.css`, `logic.js` и оба тестовых файла. `node --test`: 29 из 29 проходят. Уязвимостей не найдено: текст задачи выводится только через `textContent`, внешних ресурсов нет.

Главная проблема касается тестов: inline-скрипт страницы ни разу не выполняется, поэтому набор остаётся зелёным даже при синтаксической ошибке в нём. Кроме того, `listTasks` отдаёт ссылки на объекты состояния, а клик по длинной строке у верхнего края окна сдвигает прокрутку.

Как проверялось:

- WR-01: мутации во временных копиях проекта, исходники не менялись.
- WR-02 и IN-01: вызовы `logic.js` из Node.
- WR-03: `index.html` в headless Edge с настоящими событиями мыши. Там же: после клика мышью кольцо фокуса не появляется, при 320px горизонтальной прокрутки нет.

Повторно не поднимались: двойное переключение при двойном клике (D-14, отложено до Фазы 2), а также уже описанные в `01-UI-REVIEW.md` отсутствие live-области и видимая форма без JavaScript.

Находок категории necessity нет. `?.` в `index.html:63` сейчас избыточен, но понадобится в Фазе 3, когда фильтр сможет убирать отмеченную строку из вида.

## Warnings

### WR-01: Тесты страницы не выполняют inline-скрипт и пропускают полную поломку UI

**File:** `page.test.js:23-46`, `page.test.js:128-183`
**Issue:** Все проверки `index.html` сводятся к поиску подстрок и регулярным выражениям по исходному тексту. Каждая из следующих мутаций `index.html` по отдельности оставляет результат 29 pass / 0 fail:

| Мутация | Что ломается |
|---|---|
| `render(;` в последней строке скрипта (синтаксическая ошибка) | страница не работает совсем |
| удалён `render()` после `addTask` | добавленная задача не появляется |
| удалён `input.value = ''` | нарушены D-05 и D-11 |
| удалён `box.checked = task.done` | отметка слетает после перерисовки |
| `if (!task.done)` вместо `if (task.done)` | зачёркнуты активные задачи |
| `tasks.length > 0` заменено на `false` | «Задач пока нет» не скрывается |
| удалён `render()` после `toggleTask` | зачёркивание не обновляется |

Таким образом, основной сценарий «добавить, увидеть, отметить» автоматически не защищён. В Фазах 2 и 3 меняется тот же путь отрисовки.

**Fix:** Добавить в `page.test.js` поведенческий тест на `node:vm` с минимальной заглушкой DOM (без зависимостей). Такой вариант проверен в отдельном файле: на текущем коде он проходит и ловит все семь мутаций.
```js
const vm = require('node:vm');

function el(tag) {
  return {
    tag, children: [], dataset: {}, handlers: {}, value: '', className: '', hidden: false,
    append(...nodes) { this.children.push(...nodes); },
    replaceChildren(...nodes) { this.children = nodes; },
    addEventListener(type, fn) { this.handlers[type] = fn; },
    matches() { return this.type === 'checkbox'; },
    querySelector() { return null; },
    focus() {},
  };
}

test('inline script adds and toggles a task', () => {
  const byId = { 'add-form': el('form'), 'new-task': el('input'), 'task-list': el('ul'), empty: el('p') };
  const context = vm.createContext({ document: { getElementById: (id) => byId[id], createElement: el } });
  vm.runInContext(logic, context);
  vm.runInContext(inlineScript, context);

  const { 'add-form': form, 'new-task': input, 'task-list': list, empty } = byId;
  assert.equal(empty.hidden, false);

  input.value = 'молоко';
  form.handlers.submit({ preventDefault() {} });
  assert.equal(input.value, '');
  assert.equal(empty.hidden, true);
  assert.equal(list.children.length, 1);

  const row = () => {
    const [box, span] = list.children[0].children[0].children;
    return { box, span, done: list.children[0].className === 'done' };
  };
  assert.equal(row().span.textContent, 'молоко');
  assert.equal(row().box.checked, false);

  list.handlers.change({ target: row().box });
  assert.equal(row().box.checked, true);
  assert.equal(row().done, true);
});
```

### WR-02: `listTasks` возвращает ссылки на объекты задач из состояния

**File:** `logic.js:21-23`, `logic.test.js:58-66`
**Issue:** `state.tasks.slice()` копирует только массив, объекты задач остаются общими. Проверено:
```js
const t = listTasks(state);
t[0].done = true;
t[0].text = 'x';
listTasks(state); // [ { id: 1, text: 'x', done: true } ]
```
Тест называется «listTasks returns a copy that cannot change the state», но проверяет только `push` и `splice`, поэтому обещанная гарантия ложна. Сейчас `render()` объекты не изменяет, так что видимого бага нет. Но редактирование в Фазе 2 может тихо мутировать состояние, в том числе предыдущие его версии: `addTask` и `toggleTask` переиспользуют неизменённые объекты.

**Fix:**
```js
function listTasks(state) {
  return state.tasks.map((task) => ({ ...task }));
}
```
И дополнить тест:
```js
listTasks(state)[0].done = true;
assert.strictEqual(listTasks(state)[0].done, false);
```

### WR-03: Возврат фокуса после клика мышью сдвигает прокрутку страницы

**File:** `index.html:63`
**Issue:** `focus()` без `preventScroll` прокручивает страницу к чекбоксу. Чекбокс стоит у первой строки задачи (`style.css:106-127`). Если пользователь кликает по нижней части многострочной задачи, верх которой ушёл за край окна, страница прыгает под курсором. Воспроизведено в headless Edge (окно 320x300, шесть длинных задач): `scrollY` изменился с 699 до 510 от одного клика по тексту. Следующий клик в ту же точку может попасть уже в другую строку.

**Fix:**
```js
list.querySelector(`input[data-id="${id}"]`)?.focus({ preventScroll: true });
```
Одновременно нужно обновить строку `selector` в `page.test.js:176`: она дословно закрепляет вызов `?.focus()`.

## Info

### IN-01: Задача из невидимых символов проходит проверку на пустоту

**File:** `logic.js:9-10`
**Issue:** `trim()` не удаляет символы нулевой ширины и управления направлением (U+200B, U+200E, U+2060). `addTask(createState(), '\u200B\u200E')` создаёт задачу, которая выглядит как пустая строка с чекбоксом. Такое возможно при вставке из буфера обмена. Удаления в Фазе 1 нет, поэтому убрать такую строку можно только перезагрузкой, вместе со всем списком.
**Fix:** Проверять наличие видимых символов, не меняя сохраняемый текст (иначе пострадают эмодзи с U+200D):
```js
if (trimmed.replace(/[\s\p{Cc}\p{Cf}]/gu, '') === '') return state;
```

---

_Reviewed: 2026-12-24_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
