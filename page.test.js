'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8');

const html = read('index.html');
const css = read('style.css');
const logic = read('logic.js');

// The inline script is the only <script> tag without attributes.
const inlineScript = (html.match(/<script>([\s\S]*?)<\/script>/) || ['', ''])[1];

function assertIncludes(source, fragments) {
  for (const fragment of fragments) {
    assert.ok(source.includes(fragment), `missing: ${fragment}`);
  }
}

test('index.html wires the add form to logic.js', () => {
  assertIncludes(html, [
    '<form id="add-form">',
    'id="new-task"',
    '<button type="submit">Добавить</button>',
    '<ul id="task-list" class="tasks"></ul>',
    '<script src="logic.js"></script>',
  ]);
  assert.ok(
    html.indexOf('<script src="logic.js"></script>') < html.indexOf('<script>'),
    'logic.js must be loaded before the inline script',
  );
  assertIncludes(inlineScript, [
    'createState()',
    'addTask(state, input.value)',
    'listTasks(state)',
    'preventDefault()',
    '.textContent',
    "addEventListener('submit'",
    'input.focus()',
  ]);
  assert.doesNotMatch(inlineScript, /\b(const|let|var|function)\s+(createState|addTask|listTasks|toggleTask)\b/);
  assert.doesNotMatch(inlineScript, /\b(async|await|setTimeout)\b/);
});

test('index.html loads only local resources as classic scripts', () => {
  assertIncludes(html, ['<link rel="stylesheet" href="style.css">']);
  assert.doesNotMatch(html, /type\s*=\s*["']?module/i);
  assert.doesNotMatch(html, /\b(src|href)\s*=\s*["']?\s*(https?:|\/\/)/i);
  assert.doesNotMatch(css, /@import/i);
  assert.doesNotMatch(css, /url\(\s*["']?\s*(https?:|\/\/)/i);
  assert.doesNotMatch(html, /<[^>]*\sstyle\s*=/i);
});

test('index.html declares Russian UI and UTF-8', () => {
  assertIncludes(html, [
    '<html lang="ru">',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>Список дел</title>',
    '<h1>Список дел</h1>',
    'placeholder="Новая задача"',
    'aria-label="Новая задача"',
    'maxlength="200"',
    'autocomplete="off"',
    'autofocus',
  ]);
});

test('visible UI text is Russian', () => {
  const visible = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/JavaScript/g, ' ');

  assert.doesNotMatch(visible, /[A-Za-z]/);
  assertIncludes(visible, ['Список дел', 'Добавить']);
});

test('index.html renders task text only as text, never as HTML', () => {
  assert.doesNotMatch(html, /(inner|outer)HTML\s*\+?=/);
  assert.doesNotMatch(html, /insertAdjacentHTML/);
  assert.doesNotMatch(html, /document\.write/);
  assert.doesNotMatch(html, /\beval\s*\(/);
  assert.doesNotMatch(html, /new\s+Function\s*\(/);
});

test('page code never sends or stores task text', () => {
  const forbidden = [
    'fetch',
    'XMLHttpRequest',
    'sendBeacon',
    'WebSocket',
    'EventSource',
    'localStorage',
    'sessionStorage',
    'indexedDB',
    'document.cookie',
  ];

  for (const [name, source] of [['index.html', html], ['logic.js', logic]]) {
    for (const api of forbidden) {
      assert.ok(!source.includes(api), `${name} must not use ${api}`);
    }
  }
});

test('logic.js is DOM-free and exports through a guarded module.exports', () => {
  assertIncludes(logic, ["typeof module !== 'undefined' && module.exports"]);
  assert.doesNotMatch(logic, /\bdocument\./);
  assert.doesNotMatch(logic, /\bwindow\./);
  assert.doesNotMatch(logic, /^\s*(export|import)\b/m);
});

test('style.css follows the card style contract', () => {
  assertIncludes(css, ['max-width: 480px', '#F3F4F6', 'system-ui']);
  assert.doesNotMatch(css, /box-shadow/);
  assert.doesNotMatch(css, /transition/);
  assert.doesNotMatch(css, /animation/);
  assert.doesNotMatch(css, /max-height/);
  assert.doesNotMatch(css, /overflow(-[xy])?\s*:\s*(auto|scroll)/);
});

test('index.html shows the empty-state hint and hides it with the hidden attribute', () => {
  const hint = '<p id="empty" class="empty">Задач пока нет</p>';

  assertIncludes(html, [hint]);
  assert.ok(html.indexOf('</form>') < html.indexOf(hint), 'hint must follow the form');
  assert.ok(html.indexOf(hint) < html.indexOf('<ul id="task-list"'), 'hint must precede the list');
  assert.match(inlineScript, /empty\.hidden\s*=/);
  assert.match(css, /\[hidden\]\s*\{[^}]*display:\s*none\s*!important/);
});

test('index.html explains that JavaScript is required', () => {
  assertIncludes(html, [
    '<noscript><p>Список дел не работает без JavaScript. Включите JavaScript в браузере и обновите страницу.</p></noscript>',
  ]);
});

// Body of the rule whose selector is exactly `selector` (no pseudo-class suffix).
function cssRule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`));
  assert.ok(match, `missing CSS rule: ${selector}`);
  return match[1];
}

test('index.html renders each task as a label-wrapped checkbox', () => {
  assertIncludes(inlineScript, [
    "createElement('label')",
    "createElement('input')",
    "'checkbox'",
    'dataset.id',
    "addEventListener('change'",
    'toggleTask(state, id)',
    "'done'",
  ]);

  const doneText = cssRule('.tasks li.done span');
  assert.match(doneText, /text-decoration:\s*line-through/);
  assert.match(doneText, /(?<![-\w])color:\s*var\(--color-text-muted\)/);

  const checkbox = cssRule('.tasks input[type="checkbox"]');
  assert.match(checkbox, /flex:\s*none/);
  assert.match(checkbox, /(?<![-\w])width:\s*16px/);
  assert.match(checkbox, /(?<![-\w])height:\s*16px/);
  assert.match(checkbox, /accent-color:\s*var\(--color-accent\)/);
});

test('focus returns to the toggled checkbox after re-render', () => {
  const selector = 'list.querySelector(`input[data-id="${id}"]`)?.focus({ preventScroll: true, focusVisible })';

  assertIncludes(inlineScript, ['toggleTask(state, id)', selector]);
  assert.ok(
    inlineScript.indexOf('toggleTask(state, id)') < inlineScript.indexOf(selector),
    'focus must be restored after the toggle',
  );
});

test('style.css draws a visible focus ring', () => {
  assertIncludes(css, [
    '#new-task:focus-visible',
    '#add-form button:focus-visible',
    '.tasks input[type="checkbox"]:focus-visible',
    'outline: 2px solid var(--color-accent)',
    'outline-offset: 4px',
  ]);
  // The text input's ring sits on its border, like a native focus ring.
  assert.match(css, /#new-task:focus-visible\s*\{\s*outline-offset:\s*0;\s*\}/);
  assert.doesNotMatch(css, /outline(-style|-width)?\s*:\s*(none|0)(?![.\d])/);
});

// Minimal DOM stand-in: only the members the inline script touches.
function el(tag) {
  return {
    tag,
    children: [],
    dataset: {},
    handlers: {},
    value: '',
    className: '',
    hidden: false,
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
  assert.equal(row().done, false);

  list.handlers.change({ target: row().box });
  assert.equal(row().box.checked, true);
  assert.equal(row().done, true);
});

test('click on a task row focuses its checkbox without scrolling or toggling', () => {
  const byId = { 'add-form': el('form'), 'new-task': el('input'), 'task-list': el('ul'), empty: el('p') };
  const context = vm.createContext({ document: { getElementById: (id) => byId[id], createElement: el } });
  vm.runInContext(logic, context);
  vm.runInContext(inlineScript, context);

  const { 'add-form': form, 'new-task': input, 'task-list': list } = byId;
  input.value = 'молоко';
  form.handlers.submit({ preventDefault() {} });

  // mouseup also fires for other buttons and for drags that started elsewhere.
  assert.equal(list.handlers.mouseup, undefined);

  const focused = [];
  const box = { focus(options) { focused.push(options); } };
  const label = { querySelector: () => box };
  list.handlers.click({ target: { matches: () => false, closest: () => label } });
  assert.equal(focused.length, 1);
  assert.equal(focused[0].preventScroll, true);
  assert.equal(focused[0].focusVisible, false);
  assert.equal(list.children[0].children[0].children[0].checked, false);

  // Space on the checkbox fires click too; that focus must be left alone.
  list.handlers.click({ target: { matches: () => true, closest: () => label } });
  assert.equal(focused.length, 1);
});

test('keyboard use after a click brings the focus ring back', () => {
  const byId = { 'add-form': el('form'), 'new-task': el('input'), 'task-list': el('ul'), empty: el('p') };
  const { 'add-form': form, 'new-task': input, 'task-list': list } = byId;
  let last;
  // After a click the browser keeps reporting :focus-visible as false, even on Space.
  const create = (tag) => {
    const node = el(tag);
    node.matches = (selector) => selector !== ':focus-visible' && node.type === 'checkbox';
    node.focus = (options) => { last = options; };
    return node;
  };
  const box = () => list.children[0].children[0].children[0];
  list.querySelector = () => box();

  const context = vm.createContext({ document: { getElementById: (id) => byId[id], createElement: create } });
  vm.runInContext(logic, context);
  vm.runInContext(inlineScript, context);
  input.value = 'молоко';
  form.handlers.submit({ preventDefault() {} });

  for (const [type, visible] of [['mousedown', false], ['keydown', true], ['mousedown', false]]) {
    list.handlers[type]();
    list.handlers.change({ target: box() });
    assert.equal(last.focusVisible, visible, `after ${type}`);
  }
});

test('inline script toggles the chosen task and restores its focus', () => {
  const byId = { 'add-form': el('form'), 'new-task': el('input'), 'task-list': el('ul'), empty: el('p') };
  const { 'add-form': form, 'new-task': input, 'task-list': list } = byId;
  let ringVisible = false;
  let last;
  const create = (tag) => {
    const node = el(tag);
    node.matches = (selector) => (selector === ':focus-visible' ? ringVisible : node.type === 'checkbox');
    node.focus = (options) => { last = { node, options }; };
    return node;
  };
  const boxes = () => list.children.map((li) => li.children[0].children[0]);
  list.querySelector = (selector) => boxes().find((box) => selector === `input[data-id="${box.dataset.id}"]`) ?? null;

  const context = vm.createContext({ document: { getElementById: (id) => byId[id], createElement: create } });
  vm.runInContext(logic, context);
  vm.runInContext(inlineScript, context);
  for (const text of ['a', 'b']) {
    input.value = text;
    form.handlers.submit({ preventDefault() {} });
  }

  for (const [visible, expected] of [[false, [false, true]], [true, [false, false]]]) {
    ringVisible = visible;
    list.handlers.change({ target: boxes()[1] });
    assert.deepEqual(boxes().map((box) => box.checked), expected);
    assert.equal(last.node, boxes()[1]);
    assert.equal(last.options.focusVisible, visible);
  }
});
