# Simple File Management System

 
**Live URL:** https://simple-file-management-system-production-1de7da3d.up.railway.app                 
**Repository URL:** https://github.com/bryabb/simple-file-management-system
 
## Features
 
- Create a note with a title and content
- View all notes sorted by the latest entry
- Update an existing note in the same editor
- Delete a note with a confirmation prompt
- Titles are required, with error messages shown in the UI
- Fixed-size cards: long content is clamped, and the action buttons stay at the bottom of each card
## Tech Stack
 
| Layer | Choice |
|---|---|
| Frontend | Vue.js, Vite |
| Backend | Node.js, Express |
| Database | SQLite |
| Deployment | Railway |
 
## Project Structure
 
```
simple-file-management-system/
├── client/          Vue frontend (Vite)
│   └── src/App.vue  Notes UI, API calls and card styles
├── server/
│   └── index.js     Express API and SQLite setup
├── package.json     Root build and start scripts used for deployment
└── README.md
```
 
## Run Locally
 
Uses Node.js 20 or newer.
 
```bash
npm run build
npm start
```
 
Open http://localhost:3000.
 
## Development Process
 
Claude was used throughout the implementation, mainly to learn Vue and Express while building.
 
### 1. REST API and database
 
**Prompt:** "Build an Express + SQLite REST API for notes with create, read, update and delete. Explain what each part does."
 
**AI output:** An `index.js` using `better-sqlite3` with a `notes` table created on startup, plus `GET`, `POST`, `PUT` and `DELETE` routes with input validation, parameterised SQL, and `201`/`400`/`404`/`204` status codes.
 
**How I verified it:** I ran the server and tested every route with `Invoke-RestMethod`: creating, listing, updating and deleting a note, making sure the error codes are sent back correctly.
 
**Why:** I kept the parameterised queries to avoid SQL injection and the `DB_PATH` environment variable so the database file could live on a persistent volume in production. I split the implementation into create/read first, then only adding update/delete, to test, understand and verify each step before moving on.
 
### 2. Fixed-height note cards
 
**Prompt:** "Cards currently show all their content, so one long note stretches the other cards in the row. I want a fixed card size, and the Edit/Delete buttons pinned to the bottom of the card, not directly under the text."
 
**AI output:** CSS giving `.card` a fixed height with `display: flex; flex-direction: column`, a multi-line clamp on the content, and the buttons pushed down.
 
**How I verified it:** I tested short notes with less than 5 rows, a note with 15 rows and a note with empty rows. Initially the ellipsis appeared on the 5th row while a 6th row was still displayed, so I removed `flex: 1` from the paragraph, and used `margin-top: auto` on the buttons, tuning the card height and clamped line count together.
 
**Why:** The initial implementation scaled cards according to the highest card in terms of content, so I decided that equal-height cards look tidier in a grid, and clamping long content keeps the layout consistent. The full text of the note is still available by clicking Edit.
 
### 3. Minimalistic Notion-inspired UI
 
**Prompt:** "Suggest some UI designs to improve the look of the app, taking inspiration from more minimalistic apps like Notion."
 
**AI output:** Four ideas (quiet bordered cards, compose-in-place form, search, dark mode) and a stylesheet using CSS variables, thin borders and hover-only buttons.
 
**How I modified it:** I reloaded the page both locally and on the live URL, ensuring that the updated UI worked as intended. I also decided to change the placeholder text for the title and content to "Untitled" and "Start writing..." to give it more personality.
 
**Why:** I chose a flat, bordered look for a minimal feel. Hover-only buttons make the UI feel more sleek and clean in my opinion as compared to standard buttons with standard colors. 
 