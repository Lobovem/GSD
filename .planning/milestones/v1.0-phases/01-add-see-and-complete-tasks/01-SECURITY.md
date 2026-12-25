---
phase: "1"
slug: "add-see-and-complete-tasks"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-24"
---

# Phase 1 — Security

> Контракт безопасности фазы: реестр угроз, принятые риски и журнал аудита. Реестр составлен при планировании (`01-01-PLAN.md`, `01-02-PLAN.md`); проверка на уровне ASVS 1 — поиском по коду и зелёными тестами.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Пользователь → поле `#new-task` | Произвольный текст пользователя попадает в `logic.js` и затем в DOM | Недоверенный текст, без чувствительных данных |
| Файловая система → браузер (`file://`) | Страница грузит только локальные `index.html`, `style.css`, `logic.js` | Статические файлы проекта |
| DOM → обработчик `change` | Атрибут `data-id` чекбокса превращается в id задачи | Число-идентификатор |
| Пользователь → строка задачи | Текст задачи выводится при каждой перерисовке строки-label | Недоверенный текст |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-01-01 | Tampering / Elevation of Privilege | `render()` в inline-скрипте `index.html` | medium | mitigate | `document.createElement` + `span.textContent = task.text` (`index.html:34-42`); HTML-синков, `eval`, `new Function` нет; тест «index.html renders task text only as text, never as HTML» зелёный | closed |
| T-01-02 | Tampering | `index.html`, `style.css` | low | mitigate | Нет внешних URL, CDN, `@import`, `url()`; тест «index.html loads only local resources as classic scripts» зелёный | closed |
| T-01-03 | Information Disclosure | `index.html`, `logic.js` | low | mitigate | Нет `fetch`, XHR, WebSocket, `sendBeacon`, `localStorage`/`sessionStorage`; тест «page code never sends or stores task text» зелёный | closed |
| T-01-04 | Denial of Service | поле `#new-task` | low | accept | `maxlength="200"` (`index.html:14`); остаточный риск принят (см. журнал) | closed |
| T-01-05 | Spoofing / Repudiation | страница целиком | low | accept | Нет пользователей, сессий и сервера; ASVS V2/V3/V4 неприменимы | closed |
| T-01-06 | Tampering | `change`-обработчик в `index.html` | low | mitigate | `Number(event.target.dataset.id)` (`index.html:60`); `dataset.id` ставит только `render()`; неизвестный id не меняет state (тест «toggleTask with an unknown id returns the same state») | closed |
| T-01-07 | Tampering / Elevation of Privilege | `render()` — строка `li > label > input + span` | medium | mitigate | Текст только через `span.textContent`; тест T-01-01 остаётся зелёным | closed |
| T-01-SC | Tampering | установки пакетов | high | mitigate | `package.json` нет; тесты используют только `node:test`, `node:assert/strict`, `node:fs`, `node:path` | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-01 | T-01-04 | Ввод ограничен `maxlength="200"`; программной записи в поле нет; `logic.js` не укорачивает текст — для локальной страницы без сервера риск несущественный | план 01-01 (disposition accept) | 2026-12-24 |
| AR-02 | T-01-05 | Нет учётных записей, сессий и сервера — подмена и отказ от авторства неприменимы | план 01-01 (disposition accept) | 2026-12-24 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-24 | 8 | 8 | 0 | secure-phase (orchestrator, ASVS L1 grep-depth) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-24
