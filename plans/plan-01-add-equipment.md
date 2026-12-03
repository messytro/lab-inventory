# Plan 01 — Add Equipment

## Goal
Provide a form that lets a user enter new lab equipment details and saves the record to localStorage.

## UI Changes
- Add a `<section id="add-equipment">` block in `index.html` containing a `<form id="add-form">`.
- Form fields:
  - `<input type="text" id="eq-name">` — equipment name (required, max 100 chars)
  - `<select id="eq-category">` — one `<option>` per category value
  - `<select id="eq-condition">` — one `<option>` per condition value
  - `<select id="eq-availability">` — one `<option>` per availability value
  - `<button type="submit">Add Equipment</button>`
- Each field has a paired `<label for="…">` and an adjacent `<span class="error" role="alert">` for inline validation messages.
- Add matching styles in `style.css` for the form layout and `.error` state.

## Logic
1. On page load, call seedInventory() before registering the form listener
2. Register a `submit` listener on `#add-form` in `app.js`.
3. Prevent default form submission.
4. Read and trim all field values.
5. Run validation (see below); if any field fails, show the error span and return early.
6. Build a new record object: `{ id: generateId(), name, category, condition, availability }`.
7. Call `loadInventory()`, push the new record, call `saveInventory(items)`.
8. Reset the form and clear all error spans.
9. (Optional stub) Call a `renderInventory()` function if it exists; otherwise leave a TODO comment.

## Validation
- `name`: must not be empty after trimming; must be ≤ 100 characters.
- `category`: must be one of the six allowed values.
- `condition`: must be one of the four allowed values.
- `availability`: must be one of the three allowed values.

## Acceptance Criteria
- [ ] On first load, `localStorage["labInventory"]` contains 13 seeded records.
- [ ] Every record (seeded and newly added) has a unique `id`.
- [ ] Submitting a valid form adds a record to `localStorage["labInventory"]`.
- [ ] The new record has all five fields with correct types and values.
- [ ] Submitting with an empty name shows the name error span and does not save.
- [ ] Submitting with a name longer than 100 characters shows the error span and does not save.
- [ ] After a successful save the form resets to its default values.
- [ ] No `alert()` is used anywhere.
- [ ] No external library is loaded.
