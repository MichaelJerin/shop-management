const [user, from, to, search] = ['user', 'from', 'to', 'search'].map(id => document.getElementById(id));
let works = [];

// A number matches the user ID exactly; any other text matches part of the name or email.
function render() {
  const q = search.value.trim().toLowerCase();
  const found = works.filter(w => /^\d+$/.test(q)
    ? String(w.userId) === q
    : `${w.user} ${w.email}`.toLowerCase().includes(q));
  document.getElementById('count').textContent = `${found.length} work entries`;
  document.getElementById('list').replaceChildren(...found.map(w =>
    row(w.title, [w.date, `${w.user} (ID ${w.userId}, ${w.email})`, w.description].filter(Boolean).join(', '))));
}

async function load() {
  show('');
  if (!from.value || !to.value || from.value > to.value) return show('Pick a valid date range');
  const query = new URLSearchParams({ from: from.value, to: to.value });
  if (user.value) query.set('userId', user.value);
  const res = await fetch(`/api/admin/works?${query}`);
  if (denied(res)) return location.href = '/index.html';
  if (!res.ok) return show('Could not load the work log');
  works = await res.json();
  render();
}

async function init() {
  search.addEventListener('input', render);
  const res = await fetch('/api/admin/users');
  if (denied(res)) return location.href = '/index.html';
  if (!res.ok) return show('Could not load staff');
  for (const u of await res.json()) user.add(new Option(`${u.name} (${u.email})`, u.id));
  from.value = to.value = new Date().toLocaleDateString('en-CA');
  [user, from, to].forEach(el => el.addEventListener('change', load));
  load();
}

init();
