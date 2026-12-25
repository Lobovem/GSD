---
phase: "01"
slug: "add-see-and-complete-tasks"
status: approved
reviewed_at: "2026-12-24"
shadcn_initialized: false
preset: none
created: "2026-12-24"
---

# Phase 01 — UI Design Contract

> Визуальный и интерактивный контракт фазы «Add, See and Complete Tasks». Источники: `01-CONTEXT.md` (D-01..D-14, зафиксированы), `REQUIREMENTS.md`, `ROADMAP.md`. Значения без ссылки на решение выбраны исследователем в рамках «чистого минимализма» (D-03).

---

## Design System

| Property | Value |
|----------|-------|
| Tool | none (ручная дизайн-система: CSS custom properties в `:root` файла `style.css`) |
| Preset | not applicable |
| Component library | none (только нативные HTML-элементы) |
| Icon library | none (в фазе нет иконок) |
| Font | `system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif` (D-03) |

shadcn не применяется: стек — чистый HTML/CSS/JS без сборки и npm (PLAT-01). Раздел `Component Inventory` опущен, так как `Tool: none`.

Файлы (D-04): `index.html` (разметка и связывание DOM с логикой), `style.css` (все стили, без inline-`style`), `logic.js` (чистая логика без DOM, классический `<script>`). Внешних ресурсов нет: ни CDN, ни веб-шрифтов, ни картинок.

---

## Layout

Один экран (D-01).

```
body (фон dominant, padding 48px 16px)
└─ main.card (max-width 480px, по центру)
   ├─ h1            «Список дел»
   ├─ form          [ input .................. ] [ Добавить ]
   ├─ p.empty       «Задач пока нет»        (только при пустом списке)
   └─ ul.tasks
      └─ li > label > input[type=checkbox] + span (текст задачи)
```

| Element | Contract |
|---------|----------|
| `body` | `margin: 0`; `padding: 48px 16px`; `min-height` не задаётся; прокручивается вся страница |
| Карточка | `width: 100%`, `max-width: 480px`, `margin: 0 auto`, `box-sizing: border-box`, `padding: 24px`, фон secondary, рамка 1px `#E5E7EB`, `border-radius: 8px`, без теней (D-03) |
| `h1` | `margin: 0 0 16px`, выравнивание по левому краю |
| Форма | одна строка: `display: flex`, `gap: 8px`; поле `flex: 1; min-width: 0`; кнопка `flex: none` |
| Список | `margin: 16px 0 0`, `padding: 0`, `list-style: none`; между соседними строками линия 1px `#E5E7EB` |
| Узкий экран (от 320px) | та же раскладка; карточка сжимается, поле ввода уменьшается, кнопка не переносится; горизонтальной прокрутки нет |

### Visual Hierarchy

1. **Focal point:** поле ввода вместе с кнопкой «Добавить»; кнопка — единственная залитая акцентом поверхность на странице.
2. Список задач: невыполненные задачи тёмным текстом, выполненные приглушены и отступают на второй план.
3. Заголовок «Список дел» задаёт контекст за счёт размера, без цвета и декора.

---

## Spacing Scale

Declared values (must be multiples of 4):

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Верхний отступ чекбокса для выравнивания с первой строкой текста |
| sm | 8px | `gap` формы; `gap` между чекбоксом и текстом; вертикальный padding строки задачи, поля и кнопки; горизонтальный padding строки |
| md | 16px | Горизонтальный padding поля и кнопки; отступ под `h1`; отступ над списком; вертикальный padding пустого состояния; боковой padding `body` |
| lg | 24px | Padding карточки |
| 2xl | 48px | Верхний и нижний padding `body` |

Exceptions: none

### Sizing and Strokes

Это размеры элементов и толщины линий, а не шаги шкалы отступов.

| Property | Value |
|----------|-------|
| Максимальная ширина карточки | 480px (D-01) |
| Высота поля ввода и кнопки | 40px (`box-sizing: border-box`) |
| Минимальная высота строки задачи | 40px (24px строка + 8px + 8px) |
| Чекбокс | 16×16px, `margin: 4px 0 0`, `flex: none` |
| Толщина рамок и разделителей | 1px |
| Радиус | 4px (поле, кнопка), 8px (карточка) |
| Кольцо фокуса | `outline: 2px solid #2563EB; outline-offset: 4px` (у поля ввода `outline-offset: 0` — кольцо по границе поля; уточнено пользователем 2026-12-24, коммит `cf981ff`) |

---

## Typography

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Body (текст задачи, поле ввода, плейсхолдер) | 16px | 400 | 1.5 |
| Label (кнопка «Добавить») | 16px | 600 | 1.5 |
| Secondary (пустое состояние, `noscript`) | 14px | 400 | 1.5 |
| Heading (`h1`) | 24px | 600 | 1.2 |

Итого 3 размера (14, 16, 24) и 2 насыщенности (400, 600). Поле и кнопка получают `font-family: inherit` и `font-size: 16px`, иначе браузер подставит свой шрифт.

---

## Color

Только светлая тема: `color-scheme: light`.

| Role | Value | Usage |
|------|-------|-------|
| Dominant (60%) | `#F3F4F6` | Фон страницы (D-01) |
| Secondary (30%) | `#FFFFFF` | Карточка, поле ввода |
| Accent (10%) | `#2563EB` (hover `#1D4ED8`) | Только элементы из списка ниже |
| Destructive | не используется | В фазе нет деструктивных действий |

Accent reserved for:
1. Фон и рамка кнопки «Добавить» (hover — `#1D4ED8`).
2. Кольцо `:focus-visible` на поле ввода, кнопке и чекбоксе.
3. Отмеченный чекбокс (`accent-color: #2563EB`).

Нейтральные цвета:

| Token | Value | Usage | Contrast |
|-------|-------|-------|----------|
| text | `#1F2937` | Заголовок, текст задачи, вводимый текст | 14.68:1 на белом |
| text-muted | `#6B7280` | Выполненная задача, пустое состояние, плейсхолдер (`opacity: 1`) | 4.83:1 на белом |
| border-input | `#878E9A` | Рамка поля ввода | 3.30:1 на белом |
| border-subtle | `#E5E7EB` | Рамка карточки, разделители строк | декоративные |
| hover-surface | `#F9FAFB` | Фон строки задачи при наведении | — |
| on-accent | `#FFFFFF` | Текст кнопки | 5.17:1 на accent |

---

## Copywriting Contract

Весь интерфейс на русском (PLAT-02).

| Element | Copy |
|---------|------|
| `<title>` и `h1` | «Список дел» (D-02) |
| Primary CTA | «Добавить» (зафиксировано TASK-01; объект действия задаёт соседнее поле «Новая задача») |
| Placeholder поля | «Новая задача» (D-08) |
| `aria-label` поля | «Новая задача» (плейсхолдер не заменяет доступное имя) |
| Empty state heading | «Задач пока нет» (D-09) |
| Empty state body | отсутствует: следующий шаг очевиден из поля ввода с плейсхолдером прямо над текстом (D-09) |
| Error state | `<noscript>`: «Список дел не работает без JavaScript. Включите JavaScript в браузере и обновите страницу.» |
| Ошибка ввода | нет: пустой ввод и ввод из одних пробелов игнорируются молча (D-10, D-11) |
| Destructive confirmation | not applicable — деструктивных действий в фазе нет |

---

## Interaction Contract

### Document setup

- `<html lang="ru">`, `<meta charset="utf-8">` (без него кириллица по file:// может отобразиться неверно), `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- Стили: `<link rel="stylesheet" href="style.css">`. Скрипты классические, не `type="module"` (PLAT-01).

### Adding a task

- Поле: `<input type="text" maxlength="200" autocomplete="off" autofocus>` (D-07; `autofocus` — чтобы вводить сразу после открытия).
- Поле и кнопка `type="submit"` находятся в одном `<form>`: Enter и клик идут одним путём через событие `submit`. Обязателен `event.preventDefault()`, иначе страница перезагрузится и задачи пропадут.
- Кнопка всегда активна (не `disabled` при пустом поле).

| Input | Result | Field | Focus |
|-------|--------|-------|-------|
| Непустой текст | Задача с `trim`-текстом добавляется в конец списка (D-06, D-13) | очищается (D-05) | в поле |
| Только пробелы | Ничего не добавляется, без сообщений (D-10) | очищается (D-11) | в поле |
| Пустое поле | Ничего не происходит (D-10) | пустое | в поле |

Автопрокрутки к новой задаче нет: фокус и положение страницы остаются у поля ввода.

### Completing a task

- Вся строка «чекбокс + текст» обёрнута в `<label>` на всю ширину списка: клик по тексту или чекбоксу переключает статус (D-14). С клавиатуры — Space на чекбоксе.
- Переключение мгновенное и обратимое; задача не перемещается (D-13).
- После переключения фокус остаётся на том же чекбоксе. Если список перерисовывается целиком, фокус восстанавливается по id задачи.
- Порядок Tab: поле → кнопка → чекбоксы сверху вниз.

### Visual states

| Element | State | Appearance |
|---------|-------|------------|
| Кнопка | default / hover | фон `#2563EB` / `#1D4ED8`, текст белый, `cursor: pointer` |
| Поле ввода | default / focus-visible | рамка `#878E9A` / плюс кольцо фокуса |
| Строка задачи | hover | фон `#F9FAFB`, `cursor: pointer` |
| Текст задачи | активная | `#1F2937`, без декора |
| Текст задачи | выполненная | `text-decoration: line-through`, цвет `#6B7280` (D-12); декор только на тексте, не на чекбоксе |
| Пустое состояние | список пуст | 14px, `#6B7280`, по центру, `padding: 16px 0` |

Анимаций и `transition` нет, теней нет (D-03). Нативное кольцо фокуса не убирается без замены на описанное выше.

### Data states

| State | Behavior |
|-------|----------|
| Zero | Виден текст «Задач пока нет», список пуст (так же после перезагрузки: хранение только в памяти) |
| One / many | Пустое состояние скрыто атрибутом `hidden` (правила `display` в CSS не должны его перебивать) |
| Много задач | Карточка растёт вниз, прокручивается страница; внутренней области прокрутки нет |
| Длинный текст | Переносится внутри строки, без обрезки и многоточия; `overflow-wrap: anywhere; min-width: 0` на `span`; чекбокс остаётся у первой строки |
| Внутренние пробелы | Отображаются как сохранены: `white-space: pre-wrap` на `span` (D-06) |
| Loading | Отсутствует: всё синхронно и в памяти |

Текст задачи выводится только через `textContent` (не `innerHTML`), чтобы ввод вида `<b>` отображался буквально.

---

## UI Considerations

Coverage: 22 applicable — 13 resolved (explicit), 9 dismissed, 0 unresolved. Элементы: E1 форма добавления (form), E2 список задач (list-collection), E3 чекбокс выполнения (interactive-control), E4 заголовок и текст пустого состояния (static-content).

| Element | Category | Status | Resolution |
|---------|----------|--------|------------|
| E1 | empty | resolved (explicit) | Отправка пустого поля ничего не добавляет и не показывает сообщений; поле остаётся пустым, фокус в поле (D-10) |
| E1 | overflow | resolved (explicit) | Поле `flex: 1; min-width: 0`, кнопка не переносится; горизонтальной прокрутки нет от 320px |
| E1 | long-text | resolved (explicit) | `maxlength="200"` ограничивает ввод; длинный текст прокручивается внутри поля (D-07) |
| E1 | loading | dismissed | Отправка синхронная и в памяти — состояния ожидания нет |
| E1 | error | dismissed | Отправка не может упасть; пробельный ввод молча игнорируется (D-10, D-11) |
| E1 | partial | dismissed | В форме одно поле — частичного заполнения не бывает |
| E2 | empty | resolved (explicit) | При нуле задач виден текст «Задач пока нет» (см. Copywriting Contract), `ul` пуст |
| E2 | populated | resolved (explicit) | Строки в порядке добавления, разделитель 1px `#E5E7EB`, мин. высота строки 40px |
| E2 | zero-one-many | resolved (explicit) | 0 → пустое состояние; 1 и больше → пустое состояние скрыто `hidden`; формы множественного числа не нужны (счётчика нет) |
| E2 | overflow | resolved (explicit) | Карточка растёт вниз, прокручивается страница; внутренней области прокрутки нет |
| E2 | long-text | resolved (explicit) | Текст задачи переносится (`overflow-wrap: anywhere; white-space: pre-wrap`), без обрезки и многоточия; чекбокс у первой строки |
| E2 | loading | dismissed | Данные в памяти, загрузки нет |
| E2 | error | dismissed | Нет операций, которые могут завершиться ошибкой; отсутствие JS покрыто `<noscript>` |
| E2 | partial | dismissed | У задачи одно текстовое поле и флаг выполнения — частичных данных нет |
| E3 | empty | resolved (explicit) | Чекбокс существует только внутри строки задачи; без задач чекбоксов нет |
| E3 | overflow | resolved (explicit) | Чекбокс `flex: none` 16×16px не сжимается при длинном тексте |
| E3 | long-text | resolved (explicit) | Зачёркивание выполненной задачи применяется ко всем строкам перенесённого текста |
| E3 | loading | dismissed | Переключение мгновенное и синхронное |
| E3 | error | dismissed | Переключение не может завершиться ошибкой |
| E3 | partial | dismissed | Бинарное состояние — частичного нет |
| E4 | overflow | resolved (explicit) | Фиксированные короткие тексты «Список дел» / «Задач пока нет» помещаются в карточку от 320px |
| E4 | long-text | resolved (explicit) | Тексты фиксированы в коде, длинного текста не бывает |

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| none | none | not applicable — shadcn и сторонние реестры не используются |

---

## Checker Sign-Off

- [x] Dimension 1 Copywriting: FLAG (CTA «Добавить» зафиксирован TASK-01 — принято)
- [x] Dimension 2 Visuals: PASS
- [x] Dimension 3 Color: PASS
- [x] Dimension 4 Typography: PASS
- [x] Dimension 5 Spacing: PASS
- [x] Dimension 6 Registry Safety: PASS
- [x] Dimension 7 Inventory Provenance: PASS

**Approval:** approved 2026-12-24
