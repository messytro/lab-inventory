# Plan 03 — Change Condition & Availability

## Goal
Allow a user to update the `condition` and `availability` fields of any existing record directly from the inventory table.

## UI Changes
- In each `<tr>` rendered by `renderInventory()`, replace the plain-text condition and availability cells with `<select>` elements pre-filled with the record's current value.
  - Condition `<select class="cond-select">` with the four condition options.
  - Availability `<select class="avail-select">` with the three availability options.
- Each `<select>` carries a `data-id` attribute holding the record's `id`.
- No separate modal or save button is needed; changes persist on the `change` event.
- Add matching styles in `style.css` for the in-table selects.

## Logic
1. When building each `<tr>` in `renderInventory()`, create `<select>` elements for condition and availability instead of text nodes.
2. Set the `<select>`'s `value` to the record's current field value so the correct option is pre-selected.
3. Register a single delegated `change` listener on `#inventory-body`:
   - Identify whether the changed element has class `cond-select` or `avail-select`.
   - Read `data-id` from the changed element.
   - Call `loadInventory()`, find the record by `id`, update the relevant field, call `saveInventory(items)`.
   - If the detail panel is open and showing this record, refresh it by calling `showDetail(id)`.
4. No separate "Save" action is required.

## Validation
- The `<select>` elements only contain valid option values, so out-of-range input is structurally impossible.
- Guard: if `data-id` does not match a record, log a warning and do nothing.

## Acceptance Criteria
- [ ] Changing the condition `<select>` for a row updates `condition` in `localStorage` immediately.
- [ ] Changing the availability `<select>` for a row updates `availability` in `localStorage` immediately.
- [ ] After a page reload the updated values persist and are reflected in the selects.
- [ ] If the detail panel is open for the changed record it updates to show the new value.
- [ ] No `alert()` is used anywhere.
- [ ] No external library is loaded.
