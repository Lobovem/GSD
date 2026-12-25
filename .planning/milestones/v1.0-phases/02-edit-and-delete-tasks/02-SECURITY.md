---
phase: "2"
slug: "edit-and-delete-tasks"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-24"
---

# Phase 2 — Security

> Контракт безопасности фазы: реестр угроз, принятые риски и журнал аудита. Реестр составлен при планировании (`<threat_model>` в 02-01-PLAN.md и 02-02-PLAN.md); проверка на уровне ASVS L1 (grep-глубина) по фактическому коду после исправлений ревью.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Ввод пользователя → DOM | Текст задачи из поля «Новая задача» и из поля правки попадает в строку списка, в aria-label кнопки «×» и в поле правки | Произвольная строка до 200 символов, может содержать разметку; не чувствительная |
| Страница → внешний мир | Страница открывается с file://, без сервера; сети и хранилищ нет | Ничего не пересекает |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-02-01 | Tampering / Elevation of Privilege | render() в index.html: кнопка «×» с aria-label из текста задачи | medium | mitigate | `span.textContent` (index.html:48) и `setAttribute('aria-label', …)` (index.html:54); innerHTML/outerHTML/insertAdjacentHTML/eval в index.html и logic.js — 0 вхождений; тест `each row names its delete button after the task` зелёный | closed |
| T-02-02 | Tampering (целостность данных) | обработчик click удаления | low | mitigate | Удаление по `dataset.id` (index.html:52); тесты `deleteTask never reuses ids`, `a held Enter on a delete button is ignored`, `the second click of a double click on a delete button is ignored` зелёные | closed |
| T-02-03 | Information Disclosure | index.html, logic.js | low | mitigate | fetch/XMLHttpRequest/localStorage/sessionStorage/cookie/WebSocket/sendBeacon — 0 вхождений; тест `page code never sends or stores task text` зелёный | closed |
| T-02-04 | Spoofing / Repudiation | страница целиком | low | accept | Пользователей, сессий и сервера нет (ASVS V2/V3/V4 неприменимы) | closed |
| T-02-05 | Tampering / Elevation of Privilege | openEditor и closeEditor: field.value, span.textContent, aria-label «×» | medium | mitigate | `span.textContent = text` и `setAttribute('aria-label', …)` (index.html:104–105); тест `edited text is shown as text, never as HTML` зелёный | closed |
| T-02-06 | Tampering (целостность данных) | слушатели blur, Enter и Esc редактора | low | mitigate | Правка закрывается ровно один раз, Esc не сохраняется; после ревью (WR-01, WR-04) заглушка DOM посылает blur при удалении поля, а render() сначала сохраняет открытую правку; тесты `Escape cancels the edit and a later blur does not save it`, `the editor closes only once when Enter is followed by a blur`, `an action that leaves the focus in the editor still shows the saved text` зелёные | closed |
| T-02-07 | Denial of Service | поле правки | low | accept | `maxlength="200"` на поле правки (index.html:76) и на поле «Новая задача» (index.html:14); остаточный риск принят | closed |
| T-02-08 | Tampering (целостность данных) | двойной клик по «×» (план 02-03, G-02-1) | medium | mitigate | Отдельный mousedown-слушатель на списке отменяет действие по умолчанию при detail > 1 на .task-delete (коммит 038188f), фокус не уходит на соседнюю «×»; тесты `Space or Enter after a double click on a delete button deletes nothing more` и `only the second mousedown of a double click on a delete button is prevented` зелёные; повтор в Chrome/Edge подтверждён верификатором | closed |
| T-02-SC | Tampering | установка пакетов | high | mitigate | package.json отсутствует; тесты подключают только `./logic.js`, `node:assert/strict`, `node:fs`, `node:path`, `node:test`, `node:vm` | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-02-01 | T-02-04 | Приложение без пользователей, сессий и сервера; подменять и отрицать нечего | планировщик при планировании (решения фазы делегированы пользователем) | 2026-12-24 |
| AR-02-02 | T-02-07 | Ввод ограничен maxlength="200"; editTask текст не укорачивает, но иного источника длинного текста нет | планировщик при планировании (решения фазы делегированы пользователем) | 2026-12-24 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-24 | 8 | 8 | 0 | orchestrator (L1 grep-depth, short-circuit: реестр составлен при планировании, threats_open 0) |
| 2026-12-24 | 9 | 9 | 0 | orchestrator (L1, после плана закрытия пробела 02-03: добавлена T-02-08) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
