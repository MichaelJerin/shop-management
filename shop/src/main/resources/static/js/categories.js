const form = document.getElementById('category');
let editId = null;

function reset() {
  form.reset();
  editId = null;
  form.elements.type.disabled = false;
  document.getElementById('save').textContent = 'Add';
}

async function load() {
  const res = await fetch('/api/admin/categories');
  if (denied(res)) return location.href = '/index.html';
  if (!res.ok) return show('Could not load categories');
  const items = (await res.json()).map(c => {
    const li = row(c.name, c.type === 'INCOME' ? 'Income' : 'Expense');
    li.append(
      button('Rename', () => {
        editId = c.id;
        form.elements.type.value = c.type;
        form.elements.type.disabled = true;
        form.elements.name.value = c.name;
        document.getElementById('save').textContent = 'Update';
      }),
      button('Delete', async () => {
        if (confirm('Delete this category?') && await send('DELETE', `/api/admin/categories/${c.id}`)) {
          reset();
          load();
        }
      }));
    return li;
  });
  document.getElementById('list').replaceChildren(...items);
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  const data = { type: form.elements.type.value, name: form.elements.name.value };
  const url = '/api/admin/categories' + (editId ? `/${editId}` : '');
  if (await send(editId ? 'PUT' : 'POST', url, data)) {
    reset();
    load();
  }
});

load();
