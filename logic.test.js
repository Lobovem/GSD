'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createState, addTask, listTasks, toggleTask, deleteTask, editTask, filterTasks } = require('./logic.js');

test('createState starts with an empty task list', () => {
  assert.deepEqual(listTasks(createState()), []);
});

test('addTask appends trimmed text as a new task at the end', () => {
  assert.strictEqual(typeof addTask, 'function', 'logic.js must export addTask');

  let state = createState();
  state = addTask(state, '  первая  задача ');
  state = addTask(state, 'вторая');

  assert.deepEqual(listTasks(state), [
    { id: 1, text: 'первая  задача', done: false },
    { id: 2, text: 'вторая', done: false },
  ]);
});

test('addTask on an empty state yields exactly one task', () => {
  const state = addTask(createState(), '  молоко  ');

  assert.deepEqual(listTasks(state), [{ id: 1, text: 'молоко', done: false }]);
});

test('addTask keeps tasks with identical text as separate tasks', () => {
  const state = addTask(addTask(createState(), 'молоко'), 'молоко');

  assert.deepEqual(listTasks(state).map((task) => task.id), [1, 2]);
  assert.deepEqual(listTasks(state).map((task) => task.text), ['молоко', 'молоко']);
});

test('addTask stores Cyrillic and emoji text unchanged', () => {
  const state = addTask(createState(), 'Купить 🍞 и ☕');

  assert.strictEqual(listTasks(state)[0].text, 'Купить 🍞 и ☕');
});

test('addTask trims Unicode whitespace such as NBSP at the edges', () => {
  const state = addTask(createState(), '\u00A0задача\u00A0');

  assert.strictEqual(listTasks(state)[0].text, 'задача');
});

test('addTask returns a new state and does not mutate the input', () => {
  const before = addTask(createState(), 'a');
  const after = addTask(before, 'b');

  assert.notStrictEqual(after, before);
  assert.deepEqual(listTasks(before), [{ id: 1, text: 'a', done: false }]);
  assert.strictEqual(before.nextId, 2);
});

test('listTasks returns a copy that cannot change the state', () => {
  const state = addTask(createState(), 'a');
  const tasks = listTasks(state);

  tasks.push({ id: 99, text: 'x', done: false });
  tasks.splice(0, 1);

  assert.deepEqual(listTasks(state), [{ id: 1, text: 'a', done: false }]);

  listTasks(state)[0].done = true;
  assert.strictEqual(listTasks(state)[0].done, false);
});

test('addTask ignores empty and whitespace-only text', () => {
  const state = createState();

  for (const text of ['', '   ', '\t\n', '\u00A0\u00A0']) {
    assert.strictEqual(addTask(state, text), state, `input ${JSON.stringify(text)}`);
  }
});

test('addTask ignores non-string input', () => {
  const state = createState();

  for (const text of [undefined, null, 42, {}]) {
    assert.strictEqual(addTask(state, text), state, `input ${String(text)}`);
  }
});

test('rejected input does not consume an id', () => {
  let state = createState();

  for (const text of ['', '   ', undefined]) {
    state = addTask(state, text);
  }
  state = addTask(state, 'a');

  assert.deepEqual(listTasks(state), [{ id: 1, text: 'a', done: false }]);
});

const stateWith = (...texts) => texts.reduce((state, text) => addTask(state, text), createState());
const doneFlags = (state) => listTasks(state).map((task) => task.done);

test('toggleTask flips done only for the task with the given id', () => {
  assert.strictEqual(typeof toggleTask, 'function', 'logic.js must export toggleTask');

  const after = toggleTask(stateWith('a', 'b'), 2);

  assert.deepEqual(doneFlags(after), [false, true]);
});

test('toggleTask does not mutate the input state', () => {
  const before = stateWith('a', 'b');
  const after = toggleTask(before, 2);

  assert.notStrictEqual(after, before);
  assert.deepEqual(doneFlags(before), [false, false]);
});

test('toggleTask twice restores the task to active', () => {
  const state = stateWith('a', 'b');
  const twice = toggleTask(toggleTask(state, 2), 2);

  assert.deepEqual(listTasks(twice), listTasks(state));
  assert.strictEqual(listTasks(twice)[1].done, false);
});

test('toggleTask keeps insertion order', () => {
  const after = toggleTask(stateWith('a', 'b', 'c'), 2);

  assert.deepEqual(listTasks(after).map((task) => task.text), ['a', 'b', 'c']);
});

test('toggleTask with an unknown id returns the same state', () => {
  const state = stateWith('a');

  assert.strictEqual(toggleTask(state, 999), state);
});

test('deleteTask removes only the task with the given id', () => {
  assert.strictEqual(typeof deleteTask, 'function', 'logic.js must export deleteTask');

  const after = deleteTask(stateWith('a', 'b', 'c'), 2);

  assert.deepEqual(listTasks(after).map((task) => task.id), [1, 3]);
  assert.deepEqual(listTasks(after).map((task) => task.text), ['a', 'c']);
});

test('deleteTask keeps the other task with identical text', () => {
  const after = deleteTask(stateWith('молоко', 'молоко'), 1);

  assert.deepEqual(listTasks(after), [{ id: 2, text: 'молоко', done: false }]);
});

test('deleteTask keeps order and done status of the remaining tasks', () => {
  const after = deleteTask(toggleTask(stateWith('a', 'b', 'c'), 3), 2);

  assert.deepEqual(listTasks(after), [
    { id: 1, text: 'a', done: false },
    { id: 3, text: 'c', done: true },
  ]);
});

test('deleteTask never reuses ids', () => {
  const after = deleteTask(stateWith('a', 'b'), 2);

  assert.strictEqual(after.nextId, 3);
  assert.deepEqual(listTasks(addTask(after, 'c')).map((task) => task.id), [1, 3]);
});

test('deleteTask does not mutate the input state', () => {
  const before = stateWith('a', 'b');
  const after = deleteTask(before, 1);

  assert.notStrictEqual(after, before);
  assert.deepEqual(listTasks(before).map((task) => task.text), ['a', 'b']);
  assert.strictEqual(before.nextId, 3);
});

test('deleteTask with an unknown id returns the same state', () => {
  const empty = createState();
  const state = stateWith('a');

  assert.strictEqual(deleteTask(empty, 1), empty);
  assert.strictEqual(deleteTask(state, 999), state);
});

test('deleteTask of the last task leaves an empty list', () => {
  assert.deepEqual(listTasks(deleteTask(stateWith('a'), 1)), []);
});

test('deleteTask twice with the same id changes nothing the second time', () => {
  const once = deleteTask(stateWith('a', 'b'), 1);

  assert.strictEqual(deleteTask(once, 1), once);
});

const textsOf = (state) => listTasks(state).map((task) => task.text);

test('editTask replaces the text of the task with the given id', () => {
  assert.strictEqual(typeof editTask, 'function', 'logic.js must export editTask');

  const after = editTask(stateWith('a', 'b'), 2, 'B');

  assert.deepEqual(textsOf(after), ['a', 'B']);
});

test('editTask trims the new text at the edges and keeps inner spaces', () => {
  const state = stateWith('a');

  assert.deepEqual(textsOf(editTask(state, 1, '  новый  текст ')), ['новый  текст']);
  assert.deepEqual(textsOf(editTask(state, 1, '\u00A0x\u00A0')), ['x']);
});

test('editTask stores Cyrillic and emoji text unchanged', () => {
  const after = editTask(stateWith('a'), 1, 'Купить 🍞 и ☕');

  assert.deepEqual(textsOf(after), ['Купить 🍞 и ☕']);
});

test('editTask keeps the id, position and done status', () => {
  const after = editTask(toggleTask(stateWith('a', 'b', 'c'), 2), 2, 'B');

  assert.deepEqual(listTasks(after), [
    { id: 1, text: 'a', done: false },
    { id: 2, text: 'B', done: true },
    { id: 3, text: 'c', done: false },
  ]);
});

test('editTask does not mutate the input state', () => {
  const before = stateWith('a', 'b');
  const after = editTask(before, 1, 'A');

  assert.notStrictEqual(after, before);
  assert.deepEqual(textsOf(before), ['a', 'b']);
  assert.strictEqual(before.nextId, 3);
});

test('editTask ignores empty and whitespace-only text', () => {
  const state = stateWith('a');

  for (const text of ['', '   ', '\t\n', '\u00A0\u00A0']) {
    assert.strictEqual(editTask(state, 1, text), state, `input ${JSON.stringify(text)}`);
  }
});

test('editTask ignores non-string text', () => {
  const state = stateWith('a');

  for (const text of [undefined, null, 42, {}]) {
    assert.strictEqual(editTask(state, 1, text), state, `input ${String(text)}`);
  }
});

test('editTask with unchanged text returns the same state', () => {
  const state = stateWith('a');

  assert.strictEqual(editTask(state, 1, 'a'), state);
  assert.strictEqual(editTask(state, 1, '  a  '), state);
});

test('editTask with an unknown id returns the same state', () => {
  const state = stateWith('a');

  assert.strictEqual(editTask(state, 999, 'x'), state);
});

const idsOf = (tasks) => tasks.map((task) => task.id);

test('filterTasks keeps only tasks that match the filter', () => {
  assert.strictEqual(typeof filterTasks, 'function', 'logic.js must export filterTasks');

  const state = toggleTask(stateWith('a', 'b', 'c'), 2);

  assert.deepEqual(idsOf(filterTasks(state, 'all')), [1, 2, 3]);
  assert.deepEqual(idsOf(filterTasks(state, 'active')), [1, 3]);
  assert.deepEqual(idsOf(filterTasks(state, 'done')), [2]);
});

test('filterTasks treats an unknown filter like all', () => {
  const state = toggleTask(stateWith('a', 'b', 'c'), 2);

  for (const filter of [undefined, '', 'foo']) {
    assert.deepEqual(filterTasks(state, filter), listTasks(state), `filter ${JSON.stringify(filter)}`);
  }
});

test('filterTasks puts every task into exactly one of active and done', () => {
  const state = toggleTask(toggleTask(stateWith('a', 'b', 'c', 'd'), 2), 4);
  const active = idsOf(filterTasks(state, 'active'));
  const done = idsOf(filterTasks(state, 'done'));

  assert.deepEqual([...active, ...done].sort(), idsOf(filterTasks(state, 'all')));
  assert.deepEqual(active.filter((id) => done.includes(id)), []);
});

test('filterTasks on an empty state returns an empty list', () => {
  for (const filter of ['all', 'active', 'done', 'foo']) {
    assert.deepEqual(filterTasks(createState(), filter), [], `filter ${filter}`);
  }
});

test('filterTasks keeps insertion order', () => {
  const state = toggleTask(toggleTask(stateWith('a', 'b', 'c', 'd'), 3), 1);

  assert.deepEqual(idsOf(filterTasks(state, 'done')), [1, 3]);
  assert.deepEqual(idsOf(filterTasks(state, 'active')), [2, 4]);
  assert.deepEqual(filterTasks(state, 'all'), listTasks(state));
});

test('filterTasks compares done strictly with true and false', () => {
  const state = {
    tasks: [
      { id: 1, text: 'a', done: false },
      { id: 2, text: 'b', done: true },
      { id: 3, text: 'c', done: 1 },
      { id: 4, text: 'd', done: undefined },
    ],
    nextId: 5,
  };

  assert.deepEqual(idsOf(filterTasks(state, 'active')), [1]);
  assert.deepEqual(idsOf(filterTasks(state, 'done')), [2]);
  assert.deepEqual(idsOf(filterTasks(state, 'all')), [1, 2, 3, 4]);
});

test('filterTasks returns copies and does not change the state', () => {
  const state = toggleTask(stateWith('a', 'b', 'c'), 2);
  const before = structuredClone(state);

  for (const filter of ['all', 'active', 'done']) {
    const tasks = filterTasks(state, filter);
    tasks[0].done = !tasks[0].done;
    tasks.push({ id: 99, text: 'x', done: false });
    tasks.splice(0, 1);

    assert.deepEqual(state, before, `filter ${filter}`);
  }
});
