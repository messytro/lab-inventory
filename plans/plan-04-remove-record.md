# Plan 04 — Remove a Record

## Goal
Let a user permanently delete an equipment record from the inventory after confirming the action.

## UI Changes
- In each `<tr>` rendered by `renderInventory()`, add a **Delete** `<button class="delete-btn">` in the Actions cell alongside the existing **View** button.
- Each Delete button carries a `data-id` attribute holding the record's `id`.
- No new HTML sections or panels are needed.
- Add matching styles in `style.css` for the `.delete-btn` (e.g. a red/danger colour token) to visually distinguish it from the View button.

## Logic
1. Extend the delegated click listener on `#inventory-body` (from Plan 02) to also handle clicks on `.delete-btn`:
   - Read `data-id` from the button.
   - Call `window.confirm("Are you sure you want to delete this equipment record?")`.
   - If the user cancels (`false`), do nothing.
   - If the user confirms (`true`):
     a. Call `loadInventory()`.
     b. Filter out the record whose `id` matches.
     c. Call `saveInventory(filtered)`.
     d. Call `renderInventory()` to re-render the table.
     e. If the detail panel is open and showing the deleted record, hide it (add the `hidden` class to `#item-detail`).

## Validation
- No form input in this feature.
- Guard: if `data-id` does not match any record (already deleted), do nothing silently.

## Acceptance Criteria
- [ ] Clicking **Delete** shows a `window.confirm` dialog with a descriptive message.
- [ ] Cancelling the confirm leaves the record untouched in `localStorage`.
- [ ] Confirming removes the record from `localStorage` and from the rendered table immediately.
- [ ] After a page reload the deleted record is gone.
- [ ] If the detail panel is open for the deleted record it is hidden after deletion.
- [ ] When the last record is deleted the table shows the "No equipment found." message.
- [ ] No `alert()` is used anywhere (the confirm dialog is acceptable and required).
- [ ] No external library is loaded.
