const q = document.getElementById('q');
q.value = new URLSearchParams(location.search).get('user') ?? '';
const STATUS = { PENDING: 'Pending', IN_PROGRESS: 'In progress', DONE: 'Done' };

const page = crud({
  url: '/api/admin/tasks',
  query: () => dateQuery(),
  defaults: f => f.elements.taskDate.value = today(),
  fill: (f, r) => {
    fillFields(f, r, ['title', 'details', 'taskDate', 'status']);
    f.elements.member.value = r.member.id;
  },
  body: f => ({ ...formData(f), member: { id: f.elements.member.value } }),
  match: r => matchUser(q.value.trim().toLowerCase(), r.member.id, r.member.name),
  item: r => row(r.title,
    [r.taskDate, `${r.member.name} (ID ${r.member.id})`, STATUS[r.status], r.details].filter(Boolean).join(', '))
});

async function init() {
  const res = await fetch('/api/admin/members');
  if (denied(res)) return location.href = '/index.html';
  if (!res.ok) return show('Could not load users');
  const select = document.querySelector('[name=member]');
  select.add(new Option('Select user', ''));
  for (const u of await res.json()) select.add(new Option(`${u.name} (ID ${u.id})`, u.id));
  watchPeriod(page.load);
  q.addEventListener('input', page.render);
  page.load();
}
init();
