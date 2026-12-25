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
// Comments may sit between rules, so the rule checks read the stylesheet without them.
const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');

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
  assert.doesNotMatch(inlineScript, /\b(const|let|var|function)\s+(createState|addTask|listTasks|toggleTask|deleteTask|editTask|filterTasks)\b/);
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
  // One shadow in the whole stylesheet, and it is the focus ring of the text fields.
  assert.equal(rules.match(/box-shadow/g)?.length, 1);
  assert.match(rulesWith('#new-task:focus-visible').join(''), /box-shadow/);
  assert.doesNotMatch(cssRule('.card'), /box-shadow/);
  assert.doesNotMatch(css, /transition/);
  assert.doesNotMatch(css, /animation/);
  assert.doesNotMatch(css, /max-height/);
  assert.doesNotMatch(css, /overflow(-[xy])?\s*:\s*(auto|scroll)/);
});

test('style.css uses a green palette with a dark green add button', () => {
  // White text keeps at least 4.5:1 on every green fill.
  assertIncludes(css, [
    '--color-accent: #15803D',
    '--color-accent-hover: #166534',
    '--color-primary-button: #166534',
    '--color-primary-button-hover: #14532D',
  ]);
  assertDeclarations('#add-form button', [
    'border: 1px solid var(--color-primary-button)',
    'background: var(--color-primary-button)',
    'color: var(--color-on-accent)',
  ]);
  assertDeclarations('#add-form button:hover', [
    'background: var(--color-primary-button-hover)',
    'border-color: var(--color-primary-button-hover)',
  ]);
  assert.match(cssRule('.filters button[aria-pressed="true"]'), /background:\s*var\(--color-accent\)/);
});

test('style.css centres text in the 40px field and button without vertical padding', () => {
  // With 8px above and below, a 40px box leaves 22px for a 24px line.
  for (const selector of ['#new-task', '#add-form button']) {
    assertDeclarations(selector, ['height: 40px', 'box-sizing: border-box', 'padding: 0 16px', 'line-height: 1.5']);
  }
  assertDeclarations('.filters button', ['padding: 0 8px']);
  // Segoe UI has a taller ascent than descent, so the label is trimmed to its cap box to sit centred.
  assertDeclarations('#add-form button', ['text-box: trim-both cap alphabetic']);
  // The glyphs are centred by their cap box, not by the font's taller line box.
  for (const selector of ['.task-delete', '.task-edit-button']) {
    assertDeclarations(selector, ['padding: 0', 'text-box: trim-both cap alphabetic']);
  }
});

test('style.css strikes done tasks through the middle of lowercase letters natively', () => {
  const done = cssRule('.tasks li.done label');
  // line-through sits near the top of lowercase letters in Blink, so a raised underline is used.
  assert.match(done, /text-decoration-line:\s*underline/);
  assert.match(done, /text-underline-offset:\s*-0\.\d+em/);
  assert.match(done, /text-decoration-skip-ink:\s*none/);
  // A drawn line would cross a wrapped task once instead of once per line of text.
  assert.doesNotMatch(rules, /linear-gradient|::?before|::?after/);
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
  const match = rules.match(new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`));
  assert.ok(match, `missing CSS rule: ${selector}`);
  return match[1];
}

// Bodies of every rule whose comma-separated selector list contains `selector`.
function rulesWith(selector) {
  return [...rules.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) => selectors.split(',').some((part) => part.trim() === selector))
    .map(([, , body]) => body);
}

// Every "property: value" pair must be a whole declaration of the body.
function assertInBody(body, name, declarations) {
  for (const declaration of declarations) {
    const [property, value] = declaration.split(': ');
    const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(body, new RegExp(`(?<![-\\w])${property}:\\s*${escaped}\\s*;`), `${name} needs ${declaration}`);
  }
}

function assertDeclarations(selector, declarations) {
  assertInBody(cssRule(selector), selector, declarations);
}

test('index.html renders each task as a checkbox, its label, an edit button and a delete button', () => {
  assertIncludes(inlineScript, [
    "createElement('input')",
    "createElement('label')",
    "createElement('button')",
    "'checkbox'",
    'htmlFor',
    'task-box-',
    'aria-labelledby',
    'task-text-',
    'dataset.id',
    "addEventListener('change'",
    'toggleTask(state, id)',
    "'done'",
    'deleteTask(state, id)',
    'task-delete',
    'task-edit-button',
    '×',
    '✎',
    'Удалить задачу: ',
    "'Удалить'",
    'Изменить задачу: ',
    "'Изменить'",
  ]);

  assertDeclarations('.tasks li', [
    'display: flex',
    'align-items: flex-start',
    'gap: 8px',
    'min-height: 40px',
    'box-sizing: border-box',
    'padding: 8px',
  ]);
  assert.doesNotMatch(cssRule('.tasks li'), /cursor/);
  assert.doesNotMatch(css, /\.tasks\s+span|\.tasks li\.done span/);

  assertDeclarations('.tasks label', [
    'flex: 1',
    'min-width: 0',
    'overflow-wrap: anywhere',
    'white-space: pre-wrap',
    'cursor: pointer',
    'touch-action: manipulation',
  ]);
  const rowButton = [
    'flex: none',
    'width: 24px',
    'height: 24px',
    'margin: 0',
    'padding: 0',
    'border: 0',
    'border-radius: 4px',
    'background: transparent',
    'color: var(--color-text-muted)',
    'line-height: 1',
    'cursor: pointer',
  ];
  for (const [selector, size] of [['.task-delete', '24px'], ['.task-edit-button', '18px']]) {
    assertDeclarations(selector, [...rowButton, `font-size: ${size}`]);
    assertDeclarations(`${selector}:hover`, ['color: var(--color-text)']);
    assertDeclarations(`${selector}:focus-visible`, ['color: var(--color-text)']);
  }

  const doneText = cssRule('.tasks li.done label');
  assert.match(doneText, /text-decoration-line:\s*underline/);
  assert.match(doneText, /(?<![-\w])color:\s*var\(--color-text-muted\)/);

  const checkbox = cssRule('.tasks input[type="checkbox"]');
  assert.match(checkbox, /flex:\s*none/);
  assert.match(checkbox, /(?<![-\w])width:\s*16px/);
  assert.match(checkbox, /(?<![-\w])height:\s*16px/);
  assert.match(checkbox, /accent-color:\s*var\(--color-accent\)/);
});

test('index.html renders a filter group of three buttons', () => {
  assertIncludes(html, [
    '<div id="filters" class="filters" role="group" aria-label="Фильтр задач" hidden>',
    '<button type="button" data-filter="all" aria-pressed="true">Все</button>',
    '<button type="button" data-filter="active" aria-pressed="false">Активные</button>',
    '<button type="button" data-filter="done" aria-pressed="false">Выполненные</button>',
  ]);
  const group = html.indexOf('<div id="filters"');
  assert.ok(html.indexOf('</form>') < group, 'the filter group must follow the form');
  assert.ok(group < html.indexOf('<p id="empty"'), 'the filter group must precede the empty-state hint');

  assertIncludes(inlineScript, [
    'filterTasks(state, currentFilter)',
    "let currentFilter = 'all'",
    "getElementById('filters')",
    "'aria-pressed'",
  ]);
  // The chosen filter lives only in memory: no address or history changes.
  assert.doesNotMatch(inlineScript, /location\.hash|hashchange|pushState|replaceState/);

  assertDeclarations('.filters', ['display: flex', 'flex-wrap: wrap', 'gap: 8px', 'margin: 16px 0 0']);
  assertDeclarations('.filters button', [
    'flex: none',
    'min-height: 32px',
    'white-space: nowrap',
    'box-sizing: border-box',
    'margin: 0',
    'padding: 0 8px',
    'border: 0',
    'border-radius: 4px',
    'background: transparent',
    'color: var(--color-text-muted)',
    'font-family: inherit',
    'font-size: 14px',
    'font-weight: 400',
    'line-height: 1.5',
    'cursor: pointer',
  ]);
  // A fixed height would let an enlarged label spill out of its button.
  assert.doesNotMatch(cssRule('.filters button'), /(?<![-\w])height\s*:/);
  assertDeclarations('.filters button[aria-pressed="true"]', [
    'background: var(--color-accent)',
    'color: var(--color-on-accent)',
    'font-weight: 600',
  ]);
  assertDeclarations('.filters button[aria-pressed="false"]:hover', [
    'background: var(--color-bg)',
    'color: var(--color-text)',
  ]);
  // A hover rule without the aria-pressed condition would take the accent off the pressed button.
  assert.doesNotMatch(css, /\.filters button:hover/);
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
  // A text field draws one ring: its own border in the accent colour, thickened by a shadow. The
  // transparent outline is what forced-colors mode still shows.
  const fields = ['#new-task:focus-visible', '.task-edit:focus-visible'];
  for (const selector of fields) {
    const bodies = rulesWith(selector);
    assertInBody(bodies.join(''), selector, [
      'outline: 2px solid transparent',
      'border-color: var(--color-accent)',
      'box-shadow: 0 0 0 1px var(--color-accent)',
    ]);
    assert.doesNotMatch(bodies.join(''), /outline-offset|outline:[^;]*var\(--color-accent\)/, selector);
    assert.equal(bodies.length, 1, `${selector} must have one focus rule`);
  }
  assert.deepEqual(rulesWith(fields[0]), rulesWith(fields[1]), 'the two fields must share the rule');

  for (const selector of [
    '#add-form button:focus-visible',
    '.filters button:focus-visible',
    '.tasks input[type="checkbox"]:focus-visible',
    '.task-edit-button:focus-visible',
    '.task-delete:focus-visible',
  ]) {
    assertInBody(rulesWith(selector).join(''), selector, ['outline: 2px solid var(--color-accent)', 'outline-offset: 4px']);
  }
  assert.doesNotMatch(rules, /outline-offset\s*:\s*0(?![.\d])/);
  assert.doesNotMatch(rules, /outline(-style|-width)?\s*:\s*(none|0)(?![.\d])/);
});

test('index.html opens an inline editor from the edit button', () => {
  assertIncludes(inlineScript, [
    'editTask(state, ',
    "setAttribute('maxlength', '200')",
    "setAttribute('autocomplete', 'off')",
    'Изменить задачу',
    'task-edit',
    'setSelectionRange',
    'minHeight',
  ]);
  assert.doesNotMatch(inlineScript, /dblclick/);
  assertDeclarations('.task-edit', [
    'flex: 1',
    'min-width: 0',
    'height: 32px',
    'box-sizing: border-box',
    'margin: -4px 0',
    'padding: 0 8px',
    'border: 1px solid var(--color-accent)',
    'border-radius: 4px',
    'background: var(--color-surface)',
    'color: var(--color-text)',
    'font-family: inherit',
    'font-size: 16px',
    'line-height: 1.5',
  ]);
  assert.doesNotMatch(cssRule('.task-edit'), /text-decoration/);
});

// A browser fires blur synchronously while it removes the focused element.
function blurIfRemoved(page, removed) {
  const active = page.document.activeElement;
  for (let node = active; node; node = node.parentNode) {
    if (!removed.includes(node)) continue;
    page.document.activeElement = null;
    fire(active, 'blur');
    return;
  }
}

// Minimal DOM stand-in: only the members the inline script touches.
function el(tag, page) {
  return {
    tag,
    id: '',
    type: '',
    value: '',
    checked: false,
    className: '',
    htmlFor: '',
    hidden: false,
    textContent: '',
    dataset: {},
    attributes: {},
    children: [],
    parentNode: null,
    handlers: {},
    style: {},
    offsetHeight: 64,
    scrollLeft: 0,
    scrollWidth: 0,
    selectionStart: null,
    selectionEnd: null,
    after(node) {
      const siblings = this.parentNode.children;
      siblings.splice(siblings.indexOf(this) + 1, 0, node);
      node.parentNode = this.parentNode;
    },
    remove() {
      if (!this.parentNode) return;
      blurIfRemoved(page, [this]);
      // The blur handler may have removed the node already.
      if (!this.parentNode) return;
      const siblings = this.parentNode.children;
      siblings.splice(siblings.indexOf(this), 1);
      this.parentNode = null;
    },
    setSelectionRange(start, end) {
      this.selectionStart = start;
      this.selectionEnd = end;
    },
    append(...nodes) {
      for (const node of nodes) node.parentNode = this;
      this.children.push(...nodes);
    },
    replaceChildren(...nodes) {
      blurIfRemoved(page, this.children);
      this.children = [];
      this.append(...nodes);
    },
    setAttribute(name, value) { this.attributes[name] = String(value); },
    getAttribute(name) { return this.attributes[name] ?? null; },
    addEventListener(type, fn) { (this.handlers[type] ??= []).push(fn); },
    matches(selector) {
      switch (selector) {
        case 'input[type="checkbox"]': return this.tag === 'input' && this.type === 'checkbox';
        case '.task-delete': return this.className.split(' ').includes('task-delete');
        case '.task-edit-button': return this.className.split(' ').includes('task-edit-button');
        case 'label': return this.tag === 'label';
        case ':focus-visible': return page.focusVisible;
        default: throw new Error(`unsupported selector: ${selector}`);
      }
    },
    focus(options) {
      page.focusLog.push({ node: this, options });
      page.document.activeElement = this;
    },
  };
}

// Calls every listener of this type on the node, as one dispatched event.
function fire(node, type, init = {}) {
  const event = {
    target: node,
    key: '',
    repeat: false,
    isComposing: false,
    detail: 1,
    defaultPrevented: false,
    preventDefault() { this.defaultPrevented = true; },
    ...init,
  };
  for (const handler of node.handlers[type] ?? []) handler(event);
  return event;
}

// Runs logic.js and the inline script against a fresh stand-in page.
function setup() {
  const page = { focusLog: [], focusVisible: false };
  const create = (tag) => el(tag, page);
  const byId = { 'add-form': create('form'), 'new-task': create('input'), 'task-list': create('ul'), empty: create('p') };
  page.document = { getElementById: (id) => byId[id], createElement: create, activeElement: null };
  // The static filter group of index.html.
  const filters = create('div');
  filters.hidden = true;
  for (const [value, label] of [['all', 'Все'], ['active', 'Активные'], ['done', 'Выполненные']]) {
    const button = create('button');
    button.type = 'button';
    button.dataset.filter = value;
    button.textContent = label;
    button.setAttribute('aria-pressed', value === 'all');
    filters.append(button);
  }
  filters.querySelectorAll = (selector) => {
    if (selector !== 'button') throw new Error(`unsupported selector: ${selector}`);
    return [...filters.children];
  };
  byId.filters = filters;
  byId.empty.textContent = 'Задач пока нет';
  const { 'add-form': form, 'new-task': input, 'task-list': list, empty } = byId;
  const descendants = (node) => node.children.flatMap((child) => [child, ...descendants(child)]);
  list.querySelector = (selector) => {
    const [, tag, name, id] = selector.match(/^(?:(\w+)|\.([\w-]+))\[data-id="(\d+)"\]$/);
    return descendants(list).find((node) => node.dataset.id === id
      && (tag ? node.tag === tag : node.className.split(' ').includes(name))) ?? null;
  };

  const context = vm.createContext({ document: page.document });
  vm.runInContext(logic, context);
  vm.runInContext(inlineScript, context);

  return {
    form,
    input,
    list,
    empty,
    filters,
    // A mouse click on a filter button, as the listener on the group receives it.
    filter(value) {
      const target = filters.children.find((button) => button.dataset.filter === value);
      return fire(filters, 'click', { target, detail: 1, pointerType: 'mouse' });
    },
    pressed() {
      return filters.children
        .filter((button) => button.getAttribute('aria-pressed') === 'true')
        .map((button) => button.dataset.filter);
    },
    focusLog: page.focusLog,
    setFocusVisible(flag) { page.focusVisible = flag; },
    // Focus the browser gave on its own, so it is not logged.
    setActive(node) { page.document.activeElement = node; },
    active() { return page.document.activeElement; },
    add(text) {
      input.value = text;
      fire(form, 'submit');
    },
    rows() {
      return list.children.map((li) => ({
        li,
        box: li.children.find((node) => node.tag === 'input' && node.type === 'checkbox'),
        label: li.children.find((node) => node.tag === 'label'),
        edit: li.children.find((node) => node.className === 'task-edit-button'),
        del: li.children.find((node) => node.className === 'task-delete'),
        field: li.children.find((node) => node.className === 'task-edit') ?? null,
      }));
    },
    // The inline script's state, copied out of its context so strict equality can compare it.
    tasks() {
      return Array.from(vm.runInContext('listTasks(state)', context), (task) => ({ ...task }));
    },
  };
}

test('inline script adds and toggles a task', () => {
  const { input, list, empty, add, rows } = setup();
  assert.equal(empty.hidden, false);

  add('молоко');
  assert.equal(input.value, '');
  assert.equal(empty.hidden, true);
  assert.equal(list.children.length, 1);

  const row = () => {
    const { li, box, label } = rows()[0];
    return { box, label, done: li.className === 'done' };
  };
  assert.equal(row().label.textContent, 'молоко');
  assert.equal(row().box.checked, false);
  assert.equal(row().done, false);

  fire(list, 'change', { target: row().box });
  assert.equal(row().box.checked, true);
  assert.equal(row().done, true);
});

test('a click on the task label toggles the task and keeps the focus on its checkbox', () => {
  const stand = setup();
  stand.add('молоко');
  assert.equal(stand.rows()[0].label?.tag, 'label', 'the task text must be a label');

  assert.deepEqual(clickLabel(stand, stand.rows()[0].label, 1), [false, false]);

  const [{ li, box }] = stand.rows();
  assert.equal(box.checked, true);
  assert.equal(li.className, 'done');
  assert.equal(stand.tasks()[0].done, true);
  const last = stand.focusLog.at(-1);
  assert.ok(last.node === box, 'focus must stay on the checkbox of the row');
  assert.equal(last.options.focusVisible, false);
});

test('keyboard use after a click brings the focus ring back', () => {
  const { list, focusLog, add, rows } = setup();
  add('молоко');

  // After a click the browser keeps reporting :focus-visible as false, even on Space.
  for (const [type, visible] of [['mousedown', false], ['keydown', true], ['mousedown', false]]) {
    fire(list, type, { target: rows()[0].box });
    fire(list, 'change', { target: rows()[0].box });
    assert.equal(focusLog.at(-1).options.focusVisible, visible, `after ${type}`);
  }
});

test('inline script toggles the chosen task and restores its focus', () => {
  const { list, focusLog, setFocusVisible, add, rows } = setup();
  add('a');
  add('b');

  for (const [visible, expected] of [[false, [false, true]], [true, [false, false]]]) {
    setFocusVisible(visible);
    fire(list, 'change', { target: rows()[1].box });
    assert.deepEqual(rows().map((row) => row.box.checked), expected);
    assert.equal(focusLog.at(-1).node, rows()[1].box);
    assert.equal(focusLog.at(-1).options.focusVisible, visible);
  }
});

test('clicking the delete button removes only that task', () => {
  const { list, empty, add, rows } = setup();
  const texts = () => rows().map((row) => row.label.textContent);
  const clickDelete = (index) => fire(list, 'click', { target: rows()[index].del, detail: 1 });
  for (const text of ['a', 'b', 'c']) add(text);
  fire(list, 'change', { target: rows()[2].box });

  clickDelete(1);
  assert.deepEqual(texts(), ['a', 'c']);
  assert.equal(rows()[1].box.checked, true);
  assert.equal(rows()[1].li.className, 'done');
  assert.equal(empty.hidden, true);

  clickDelete(0);
  clickDelete(0);
  assert.equal(empty.hidden, false);
  assert.equal(rows().length, 0);
});

test('each row names its edit and delete buttons after the task', () => {
  const { add, rows } = setup();
  add('молоко');
  add('<b>x</b>');
  const [first, second] = rows();

  assert.deepEqual(first.li.children.map((node) => node.className || node.tag), ['input', 'label', 'task-edit-button', 'task-delete']);
  assert.equal(first.box.id, 'task-box-1');
  assert.equal(first.box.getAttribute('aria-labelledby'), 'task-text-1');
  assert.equal(first.label.id, 'task-text-1');
  assert.equal(first.label.htmlFor, 'task-box-1');
  assert.equal(first.label.dataset.id, '1');
  assert.equal(first.label.textContent, 'молоко');
  assert.equal(first.edit.type, 'button');
  assert.equal(first.edit.className, 'task-edit-button');
  assert.equal(first.edit.textContent, '✎');
  assert.equal(first.edit.getAttribute('aria-label'), 'Изменить задачу: молоко');
  assert.equal(first.edit.getAttribute('title'), 'Изменить');
  assert.equal(first.edit.dataset.id, '1');
  assert.equal(first.del.type, 'button');
  assert.equal(first.del.textContent, '×');
  assert.equal(first.del.getAttribute('aria-label'), 'Удалить задачу: молоко');
  assert.equal(first.del.getAttribute('title'), 'Удалить');
  assert.equal(first.del.dataset.id, '1');
  assert.equal(second.label.textContent, '<b>x</b>');
  assert.equal(second.edit.getAttribute('aria-label'), 'Изменить задачу: <b>x</b>');
  assert.equal(second.edit.children.length, 0);
  assert.equal(second.del.getAttribute('aria-label'), 'Удалить задачу: <b>x</b>');
});

// Activates a row's delete button the way a browser does: it holds the focus, then gets the click.
function activateDelete(stand, index, init) {
  const { del } = stand.rows()[index];
  stand.setActive(del);
  fire(stand.list, 'click', { target: del, ...init });
}

function assertRingOnDelete(stand, index) {
  const last = stand.focusLog.at(-1);
  assert.ok(last.node === stand.rows()[index].del, `focus must move to the delete button of row ${index}`);
  assert.equal(last.options.focusVisible, true);
}

test('keyboard delete focuses the next delete button, then the previous one, then the new-task field', () => {
  const stand = setup();
  for (const text of ['a', 'b', 'c']) stand.add(text);
  const keyboard = { detail: 0, pointerType: '' };

  activateDelete(stand, 1, keyboard);
  assert.equal(stand.rows()[1].label.textContent, 'c');
  assertRingOnDelete(stand, 1);

  activateDelete(stand, 1, keyboard);
  assert.equal(stand.rows()[0].label.textContent, 'a');
  assertRingOnDelete(stand, 0);

  activateDelete(stand, 0, keyboard);
  assert.equal(stand.rows().length, 0);
  assert.equal(stand.empty.hidden, false);
  assert.ok(stand.focusLog.at(-1).node === stand.input, 'focus must move to the new-task field');
});

test('a non-pointer activation of a focused delete button keeps the focus off the body', () => {
  const stand = setup();
  for (const text of ['a', 'b']) stand.add(text);

  activateDelete(stand, 0, { detail: 1, pointerType: '' });

  assert.equal(stand.rows()[0].label.textContent, 'b');
  assertRingOnDelete(stand, 0);
});

test('mouse delete leaves the focus alone until the list is empty', () => {
  const stand = setup();
  for (const text of ['a', 'b']) stand.add(text);
  const mouse = { detail: 1, pointerType: 'mouse' };
  const logged = stand.focusLog.length;

  activateDelete(stand, 0, mouse);
  assert.equal(stand.rows().length, 1);
  assert.equal(stand.focusLog.length, logged, 'a mouse delete must not move the focus');

  activateDelete(stand, 0, mouse);
  assert.equal(stand.empty.hidden, false);
  // add() already logged a focus on the field, so a new entry is required.
  assert.equal(stand.focusLog.length, logged + 1, 'focus must move to the new-task field');
  assert.ok(stand.focusLog.at(-1).node === stand.input, 'focus must move to the new-task field');
});

test('without pointerType a delete click falls back to event.detail', () => {
  const stand = setup();
  for (const text of ['a', 'b', 'c']) stand.add(text);

  activateDelete(stand, 0, { detail: 0 });
  assertRingOnDelete(stand, 0);

  const logged = stand.focusLog.length;
  activateDelete(stand, 0, { detail: 1 });
  assert.equal(stand.rows().length, 1);
  assert.equal(stand.focusLog.length, logged, 'detail 1 counts as a pointer');
});

test('a held Enter on a delete button is ignored', () => {
  const { list, add, rows } = setup();
  add('a');
  const [{ del }] = rows();

  assert.equal(fire(list, 'keydown', { target: del, key: 'Enter', repeat: true }).defaultPrevented, true);
  assert.equal(fire(list, 'keydown', { target: del, key: 'Enter' }).defaultPrevented, false);
});

test('the second click of a double click on a delete button is ignored', () => {
  const stand = setup();
  for (const text of ['a', 'b']) stand.add(text);

  activateDelete(stand, 0, { detail: 2, pointerType: 'mouse' });

  assert.equal(stand.rows().length, 2);
});

// The browser's default action on mousedown: it focuses a button or an input unless a listener prevents it.
function mouseDown(stand, node, detail) {
  const event = fire(stand.list, 'mousedown', { target: node, detail, pointerType: 'mouse' });
  if (!event.defaultPrevented && (node.tag === 'button' || node.tag === 'input')) stand.setActive(node);
  return event;
}

// One press of the mouse as the page receives it: mousedown, then click.
function clickWithMouse(stand, node, detail) {
  mouseDown(stand, node, detail);
  fire(stand.list, 'click', { target: node, detail, pointerType: 'mouse' });
}

// One press of the mouse on a task's text, as a browser delivers it. The label takes no focus on
// mousedown. Unless its click is prevented, the browser then focuses the control named by htmlFor,
// clicks it and fires change. The forwarded click gets detail 0 and no pointerType here: browsers
// differ, and this is the worst case, because it looks like a keyboard.
function clickLabel(stand, label, detail) {
  const down = mouseDown(stand, label, detail);
  const click = fire(stand.list, 'click', { target: label, detail, pointerType: 'mouse' });
  if (!click.defaultPrevented) {
    const box = stand.rows().map((row) => row.box).find((node) => node.id === label.htmlFor);
    stand.setActive(box);
    const forwarded = fire(stand.list, 'click', { target: box, detail: 0, pointerType: '' });
    if (!forwarded.defaultPrevented) fire(stand.list, 'change', { target: box });
  }
  return [down.defaultPrevented, click.defaultPrevented];
}

// A key press reaches only the focused element; an unprevented keydown on a button activates it.
function pressOnFocus(stand, key) {
  const node = stand.active();
  if (!node?.matches('.task-delete')) return;
  const event = fire(stand.list, 'keydown', { target: node, key });
  if (!event.defaultPrevented) fire(stand.list, 'click', { target: node, detail: 0, pointerType: '' });
}

test('Space or Enter after a double click on a delete button deletes nothing more', () => {
  for (const key of [' ', 'Enter']) {
    const stand = setup();
    for (const text of ['a', 'b', 'c']) stand.add(text);
    const texts = () => stand.rows().map((row) => row.label.textContent);
    const logged = stand.focusLog.length;

    clickWithMouse(stand, stand.rows()[0].del, 1);
    // Row b has moved under the pointer, so the second press lands on its delete button.
    const { del } = stand.rows()[0];
    clickWithMouse(stand, del, 2);

    assert.deepEqual(texts(), ['b', 'c']);
    // This assertion carries the test: with no focused button, pressOnFocus() has nothing to press.
    assert.ok(stand.active() !== del, 'the second mousedown must not focus the delete button that moved under the pointer');
    pressOnFocus(stand, key);
    assert.deepEqual(texts(), ['b', 'c'], `the ${JSON.stringify(key)} key must delete nothing`);
    assert.equal(stand.focusLog.length, logged, 'a double click must not move the focus');
  }
});

test('only the second mousedown of a double click on a delete button is prevented', () => {
  const stand = setup();
  stand.add('a');
  const [{ box, label, del }] = stand.rows();

  for (const [detail, prevented] of [[1, false], [2, true], [3, true]]) {
    assert.equal(mouseDown(stand, del, detail).defaultPrevented, prevented, `delete button, detail ${detail}`);
  }
  for (const target of [label, box]) {
    assert.equal(mouseDown(stand, target, 2).defaultPrevented, false, target.tag);
  }
});

// Opens the editor of a row the way a mouse click on its edit button does.
function openRowEditor(stand, index) {
  fire(stand.list, 'click', { target: stand.rows()[index].edit, detail: 1, pointerType: 'mouse' });
  return stand.rows()[index].field;
}

test('the edit button opens an editor with the caret at the end', () => {
  const stand = setup();
  stand.add('молоко');

  const field = openRowEditor(stand, 0);

  assert.ok(field, 'the editor must be in the row');
  const [{ li, box, label, edit, del }] = stand.rows();
  assert.equal(field.type, 'text');
  assert.equal(field.className, 'task-edit');
  assert.equal(field.value, 'молоко');
  assert.equal(field.getAttribute('maxlength'), '200');
  assert.equal(field.getAttribute('autocomplete'), 'off');
  assert.equal(field.getAttribute('aria-label'), 'Изменить задачу');
  assert.equal(field.getAttribute('placeholder'), null);
  assert.deepEqual(li.children.map((node) => node.className || node.tag), ['input', 'label', 'task-edit', 'task-edit-button', 'task-delete']);
  assert.ok(li.children[0] === box && li.children[2] === field);
  assert.equal(label.hidden, true);
  assert.equal(edit.hidden, true);
  assert.equal(del.hidden, true);
  assert.equal(li.style.minHeight, '64px');
  assert.ok(stand.focusLog.at(-1).node === field, 'focus must move to the editor');
  assert.equal(field.selectionStart, 6);
  assert.equal(field.selectionEnd, 6);

  // A keyboard or a screen reader activates the button with no pointer.
  const other = setup();
  other.add('a');
  fire(other.list, 'click', { target: other.rows()[0].edit, detail: 0, pointerType: '' });
  assert.ok(other.rows()[0].field !== null, 'a non-pointer activation must open the editor');
});

test('Enter in the editor saves the trimmed text and focuses the checkbox', () => {
  const stand = setup();
  stand.add('молоко');
  const [{ box: boxBefore }] = stand.rows();
  const field = openRowEditor(stand, 0);
  assert.ok(field, 'the editor must be in the row');

  field.value = '  кефир  ';
  const event = fire(stand.list, 'keydown', { target: field, key: 'Enter' });

  assert.equal(event.defaultPrevented, true);
  const [{ li, box, label, edit, del, field: left }] = stand.rows();
  assert.equal(left, null);
  assert.equal(label.textContent, 'кефир');
  assert.equal(label.hidden, false);
  assert.equal(del.hidden, false);
  assert.equal(del.getAttribute('aria-label'), 'Удалить задачу: кефир');
  assert.equal(edit.getAttribute('aria-label'), 'Изменить задачу: кефир');
  assert.equal(edit.hidden, false);
  assert.equal(li.style.minHeight, '');
  assert.ok(box === boxBefore, 'the row must not be rebuilt');
  assert.ok(stand.focusLog.at(-1).node === box, 'focus must return to the checkbox');
  assert.deepEqual({ ...stand.focusLog.at(-1).options }, { preventScroll: true, focusVisible: true });
  assert.equal(stand.tasks()[0].text, 'кефир');
});

const textsOnPage = (stand) => stand.rows().map((row) => row.label.textContent);
const taskTexts = (stand) => stand.tasks().map((task) => task.text);

test('Escape cancels the edit and a later blur does not save it', () => {
  const stand = setup();
  stand.add('молоко');
  const [{ box }] = stand.rows();
  const field = openRowEditor(stand, 0);
  const before = stand.tasks();

  field.value = 'кефир';
  const event = fire(stand.list, 'keydown', { target: field, key: 'Escape' });

  assert.ok(stand.rows()[0].field === null, 'Escape must close the editor');
  assert.equal(event.defaultPrevented, true);
  assert.equal(stand.rows()[0].label.textContent, 'молоко');
  assert.equal(stand.rows()[0].label.hidden, false);
  assert.deepEqual(stand.tasks(), before);
  assert.ok(stand.focusLog.at(-1).node === box, 'focus must return to the checkbox');
  assert.equal(stand.focusLog.at(-1).options.focusVisible, true);

  const logged = stand.focusLog.length;
  fire(field, 'blur');
  assert.equal(stand.rows()[0].label.textContent, 'молоко');
  assert.deepEqual(stand.tasks(), before);
  assert.equal(stand.focusLog.length, logged);
});

test('blur saves the edit and leaves the focus where the user went', () => {
  const stand = setup();
  stand.add('молоко');
  const field = openRowEditor(stand, 0);
  const logged = stand.focusLog.length;

  field.value = '  кефир ';
  fire(field, 'blur');

  assert.ok(stand.rows()[0].field === null, 'blur must close the editor');
  assert.equal(stand.rows()[0].label.textContent, 'кефир');
  assert.equal(stand.tasks()[0].text, 'кефир');
  assert.equal(stand.focusLog.length, logged, 'blur must not move the focus');
});

test('the editor closes only once when Enter is followed by a blur', () => {
  const stand = setup();
  stand.add('молоко');
  const field = openRowEditor(stand, 0);

  field.value = 'кефир';
  fire(stand.list, 'keydown', { target: field, key: 'Enter' });
  field.value = 'сыр';
  fire(field, 'blur');

  assert.equal(stand.rows()[0].label.textContent, 'кефир');
  assert.equal(stand.tasks()[0].text, 'кефир');
});

test('an empty or whitespace-only edit keeps the original text', () => {
  const stand = setup();
  stand.add('молоко');
  const before = stand.tasks();
  const exits = {
    Enter: (field) => fire(stand.list, 'keydown', { target: field, key: 'Enter' }),
    blur: (field) => fire(field, 'blur'),
  };

  for (const value of ['', '   ', '\u00A0']) {
    for (const [name, exit] of Object.entries(exits)) {
      const field = openRowEditor(stand, 0);
      field.value = value;
      exit(field);

      const label = `${name} with ${JSON.stringify(value)}`;
      assert.ok(stand.rows()[0].field === null, label);
      assert.equal(stand.rows()[0].label.textContent, 'молоко', label);
      assert.deepEqual(stand.tasks(), before, label);
    }
  }
});

test('saving on blur keeps the other rows so the same click still toggles or deletes', () => {
  const stand = setup();
  for (const text of ['a', 'b', 'c']) stand.add(text);
  const [a, b, c] = stand.rows();

  const fieldA = openRowEditor(stand, 0);
  fieldA.value = 'A';
  fire(fieldA, 'blur');

  const [aAfter, bAfter, cAfter] = stand.rows();
  assert.equal(aAfter.label.textContent, 'A');
  assert.ok(aAfter.box === a.box, 'the edited row must keep its checkbox');
  for (const [after, before] of [[bAfter, b], [cAfter, c]]) {
    assert.ok(after.li === before.li && after.box === before.box && after.del === before.del);
  }
  fire(stand.list, 'change', { target: b.box });
  assert.equal(stand.rows()[1].box.checked, true);

  const fieldC = openRowEditor(stand, 2);
  fieldC.value = 'C';
  const del = stand.rows()[1].del;
  fire(fieldC, 'blur');
  fire(stand.list, 'click', { target: del, detail: 1 });

  assert.deepEqual(textsOnPage(stand), ['A', 'C']);
  assert.deepEqual(taskTexts(stand), ['A', 'C']);
});

test('only one editor is open at a time', () => {
  const editors = (stand) => stand.rows().filter((row) => row.field !== null);

  // Without a blur first, and with the blur a browser fires before the click.
  for (const blurFirst of [false, true]) {
    const stand = setup();
    for (const text of ['a', 'b', 'c']) stand.add(text);
    const fieldB = openRowEditor(stand, 1);

    fieldB.value = 'B';
    if (blurFirst) fire(fieldB, 'blur');
    const fieldC = openRowEditor(stand, 2);
    fire(fieldB, 'blur');

    assert.equal(editors(stand).length, 1, `blurFirst: ${blurFirst}`);
    assert.ok(stand.rows()[2].field === fieldC, `blurFirst: ${blurFirst}`);
    assert.equal(stand.rows()[1].label.textContent, 'B');
    assert.equal(stand.rows()[1].label.hidden, false);
    assert.deepEqual(taskTexts(stand), ['a', 'B', 'c']);
  }
});

test('edited text is shown as text, never as HTML', () => {
  const stand = setup();
  stand.add('молоко');
  const field = openRowEditor(stand, 0);

  field.value = '<b>x</b>';
  fire(stand.list, 'keydown', { target: field, key: 'Enter' });

  const [{ label, del }] = stand.rows();
  assert.equal(label.textContent, '<b>x</b>');
  assert.equal(label.children.length, 0);
  assert.equal(del.getAttribute('aria-label'), 'Удалить задачу: <b>x</b>');
});

test('Enter on a focused checkbox opens the editor and a held Enter does not', () => {
  const stand = setup();
  stand.add('молоко');
  const [{ box }] = stand.rows();

  const held = fire(stand.list, 'keydown', { target: box, key: 'Enter', repeat: true });
  assert.equal(held.defaultPrevented, true);
  assert.ok(stand.rows()[0].field === null, 'a repeated Enter must not open the editor');

  const event = fire(stand.list, 'keydown', { target: box, key: 'Enter' });
  const [{ field }] = stand.rows();
  assert.ok(field !== null, 'Enter on the checkbox must open the editor');
  assert.equal(event.defaultPrevented, true);
  assert.ok(stand.focusLog.at(-1).node === field, 'focus must move to the editor');

  const before = stand.tasks();
  field.value = 'кефир';
  const repeated = fire(stand.list, 'keydown', { target: field, key: 'Enter', repeat: true });
  assert.equal(repeated.defaultPrevented, true);
  assert.ok(stand.rows()[0].field === field, 'a repeated Enter must not close the editor');
  assert.deepEqual(stand.tasks(), before);
});

test('Space on a checkbox does not open the editor', () => {
  const stand = setup();
  stand.add('молоко');

  const event = fire(stand.list, 'keydown', { target: stand.rows()[0].box, key: ' ' });

  assert.equal(event.defaultPrevented, false);
  assert.ok(stand.rows()[0].field === null);
});

test('Enter and Escape during IME composition are ignored by the editor', () => {
  const stand = setup();
  stand.add('молоко');
  const field = openRowEditor(stand, 0);
  const before = stand.tasks();
  field.value = 'новое';

  // The second form is WebKit's: the closing keydown can arrive after compositionend.
  for (const ime of [{ isComposing: true }, { isComposing: false, keyCode: 229 }]) {
    for (const key of ['Enter', 'Escape']) {
      const event = fire(stand.list, 'keydown', { target: field, key, ...ime });
      const label = `${key} with ${JSON.stringify(ime)}`;
      assert.equal(event.defaultPrevented, false, label);
      assert.ok(stand.rows()[0].field === field, `${label} must leave the editor open`);
      assert.deepEqual(stand.tasks(), before, label);
    }
  }

  fire(stand.list, 'keydown', { target: field, key: 'Enter' });
  assert.equal(stand.tasks()[0].text, 'новое');
});

test('a done task stays done after its text is edited', () => {
  const stand = setup();
  stand.add('молоко');
  fire(stand.list, 'change', { target: stand.rows()[0].box });
  const field = openRowEditor(stand, 0);

  field.value = 'новое';
  fire(stand.list, 'keydown', { target: field, key: 'Enter' });

  const [{ li, box, label }] = stand.rows();
  assert.equal(label.textContent, 'новое');
  assert.equal(li.className, 'done');
  assert.equal(box.checked, true);
  assert.equal(stand.tasks()[0].done, true);
});

test('a double click on a label, a checkbox or a delete button does not open the editor', () => {
  const stand = setup();
  stand.add('молоко');
  const [{ label, box, del }] = stand.rows();

  for (const target of [label, box, del]) {
    fire(stand.list, 'dblclick', { target });
    assert.ok(stand.rows()[0].field === null, target.tag);
  }
});

// A click() from a script, an extension or assistive technology does not move the focus first.
test('an action that leaves the focus in the editor still shows the saved text', () => {
  const actions = {
    delete: (stand) => fire(stand.list, 'click', { target: stand.rows()[1].del, detail: 0 }),
    toggle: (stand) => fire(stand.list, 'change', { target: stand.rows()[1].box }),
  };

  for (const [name, act] of Object.entries(actions)) {
    const stand = setup();
    for (const text of ['a', 'b']) stand.add(text);
    openRowEditor(stand, 0).value = 'NEW';

    act(stand);

    assert.equal(taskTexts(stand)[0], 'NEW', name);
    assert.deepEqual(textsOnPage(stand), taskTexts(stand), name);
  }
});

test('deleting the edited task through its hidden button removes its row', () => {
  const stand = setup();
  for (const text of ['a', 'b']) stand.add(text);
  openRowEditor(stand, 0);

  fire(stand.list, 'click', { target: stand.rows()[0].del, detail: 0 });

  assert.deepEqual(taskTexts(stand), ['b']);
  assert.deepEqual(textsOnPage(stand), ['b']);
});

// Presses Enter in the new-task field: the browser submits the form unless keydown is prevented.
function enterInNewTask(stand, init) {
  const event = fire(stand.input, 'keydown', { key: 'Enter', ...init });
  if (!event.defaultPrevented) fire(stand.form, 'submit');
  return event;
}

test('a held Enter that moved the focus to the new-task field does not add the draft', () => {
  const stand = setup();
  stand.add('a');
  stand.input.value = 'draft';
  activateDelete(stand, 0, { detail: 0, pointerType: '' });

  enterInNewTask(stand, { repeat: true });

  assert.deepEqual(taskTexts(stand), []);
  assert.equal(stand.input.value, 'draft');

  // A separate press still adds it.
  enterInNewTask(stand);
  assert.deepEqual(taskTexts(stand), ['draft']);
});

test('the new-task field blocks only a repeated Enter', () => {
  const { input } = setup();

  for (const [key, repeat, prevented] of [['Enter', true, true], ['Enter', false, false], ['a', true, false]]) {
    const event = fire(input, 'keydown', { key, repeat });
    assert.equal(event.defaultPrevented, prevented, `${key}, repeat: ${repeat}`);
  }
});

test('switching filters shows only matching tasks and presses one button', () => {
  const stand = setup();
  assert.equal(stand.filters.hidden, true, 'the group must be hidden while there are no tasks');
  assert.deepEqual(stand.pressed(), ['all']);

  for (const text of ['a', 'b', 'c']) stand.add(text);
  fire(stand.list, 'change', { target: stand.rows()[1].box });
  assert.equal(stand.filters.hidden, false);

  stand.filter('active');
  assert.deepEqual(textsOnPage(stand), ['a', 'c']);
  assert.deepEqual(stand.pressed(), ['active']);

  stand.filter('done');
  assert.deepEqual(textsOnPage(stand), ['b']);
  assert.deepEqual(stand.pressed(), ['done']);
  assert.equal(stand.rows()[0].box.checked, true);
  assert.equal(stand.rows()[0].li.className, 'done');

  stand.filter('all');
  assert.deepEqual(textsOnPage(stand), ['a', 'b', 'c']);
  assert.deepEqual(stand.pressed(), ['all']);

  // A click in the gap between the buttons lands on the group itself.
  fire(stand.filters, 'click', { target: stand.filters });
  assert.deepEqual(stand.pressed(), ['all']);
  assert.equal(stand.rows().length, 3);
});

test('the empty view names the filter when no task matches', () => {
  const stand = setup();
  const view = () => [textsOnPage(stand), stand.empty.hidden, stand.empty.textContent];

  assert.equal(stand.empty.hidden, false);
  assert.equal(stand.empty.textContent, 'Задач пока нет');
  assert.equal(stand.filters.hidden, true);

  stand.add('a');
  assert.equal(stand.empty.hidden, true);

  stand.filter('done');
  assert.deepEqual(view(), [[], false, 'Нет выполненных задач']);

  stand.filter('active');
  assert.deepEqual(textsOnPage(stand), ['a']);
  assert.equal(stand.empty.hidden, true);

  fire(stand.list, 'change', { target: stand.rows()[0].box });
  assert.deepEqual(view(), [[], false, 'Нет активных задач']);

  stand.filter('all');
  assert.deepEqual(textsOnPage(stand), ['a']);
  assert.equal(stand.empty.hidden, true);
});

test('the filter group hides with the last task and resets the filter to all', () => {
  const stand = setup();
  stand.add('a');
  fire(stand.list, 'change', { target: stand.rows()[0].box });
  stand.filter('done');

  fire(stand.list, 'click', { target: stand.rows()[0].del, detail: 1, pointerType: 'mouse' });
  assert.equal(stand.filters.hidden, true);
  assert.equal(stand.empty.textContent, 'Задач пока нет');

  const logged = stand.focusLog.length;
  stand.add('b');
  assert.equal(stand.filters.hidden, false);
  assert.deepEqual(stand.pressed(), ['all']);
  assert.deepEqual(textsOnPage(stand), ['b']);
  assert.equal(stand.empty.hidden, true);
  assert.ok(stand.focusLog.length > logged, 'adding must focus the new-task field');
  assert.ok(stand.focusLog.at(-1).node === stand.input, 'adding must focus the new-task field');
});

test('every action keeps the visible rows equal to the filtered tasks', () => {
  for (const filter of ['all', 'active', 'done']) {
    const stand = setup();
    for (const text of ['a', 'b', 'c']) stand.add(text);
    fire(stand.list, 'change', { target: stand.rows()[1].box });

    // The expectation comes from the tasks and the pressed button, not from filterTasks.
    const assertView = (action) => {
      const label = `${filter}, ${action}`;
      assert.equal(stand.pressed().length, 1, label);
      const [value] = stand.pressed();
      const expected = stand.tasks()
        .filter((task) => value === 'all' || task.done === (value === 'done'))
        .map((task) => task.text);
      assert.deepEqual(textsOnPage(stand), expected, label);
      assert.equal(stand.empty.hidden, expected.length > 0, label);
    };

    stand.filter(filter);
    assertView('switch');

    const logged = stand.focusLog.length;
    stand.add('d');
    assertView('add');
    assert.equal(stand.input.value, '', filter);
    assert.ok(stand.focusLog.length > logged && stand.focusLog.at(-1).node === stand.input, filter);
    assert.deepEqual(stand.pressed(), [filter]);

    if (stand.rows().length > 0) {
      const field = openRowEditor(stand, 0);
      field.value = 'edited';
      fire(stand.list, 'keydown', { target: field, key: 'Enter' });
      assertView('edit');
    }
    if (stand.rows().length > 0) {
      fire(stand.list, 'change', { target: stand.rows()[0].box });
      assertView('toggle');
    }
    if (stand.rows().length > 0) {
      fire(stand.list, 'click', { target: stand.rows()[0].del, detail: 1, pointerType: 'mouse' });
      assertView('delete');
    }
  }
});

test('switching the filter or hiding the edited row saves the open edit first', () => {
  const stand = setup();
  for (const text of ['a', 'b']) stand.add(text);
  openRowEditor(stand, 0).value = 'A';

  stand.filter('active');
  assert.deepEqual(taskTexts(stand), ['A', 'b']);
  assert.deepEqual(textsOnPage(stand), ['A', 'b']);
  assert.ok(stand.rows().every((row) => row.field === null), 'no editor may stay open');

  openRowEditor(stand, 0).value = 'AA';
  fire(stand.list, 'change', { target: stand.rows()[0].box });
  assert.deepEqual(taskTexts(stand), ['AA', 'b']);
  assert.equal(stand.tasks()[0].done, true);
  assert.deepEqual(textsOnPage(stand), ['b']);
});

test('pressing the pressed filter keeps the view', () => {
  const stand = setup();
  stand.add('a');
  stand.filter('active');
  const [{ li }] = stand.rows();

  stand.filter('active');

  assert.ok(stand.rows()[0].li === li, 'the list must not be rebuilt');
  assert.deepEqual(stand.pressed(), ['active']);
});

test('style.css keeps the filter buttons on one line from 320px', () => {
  assert.match(css, /@media\s*\(max-width:\s*359px\)\s*\{\s*\.filters button\s*\{\s*padding:\s*0 4px;\s*\}\s*\}/);
  assertDeclarations('.filters', ['flex-wrap: wrap']);
});

// Toggles a checkbox the way a browser does: a click, then change unless the click was prevented.
function toggleWith(stand, node, how, detail = 1) {
  let init = { detail: 0, pointerType: '' };
  if (how === 'keyboard') {
    stand.setActive(node);
    fire(stand.list, 'keydown', { target: node, key: ' ' });
  } else {
    init = { detail, pointerType: 'mouse' };
    mouseDown(stand, node, detail);
  }
  const click = fire(stand.list, 'click', { target: node, ...init });
  if (!click.defaultPrevented) fire(stand.list, 'change', { target: node });
  return click;
}

const filterButton = (stand, value) => stand.filters.children.find((button) => button.dataset.filter === value);

function assertRingOn(stand, node, message) {
  const last = stand.focusLog.at(-1);
  assert.ok(last.node === node, message);
  assert.equal(last.options?.focusVisible, true, message);
}

test('keyboard toggle that hides a row focuses the next checkbox, then the previous one, then the pressed filter', () => {
  const stand = setup();
  for (const text of ['a', 'b', 'c']) stand.add(text);
  stand.filter('active');

  toggleWith(stand, stand.rows()[1].box, 'keyboard');
  assert.deepEqual(textsOnPage(stand), ['a', 'c']);
  assertRingOn(stand, stand.rows()[1].box, 'focus must move to the next checkbox');

  toggleWith(stand, stand.rows()[1].box, 'keyboard');
  assert.deepEqual(textsOnPage(stand), ['a']);
  assertRingOn(stand, stand.rows()[0].box, 'focus must move to the previous checkbox');

  toggleWith(stand, stand.rows()[0].box, 'keyboard');
  assert.deepEqual(textsOnPage(stand), []);
  assertRingOn(stand, filterButton(stand, 'active'), 'focus must move to the pressed filter');
});

test('mouse toggle that hides a row moves the focus only when no row is left', () => {
  const stand = setup();
  for (const text of ['a', 'b']) stand.add(text);
  stand.filter('active');
  const logged = stand.focusLog.length;

  toggleWith(stand, stand.rows()[0].box, 'mouse', 1);
  assert.deepEqual(textsOnPage(stand), ['b']);
  assert.equal(stand.focusLog.length, logged, 'a mouse toggle must not move the focus while rows remain');

  toggleWith(stand, stand.rows()[0].box, 'mouse', 1);
  assert.deepEqual(textsOnPage(stand), []);
  const last = stand.focusLog.at(-1);
  assert.ok(last.node === filterButton(stand, 'active'), 'focus must move to the pressed filter');
  assert.equal(last.options.focusVisible, false);
});

test('keyboard delete under a filter moves the focus along visible rows, then to the pressed filter', () => {
  const stand = setup();
  for (const text of ['a', 'b', 'c', 'd']) stand.add(text);
  fire(stand.list, 'change', { target: stand.rows()[1].box });
  stand.filter('active');
  const keyboard = { detail: 0, pointerType: '' };

  activateDelete(stand, 1, keyboard);
  assert.deepEqual(textsOnPage(stand), ['a', 'd']);
  assertRingOnDelete(stand, 1);

  activateDelete(stand, 1, keyboard);
  assert.deepEqual(textsOnPage(stand), ['a']);
  assertRingOnDelete(stand, 0);

  activateDelete(stand, 0, keyboard);
  assert.deepEqual(textsOnPage(stand), []);
  assert.deepEqual(taskTexts(stand), ['b']);
  assertRingOn(stand, filterButton(stand, 'active'), 'focus must move to the pressed filter');
  assert.equal(stand.filters.hidden, false);

  stand.filter('done');
  const logged = stand.focusLog.length;
  activateDelete(stand, 0, keyboard);
  assert.deepEqual(taskTexts(stand), []);
  assert.ok(stand.focusLog.length > logged, 'focus must move to the new-task field');
  assert.ok(stand.focusLog.at(-1).node === stand.input, 'focus must move to the new-task field');
});

test('mouse delete under a filter leaves the focus alone while tasks remain', () => {
  const stand = setup();
  for (const text of ['a', 'b']) stand.add(text);
  fire(stand.list, 'change', { target: stand.rows()[1].box });
  stand.filter('active');
  const logged = stand.focusLog.length;

  activateDelete(stand, 0, { detail: 1, pointerType: 'mouse' });

  assert.deepEqual(textsOnPage(stand), []);
  assert.deepEqual(taskTexts(stand), ['b']);
  assert.equal(stand.focusLog.length, logged, 'a mouse delete must not move the focus');
});

test('the second click of a double click on a checkbox under a filter is ignored', () => {
  // One press of the mouse on a checkbox, with both events kept for the assertions.
  const press = (stand, box, detail) => {
    const down = mouseDown(stand, box, detail);
    const click = fire(stand.list, 'click', { target: box, detail, pointerType: 'mouse' });
    if (!click.defaultPrevented) fire(stand.list, 'change', { target: box });
    return [down.defaultPrevented, click.defaultPrevented];
  };

  for (const filter of ['active', 'done']) {
    const stand = setup();
    for (const text of ['a', 'b', 'c']) stand.add(text);
    if (filter === 'done') {
      for (const index of [0, 1, 2]) fire(stand.list, 'change', { target: stand.rows()[index].box });
    }
    stand.filter(filter);

    assert.deepEqual(press(stand, stand.rows()[0].box, 1), [false, false], filter);
    assert.deepEqual(textsOnPage(stand), ['b', 'c'], filter);

    // Row b has moved under the pointer, so the second press lands on its checkbox.
    const { box } = stand.rows()[0];
    const before = stand.tasks();
    assert.deepEqual(press(stand, box, 2), [true, true], filter);
    assert.deepEqual(textsOnPage(stand), ['b', 'c'], filter);
    assert.deepEqual(stand.tasks(), before, filter);
    assert.ok(stand.active() !== box, `${filter}: the neighbouring checkbox must not take the focus`);
  }

  // Under "all" the row stays, so a double click still toggles the task twice.
  const stand = setup();
  stand.add('a');
  assert.deepEqual(press(stand, stand.rows()[0].box, 1), [false, false]);
  assert.equal(stand.tasks()[0].done, true);
  assert.deepEqual(press(stand, stand.rows()[0].box, 2), [false, false]);
  assert.equal(stand.tasks()[0].done, false);
});

test('a toggle with no click before it counts as a non-pointer toggle', () => {
  const stand = setup();
  for (const text of ['a', 'b', 'c']) stand.add(text);
  stand.filter('active');
  const logged = stand.focusLog.length;

  toggleWith(stand, stand.rows()[0].box, 'mouse', 1);
  assert.equal(stand.focusLog.length, logged);

  fire(stand.list, 'change', { target: stand.rows()[0].box });
  assert.deepEqual(textsOnPage(stand), ['c']);
  assertRingOn(stand, stand.rows()[0].box, 'the earlier mouse click must not count for this change');
});

test('a mouse click on a label under a filter moves the focus only when no row is left', () => {
  const stand = setup();
  for (const text of ['a', 'b']) stand.add(text);
  stand.filter('active');
  const logged = stand.focusLog.length;

  clickLabel(stand, stand.rows()[0].label, 1);
  assert.deepEqual(textsOnPage(stand), ['b']);
  assert.equal(stand.focusLog.length, logged, 'a mouse click must not move the focus while rows remain');

  clickLabel(stand, stand.rows()[0].label, 1);
  assert.deepEqual(textsOnPage(stand), []);
  const last = stand.focusLog.at(-1);
  assert.ok(last.node === filterButton(stand, 'active'), 'focus must move to the pressed filter');
  assert.equal(last.options.focusVisible, false);
});

test('the second click of a double click on a label under a filter is ignored', () => {
  for (const filter of ['active', 'done']) {
    const stand = setup();
    for (const text of ['a', 'b', 'c']) stand.add(text);
    if (filter === 'done') {
      for (const index of [0, 1, 2]) fire(stand.list, 'change', { target: stand.rows()[index].box });
    }
    stand.filter(filter);

    assert.deepEqual(clickLabel(stand, stand.rows()[0].label, 1), [false, false], filter);
    assert.deepEqual(textsOnPage(stand), ['b', 'c'], filter);

    // Row b has moved under the pointer, so the second press lands on its text.
    const { label, box } = stand.rows()[0];
    const before = stand.tasks();
    assert.deepEqual(clickLabel(stand, label, 2), [true, true], filter);
    assert.deepEqual(textsOnPage(stand), ['b', 'c'], filter);
    assert.deepEqual(stand.tasks(), before, filter);
    assert.ok(stand.active() !== box, `${filter}: the neighbouring checkbox must not take the focus`);
  }

  // Under "all" the row stays, so a double click still toggles the task twice.
  const stand = setup();
  stand.add('a');
  assert.deepEqual(clickLabel(stand, stand.rows()[0].label, 1), [false, false]);
  assert.equal(stand.tasks()[0].done, true);
  assert.deepEqual(clickLabel(stand, stand.rows()[0].label, 2), [false, false]);
  assert.equal(stand.tasks()[0].done, false);
});

test('a label click the browser does not forward does not count for a later keyboard toggle', () => {
  const stand = setup();
  for (const text of ['a', 'b']) stand.add(text);
  stand.filter('active');
  const { label, box } = stand.rows()[0];

  // A browser forwards no click while text inside the label is selected.
  mouseDown(stand, label, 1);
  fire(stand.list, 'click', { target: label, detail: 1, pointerType: 'mouse' });
  assert.deepEqual(textsOnPage(stand), ['a', 'b']);

  toggleWith(stand, box, 'keyboard');
  assert.deepEqual(textsOnPage(stand), ['b']);
  assertRingOn(stand, stand.rows()[0].box, 'focus must move to the next checkbox');
});
