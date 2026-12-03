# Plan 02 — List Equipment & View Item Details

## Goal
Render all inventory records in a table and allow the user to click a row’s View button to see the full details of that item.

## UI Changes
- Add a `<section id="inventory-list">` in `index.html` containing:
  - A `<table id="inventory-table">` with `<thead>` columns: **Name**, **Category**, **Condition**, **Availability**, **Actions**.
  - A `<tbody id="inventory-body">` where rows are injected by JavaScript.
- Add a `<section id="item-detail">` panel (initially hidden via CSS class `hidden`) containing:
  - A `<dl>` definition list with `<dt>`/`<dd>` pairs for all five fields.
  - A `<button id="close-detail">Close</button>` to hide the panel.
- Add matching styles in `style.css`: table layout, row hover, `.hidden` utility class, and detail panel styling.

## Logic
1. Implement `renderInventory()`: reads from `loadInventory()`, clears `#inventory-body`, and injects one `<tr>` per record.
   - Each `<tr>` stores the record `id` in a `data-id` attribute.
   - Each row has a **View** button in the Actions cell.
2. Call `renderInventory()` on page load (after seeding).
3. Implement `showDetail(id)`: finds the record by `id` in `loadInventory()`, populates the `<dl>` in `#item-detail`, and removes the `hidden` class.
4. Register a click listener on `#inventory-body` (event delegation): when a **View** button is clicked, call `showDetail` with its row's `data-id`.
5. Register a click listener on `#close-detail`: adds the `hidden` class back to `#item-detail`.
6. If the inventory is empty, render a single `<tr>` with a "No equipment found." message spanning all columns.
7. After a successful add (Plan 01’s submit handler), call `renderInventory()` so the new record appears immediately.

## Validation
- No user input in this feature; no form validation needed.
- Guard: if a `data-id` does not match any record (stale DOM), do nothing silently.

## Acceptance Criteria
- [ ] A newly added item appears in the table without reloading the page.
- [ ] A name containing HTML characters (e.g. `<b>test</b>`) is displayed as plain text.
- [ ] All records in `localStorage["labInventory"]` are rendered as table rows on page load.
- [ ] Each row shows name, category, condition, and availability.
- [ ] Clicking **View** on a row opens the detail panel with the correct record's data.
- [ ] Clicking **Close** hides the detail panel.
- [ ] When the inventory is empty the table shows the "No equipment found." message.
- [ ] No `alert()` is used anywhere.
- [ ] No external library is loaded.
