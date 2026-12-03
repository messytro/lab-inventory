# DOCUMENT.md — Lab Equipment Inventory

> **Purpose:** Living feature log. Each completed feature is recorded here by appending a new section. Do not edit previous sections; only append.


## Feature 1 — Add Equipment

**Status:** Complete
**Files changed:** `index.html`, `style.css`, `app.js`
**What was added:**
- `index.html`: `<section id="add-equipment">` containing `<form id="add-form">` with four fields — `<input type="text" id="eq-name">`, `<select id="eq-category">`, `<select id="eq-condition">`, `<select id="eq-availability">` — each wrapped in a `.field` div with a `<label>` and an `<span class="error" role="alert">` for inline messages; a `<button type="submit">` closes the form.
- `style.css`: base reset, body/header/main layout, `.field` flex column layout, input/select styles with focus ring, `.error` message style, `.field.has-error` red border state, submit button styles, and `.hidden` utility class.
- `app.js`: updated `generateId()` to append a random suffix for uniqueness; added `validateAddForm(name, category, condition, availability)` returning a field→message errors object; added `clearFormErrors()` to reset all error spans and `.has-error` classes; added `showFieldError(fieldName, message)` to display per-field errors; added `handleAddSubmit(event)` to orchestrate validation, record creation, localStorage save, and form reset; registered the listener in `init()`.

**Validation rules enforced:**
- `name`: required (non-empty after trim); maximum 100 characters.
- `category`: must be one of the six allowed values (`CATEGORIES` constant).
- `condition`: must be one of the four allowed values (`CONDITIONS` constant).
- `availability`: must be one of the three allowed values (`AVAILABILITY` constant).

**Edge cases handled:**
- Whitespace-only name is rejected (value is trimmed before validation).
- Name at exactly 100 characters is accepted; 101 characters is rejected.
- Submitting with the default "— select —" placeholder option (empty string value) triggers the select validation error.
- Previous error messages are cleared before each re-validation, so stale errors never persist.
- Form is reset with `event.target.reset()` and `clearFormErrors()` after a successful save, preventing duplicate submissions on accidental double-click.
- `generateId()` combines timestamp with a random base-36 suffix to minimise collision risk on rapid successive adds.

---

## Feature 2 — List Equipment & View Item Details

**Status:** Complete
**Files changed:** `index.html`, `style.css`, `app.js`
**What was added:**
- `index.html`: `<section id="inventory-list">` with `<table id="inventory-table">` (thead columns: Name, Category, Condition, Availability, Actions) and `<tbody id="inventory-body">`; `<section id="item-detail" class="hidden">` with `<dl id="detail-list">` containing five `<dt>`/`<dd>` pairs (id, name, category, condition, availability) and `<button id="close-detail">`.
- `style.css`: table styles (collapsed borders, header background, row hover), `.btn-view` outline button, `#item-detail` card styles, `#detail-list` two-column CSS grid for term/definition pairs, `#close-detail` button styles.
- `app.js`: added `makeCell(text)` to create a `<td>` via `textContent` (XSS-safe); added `makeRow(record)` to build a full `<tr>` with `data-id` and a View button using `createElement` throughout; added `renderInventory()` which clears `#inventory-body` and re-renders all rows (or an empty-state row spanning 5 columns); added `showDetail(id)` which finds the record, populates each `<dd>` via `textContent`, sets `data-id` on `#item-detail`, and removes the `hidden` class; added `hideDetail()` which adds `hidden` back and removes `data-id`; added `handleInventoryClick(event)` as a delegated handler for `.btn-view` clicks; wired `renderInventory()`, the delegated click listener, and the close-detail listener in `init()`; replaced the Plan 01 TODO with a live `renderInventory()` call after a successful add.

**Validation rules enforced:**
- No user input in this feature; no form validation needed.
- Guard in `showDetail()`: if the given id does not match any stored record the function returns silently (stale DOM protection).

**Edge cases handled:**
- All record values are set via `textContent`, never `innerHTML`, so names containing HTML characters (e.g. `<b>test</b>`) are displayed as plain text.
- When the inventory is empty `renderInventory()` renders a single "No equipment found." row spanning all 5 columns.
- After a successful add from Feature 1, `renderInventory()` is called immediately so the new row appears without a page reload.
- `#item-detail` carries `data-id` while open so future features (Plans 03/04) can detect which record is currently displayed.
- `delete panel.dataset.id` in `hideDetail()` cleanly removes the attribute (not just blanks it) so the panel carries no stale id while hidden.

---

## Feature 3 — Change Condition & Availability

**Status:** Complete
**Files changed:** `style.css`, `app.js`
**What was added:**
- `style.css`: `.cond-select` and `.avail-select` compact select styles for in-table use (smaller padding/font than the add-form selects), with matching focus ring.
- `app.js`: added `makeSelect(options, currentValue, cssClass, ariaLabel, recordId)` which builds a `<select>` and all its `<option>` elements via `createElement`, sets `selected` on the matching option, assigns `aria-label` via `setAttribute`, and stores `data-id`; added `makeSelectCell(options, currentValue, cssClass, ariaLabel, recordId)` which wraps `makeSelect` in a `<td>`; updated `makeRow()` to call `makeSelectCell` for the condition and availability columns instead of `makeCell`; added `handleStatusChange(event)` as a delegated `change` handler that identifies the changed select by class, finds the record by `data-id`, updates the single field, calls `saveInventory`, and conditionally calls `showDetail(id)` only when `#item-detail`'s `data-id` matches; registered the listener in `init()`.

**Validation rules enforced:**
- The `<select>` elements are built from the `CONDITIONS` and `AVAILABILITY` constants, so only valid option values are reachable — out-of-range input is structurally impossible.
- Guard in `handleStatusChange()`: if `data-id` does not match any stored record, a `console.warn` is emitted and the function returns without touching storage.

**Edge cases handled:**
- `makeSelect()` uses `option.selected = true` (not `select.value =`) so the pre-selected option is set before the element is attached to the DOM, avoiding any timing issue.
- The detail panel is refreshed by comparing `panel.dataset.id === id` — only the specific panel `<dd>` values are updated via `showDetail()`, and the whole table is never re-rendered on a status change.
- `aria-label` is set with `setAttribute("aria-label", "Condition for <name>")` on each select, satisfying accessibility without a visible label in the cell.
- Changes persist immediately on the `change` event; no separate save button is needed.
- After a page reload the updated values are reflected in the selects because `makeRow()` reads from `loadInventory()` and passes the stored value to `makeSelect()`.

---

## Feature 4 — Remove a Record

**Status:** Complete
**Files changed:** `style.css`, `app.js`
**What was added:**
- `style.css`: `.delete-btn` danger-red outline button (matching size as `.btn-view`), red fill on hover, `margin-left` to space it from the View button.
- `app.js`: added `deleteRecord(id)` which checks record existence before showing the confirm dialog, includes the item name in the message (`"Are you sure you want to delete "<name>"?"`), filters and saves the updated array, calls `renderInventory()`, then conditionally calls `hideDetail()` by comparing `panel.dataset.id === id`; updated `makeRow()` to append a `.delete-btn` button with `data-id` and `aria-label "Delete <name>"` in the Actions cell; updated `handleInventoryClick()` to route `.delete-btn` clicks to `deleteRecord()` via `closest(".delete-btn")`, with an explicit `return` after the View branch to prevent any cross-branch fall-through; replaced Plan 04 TODO in `init()` with a comment confirming delete is handled inside the existing delegation.

**Validation rules enforced:**
- No form input in this feature.
- Guard in `deleteRecord()`: existence check (`items.find`) before the confirm dialog — if `data-id` does not match any record, the function returns silently with no dialog shown and no storage write.

**Edge cases handled:**
- Record existence is verified before `window.confirm` so a stale DOM (double-click or already-deleted) never shows a dangling dialog.
- The item's name is included in the confirm message so users always know exactly what they are deleting.
- Clicking Delete does not open the detail panel — `handleInventoryClick` returns early after the View branch and calls only `deleteRecord`, never `showDetail`.
- The detail panel is hidden after deletion only when `panel.dataset.id === id`, leaving it open if a different record is being viewed.
- When the last record is deleted `renderInventory()` renders the "No equipment found." empty-state row spanning all 5 columns.
- After a page reload the deleted record is absent because `saveInventory()` persisted the filtered array before `renderInventory()` was called.
