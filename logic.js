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

function toggleTask(state, id) {
  if (!state.tasks.some((task) => task.id === id)) return state;
  const tasks = state.tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
  return { ...state, tasks };
}

function listTasks(state) {
  return state.tasks.map((task) => ({ ...task }));
}

// nextId stays as it is, so ids are never reused.
function deleteTask(state, id) {
  if (!state.tasks.some((task) => task.id === id)) return state;
  return { ...state, tasks: state.tasks.filter((task) => task.id !== id) };
}

// Empty, blank or unchanged text keeps the same state.
function editTask(state, id, text) {
  if (typeof text !== 'string') return state;
  const trimmed = text.trim();
  if (trimmed === '') return state;
  if (!state.tasks.some((task) => task.id === id && task.text !== trimmed)) return state;
  const tasks = state.tasks.map((task) => (task.id === id ? { ...task, text: trimmed } : task));
  return { ...state, tasks };
}

// 'active' and 'done' narrow the list; 'all' and any unknown filter keep every task.
function filterTasks(state, filter) {
  const tasks = listTasks(state);
  if (filter === 'active') return tasks.filter((task) => task.done === false);
  if (filter === 'done') return tasks.filter((task) => task.done === true);
  return tasks;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { createState, addTask, listTasks, toggleTask, deleteTask, editTask, filterTasks };
}
