const form = document.getElementById('work');
let editId = null;
let works = [];
const q = document.getElementById('q');
const date = document.getElementById('date');
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

async function send(method, url, data) {
  await fetch('/api/auth/csrf');
  const token = document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1];
  const res = await fetch(url, {
    method,
    headers: { 'X-XSRF-TOKEN': token, 'Content-Type': 'application/json' },
    body: data && JSON.stringify(data)
  });
  if (res.status === 401) location.href = '/index.html';
  show(res.ok ? '' : 'Could not save the change');
  return res.ok;
}

function button(label, onClick) {
  const b = document.createElement('button');
  b.textContent = label;
  b.onclick = onClick;
  return b;
}

function reset() {
  form.reset();
  editId = null;
  document.getElementById('save').textContent = 'Add';
}

// With no search, shows today's work. Text alone searches every date.
function render() {
  const text = q.value.trim().toLowerCase();
  const now = today();
  const day = date.value || (text ? '' : now);
  const found = works.filter(w => (!day || w.workDate === day)
    && `${w.title} ${w.description ?? ''}`.toLowerCase().includes(text));
  const searching = text || (date.value && date.value !== now);
  document.getElementById('heading').textContent = `${searching ? 'Search results' : 'Done today'} (${found.length})`;

  document.getElementById('list').replaceChildren(...found.map(w => {
    const li = row(w.title, [w.workDate, w.description].filter(Boolean).join(', '));
    if (w.workDate !== now) return li; // past work is read-only
    li.append(
      button('Edit', () => {
        editId = w.id;
        form.elements.title.value = w.title;
        form.elements.description.value = w.description ?? '';
        document.getElementById('save').textContent = 'Update';
        form.scrollIntoView({ block: 'center' });
      }),
      button('Delete', async () => {
        if (confirm('Delete this work?') && await send('DELETE', `/api/works/${w.id}`)) {
          reset();
          load();
        }
      }));
    return li;
  }));
}

async function load() {
  const res = await fetch('/api/works/history');
  if (res.status === 401) return location.href = '/index.html';
  if (!res.ok) return show('Could not load your work');
  works = await res.json();
  render();
}

q.addEventListener('input', render);
date.addEventListener('change', render);
document.getElementById('clear').addEventListener('click', () => {
  q.value = date.value = '';
  render();
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const ok = await send(editId ? 'PUT' : 'POST', editId ? `/api/works/${editId}` : '/api/works', data);
  if (ok) {
    reset();
    load();
  }
});

load();
