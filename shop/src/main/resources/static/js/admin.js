const form = document.getElementById('txn');
const period = document.getElementById('period');
let editId = null;
let categories = [];

function reset() {
  form.reset();
  fillCategories();
  editId = null;
  document.getElementById('save').textContent = 'Add';
  form.elements.txnDate.value = new Date().toLocaleDateString('en-CA');
}

async function load() {
  const custom = period.value === 'custom';
  document.getElementById('range').hidden = !custom;
  const query = new URLSearchParams({ period: period.value });
  if (custom) {
    const from = document.getElementById('from').value;
    const to = document.getElementById('to').value;
    if (!from || !to) return show('Pick both dates');
    if (from > to) return show('"From" must be on or before "To"');
    query.set('from', from);
    query.set('to', to);
  }
  show('');
  const res = await fetch(`/api/admin/dashboard?${query}`);
  if (denied(res)) return location.href = '/index.html';
  if (!res.ok) return show('Could not load the dashboard');
  const d = await res.json();
  for (const [id, value] of Object.entries({ income: d.income, exp: d.expense, net: d.net }))
    document.getElementById(id).textContent = money(value);
  renderCharts(d);
  const items = d.transactions.map(t => {
    const li = row(t.category.name, [t.txnDate, t.note].filter(Boolean).join(', '), t.amount, t.category.type === 'INCOME' ? 'in' : 'out');
    li.append(
      button('Edit', () => {
        editId = t.id;
        form.scrollIntoView({ block: 'center' });
        form.elements.type.value = t.category.type;
        fillCategories();
        form.elements.categoryId.value = t.category.id;
        for (const key of ['amount', 'txnDate', 'note'])
          form.elements[key].value = t[key] ?? '';
        document.getElementById('save').textContent = 'Update';
      }),
      button('Delete', async () => {
        if (confirm('Delete this entry?') && await send('DELETE', `/api/admin/transactions/${t.id}`)) {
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
  const url = '/api/admin/transactions' + (editId ? `/${editId}` : '');
  if (await send(editId ? 'PUT' : 'POST', url, Object.fromEntries(new FormData(form)))) {
    reset();
    load();
  }
});

function fillCategories() {
  const options = categories
    .filter(c => c.type === form.elements.type.value)
    .map(c => new Option(c.name, c.id));
  form.elements.categoryId.replaceChildren(new Option('Select category', ''), ...options);
}

async function init() {
  const res = await fetch('/api/admin/categories');
  if (denied(res)) return location.href = '/index.html';
  if (!res.ok) return show('Could not load categories');
  categories = await res.json();
  reset();
  load();
}

for (const id of ['period', 'from', 'to'])
  document.getElementById(id).addEventListener('change', load);
form.elements.type.addEventListener('change', fillCategories);
init();
