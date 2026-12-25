---
status: complete
phase: 02-edit-and-delete-tasks
source: [02-VERIFICATION.md]
started: 2026-12-24T21:37:49.000Z
updated: 2026-12-24T21:37:49.000Z
---

## Current Test

[testing complete]

## Tests

### 1. Двойной клик по «×» у A, затем Space
expected: Остаются B и C, кольца фокуса нет
result: pass

### 2. Tab до «×» у B, Enter; затем удалить C
expected: Фокус переходит на соседнюю «×», при пустом списке — в поле «Новая задача»
result: pass

### 3. Удерживать Enter на «×» последней задачи
expected: Удаляется одна задача, черновик из поля не добавляется
result: pass

### 4. Правка, изменить текст, Esc
expected: Остаётся старый текст
result: pass

### 5. Правка, изменить текст, клик в сторону
expected: Изменение сохраняется
result: pass

### 6. Правка одной задачи, двойной клик по другой
expected: Первая сохраняется, открыт один редактор
result: pass

### 7. Правка, стереть весь текст, Enter
expected: Остаётся исходный текст
result: pass

### 8. Правка, клик по «×» другой строки, затем по чекбоксу ещё одной
expected: Правка сохраняется, действие применяется к выбранной строке
result: pass

### 9. Tab на чекбокс, Enter; Space; правка выполненной задачи
expected: Enter открывает правку, Space отмечает, выполненная остаётся выполненной
result: pass

### 10. Правка открыта, Alt+Tab и обратно
expected: Ничего не потеряно, консоль без ошибок
result: pass

## Summary

total: 10
passed: 10
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps
