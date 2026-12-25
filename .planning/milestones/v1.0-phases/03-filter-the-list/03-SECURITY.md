---
phase: "3"
slug: "filter-the-list"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-25"
---

# Phase 3 — Security

> Контракт безопасности фазы: реестр угроз, принятые риски и журнал аудита. Реестр составлен при планировании (`<threat_model>` в 03-01-PLAN.md). Проверка проведена на уровне ASVS L1 (grep-глубина) по фактическому коду после выполнения.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Ввод пользователя → DOM | Текст задачи попадает в строки отфильтрованного списка и в aria-label кнопки «×» | Произвольная строка до 200 символов, может содержать разметку; данные не чувствительные |
| Кнопки фильтра → состояние страницы | Значение `data-filter` выбирает фильтр | Одно из трёх фиксированных значений из разметки |
| Страница → внешний мир | Страница открывается с file://, сервера нет; сеть, хранилища и адрес не используются | Ничего не пересекает |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-03-01 | Tampering / Elevation of Privilege | render() в index.html: текст `#empty` и строки отфильтрованного списка | medium | mitigate | Тексты пустого вида заданы фиксированными строками через `empty.textContent` (index.html:69-71). Текст задачи выводится через `span.textContent` (index.html:58) и `setAttribute('aria-label', …)` (index.html:64). Вхождений innerHTML/outerHTML/insertAdjacentHTML/document.write/eval/new Function в index.html и logic.js нет. Тест `index.html renders task text only as text, never as HTML` проходит. | closed |
| T-03-02 | Tampering (целостность данных) | filterTasks в logic.js, render() | medium | mitigate | `filterTasks` возвращает копии и не меняет state; тест `filterTasks returns copies and does not change the state` проходит. Видимые строки берутся из `filterTasks(state, currentFilter)` (index.html:46). Тест `every action keeps the visible rows equal to the filtered tasks` проходит. | closed |
| T-03-03 | Tampering (непреднамеренное действие) | обработчики click и mousedown на #task-list | medium | mitigate | Второй клик двойного клика по чекбоксу под фильтром игнорируется (U-19). Тест `the second click of a double click on a checkbox under a filter is ignored` проходит. Защита удаления из Фазы 2 (02-03) сохранена: тест `only the second mousedown of a double click on a delete button is prevented` проходит. | closed |
| T-03-04 | Information Disclosure | index.html, logic.js | low | mitigate | Фильтр хранится только в памяти (D-31). Вхождений localStorage/sessionStorage/fetch/XMLHttpRequest/location.hash/history. в index.html и logic.js нет. Тест `page code never sends or stores task text` проходит. | closed |
| T-03-05 | Spoofing / Repudiation | страница целиком | low | accept | Пользователей, сессий и сервера нет, поэтому ASVS V2/V3/V4 неприменимы. | closed |
| T-03-SC | Tampering (цепочка поставки) | установка пакетов | high | mitigate | `package.json` отсутствует. Тесты используют только встроенные модули node:test, node:assert/strict, node:fs, node:path, node:vm. | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-03-01 | T-03-05 | Одностраничное приложение без пользователей, сессий и сервера; аутентифицировать и протоколировать некого | Claude (решения фазы делегированы пользователем) | 2026-12-25 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-25 | 6 | 6 | 0 | Claude (orchestrator, grep-глубина ASVS L1, `node --test` 100/100) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-25
