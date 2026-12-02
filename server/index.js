import express from 'express';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express()
const PORT = process.env.PORT || 3000;
const db = new Database(process.env.DB_PATH || 'notes.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

app.use(express.json());

app.get('/api/notes', (req, res) => {
  const notes = db.prepare('SELECT * FROM notes ORDER BY id DESC').all();
  res.json(notes);
});

app.post('/api/notes', (req, res) => {
  const { title, content = '' } = req.body ?? {};

  if (typeof title !== 'string' || !title.trim() || typeof content !== 'string') {
    return res.status(400).json({ error: 'A title is required, and content must be text.' });
  }

  const result = db
    .prepare('INSERT INTO notes (title, content) VALUES (?, ?)')
    .run(title.trim(), content);

  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(note);
});

app.put('/api/notes/:id', (req, res) => {
  const { title, content = '' } = req.body ?? {};

  if (typeof title !== 'string' || !title.trim() || typeof content !== 'string') {
    return res.status(400).json({ error: 'A title is required, and content must be text.' });
  }

  const result = db
    .prepare('UPDATE notes SET title = ?, content = ? WHERE id = ?')
    .run(title.trim(), content, req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Note not found.' });
  }

  res.json(db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id));
});

app.delete('/api/notes/:id', (req, res) => {
  const result = db.prepare('DELETE FROM notes WHERE id = ?').run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Note not found.' });
  }

  res.status(204).end();
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.join(__dirname, '../client/dist');

app.use(express.static(clientDist));
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));