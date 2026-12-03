# AGENTS.md — Lab Equipment Inventory

> **Purpose:** This file is the single authoritative guide for any AI agent (or human contributor) working on this project. Read it in full before making any changes.

---

## 1. Project Overview

**App name:** Lab Equipment Inventory  
**Goal:** A client-side single-page application that lets lab staff track equipment — add items, view their details, update condition/availability, and remove records.  
**Stack:** Plain HTML5, CSS3, vanilla JavaScript — no frameworks, no build tools, no backend.  
**Persistence:** `localStorage` under the key `"labInventory"`.

---

## 2. Folder Structure

```
lab-inventory/
├── index.html          # Single HTML file — all markup lives here
├── style.css           # All styles — no inline styles in HTML
├── app.js              # All JavaScript — no <script> blocks in HTML
├── AGENTS.md           # This file — agent/contributor guide
├── README.md           # How to run and use the app.
├── DOCUMENT.md         # Living feature log — updated after every feature
└── plans/
    ├── plan-01.md      # Feature 1: Add equipment
    ├── plan-02.md      # Feature 2: List equipment & view item details
    ├── plan-03.md      # Feature 3: Change condition & availability
    └── plan-04.md      # Feature 4: Remove a record
```

**Rules:**
- Never add new files unless this AGENTS.md explicitly lists them.
- Never add a framework, library, or CDN link.
- Never add a `<script>` block inside `index.html`; JavaScript lives only in `app.js`.
- Never add inline `style="…"` attributes in `index.html`; CSS lives only in `style.css`.

---

## 3. Data Model

Each record stored in `localStorage` is a plain JavaScript object with these exact fields:

| Field          | Type   | Allowed values                                                  |
|----------------|--------|-----------------------------------------------------------------|
| `id`           | string | `generateId()` — set once at creation, never changed    |
| `name`         | string | Non-empty, trimmed, max 100 characters                          |
| `category`     | string | `"Electronics"` \| `"Optics"` \| `"Chemistry"` \| `"Biology"` \| `"Safety"` \| `"Other"` |
| `condition`    | string | `"Excellent"` \| `"Good"` \| `"Fair"` \| `"Poor"`             |
| `availability` | string | `"Available"` \| `"In Use"` \| `"Under Repair"`               |

The full inventory is stored as a **JSON-serialised array** at `localStorage.getItem("labInventory")`.

### Seed Data

On first load (when `"labInventory"` is absent from `localStorage`), seed the store with **13 records** covering all categories and all condition/availability combinations:

```js
const SEED = [
  { name: "Oscilloscope",         category: "Electronics", condition: "Excellent", availability: "Available"    },
  { name: "Multimeter",           category: "Electronics", condition: "Good",      availability: "In Use"       },
  { name: "Signal Generator",     category: "Electronics", condition: "Fair",      availability: "Under Repair" },
  { name: "Optical Bench",        category: "Optics",      condition: "Excellent", availability: "Available"    },
  { name: "Laser Diode Module",   category: "Optics",      condition: "Good",      availability: "In Use"       },
  { name: "Beam Splitter",        category: "Optics",      condition: "Poor",      availability: "Under Repair" },
  { name: "Fume Hood",            category: "Chemistry",   condition: "Good",      availability: "Available"    },
  { name: "pH Meter",             category: "Chemistry",   condition: "Fair",      availability: "In Use"       },
  { name: "Centrifuge",           category: "Biology",     condition: "Excellent", availability: "Available"    },
  { name: "Microscope",           category: "Biology",     condition: "Good",      availability: "In Use"       },
  { name: "Safety Cabinet",       category: "Safety",      condition: "Excellent", availability: "Available"    },
  { name: "Fire Extinguisher",    category: "Safety",      condition: "Good",      availability: "Available"    },
  { name: "Lab Jack",             category: "Other",       condition: "Fair",      availability: "Available"    },
];
```

Each seed record receives a freshly generated `id` via `generateId()` at seed time.

---

## 4. Feature Tasks

Implement **one feature per task**, in order. Do not start a later feature until the previous one is complete and `DOCUMENT.md` has been updated.

| Task | Plan file       | Feature description                                      |
|------|-----------------|----------------------------------------------------------|
| 1    | `plans/plan-01-add-equipment.md` | **Add equipment** — form with validation, save to localStorage |
| 2    | `plans/plan-02-list-equipment-view-details.md` | **List equipment & view details** — render table/cards, detail panel |
| 3    | `plans/plan-03-change-status.md` | **Change condition & availability** — inline dropdowns or modal |
| 4    | `plans/plan-04-remove-record.md` | **Remove a record** — delete button + `window.confirm` dialog |

---

## 5. Coding Rules

1. **Keep code simple and commented.** Every function must have a one-line JSDoc comment describing what it does. Non-obvious logic blocks must have an inline comment.
2. **Validate all user input** before saving. Show a visible, accessible error message in the UI (never `alert()`). Clear errors when the user corrects the field.
3. **No libraries.** Do not import, `require`, or load any external script. All code is native browser APIs only.
4. **One responsibility per function.** Functions must be short and focused; aim for ≤ 30 lines each.
5. **Consistent naming.** Use `camelCase` for variables and functions; `UPPER_SNAKE_CASE` for module-level constants.
6. **No global mutable state** beyond the single `loadInventory()` / `saveInventory()` helpers. All other state flows through function arguments and return values.
7. **Accessibility basics.** Every interactive element must have a visible label or `aria-label`. Use semantic HTML (`<button>`, `<form>`, `<label>`, `<table>`).
8. **No inline event handlers** (`onclick="…"` etc.). All event listeners are registered in `app.js` via `addEventListener`.

---

## 6. localStorage Helpers

These four functions must exist in `app.js` and must be used everywhere storage is read or written:

```js
/** Loads and parses the inventory array from localStorage. Returns [] if absent. */
function loadInventory() {
  return JSON.parse(localStorage.getItem("labInventory") ?? "[]");
}

/** Serialises and saves the inventory array to localStorage. */
function saveInventory(items) {
  localStorage.setItem("labInventory", JSON.stringify(items));
}
/** Returns a unique ID string (timestamp + random suffix). */
function generateId() {
  return Date.now().toString() + Math.random().toString(36).slice(2, 7);
}

/** Seeds the inventory with SEED data if "labInventory" is absent from localStorage. */
function seedInventory() {
  if (localStorage.getItem("labInventory") !== null) return;
  saveInventory(SEED.map(item => ({ id: generateId(), ...item })));
}
```
seedInventory() is called once when the page loads, before the first render

---

## 7. DOCUMENT.md Update Rule

After completing each feature task, **append** a new section to `DOCUMENT.md` following this exact template:

```markdown
## Feature N — <Feature name>

**Status:** Complete  
**Files changed:** `index.html`, `style.css`, `app.js`  
**What was added:**
- <bullet describing the HTML structure added>
- <bullet describing the CSS added>
- <bullet describing the JS functions added>

**Validation rules enforced:**
- <list each input validation rule>

**Edge cases handled:**
- <list each edge case>
```

Do **not** edit previous sections of `DOCUMENT.md`; only append new ones.

---

## 8. Plan File Format

Each `plans/plan-NN.md` describes **one feature only** and follows this structure:

```markdown
# Plan NN — <Feature name>

## Goal
One sentence.

## UI Changes
- What HTML elements are added or changed.

## Logic
- Step-by-step description of the JavaScript needed.

## Validation
- Input rules that must be enforced.

## Acceptance Criteria
- [ ] Criterion 1
- [ ] Criterion 2
```

---

## 9. Agent Workflow

When an agent picks up a task:

1. Read this `AGENTS.md` in full.
2. Read the relevant `plans/plan-NN.md` for the task.
3. Read the current state of `DOCUMENT.md`.
4. Read the current state of `index.html`, `style.css`, and `app.js`.
5. Implement **only** what the plan describes — nothing more.
6. Validate the implementation against the plan's acceptance criteria.
7. Update `DOCUMENT.md` by appending the feature section (Section 7 template).
8. Do **not** modify `AGENTS.md` or any `plans/` file.
