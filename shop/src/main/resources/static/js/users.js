const q = document.getElementById('q');
const page = crud({
  url: '/api/admin/members',
  fill: (f, r) => fillFields(f, r, ['name', 'phone']),
  body: formData,
  match: r => matchUser(q.value.trim().toLowerCase(), r.id, r.name),
  item: r => {
    const li = row(r.name, [`ID ${r.id}`, r.phone].filter(Boolean).join(', '));
    li.append(button('View tasks', () => location.href = `/tasks.html?user=${r.id}`));
    return li;
  }
});
q.addEventListener('input', page.render);
page.load();
