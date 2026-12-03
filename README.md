# Lab Equipment Inventory

A simple, client-side single-page application for tracking lab equipment.  
No frameworks, no backend — plain HTML, CSS, and vanilla JavaScript.

## Stack

| Layer      | Technology              |
|------------|-------------------------|
| Markup     | HTML5 (`index.html`)    |
| Styles     | CSS3 (`style.css`)      |
| Logic      | Vanilla JS (`app.js`)   |
| Persistence| `localStorage`          |

## Running the App

Open `index.html` in any modern browser. No build step or server required.

## How to Use

**Add an item** — Fill in the Name field (required, max 100 characters), choose a Category, Condition, and Availability from the dropdowns, then click **Add Equipment**. The new row appears in the table immediately. Inline error messages appear under any field that fails validation.

**View item details** — Click the **View** button on any table row. A detail panel opens below the table showing all five fields for that record. Click **Close** to dismiss it.

**Change Condition or Availability** — Use the dropdown in the Condition or Availability column of any row. The change is saved to `localStorage` instantly — no save button required. If the detail panel is open for that record it updates automatically.

**Delete an item** — Click the **Delete** button on any row. A confirmation dialog shows the item's name. Click OK to remove the record permanently, or Cancel to leave it unchanged.

**Reset to seed data** — Open the browser console and run:
```js
localStorage.removeItem("labInventory");
location.reload();
```
This clears all records and reloads the 13 original seed items.

## Data

Inventory is stored in `localStorage` under the key `"labInventory"`.  
On first load the app seeds 13 example records covering all categories and status combinations.

## Project Guide

See [`AGENTS.md`](AGENTS.md) for the full contributor and agent guide, data model, coding rules, and feature task list.

## Features
- Add equipment (with input validation)
- List equipment and view details
- Change condition and availability
- Delete a record (with confirmation)

## How I used IBM Bob

- **Planning:** Bob drafted `AGENTS.md` and `plans/plan-01-add-equipment.md` through `plans/plan-04-remove-record.md` from the initial requirements. I adjusted `AGENTS.md` (ID format changed from `crypto.randomUUID()` to timestamp-plus-random-suffix, and `README.md` added to the folder structure tree), and updated the acceptance criteria and logic steps in `plan-01` and `plan-02`.

- **Implementation:** Bob implemented Features 1–4 across `index.html`, `style.css`, and `app.js` one feature at a time, following each plan file, and appended the corresponding feature log to `DOCUMENT.md` after each task. I reviewed every output against the plan's acceptance criteria, the ≤30-line function rule from `AGENTS.md`, XSS safety (`textContent` instead of `innerHTML` for all record values), and correct use of event delegation on `#inventory-body`.

- **Problems:** Two issues were caught and fixed. First, `generateId()` in `app.js` initially used timestamp-only (`Date.now().toString()`) rather than the timestamp-plus-random-suffix format defined in `AGENTS.md` Section 6; I spotted the drift during review and instructed Bob to fix it in the same diff as the Feature 1 functions. Second, the first Plan 02 prompt triggered an interrupted `apply_diff` call before any write occurred; I re-issued the prompt with the additional constraints spelled out explicitly (`createElement` throughout, `data-id` on `#item-detail`, `delete` the attribute in `hideDetail()`), and Bob incorporated them all on the second attempt.
