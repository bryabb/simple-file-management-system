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
      <input v-model="title" placeholder="Title" required />
      <textarea v-model="content" placeholder="Content" rows="4"></textarea>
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
body { margin: 0; font-family: system-ui, sans-serif; background: #f5f6fa; color: #222; }
.app { max-width: 800px; margin: 0 auto; padding: 24px 16px; }
.form { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
input, textarea { padding: 10px; border: 1px solid #ccc; border-radius: 6px; font: inherit; }
button { padding: 8px 14px; border: 0; border-radius: 6px; background: #4f46e5; color: #fff; cursor: pointer; font: inherit; }
button.secondary { background: #e5e7eb; color: #222; }
button.danger { background: #dc2626; }
.actions { display: flex; gap: 8px; }
.error { color: #dc2626; }
.grid { list-style: none; padding: 0; display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); }
.card {
  background: #fff; 
  padding: 16px; 
  border-radius: 8px; 
  box-shadow: 0 1px 4px rgba(0,0,0,.1);
  height: 240px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}
.card h2 { 
  margin: 0 0 8px; 
  font-size: 1.1rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.card p { 
  margin: 0;
  overflow: hidden;
  white-space: pre-wrap; 
  word-break: break-word;
  display: -webkit-box;
  -webkit-line-clamp: 5;
  line-clamp: 5;
  -webkit-box-orient: vertical;
}
.card .actions { margin-top: auto; }
</style>