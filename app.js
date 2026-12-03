// app.js — Lab Equipment Inventory
// All JavaScript lives here. No <script> blocks in index.html.

// ─── Constants ───────────────────────────────────────────────────────────────

const STORAGE_KEY = "labInventory";

const CATEGORIES    = ["Electronics", "Optics", "Chemistry", "Biology", "Safety", "Other"];
const CONDITIONS    = ["Excellent", "Good", "Fair", "Poor"];
const AVAILABILITY  = ["Available", "In Use", "Under Repair"];

/** Seed data — 13 records covering all categories and status combinations. */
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

// ─── Storage helpers ──────────────────────────────────────────────────────────

/** Loads and parses the inventory array from localStorage. Returns [] if absent. */
function loadInventory() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
}

/** Serialises and saves the inventory array to localStorage. */
function saveInventory(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

/** Returns a unique ID string (timestamp + random suffix). */
function generateId() {
  return Date.now().toString() + Math.random().toString(36).slice(2, 7);
}

// ─── Seed ─────────────────────────────────────────────────────────────────────

/** Seeds localStorage with SEED data on first load (when key is absent). */
function seedInventory() {
  if (localStorage.getItem(STORAGE_KEY) !== null) return;
  const items = SEED.map(record => ({ id: generateId(), ...record }));
  saveInventory(items);
}

// ─── Feature 1: Add Equipment ────────────────────────────────────────────────

/**
 * Validates the add-form fields.
 * Returns an object whose keys are field names and values are error messages.
 * An empty object means all fields are valid.
 */
function validateAddForm(name, category, condition, availability) {
  const errors = {};

  if (name.length === 0) {
    errors.name = "Name is required.";
  } else if (name.length > 100) {
    errors.name = "Name must be 100 characters or fewer.";
  }

  if (!CATEGORIES.includes(category)) {
    errors.category = "Please select a category.";
  }

  if (!CONDITIONS.includes(condition)) {
    errors.condition = "Please select a condition.";
  }

  if (!AVAILABILITY.includes(availability)) {
    errors.availability = "Please select an availability status.";
  }

  return errors;
}

/** Clears all error spans and removes has-error classes from every field. */
function clearFormErrors() {
  document.querySelectorAll("#add-form .error").forEach(span => {
    span.textContent = "";
  });
  document.querySelectorAll("#add-form .field.has-error").forEach(field => {
    field.classList.remove("has-error");
  });
}

/**
 * Shows a validation error message for a named field.
 * Expects an <input>/<select> with id "eq-<fieldName>" and an error span with id "err-<fieldName>".
 */
function showFieldError(fieldName, message) {
  const span = document.getElementById("err-" + fieldName);
  if (span) span.textContent = message;

  // Also mark the parent .field div so the input border turns red
  const input = document.getElementById("eq-" + fieldName);
  if (input) input.closest(".field")?.classList.add("has-error");
}

/** Handles add-form submission: validates, saves to localStorage, resets the form. */
function handleAddSubmit(event) {
  event.preventDefault();

  // Read and trim field values
  const name         = document.getElementById("eq-name").value.trim();
  const category     = document.getElementById("eq-category").value;
  const condition    = document.getElementById("eq-condition").value;
  const availability = document.getElementById("eq-availability").value;

  // Clear previous errors before re-validating
  clearFormErrors();

  const errors = validateAddForm(name, category, condition, availability);

  // If any validation failed, show errors and stop
  if (Object.keys(errors).length > 0) {
    Object.entries(errors).forEach(([field, msg]) => showFieldError(field, msg));
    return;
  }

  // Build the new record and persist it
  const record = { id: generateId(), name, category, condition, availability };
  const items  = loadInventory();
  items.push(record);
  saveInventory(items);

  // Reset form to default state and clear any leftover errors
  event.target.reset();
  clearFormErrors();

  // Re-render the table so the new record appears immediately (plan-02)
  renderInventory();
}

// ─── Feature 2: List Equipment & View Item Details ───────────────────────────

/**
 * Builds a single <td> whose text content is set safely (no innerHTML with data).
 * Returns the created element.
 */
function makeCell(text) {
  const td = document.createElement("td");
  td.textContent = text;
  return td;
}

/**
 * Builds a <select> element from an array of option values using createElement.
 * Sets the current value as the selected option and applies an aria-label.
 */
function makeSelect(options, currentValue, cssClass, ariaLabel, recordId) {
  const sel = document.createElement("select");
  sel.className = cssClass;
  sel.dataset.id = recordId;
  sel.setAttribute("aria-label", ariaLabel);

  options.forEach(opt => {
    const option = document.createElement("option");
    option.value       = opt;
    option.textContent = opt;
    if (opt === currentValue) option.selected = true;
    sel.appendChild(option);
  });

  return sel;
}

/**
 * Builds a <td> containing a <select> for condition or availability.
 * Uses makeSelect() — no innerHTML touches record data.
 */
function makeSelectCell(options, currentValue, cssClass, ariaLabel, recordId) {
  const td  = document.createElement("td");
  td.appendChild(makeSelect(options, currentValue, cssClass, ariaLabel, recordId));
  return td;
}

/**
 * Builds a <tr> for one inventory record using createElement (never innerHTML).
 * The row carries a data-id attribute so delegation can read the record id.
 * Condition and availability columns use <select> elements (plan-03).
 */
function makeRow(record) {
  const tr = document.createElement("tr");
  tr.dataset.id = record.id;

  tr.appendChild(makeCell(record.name));
  tr.appendChild(makeCell(record.category));

  // Condition column — inline <select> instead of plain text
  tr.appendChild(makeSelectCell(
    CONDITIONS,
    record.condition,
    "cond-select",
    "Condition for " + record.name,
    record.id
  ));

  // Availability column — inline <select> instead of plain text
  tr.appendChild(makeSelectCell(
    AVAILABILITY,
    record.availability,
    "avail-select",
    "Availability for " + record.name,
    record.id
  ));

  // Actions cell: View button + Delete button
  const actionsTd  = document.createElement("td");

  const viewBtn    = document.createElement("button");
  viewBtn.type        = "button";
  viewBtn.className   = "btn-view";
  viewBtn.textContent = "View";
  viewBtn.setAttribute("aria-label", "View details for " + record.name);
  actionsTd.appendChild(viewBtn);

  const deleteBtn  = document.createElement("button");
  deleteBtn.type        = "button";
  deleteBtn.className   = "delete-btn";
  deleteBtn.textContent = "Delete";
  deleteBtn.dataset.id  = record.id;
  deleteBtn.setAttribute("aria-label", "Delete " + record.name);
  actionsTd.appendChild(deleteBtn);

  tr.appendChild(actionsTd);

  return tr;
}

/** Renders all inventory records into #inventory-body; shows empty-state row when list is empty. */
function renderInventory() {
  const tbody = document.getElementById("inventory-body");
  const items = loadInventory();

  // Clear existing rows before re-rendering
  tbody.textContent = "";

  if (items.length === 0) {
    // Empty-state: single row spanning all 5 columns
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.setAttribute("colspan", "5");
    td.textContent = "No equipment found.";
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  items.forEach(record => tbody.appendChild(makeRow(record)));
}

/**
 * Populates the #item-detail panel with the record matching id and shows it.
 * Sets data-id on the panel so other features can tell which record is open.
 */
function showDetail(id) {
  const items  = loadInventory();
  const record = items.find(item => item.id === id);

  // Guard: stale DOM reference — id no longer in storage
  if (!record) return;

  // Populate each <dd> using textContent (XSS-safe)
  document.getElementById("detail-id").textContent           = record.id;
  document.getElementById("detail-name").textContent         = record.name;
  document.getElementById("detail-category").textContent     = record.category;
  document.getElementById("detail-condition").textContent    = record.condition;
  document.getElementById("detail-availability").textContent = record.availability;

  const panel = document.getElementById("item-detail");
  panel.dataset.id = record.id; // track which record is currently shown
  panel.classList.remove("hidden");
}

/** Hides the #item-detail panel and clears its tracked record id. */
function hideDetail() {
  const panel = document.getElementById("item-detail");
  panel.classList.add("hidden");
  delete panel.dataset.id; // no record is open any more
}

/**
 * Delegated click handler for #inventory-body.
 * Routes View button clicks to showDetail() and Delete button clicks to deleteRecord().
 */
function handleInventoryClick(event) {
  // ── View ──────────────────────────────────────────────────────────────────
  const viewBtn = event.target.closest(".btn-view");
  if (viewBtn) {
    const row = viewBtn.closest("tr");
    if (row) showDetail(row.dataset.id);
    return; // prevent falling through to delete branch
  }

  // ── Delete ────────────────────────────────────────────────────────────────
  const delBtn = event.target.closest(".delete-btn");
  if (delBtn) {
    deleteRecord(delBtn.dataset.id);
  }
  // Clicking Delete must NOT open the detail panel — no showDetail() call here.
}

// ─── Feature 4: Remove a Record ──────────────────────────────────────────────

/**
 * Deletes the record with the given id after the user confirms.
 * Checks existence before showing the dialog, includes the item name in the message.
 * Hides the detail panel only if it was showing the deleted record.
 */
function deleteRecord(id) {
  const items  = loadInventory();
  const record = items.find(item => item.id === id);

  // Guard: record already gone (stale DOM) — do nothing silently
  if (!record) return;

  // Show confirm with the item name so the user knows what they are deleting
  const confirmed = window.confirm(
    'Are you sure you want to delete "' + record.name + '"?'
  );
  if (!confirmed) return;

  // Filter out the deleted record and persist
  const filtered = items.filter(item => item.id !== id);
  saveInventory(filtered);

  // Re-render the table (also shows empty-state row if the last record was deleted)
  renderInventory();

  // Hide the detail panel only if it is currently showing the deleted record
  const panel = document.getElementById("item-detail");
  if (panel.dataset.id === id) {
    hideDetail();
  }
}

// ─── Feature 3: Change Condition & Availability ──────────────────────────────

/**
 * Delegated change handler for #inventory-body.
 * Handles changes on .cond-select and .avail-select without re-rendering the table.
 */
function handleStatusChange(event) {
  const el = event.target;

  // Only act on our two select classes
  const isCondition    = el.classList.contains("cond-select");
  const isAvailability = el.classList.contains("avail-select");
  if (!isCondition && !isAvailability) return;

  const id    = el.dataset.id;
  const items = loadInventory();
  const idx   = items.findIndex(item => item.id === id);

  if (idx === -1) {
    // Guard: id not found — log and bail without touching storage
    console.warn("handleStatusChange: no record found for id", id);
    return;
  }

  // Update the relevant field on the found record
  if (isCondition)    items[idx].condition    = el.value;
  if (isAvailability) items[idx].availability = el.value;

  saveInventory(items);

  // Refresh the detail panel only if it is currently showing this record
  const panel = document.getElementById("item-detail");
  if (panel.dataset.id === id) {
    showDetail(id);
  }
}

// ─── Initialisation ───────────────────────────────────────────────────────────

/** Entry point — runs after DOM is ready. */
function init() {
  // Seed localStorage on first visit
  seedInventory();

  // Plan 01: add-form submit listener
  document.getElementById("add-form").addEventListener("submit", handleAddSubmit);

  // Plan 02: initial render + delegated click on table body + close-detail button
  renderInventory();
  document.getElementById("inventory-body").addEventListener("click", handleInventoryClick);
  document.getElementById("close-detail").addEventListener("click", hideDetail);

  // Plan 03: delegated change listener for inline condition/availability selects
  document.getElementById("inventory-body").addEventListener("change", handleStatusChange);

  // Plan 04: delete is handled inside the existing handleInventoryClick delegation
}

document.addEventListener("DOMContentLoaded", init);
