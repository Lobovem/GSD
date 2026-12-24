'use strict';

function createState() {
  return { tasks: [], nextId: 1 };
}

function addTask(state, text) {
  if (typeof text !== 'string') return state;
  const trimmed = text.trim();
  if (trimmed === '') return state;
  const task = { id: state.nextId, text: trimmed, done: false };
  return { tasks: [...state.tasks, task], nextId: state.nextId + 1 };
}

function listTasks(state) {
  return state.tasks.slice();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { createState, addTask, listTasks };
}
