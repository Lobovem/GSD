'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createState, addTask, listTasks, toggleTask } = require('./logic.js');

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
