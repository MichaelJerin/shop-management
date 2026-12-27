const today = () => new Date().toLocaleDateString('en-CA');

// Shared add, edit, delete and list behaviour for the simple pages.
function crud({ url, query = () => '', fill, body, match = () => true, item, defaults = () => {} }) {
  const form = document.getElementById('form');
  const list = document.getElementById('list');
  let rows = [];
  let editId = null;

  function reset() {
    form.reset();
    editId = null;
    document.getElementById('save').textContent = 'Add';
    defaults(form);
  }

  function render() {
    list.replaceChildren(...rows.filter(match).map(r => {
      const li = item(r);
      li.append(
        button('Edit', () => {
          editId = r.id;
          fill(form, r);
          document.getElementById('save').textContent = 'Update';
          form.scrollIntoView();
        }),
        button('Delete', async () => {
          if (confirm('Delete this?') && await send('DELETE', `${url}/${r.id}`)) {
            reset();
            load();
          }
        }));
      return li;
    }));
  }

  async function load() {
    const q = query();
    if (q === null) return show('Choose valid dates');
    show('');
    const res = await fetch(url + q);
    if (denied(res)) return location.href = '/index.html';
    if (!res.ok) return show('Could not load');
    rows = await res.json();
    render();
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (await send(editId ? 'PUT' : 'POST', editId ? `${url}/${editId}` : url, body(form))) {
      reset();
      load();
    }
  });
  document.getElementById('cancel').addEventListener('click', reset);
  reset();
  return { load, render };
}

const formData = form => Object.fromEntries(new FormData(form));
const fillFields = (form, r, keys) => keys.forEach(k => form.elements[k].value = r[k] ?? '');
const matchUser = (q, id, name) => /^\d+$/.test(q) ? String(id) === q : name.toLowerCase().includes(q);
