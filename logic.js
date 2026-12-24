'use strict';

function createState() {
  return { tasks: [], nextId: 1 };
}

function addTask(state, text) {
  const trimmed = String(text).trim();
  const task = { id: state.nextId, text: trimmed, done: false };
  return { tasks: [...state.tasks, task], nextId: state.nextId + 1 };
}

function listTasks(state) {
  return state.tasks.slice();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { createState, addTask, listTasks };
}
