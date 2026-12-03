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
- Planning: [e.g. the 4 files in plans/]
- Implementation: [what Bob generated]
- Problems: [what went wrong and how it was fixed]
