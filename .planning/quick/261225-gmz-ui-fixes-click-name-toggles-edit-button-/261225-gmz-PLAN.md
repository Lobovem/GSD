---
phase: quick-261225-gmz
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - page.test.js
  - index.html
  - style.css
  - .planning/REQUIREMENTS.md
  - .planning/STATE.md
autonomous: true
requirements:
  - TASK-04
  - TASK-06

estimate:
  tokens: 120000
  raw_tokens: 120000
  tasks: 3
  confidence: low

must_haves:
  truths:
    - 'Клик мышью или касание по тексту задачи переключает её отметку так же, как клик по чекбоксу: текст — нативный элемент label с for, равным id чекбокса; клик в JS не эмулируется (TASK-04, замечание 1)'
    - 'В каждой строке перед «×» стоит кнопка «✎» (type="button", class task-edit-button, aria-label «Изменить задачу: {текст}», title «Изменить»); клик по ней или Enter на сфокусированном чекбоксе открывает редактор; двойной клик по тексту редактор больше не открывает (TASK-06, D-26)'
    - 'Сохранение и отмена правки не меняются: Enter и потеря фокуса сохраняют текст с trim, Esc отменяет, пустой текст отклоняется, после Enter или Esc фокус на чекбоксе строки; на время правки скрыты текст, «✎» и «×»; после закрытия у «✎» и «×» aria-label по новому тексту (D-20..D-25, U-02, U-08)'
    - 'Правила фокуса Фаз 2–3 сохранены: клавиатурное удаление ставит фокус на «×» (не на «✎») следующей, иначе предыдущей видимой строки, иначе на нажатую кнопку фильтра, иначе в поле «Новая задача»; клик мышью по тексту в «Активных» или «Выполненных» фокус не переносит, пока видимые строки есть, а если их не осталось — ставит его на нажатую кнопку без кольца (D-19, D-32, D-34, U-17)'
    - 'В «Активных» и «Выполненных» двойной клик по тексту задачи переключает ровно одну задачу: второй click по label получает preventDefault и не переключает строку, сдвинувшуюся под указатель, второй mousedown по label отменяется; в «Все» поведение не меняется (U-19, расширено на label)'
    - 'У полей #new-task и .task-edit одно кольцо фокуса: рамка цвета акцента плюс box-shadow 0 0 0 1px того же цвета и прозрачный outline 2px для режима forced-colors; у кнопок и чекбоксов остаётся outline 2px с offset 4px (замечание 2)'
    - 'Текст в поле «Новая задача» и в кнопке «Добавить» стоит по центру по вертикали: высота 40px, box-sizing border-box, вертикальный padding 0; кнопки фильтра и кнопки-глифы «×» и «✎» проверены скриншотами (замечание 3)'
    - 'Зачёркивание выполненных задач — нативное text-decoration без градиентов и псевдоэлементов; его положение проверено по метрике зачёркивания шрифта и скриншотам, выбор и причины записаны в комментарии style.css и в SUMMARY (замечание 4)'
    - 'node --test из корня зелёный, тестов не меньше 105 (было 100: Task 1 добавляет три теста, Task 2 — два); TASK-06 в REQUIREMENTS.md говорит о кнопке ✎ и Enter на чекбоксе; решение записано в Decisions файла STATE.md и заменяет правку по двойному клику из D-15/D-16'
  artifacts:
    - path: index.html
      provides: 'Строка li из checkbox#task-box-{id}, label#task-text-{id} с htmlFor, button.task-edit-button «✎» и button.task-delete «×»; слушатель click кнопки «✎»; защита U-19 и флаг указателя для клика по label; слушателя двойного клика нет'
      contains: "createElement('label')"
    - path: style.css
      provides: 'Правила .tasks label и .task-edit-button; отдельное правило кольца фокуса текстовых полей; padding 0 16px у поля и кнопки «Добавить»; нативное зачёркивание с комментарием о выборе'
      contains: 'box-shadow: 0 0 0 1px var(--color-accent)'
    - path: page.test.js
      provides: 'Заглушка DOM с label и task-edit-button, хелпер clickLabel, тесты клика по тексту, кнопки «✎», U-19 для label и CSS-тесты кольца фокуса, центрирования и зачёркивания'
      contains: 'task-edit-button'
    - path: .planning/REQUIREMENTS.md
      provides: 'Новая формулировка TASK-06'
      contains: 'кнопкой ✎ или Enter на чекбоксе'
    - path: .planning/STATE.md
      provides: 'Решение быстрой задачи в разделе Decisions'
      contains: '[Quick 261225-gmz]'
  key_links:
    - from: page.test.js
      to: index.html
      via: 'setup() выполняет inline-скрипт в node:vm на заглушке DOM; clickLabel моделирует нативную пересылку клика от label к чекбоксу'
      pattern: 'clickLabel'
    - from: index.html
      to: style.css
      via: 'render() создаёт label и button.task-edit-button; style.css оформляет их селекторами .tasks label и .task-edit-button'
      pattern: 'task-edit-button'
---

<objective>
Исправить четыре замечания пользователя после UAT Фазы 3.

1. Клик по тексту задачи переключает её (выбор пользователя): текст становится нативным `<label for>` чекбокса, правка переходит на кнопку «✎» и Enter на чекбоксе, слушатель двойного клика удаляется. Заменяет правку по двойному клику из D-15/D-16 и отказ от кнопки «Изменить» в D-26.
2. У полей `#new-task` и `.task-edit` одно кольцо фокуса вместо двойного.
3. Текст в поле «Новая задача» и в кнопке «Добавить» по центру по вертикали.
4. Зачёркивание выполненных задач проходит через середину текста, нативными средствами CSS.

Purpose: Task 1 — трассер, проводит путь «клик по тексту → нативная пересылка клика label → чекбокс → change → render()» и путь «✎ → редактор» через `index.html`, `style.css` и `page.test.js`, с проверкой в настоящем Edge. Task 2 — визуальные правки CSS, проверенные скриншотами headless Edge. Task 3 — документы.
Output: изменённые `index.html`, `style.css`, `page.test.js`, `.planning/REQUIREMENTS.md`, `.planning/STATE.md`; зелёный `node --test`; скриншоты и пробные скрипты во временном каталоге вне репозитория.
</objective>

<execution_context>
@~/.claude-gsd/gsd-core/workflows/execute-plan.md
@~/.claude-gsd/gsd-core/templates/summary.md
@~/.claude-gsd/gsd-core/references/tdd.md
</execution_context>

<context>
@.planning/STATE.md
@.planning/REQUIREMENTS.md
@.planning/phases/02-edit-and-delete-tasks/02-CONTEXT.md
@.planning/phases/03-filter-the-list/03-UI-SPEC.md
@.planning/phases/01-add-see-and-complete-tasks/01-REVIEW-FIX.md
@index.html
@style.css
@page.test.js

Текущий код (HEAD cc76f9f). `render()` строит строку `li` из `input[type=checkbox]` (без id, с `aria-labelledby="task-text-{id}"`), `span#task-text-{id}` (`data-id`, текст через `textContent`) и `button.task-delete` «×». `openEditor()` ищет узлы строки через `list.querySelector` по `input[data-id]`, `span[data-id]` и `button[data-id]`; клавиатурное удаление ставит фокус через `button[data-id]`. На `#task-list` висят: `click` удаления, `mousedown` с защитой второго нажатия по «×» (02-03) и по чекбоксу в фильтре (U-19), слушатель двойного клика по `span`, `keydown` редактора и Enter на чекбоксе (D-26, IME, удержание Enter), флаг `byKeyboard`, `click` чекбокса с флагом `toggleByPointer` и защитой U-19, `change` с восстановлением фокуса и запасными вариантами D-32. `node --test`: tests 100, pass 100, fail 0. `package.json` нет и не создаётся; `logic.js` и `logic.test.js` в этой задаче не меняются.

DOM-заглушка в `page.test.js`: `el()` с методом `matches(selector)`, который знает только `input[type="checkbox"]`, `.task-delete`, `span`, `:focus-visible` и бросает ошибку на любой другой селектор; `list.querySelector` понимает только вид `tag[data-id="N"]`; `rows()` возвращает `{ li, box, span, del, field }`; хелперы `fire`, `setup`, `activateDelete`, `assertRingOnDelete`, `mouseDown`, `clickWithMouse`, `pressOnFocus`, `openRowEditor` (сейчас через событие двойного клика по `span`), `toggleWith`, `filterButton`, `assertRingOn`, `textsOnPage`, `taskTexts`.

Ловушки, которые план закрывает:
- В строке станет две кнопки с `data-id`, поэтому поиск по `button[data-id]` вернёт «✎», а не «×». Все поиски кнопок в inline-скрипте — по классу: `.task-delete[data-id="N"]` и `.task-edit-button[data-id="N"]`. Тест `assertRingOnDelete` ловит ошибку.
- `detail` и `pointerType` клика, который браузер пересылает от label к чекбоксу, отличаются в разных браузерах (может прийти `detail` 0 и пустой `pointerType`, как у клавиатуры). Признак указателя и защиту U-19 берём из клика по самому label.
- Chrome и Edge не пересылают клик label, если в label выделен текст (выделение протяжкой или слово после двойного клика). Запомненная пересылка не должна дожить до следующего жеста: её сбрасывают `mousedown` и `keydown` на списке.
- Обработчики Фазы 1, которые эмулировали клик по строке и ставили фокус без прокрутки (01-REVIEW-FIX, WR-03), не возвращать: пользователь просил нативный label. Нативное поведение: Chrome ставит фокус на чекбокс при клике по label и может прокрутить страницу, если первая строка длинной перенесённой задачи за верхним краем окна. Это записать в SUMMARY как известное свойство, не обходить кодом.
- Тест 'focus returns to the toggled checkbox after re-render' сверяет строку восстановления фокуса после `toggleTask` дословно: её не менять.

Временные файлы (копии страницы, пробы, скриншоты) — только в `C:/Users/kLim/.claude-gsd/jobs/5493419c/tmp/gmz/` (каталог задан пользователем, вне репозитория; пробы читают файлы страницы из текущего каталога, корня репозитория). Edge: `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`. Готовая CDP-обвязка прошлой фазы: `C:/Users/kLim/.claude-gsd/jobs/5493419c/tmp/cdp/check.js` (запускает Chrome, ищет `span` — адаптировать копию, оригинал не трогать).

TDD-записи: `.gsd/tdd-evidence/261225-gmz/` (каталог самоигнорируемый по tdd.md, Evidence location). Коммиты с областью `261225-gmz`.
</context>

<tasks>

<task type="tracer" tdd="true">
  <name>Task 1: Клик по тексту переключает задачу, правка — кнопкой «✎» (tracer)</name>
  <reversibility rating="reversible">Решение принял пользователь явно; меняются только разметка строки, обработчики в index.html, стили и тесты; данных и внешних потребителей нет.</reversibility>
  <precondition>node --test из корня репозитория на старте завершается с кодом 0 и сводкой tests 100, fail 0 (HEAD cc76f9f), и файл C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe существует</precondition>
  <files>page.test.js, index.html, style.css</files>
  <read_first>index.html, page.test.js, style.css, .planning/phases/02-edit-and-delete-tasks/02-CONTEXT.md (D-15, D-16, D-19..D-26), .planning/phases/03-filter-the-list/03-UI-SPEC.md (Focus after a row leaves the view, U-17, U-18, U-19), C:/Users/kLim/.claude-gsd/jobs/5493419c/tmp/cdp/check.js, ~/.claude-gsd/gsd-core/references/tdd.md (RED step 4, Evidence location)</read_first>
  <behavior>
    - строка задачи «молоко»: дети li по порядку — чекбокс, label, «✎», «×»; у чекбокса id 'task-box-1' и aria-labelledby 'task-text-1'; у label id 'task-text-1', htmlFor 'task-box-1', dataset.id '1', текст 'молоко'; у «✎» type 'button', className 'task-edit-button', textContent '✎', aria-label 'Изменить задачу: молоко', title 'Изменить', dataset.id '1'; для текста '<b>x</b>' aria-label «✎» равен 'Изменить задачу: <b>x</b>' (текст, не HTML)
    - клик мышью по label в «Все» (браузер: mousedown, click по label, фокус на чекбокс, пересланный click по чекбоксу, change): задача отмечена, у li класс done, последняя запись фокуса — новый чекбокс этой строки с focusVisible false
    - в «Активных» клик мышью по label первой из двух строк убирает её из вида и не добавляет записей в журнал фокуса, даже если пересланный click пришёл с detail 0 и пустым pointerType; клик по label последней видимой строки ставит фокус на нажатую кнопку «Активные» с focusVisible false
    - в «Активных» и «Выполненных» на a, b, c: первый клик (detail 1) по label a убирает a; второй (detail 2) по label b, сдвинувшейся под указатель: mousedown и click отменены, пересылки нет, задачи и строки не меняются, фокус на чекбокс b не уходит; в «Все» mousedown и click с detail 2 по label не отменяются
    - click по label, который браузер не переслал (выделение текста), не влияет на следующий жест: в «Активных» после такого клика по a нажатие Space на чекбоксе a убирает a и ставит фокус с кольцом на чекбокс b
    - клик мышью по «✎» (и активация не указателем с detail 0) открывает редактор: поле после label, label, «✎» и «×» скрыты, фокус в поле, курсор в конце; Enter сохраняет 'кефир', фокус на чекбокс, у «✎» aria-label 'Изменить задачу: кефир', «✎» и «×» снова видны
    - inline-скрипт не содержит имени события двойного клика; событие двойного клика по label, чекбоксу или «×» редактор не открывает; Enter на чекбоксе по-прежнему открывает редактор, удержанный Enter — нет
  </behavior>
  <action>
Трассер по TDD: сначала падающие тесты (RED), затем реализация (GREEN). Решение пользователя (замечание 1) заменяет D-15 («одиночный клик по тексту ничего не делает»), правку по двойному клику из D-15/D-16 и отказ от кнопки «Изменить» в D-26. Все остальные решения D-17..D-25, D-32..D-36 и U-02, U-05, U-08, U-17..U-19 остаются в силе.

RED.
1. page.test.js, заглушка DOM. В matches() добавить селектор 'label' (tag равен 'label') и '.task-edit-button' (className содержит этот класс); селектор 'span' убрать, если inline-скрипт его больше не использует. list.querySelector расширить: кроме вида tag[data-id="N"] понимать .class[data-id="N"] и искать по классу. В rows() вместо span вернуть label (ребёнок с tag 'label') и добавить edit (ребёнок с className 'task-edit-button'); ключ span переименовать в label во всём файле механической заменой, включая textsOnPage и ожидаемый порядок детей ['input', 'label', 'task-edit', 'task-edit-button', 'task-delete'] при открытом редакторе.
2. page.test.js, хелперы (рядом с mouseDown и clickWithMouse, комментарием объяснить модель браузера):
   - clickLabel(stand, label, detail) — одно нажатие мыши по label: mouseDown(stand, label, detail) (label фокус не берёт); fire(list, 'click', { target: label, detail, pointerType: 'mouse' }); если click не отменён — найти чекбокс строки по id, равному label.htmlFor (так тест проверяет связь for), stand.setActive(чекбокс) (Chrome ставит фокус на элемент label), затем пересланный fire(list, 'click', { target: чекбокс, detail: 0, pointerType: '' }) — худший случай, похожий на клавиатуру, — и fire(list, 'change', { target: чекбокс }), если пересланный click не отменён. Вернуть [mousedown отменён, click по label отменён].
   - openRowEditor(stand, index) — fire(list, 'click', { target: rows()[index].edit, detail: 1, pointerType: 'mouse' }) и вернуть поле строки.
3. page.test.js, тесты (точные имена):
   - переименовать 'index.html renders each task as a checkbox, its text and a delete button' в 'index.html renders each task as a checkbox, its label, an edit button and a delete button': inline-скрипт содержит createElement('label'), htmlFor, 'task-box-', 'task-edit-button', '✎', 'Изменить задачу: ', "'Изменить'" и прежние фрагменты; убрать запрет на createElement('label') и на селектор .tasks label; CSS '.tasks label' — flex: 1, min-width: 0, overflow-wrap: anywhere, white-space: pre-wrap, cursor: pointer, touch-action: manipulation; в style.css нет селекторов .tasks span и .tasks li.done span; '.task-edit-button' — те же объявления, что проверяются у '.task-delete', кроме font-size: 18px; '.task-edit-button:hover' и '.task-edit-button:focus-visible' — color: var(--color-text); зачёркивание проверять у '.tasks li.done label';
   - переименовать 'each row names its delete button after the task' в 'each row names its edit and delete buttons after the task' и добавить проверки из первого пункта behavior (id чекбокса, htmlFor, атрибуты «✎», порядок детей li);
   - заменить 'a single click on task text neither toggles nor focuses the checkbox' новым 'a click on the task label toggles the task and keeps the focus on its checkbox' (второй пункт behavior). Первая проверка теста — assert.equal(rows()[0].label?.tag, 'label', 'the task text must be a label'), чтобы RED упал на assertion, а не на TypeError;
   - новые 'a mouse click on a label under a filter moves the focus only when no row is left', 'the second click of a double click on a label under a filter is ignored' (по образцу теста для чекбокса: фильтры active и done, затем «Все»), 'a label click the browser does not forward does not count for a later keyboard toggle' (mouseDown и click по label без пересылки, затем toggleWith(..., 'keyboard') по чекбоксу той же строки, assertRingOn на чекбокс следующей строки);
   - переименовать 'index.html opens an inline editor on double click' в 'index.html opens an inline editor from the edit button': вместо требования слушателя двойного клика — assert.doesNotMatch(inlineScript, ...) по имени этого события; остальные фрагменты и объявления .task-edit не меняются (проверку кольца .task-edit меняет Task 2);
   - переименовать 'double-clicking task text opens an editor with the caret at the end' в 'the edit button opens an editor with the caret at the end': открыть через openRowEditor, проверить, что edit.hidden и del.hidden равны true, и что активация «✎» с detail 0 и пустым pointerType во втором сетапе тоже открывает редактор;
   - переименовать 'double-clicking a checkbox or a delete button does not open the editor' в 'a double click on a label, a checkbox or a delete button does not open the editor' и добавить label в цели;
   - в 'Enter in the editor saves the trimmed text and focuses the checkbox' добавить проверки aria-label «✎» ('Изменить задачу: кефир') и edit.hidden false;
   - в 'only the second mousedown of a double click on a delete button is prevented' цели [label, box] в «Все» по-прежнему не отменяются.
   Тесты, которые открывали редактор событием двойного клика, теперь открывают его через openRowEditor; их проверки не меняются.
4. Запустить node --test --test-reporter=tap page.test.js. Оформить RED-запись по tdd.md RED step 4 в .gsd/tdd-evidence/261225-gmz/ (target 'a click on the task label toggles the task and keeps the focus on its checkbox', targetFile page.test.js; ожидается провал на assertion про label). Получить RED_EVIDENCE_OK от gsd_run check tdd-red-evidence и сделать коммит test(261225-gmz): add failing tests for label toggle and edit button.

GREEN.
5. index.html, render(): чекбоксу дать id `task-box-${task.id}`, aria-labelledby оставить (имя чекбокса сохраняется, пока label скрыт на время правки, U-02); вместо span создать label с id `task-text-${task.id}`, htmlFor, равным id чекбокса, dataset.id и textContent; создать кнопку «✎»: type 'button', className 'task-edit-button', dataset.id, textContent '✎', setAttribute aria-label `Изменить задачу: ${task.text}` и title 'Изменить'; li.append(чекбокс, label, «✎», «×»). Текст попадает в DOM только через textContent и setAttribute (U-10).
6. openEditor() и closeEditor(): узлы строки искать через label[data-id], .task-edit-button[data-id] и .task-delete[data-id]; на время правки скрывать label, «✎» и «×»; в editing хранить и кнопку «✎»; closeEditor обновляет aria-label «✎» и «×» по сохранённому тексту и снимает hidden с обеих кнопок. Комментарий про span, который «называет чекбокс», переписать про label. Клавиатурное удаление ставит фокус через .task-delete[data-id] следующей строки.
7. Удалить слушатель двойного клика целиком. Добавить слушатель click на list: если цель — .task-edit-button, openEditor(Number(dataset.id)). Enter на чекбоксе, защиты IME и удержания Enter не менять.
8. Клик по label (U-19 и D-32 для текста). Рядом с toggleByPointer объявить let forwardedTo = null с комментарием: чекбокс, чей следующий click — пересылка от его label. Слушатель click чекбокса расширить на label:
   - цель не label и не чекбокс — выйти;
   - цель — чекбокс и равна forwardedTo: обнулить forwardedTo и выйти, сохранив флаг указателя клика по label (detail и pointerType пересланного клика у браузеров разные);
   - event.detail больше 1 и currentFilter не 'all': preventDefault() и выйти (для label это отменяет нативную пересылку, для чекбокса — переключение);
   - иначе toggleByPointer — прежнее выражение по pointerType с запасным detail; для label запомнить в forwardedTo чекбокс строки через list.querySelector по input[data-id].
   В слушателе mousedown отменять второй mousedown (detail больше 1) по label при currentFilter не 'all', как уже делается для чекбокса. В слушателях keydown и mousedown, которые ведут byKeyboard, обнулять forwardedTo: label, клик по которому браузер не переслал, не должен влиять на следующий жест. Клик label в JS не эмулировать и не вызывать click() или focus() на чекбоксе.
9. style.css: правило .tasks span заменить на .tasks label с теми же объявлениями, кроме cursor: pointer; .tasks li.done span заменить на .tasks li.done label. Правило .task-edit-button — flex: none; width: 24px; height: 24px; margin: 0; padding: 0; border: 0; border-radius: 4px; background: transparent; color: var(--color-text-muted); font-family: inherit; font-size: 18px; font-weight: 400; line-height: 1; cursor: pointer. Правила .task-edit-button:hover и .task-edit-button:focus-visible — color: var(--color-text). Добавить .task-edit-button:focus-visible в группу селекторов кольца фокуса (outline 2px, offset 4px).
10. node --test: сводка tests не меньше 103 и fail 0.
11. Проверка в настоящем Edge через --dump-dom. Создать C:/Users/kLim/.claude-gsd/jobs/5493419c/tmp/gmz/probe.js (скрипт страницы) и C:/Users/kLim/.claude-gsd/jobs/5493419c/tmp/gmz/run-probe.js (Node). run-probe.js копирует index.html, logic.js и style.css из текущего каталога в tmp/gmz/page/, вставляет script src="probe.js" перед закрывающим тегом body, копирует probe.js, запускает Edge с --headless=new --dump-dom по file:// адресу копии с ?probe=behavior, достаёт атрибут data-probe у body, печатает его и завершается с кодом 0 только при значении 'label-toggle:ok;label-forward-control:ok;label-double-click:ok;edit-button:ok'. probe.js при ?probe=behavior: добавляет «молоко» и «кефир» через значение поля и form.requestSubmit(); label-toggle — label.control первой строки равен её чекбоксу и label.click() отмечает «молоко»; label-forward-control — new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }) на label «молоко» в «Все» снимает отметку (синтетический click пересылается, значит следующая проверка не пустая); label-double-click — после клика по кнопке «Активные» такой же MouseEvent с detail 2 на label «кефир» её не отмечает и строка остаётся; edit-button — click() по «✎» «кефира» открывает .task-edit, и он document.activeElement.
12. Проверка настоящей мышью через CDP. Скопировать tmp/cdp/check.js в C:/Users/kLim/.claude-gsd/jobs/5493419c/tmp/gmz/cdp-mouse.js, заменить путь браузера на Edge, селекторы span на label, страницу — копию из tmp/gmz/page/ (без ?probe). Через Input.dispatchMouseEvent проверить: (а) «Все»: клик по тексту задачи отмечает её, activeElement — её чекбокс без :focus-visible; (б) «Активные» с A, B, C: клик по тексту A убирает A, фокус не на чекбоксе B; (в) «Активные»: двойной клик (clickCount 1, затем 2 в той же точке) по тексту первой строки отмечает ровно одну задачу; (г) записать detail и pointerType пересланного click по чекбоксу (слушатель с capture, поставленный через Runtime.evaluate). Вывод и наблюдения — в SUMMARY.
13. Коммит feat(261225-gmz): toggle a task by its text and edit it with the ✎ button.
  </action>
  <verify>
    <automated>out=$(node --test 2>&1); rc=$?; tail -n 9 <<<"$out"; n=$(grep -oE 'tests [0-9]+' <<<"$out" | grep -oE '[0-9]+'); test "$rc" -eq 0 && test "$n" -ge 103 && grep -qF 'a click on the task label toggles the task and keeps the focus on its checkbox' <<<"$out" && grep -qF 'a mouse click on a label under a filter moves the focus only when no row is left' <<<"$out" && grep -qF 'the second click of a double click on a label under a filter is ignored' <<<"$out" && grep -qF 'a label click the browser does not forward does not count for a later keyboard toggle' <<<"$out" && grep -qF 'the edit button opens an editor with the caret at the end' <<<"$out" && grep -qF 'each row names its edit and delete buttons after the task' <<<"$out" && grep -qF 'index.html opens an inline editor from the edit button' <<<"$out" && test "$(grep -c 'dblclick' index.html)" -eq 0 && test "$(grep -cF "createElement('label')" index.html)" -ge 1 && node C:/Users/kLim/.claude-gsd/jobs/5493419c/tmp/gmz/run-probe.js</automated>
    Baselines: node --test tests [HEAD=100 EXPECT>=103]; dblclick in index.html [HEAD=1 EXPECT==0]; createElement('label') in index.html [HEAD=0 EXPECT>=1]; run-probe.js exit code, file absent at HEAD [HEAD=1 EXPECT==0].
  </verify>
  <done>Клик по тексту задачи переключает её через нативный label в Edge; «✎» перед «×» открывает редактор, Enter на чекбоксе тоже, двойной клик — нет; правила фокуса, U-19 (теперь и для label), защиты 02-03, IME и удержания Enter работают; node --test зелёный, тестов не меньше 103; проба --dump-dom и CDP-проверка мышью пройдены и записаны; RED- и GREEN-коммиты есть в истории.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Одно кольцо фокуса у полей, центрирование текста и положение зачёркивания</name>
  <reversibility rating="reversible">Только правила style.css и строковые проверки CSS в page.test.js.</reversibility>
  <files>page.test.js, style.css</files>
  <read_first>style.css, page.test.js (тесты 'style.css follows the card style contract', 'style.css draws a visible focus ring', 'index.html opens an inline editor from the edit button', хелперы cssRule и assertDeclarations), .planning/phases/01-add-see-and-complete-tasks/01-UI-SPEC.md (строки про кольцо фокуса и тени, D-03)</read_first>
  <behavior>
    - для #new-task:focus-visible и .task-edit:focus-visible есть одно общее правило: outline: 2px solid transparent, border-color: var(--color-accent), box-shadow: 0 0 0 1px var(--color-accent); ни одно правило с этими селекторами не задаёт outline-offset и цветной outline
    - для #add-form button, .filters button, чекбокса, .task-edit-button и .task-delete в состоянии :focus-visible — outline: 2px solid var(--color-accent) и outline-offset: 4px
    - в style.css нет обнуления outline-offset; box-shadow встречается ровно один раз — в правиле фокуса полей; у .card теней нет (D-03)
    - #new-task и #add-form button: height: 40px, box-sizing: border-box, padding: 0 16px, line-height: 1.5; у .filters button, .task-delete и .task-edit-button вертикального padding нет
    - .tasks li.done label зачёркнут через text-decoration (или text-decoration-line) line-through; нигде нет linear-gradient и правил ::before или ::after
  </behavior>
  <action>
Исследование до RED (замечание 4: положение зачёркивания).
1. Через CDP-обвязку из Task 1 (tmp/gmz/cdp-mouse.js или её копия) получить шрифт, которым Edge реально рисует текст выполненной задачи: CSS.enable, DOM.getDocument, DOM.querySelector по .tasks li.done label, CSS.getPlatformFontsForNode. Ожидается Segoe UI (C:/Windows/Fonts/segoeui.ttf); если шрифт другой — взять его файл.
2. Временным Node-скриптом в tmp/gmz/ прочитать метрики файла шрифта: из каталога таблиц (numTables — uint16 по смещению 4, записи по 16 байт с 12-го: тег, контрольная сумма, offset, length) взять head.unitsPerEm (uint16, смещение 18) и из OS/2 yStrikeoutSize (int16, 26), yStrikeoutPosition (int16, 28), sxHeight (int16, 86), sCapHeight (int16, 88). Пересчитать в px для 16px: положение и толщина зачёркивания, половина x-height, половина cap-height.
3. Страница кандидатов tmp/gmz/strike.html (ссылка на копию style.css из tmp/gmz/page/): выполненная задача «Купить молоко» на 16px и та же строка на 64px (положение зачёркивания пропорционально кеглю, на 64px его видно точно) в вариантах: текущий; text-decoration-thickness: from-font; text-decoration-thickness: 1px. Снять скриншот: msedge --headless=new --screenshot=tmp/gmz/shots/strike.png --window-size=520,420 --force-device-scale-factor=3 по file:// адресу; открыть PNG инструментом Read. Сравнить середину линии с серединой x-height строчных букв (основная масса русского текста — строчные).
4. Выбрать вариант. Допустимы только нативные средства text-decoration: CSS не умеет сдвигать line-through, а градиент или псевдоэлемент на многострочном label (задачи переносятся через overflow-wrap) рисует одну линию на весь блок, а не по строкам, и требует лишней обёртки в разметке. Если все нативные варианты дают одно положение, заданное шрифтом, оставить самый простой (без лишних объявлений). Записать в комментарии над правилом .tasks li.done label и в SUMMARY: шрифт, метрики, измерение, выбор и причину. Если пользователю результат может не подойти, записать это в SUMMARY как открытый вопрос, а не обходить хаком.

RED.
5. page.test.js:
   - добавить хелпер rulesWith(selector): тела всех правил style.css, у которых список селекторов через запятую (после trim) содержит selector;
   - 'style.css draws a visible focus ring' переписать по behavior: для '#new-task:focus-visible' и '.task-edit:focus-visible' — объявления outline: 2px solid transparent, border-color: var(--color-accent), box-shadow: 0 0 0 1px var(--color-accent) и отсутствие outline-offset и outline с var(--color-accent) во всех их правилах; для пяти селекторов кнопок и чекбокса — outline: 2px solid var(--color-accent) и outline-offset: 4px; в css нет outline-offset со значением 0 (регулярное выражение с границей после нуля); прежний запрет outline: none сохранить;
   - 'style.css follows the card style contract': общий запрет box-shadow заменить проверкой, что box-shadow встречается в css ровно один раз и только в правиле фокуса полей, а в cssRule('.card') его нет; остальные запреты оставить;
   - в 'index.html opens an inline editor from the edit button' убрать проверку правила кольца .task-edit с обнулённым offset;
   - новый 'style.css centres text in the 40px field and button without vertical padding': объявления из четвёртого пункта behavior для '#new-task' и '#add-form button'; '.filters button' — padding: 0 8px; '.task-delete' и '.task-edit-button' — padding: 0;
   - новый 'style.css strikes done tasks through natively': пятый пункт behavior плюс объявления, выбранные в шаге 4 (если они есть).
6. Запустить node --test --test-reporter=tap page.test.js. RED-запись по tdd.md RED step 4 в .gsd/tdd-evidence/261225-gmz/ (target 'style.css draws a visible focus ring', targetFile page.test.js; ожидается провал на assertion про объявления кольца полей), RED_EVIDENCE_OK от gsd_run check tdd-red-evidence, коммит test(261225-gmz): add failing tests for the field focus ring and centring.

GREEN.
7. style.css, кольцо фокуса (замечание 2): убрать #new-task:focus-visible и .task-edit:focus-visible из группы outline-кольца; удалить два правила, которые обнуляли outline-offset у этих полей; добавить одно правило с селекторами #new-task:focus-visible и .task-edit:focus-visible: outline: 2px solid transparent (видим в режиме forced-colors, где тени и цвет рамки сбрасываются); border-color: var(--color-accent); box-shadow: 0 0 0 1px var(--color-accent). Комментарием над правилом кратко объяснить приём. Кнопки и чекбоксы сохраняют outline 2px с offset 4px.
8. style.css, центрирование (замечание 3): у #new-task и #add-form button сейчас вертикальный padding 8px при высоте 40px, рамке 1px и line-height 24px, и строке не хватает места (40 − 16 − 2 = 22px). Поставить обоим padding: 0 16px — браузер сам центрирует текст в поле и в кнопке (38px на строку 24px). display: inline-flex не добавлять: кнопки и текстовые поля центрируют содержимое нативно.
9. style.css, зачёркивание — вариант из шага 4 с комментарием.
10. node --test: сводка tests не меньше 105 и fail 0.
11. Скриншоты. Расширить probe.js состояниями по ?state=: input — задачи «Купить молоко» (выполнена), «Позвонить маме» и длинная задача на две строки, фокус в #new-task; edit — открыт редактор первой задачи через «✎»; keys — focus({ focusVisible: true }) на нажатой кнопке фильтра. run-probe.js (или отдельный shots.js в tmp/gmz/) обновляет копию страницы и снимает tmp/gmz/shots/input.png, edit.png и keys.png: msedge --headless=new --screenshot=файл --window-size=520,420 --force-device-scale-factor=2 по file:// адресу копии с нужным ?state=. Открыть каждый PNG инструментом Read и проверить: у поля одно кольцо цвета акцента без серой рамки под ним; текст в поле, в «Добавить» и в кнопках фильтра по центру по вертикали; «×» и «✎» по центру своих 24px и сопоставимы по размеру (если «✎» заметно крупнее или мельче, подобрать font-size «✎» в пределах 16–20px и обновить проверку в тесте Task 1); у кнопки фильтра прежнее кольцо с отступом. Если глиф смещён по вертикали более чем на 1px из-за метрик шрифта, сначала попробовать стандартное text-box: trim-both cap alphabetic (с inline-flex-центрированием только у этих кнопок) и оставить его, только если оно видимо помогает в Edge; иначе оставить как есть и записать измерение в SUMMARY.
12. Через CDP Emulation.setEmulatedMedia с features [{ name: 'forced-colors', value: 'active' }] поставить фокус в #new-task и снять Page.captureScreenshot в tmp/gmz/shots/forced.png: кольцо должно быть видно. Если headless-эмуляция цвета не форсирует, записать в SUMMARY, что проверка не показательна.
13. Коммит fix(261225-gmz): draw one focus ring on text fields, centre their text and settle the strike-through.
  </action>
  <verify>
    <automated>out=$(node --test 2>&1); rc=$?; tail -n 9 <<<"$out"; n=$(grep -oE 'tests [0-9]+' <<<"$out" | grep -oE '[0-9]+'); test "$rc" -eq 0 && test "$n" -ge 105 && grep -qF 'style.css draws a visible focus ring' <<<"$out" && grep -qF 'style.css follows the card style contract' <<<"$out" && grep -qF 'style.css centres text in the 40px field and button without vertical padding' <<<"$out" && grep -qF 'style.css strikes done tasks through natively' <<<"$out" && test "$(grep -cF 'outline-offset: 0' style.css)" -eq 0 && test "$(grep -cF 'box-shadow: 0 0 0 1px var(--color-accent)' style.css)" -ge 1 && test "$(grep -cF 'outline: 2px solid transparent' style.css)" -ge 1 && test "$(grep -cF 'padding: 8px 16px' style.css)" -eq 0 && test "$(grep -cF 'padding: 0 16px' style.css)" -ge 1 && test "$(ls C:/Users/kLim/.claude-gsd/jobs/5493419c/tmp/gmz/shots/input.png C:/Users/kLim/.claude-gsd/jobs/5493419c/tmp/gmz/shots/edit.png C:/Users/kLim/.claude-gsd/jobs/5493419c/tmp/gmz/shots/keys.png C:/Users/kLim/.claude-gsd/jobs/5493419c/tmp/gmz/shots/strike.png 2>/dev/null | wc -l)" -eq 4</automated>
    Baselines: node --test tests [HEAD=100 EXPECT>=105]; outline-offset: 0 in style.css [HEAD=2 EXPECT==0]; box-shadow: 0 0 0 1px var(--color-accent) [HEAD=0 EXPECT>=1] (ровно одно вхождение проверяет тест 'style.css follows the card style contract'); outline: 2px solid transparent [HEAD=0 EXPECT>=1]; padding: 8px 16px [HEAD=2 EXPECT==0]; padding: 0 16px [HEAD=0 EXPECT>=1] (оба правила проверяет тест центрирования); screenshots in tmp/gmz/shots [HEAD=0 EXPECT==4].
    <human-check>Открыть index.html из проводника в Edge: (1) клик по тексту задачи отмечает её и снимает отметку; (2) «✎» перед «×» открывает правку, Enter на чекбоксе тоже, двойной клик по тексту редактор не открывает; (3) в «Активных» двойной клик по тексту отмечает одну задачу; (4) кольцо фокуса в поле «Новая задача» и в поле правки одно, без серой рамки под ним; (5) текст в поле и в «Добавить» по центру по вертикали; (6) зачёркивание выполненной задачи там, где записано в SUMMARY.</human-check>
  </verify>
  <done>Кольцо фокуса у полей одно (рамка акцента плюс тень 1px, прозрачный outline для forced-colors), у кнопок и чекбоксов прежнее; текст поля и «Добавить» по центру при вертикальном padding 0; кнопки фильтра и глифы проверены скриншотами; зачёркивание нативное, выбор и метрики шрифта записаны в комментарии style.css и в SUMMARY; node --test зелёный; RED- и GREEN-коммиты есть в истории.</done>
</task>

<task type="auto">
  <name>Task 3: Новая формулировка TASK-06 и решение в STATE.md</name>
  <files>.planning/REQUIREMENTS.md, .planning/STATE.md</files>
  <read_first>.planning/REQUIREMENTS.md (строка TASK-06), .planning/STATE.md (раздел Accumulated Context → Decisions), .claude/CLAUDE.md (правило языка)</read_first>
  <action>
Правки точечные, инструментом Edit; текст на русском, ID и ключи на английском (CLAUDE.md).
1. .planning/REQUIREMENTS.md, строка TASK-06: заменить слова о двойном клике на «кнопкой ✎ или Enter на чекбоксе». Итог: «Пользователь может отредактировать текст задачи кнопкой ✎ или Enter на чекбоксе; Enter или потеря фокуса сохраняют, Esc отменяет; если при редактировании текст очищен, правка не сохраняется». Отметку [x], таблицу Traceability и строки ROADMAP.md не менять: это история выполненных фаз.
2. .planning/STATE.md, конец списка в Decisions — два пункта:
   - [Quick 261225-gmz]: Клик по тексту задачи переключает её: текст — нативный label с for, равным id чекбокса, клик в JS не эмулируется. Правку открывают кнопка «✎» перед «×» (aria-label «Изменить задачу: {текст}», title «Изменить») и Enter на чекбоксе; двойной клик редактор больше не открывает. Решение пользователя заменяет открытие правки по двойному клику из D-15/D-16 и отказ от кнопки «Изменить» в D-26. Правила фокуса Фаз 2–3, фильтры, защиты U-19 (теперь и для клика по тексту в фильтре), 02-03, IME и удержания Enter, сохранение и отмена правки не изменились.
   - [Quick 261225-gmz]: Кольцо фокуса текстовых полей — рамка цвета акцента плюс box-shadow 1px и прозрачный outline 2px для forced-colors; заменяет outline с нулевым offset из 01-UI-SPEC. У кнопок и чекбоксов outline 2px с offset 4px. Вертикальный padding поля и кнопки «Добавить» — 0, текст центрирует браузер.
   Остальные разделы STATE.md (frontmatter, позиция, метрики) не трогать: их обновляет оркестратор быстрой задачи.
3. Коммит docs(261225-gmz): reword TASK-06 and record the label toggle decision.
  </action>
  <verify>
    <automated>test "$(grep -cF 'кнопкой ✎ или Enter на чекбоксе' .planning/REQUIREMENTS.md)" -ge 1 && test "$(grep -cF 'двойным кликом' .planning/REQUIREMENTS.md)" -eq 0 && test "$(grep -cF '[Quick 261225-gmz]' .planning/STATE.md)" -ge 2 && test "$(grep -cF 'D-15/D-16' .planning/STATE.md)" -ge 1 && node --test >/dev/null 2>&1</automated>
    Baselines: new TASK-06 wording [HEAD=0 EXPECT>=1]; old wording in REQUIREMENTS.md [HEAD=1 EXPECT==0]; [Quick 261225-gmz] in STATE.md [HEAD=0 EXPECT>=2]; D-15/D-16 in STATE.md [HEAD=0 EXPECT>=1].
  </verify>
  <done>TASK-06 говорит о кнопке ✎ и Enter на чекбоксе; в Decisions файла STATE.md два пункта быстрой задачи, первый явно заменяет правку по двойному клику из D-15/D-16; node --test зелёный; коммит docs есть в истории.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| ввод пользователя → DOM | Текст задачи попадает в label, в aria-label кнопок «✎» и «×» и в поле правки |
| жест мыши → состояние | Клик и двойной клик по тексту меняют статус задачи |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-gmz-01 | Tampering / Elevation of Privilege | render() и closeEditor() в index.html: label и aria-label «✎» | medium | mitigate | Текст только через textContent и setAttribute (U-10); тест 'index.html renders task text only as text, never as HTML' остаётся зелёным; 'each row names its edit and delete buttons after the task' проверяет aria-label «✎» для '<b>x</b>' как текст |
| T-gmz-02 | Tampering (непреднамеренное действие) | слушатели click и mousedown на #task-list для label | medium | mitigate | В фильтре второй click и mousedown двойного клика по label отменяются (U-19), пересылки к чекбоксу сдвинувшейся строки нет; тест 'the second click of a double click on a label under a filter is ignored' и проверка label-double-click в run-probe.js |
| T-gmz-03 | Tampering (непреднамеренное действие) | флаг forwardedTo | low | mitigate | Непересланный клик по label сбрасывается следующим mousedown или keydown; тест 'a label click the browser does not forward does not count for a later keyboard toggle' |
| T-gmz-04 | Information Disclosure | index.html, style.css | low | accept | Новых каналов нет: сеть, хранилища и адрес не используются; тест 'page code never sends or stores task text' остаётся зелёным |
| T-gmz-SC | Tampering | npm/pip/cargo installs | high | mitigate | Установок пакетов нет: package.json не создаётся, тесты используют только встроенные модули Node; пробы во временном каталоге используют только Node и установленный Edge |
</threat_model>

<verification>
- node --test из корня: код 0, сводка tests не меньше 105, fail 0.
- Edge --dump-dom проба: label-toggle, label-forward-control, label-double-click, edit-button — ok.
- CDP-проверка мышью: клик по тексту отмечает задачу; в фильтре клик не переносит фокус; двойной клик в фильтре отмечает одну задачу.
- Скриншоты input.png, edit.png, keys.png, strike.png (и forced.png, если эмуляция показательна) просмотрены; наблюдения в SUMMARY.
- Ни одного временного файла в репозитории: git status показывает изменения только в page.test.js, index.html, style.css, .planning/REQUIREMENTS.md, .planning/STATE.md и артефактах быстрой задачи.
</verification>

<success_criteria>
- Клик по тексту задачи переключает её нативно; «✎» и Enter на чекбоксе открывают редактор; двойной клик — нет (TASK-04, TASK-06).
- Все правила фокуса и защиты Фаз 2–3 работают, включая U-19 для label.
- Одно кольцо фокуса у полей; текст поля и «Добавить» по центру; зачёркивание нативное с записанным обоснованием.
- REQUIREMENTS.md и STATE.md обновлены.
</success_criteria>

## Source Coverage Audit

| Source | Item | Plan coverage |
|--------|------|---------------|
| GOAL | Замечание 1: клик по тексту переключает, label for, «✎», Enter на чекбоксе, без обработчика двойного клика, все правила фокуса и защиты, обновление тестов | Task 1 |
| GOAL | Замечание 1: TASK-06 в REQUIREMENTS.md и решение в STATE.md | Task 3 |
| GOAL | Замечание 2: одно кольцо фокуса у #new-task и .task-edit, прозрачный outline для forced-colors, тест кольца | Task 2 (шаги 5, 7, 12) |
| GOAL | Замечание 3: вертикальный padding 0, проверка кнопок фильтра и глифов, inline-flex только при необходимости | Task 2 (шаги 8, 11) |
| GOAL | Замечание 4: нативное положение зачёркивания, метрика шрифта, обоснование | Task 2 (шаги 1–4, 9) |
| REQ | TASK-04 (отметка задачи) | Task 1 |
| REQ | TASK-06 (правка) | Task 1, Task 3 |
| VERIFY | node --test зелёный; скриншоты headless Edge во временном каталоге | Task 1, Task 2 |
| RESEARCH | нет (быстрая задача без исследования) | — |
| CONTEXT | D-15/D-16/D-26 заменены решением пользователя; D-17..D-25, D-32..D-36, U-02, U-08, U-17..U-19 сохранены | Task 1, Task 3 |

<output>
Create `.planning/quick/261225-gmz-ui-fixes-click-name-toggles-edit-button-/261225-gmz-SUMMARY.md` when done (frontmatter `status: complete`). In SUMMARY record: RED evidence for Task 1 and Task 2, run-probe.js output, CDP mouse-check results (including detail and pointerType of the forwarded click), font and strike-out metrics with the chosen option and its reasoning, screenshot paths with observations, the native label-focus scroll note, and any open question for the user.
</output>
