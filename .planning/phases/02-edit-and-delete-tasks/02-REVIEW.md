---
phase: 02-edit-and-delete-tasks
reviewed: 2026-12-24T20:24:00Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - index.html
  - logic.js
  - style.css
  - logic.test.js
  - page.test.js
findings:
  critical: 0
  warning: 5
  info: 2
  total: 7
  necessity: 1
status: issues_found
---

# Phase 2: Code Review Report

**Reviewed:** 2026-12-24T20:24:00Z
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Summary

Проверены изменения Фазы 2 (`f14a22c..HEAD`): удаление и правка на месте. `node --test` даёт 73 из 73. Дополнительно страница прогнана в headless Edge через CDP с событиями мыши и клавиатуры; мутации и пробные исправления делались на временных копиях, исходники не менялись.

В проверенных обычных сценариях дефектов не найдено: Esc отменяет правку, Tab и Shift+Tab сохраняют и переносят фокус по UI-SPEC, клик по чекбоксу или «×» другой строки срабатывает с первого раза, после удаления с клавиатуры фокус переходит на следующую «×», а из пустого списка в поле «Новая задача», двойной клик по «×» удаляет одну задачу, необработанных исключений нет. Текст задач попадает в DOM только через `textContent`, `value` и `setAttribute`; находок по безопасности нет. В `logic.js`, `style.css` и `logic.test.js` замечаний нет.

Найдены краевые случаи: расхождение экрана и state, если действие выполнено без переноса фокуса из редактора; добавление черновика при удержании Enter; возможное сохранение по Enter во время IME в Safari. Кроме того, тесты не защищают главный инвариант редактора (Esc не должен отменяться последующим `blur`). Критическими эти случаи не считаются: первые три достижимы только при особых условиях.

Не проверялись: Safari, Firefox, экранные дикторы, настоящая IME-композиция, переключение окна или вкладки.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: `render()` при открытом редакторе оставляет на экране старый текст

**File:** `index.html:33-34` (а также `index.html:82-84`, `index.html:126-127`, `index.html:174-175`)

**Issue:** `render()` сначала берёт `listTasks(state)` и строит новые строки, а потом вызывает `list.replaceChildren(...)`. Если поле правки в этот момент в фокусе, браузер синхронно посылает ему `blur` во время замены. `closeEditor(true)` записывает новый текст в `state`, но строки уже построены со старым. Правка есть в `state` и не видна на экране, пока что-нибудь не вызовет следующий `render()`.

Это происходит, когда клик по «×» другой строки или по чекбоксу не переносит фокус: активация вспомогательной технологией, голосовое управление, расширение, `element.click()`. В headless Edge после `value = 'NEW'` и `.click()` по «×» другой строки: state `["NEW","b"]`, на экране `["a","b"]`. С чекбоксом результат такой же. С настоящими экранными дикторами не проверялось; `02-02-SUMMARY.md` отмечает этот путь как непроверенный. Обычные мышь и клавиатура сначала снимают фокус с поля, и там всё работает.

**Fix:** закрывать редактор до чтения state:
```js
function render() {
  closeEditor(true);
  const tasks = listTasks(state);
  // ...
}
```
Проверено на копии: 73/73, в Edge на экране и в state одинаково `["NEW","b"]`. Кнопка «×» редактируемой строки скрыта, поэтому саму редактируемую задачу пользователь в этот момент удалить не может. При удалении таким способом фокус по-прежнему оказывается в `body`.

### WR-02: удержание Enter на последней «×» добавляет черновик из поля «Новая задача»

**File:** `index.html:129-130`, `index.html:162`

**Issue:** защита от автоповтора (U-04) действует только внутри `#task-list`. После удаления последней задачи фокус уходит в `#new-task`, и следующий повтор того же Enter отправляет форму. Если в поле был набранный, но не добавленный текст, он добавляется без отдельного нажатия. В headless Edge: черновик `draft`, Enter на «×» единственной задачи оставляет список пустым; один `keydown` с `autoRepeat` даёт state `["draft"]`, поле очищается.

**Fix:**
```js
input.addEventListener('keydown', (event) => {
  // A held Enter that moved the focus here must not submit the draft.
  if (event.key === 'Enter' && event.repeat) event.preventDefault();
});
```
Проверено на копии: после повтора список пуст, черновик остаётся в поле.

### WR-03: проверка только `isComposing` не покрывает IME в Safari (U-07)

**File:** `index.html:145`

**Issue:** в WebKit `keydown`, которым подтверждают или отменяют композицию, может прийти уже после `compositionend` с `isComposing === false` и `keyCode === 229` (известная особенность WebKit). Тогда Enter, подтверждающий вариант иероглифа, сохранит и закроет редактор, а Esc отменит всю правку. Это нарушает U-07. Здесь это не воспроизводилось: Safari недоступен (допущение A-4), а тест `page.test.js:830` моделирует только `isComposing: true`.

**Fix:**
```js
// WebKit sends the composition's closing Enter/Escape with isComposing false and keyCode 229.
if (event.isComposing || event.keyCode === 229) return;
```
Добавить в тест IME вариант `{ isComposing: false, keyCode: 229 }`.

### WR-04: DOM-заглушка не посылает `blur` при удалении поля, и тесты не ловят отмену Esc

**File:** `page.test.js:312-317`, `page.test.js:326-329` (защищаемый код: `index.html:96-97`, `index.html:105`)

**Issue:** корректность Esc держится на том, что `editing = null` стоит раньше `field.remove()`: настоящий браузер при удалении сфокусированного поля синхронно посылает `blur`. Заглушка `remove()` этого не делает, а тесты посылают `blur` вручную уже после закрытия. Мутация «перенести `editing = null` после `field.remove()`» проходит все тесты `page.test.js` (40 из 40). В Edge с этой мутацией Esc сохраняет отменённый текст и бросает `NotFoundError` на `field.remove()`.

**Fix:** смоделировать `blur` в заглушке:
```js
remove() {
  if (!this.parentNode) return;
  // A browser fires blur synchronously while it removes the focused element.
  if (page.document.activeElement === this) {
    page.document.activeElement = null;
    for (const handler of this.handlers.blur ?? []) handler({ target: this });
    if (!this.parentNode) return;
  }
  const siblings = this.parentNode.children;
  siblings.splice(siblings.indexOf(this), 1);
  this.parentNode = null;
},
```
Проверено: на текущем коде тесты проходят, на мутации падает `Escape cancels the edit and a later blur does not save it`. Чтобы тестом закрыть и WR-01, `replaceChildren()` должен так же посылать `blur`, если `activeElement` находится внутри заменяемых строк.

### WR-05: Impossible-state guard: проверки существования строки и задачи, которая всегда есть

**File:** `index.html:67`, `index.html:125`, `index.html:133`

**Category:** necessity

**Issue:** эти состояния в коде страницы не возникают.
- `if (!span || !task) return;` (строка 67): `openEditor` вызывается только из `dblclick` по `span` (строки 137-139) и из Enter по чекбоксу (строки 157-159). Оба узла создаёт `render()` из `listTasks(state)` (строки 34-56), и после каждого удаления список перестраивается.
- `if (index === -1) return;` (строка 125): клик приходит только от «×», построенной тем же `render()`, поэтому её `data-id` есть в state.
- `?.focus` (строка 133): `next` взят из `tasks`, а `render()` на строке 127 только что создал кнопку для каждой задачи из этого списка.

Приоритет низкий: вреда от проверок нет, но они подсказывают читателю, что DOM и state могут разойтись по id.

**Fix:** убрать проверки и `?.` либо оставить и коротко записать инвариант «id строк всегда соответствуют state». Решение за человеком.

## Info

### IN-01: тесты сравнивают исходный текст скрипта и повторяют поведенческие тесты

**File:** `page.test.js:36-46`, `page.test.js:164-181`, `page.test.js:230-238`, `page.test.js:256-265`

**Issue:** проверки вида `assertIncludes(inlineScript, ["createElement('span')", ...])` и поиск строки `list.querySelector(...)?.focus(...)` целиком ломаются от переименования или переформатирования без изменения поведения. Почти всё это уже проверяется поведенческими тестами на заглушке (например, `page.test.js:457`, `page.test.js:604`).

**Fix:** убрать фрагменты, покрытые поведенческими тестами; оставить запреты (`label`, HTML-синки, `async`) и проверки CSS.

### IN-02: подпись кнопки удаления собирается в двух местах

**File:** `index.html:52`, `index.html:101`

**Issue:** шаблон `` `Удалить задачу: ${text}` `` повторён в `render()` и `closeEditor()`; при изменении текста легко поправить только одно место.

**Fix:** вынести в функцию, например `const deleteLabel = (text) => `Удалить задачу: ${text}`;`.

---

_Reviewed: 2026-12-24T20:24:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
