<script setup>
import { ref, onMounted } from 'vue'

const notes = ref([])
const title = ref('')
const content = ref('')
const editingId = ref(null)
const error = ref('')
const loading = ref(true)

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Request failed (${res.status})`)
  }
  return res.status === 204 ? null : res.json()
}

async function loadNotes() {
  try {
    notes.value = await request('/api/notes')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

async function saveNote() {
  error.value = ''
  const body = JSON.stringify({ title: title.value, content: content.value })
  try {
    if (editingId.value) {
      await request(`/api/notes/${editingId.value}`, { method: 'PUT', body })
    } else {
      await request('/api/notes', { method: 'POST', body })
    }
    resetForm()
    await loadNotes()
  } catch (e) {
    error.value = e.message
  }
}

function startEdit(note) {
  editingId.value = note.id
  title.value = note.title
  content.value = note.content
}

function resetForm() {
  editingId.value = null
  title.value = ''
  content.value = ''
}

async function deleteNote(note) {
  if (!confirm(`Delete "${note.title}"?`)) return
  error.value = ''
  try {
    await request(`/api/notes/${note.id}`, { method: 'DELETE' })
    if (editingId.value === note.id) resetForm()
    await loadNotes()
  } catch (e) {
    error.value = e.message
  }
}

onMounted(loadNotes)
</script>

<template>
  <main class="app">
    <h1>Notes</h1>

    <form class="form" @submit.prevent="saveNote">
      <input v-model="title" placeholder="Untitled" required />
      <textarea v-model="content" placeholder="Start writing..." rows="4"></textarea>
      <div class="actions">
        <button type="submit">{{ editingId ? 'Update note' : 'Add note' }}</button>
        <button v-if="editingId" type="button" class="secondary" @click="resetForm">
          Cancel
        </button>
      </div>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="loading">Loading...</p>
    <p v-else-if="!notes.length">No notes yet. Add your first one above.</p>

    <ul class="grid">
      <li v-for="note in notes" :key="note.id" class="card">
        <h2>{{ note.title }}</h2>
        <p>{{ note.content }}</p>
        <div class="actions">
          <button class="secondary" @click="startEdit(note)">Edit</button>
          <button class="danger" @click="deleteNote(note)">Delete</button>
        </div>
      </li>
    </ul>
  </main>
</template>

<style>
:root {
  --text: #37352f;
  --muted: #9b9a97;
  --border: rgba(55, 53, 47, 0.16);
  --hover: rgba(55, 53, 47, 0.06);
  --accent: #2383e2;
  --danger: #eb5757;
}

body {
  margin: 0;
  font-family: ui-sans-serif, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif;
  background: #fff;
  color: var(--text);
}
.app { max-width: 900px; margin: 0 auto; padding: 64px 24px; }
h1 { font-size: 2.5rem; font-weight: 700; margin: 0 0 24px; }

.form {
  display: flex; flex-direction: column; gap: 4px;
  margin-bottom: 32px; padding-bottom: 24px;
  border-bottom: 1px solid var(--border);
}
input, textarea {
  border: none; outline: none; background: transparent;
  padding: 6px 0; font: inherit; color: inherit; resize: none;
}
input { font-size: 1.4rem; font-weight: 600; }
input::placeholder, textarea::placeholder { color: rgba(55, 53, 47, 0.35); }

button {
  padding: 6px 12px; border: none; border-radius: 4px;
  background: var(--accent); color: #fff;
  cursor: pointer; font: inherit; font-size: 0.9rem;
}
button:hover { filter: brightness(0.95); }
button.secondary { background: transparent; color: var(--muted); }
button.secondary:hover { background: var(--hover); color: var(--text); }
button.danger { background: transparent; color: var(--danger); }
button.danger:hover { background: rgba(235, 87, 87, 0.1); }
.actions { display: flex; gap: 4px; }
.error { color: var(--danger); }

.grid {
  list-style: none; padding: 0; display: grid; gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
}
.card {
  height: 220px; box-sizing: border-box; overflow: hidden;
  display: flex; flex-direction: column;
  padding: 16px; background: #fff;
  border: 1px solid var(--border); border-radius: 6px;
  transition: background 0.15s, box-shadow 0.15s;
}
.card:hover {
  background: rgba(55, 53, 47, 0.03);
  box-shadow: rgba(15, 15, 15, 0.05) 0 2px 6px;
}
.card h2 {
  margin: 0 0 8px; font-size: 1.05rem; font-weight: 600;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.card p {
  margin: 0; line-height: 1.5; color: rgba(55, 53, 47, 0.75);
  overflow: hidden; white-space: pre-wrap; word-break: break-word;
  display: -webkit-box; -webkit-line-clamp: 4; line-clamp: 4;
  -webkit-box-orient: vertical;
}

.card .actions { margin-top: auto; opacity: 0; transition: opacity 0.15s; }
.card:hover .actions, .card:focus-within .actions { opacity: 1; }
@media (hover: none) { .card .actions { opacity: 1; } }
</style>