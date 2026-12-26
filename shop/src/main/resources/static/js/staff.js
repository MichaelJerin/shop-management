const form = document.getElementById('reset');
let selected = null;
let staff = [];
const search = document.getElementById('search');

function close() {
  form.reset();
  form.hidden = true;
}

async function load() {
  const res = await fetch('/api/admin/staff');
  if (denied(res)) return location.href = '/index.html';
  if (!res.ok) return show('Could not load staff');
  staff = await res.json();
  render();
}

// A number matches the user ID exactly; other text matches part of the name or email.
function render() {
  const q = search.value.trim().toLowerCase();
  const found = staff.filter(u => /^\d+$/.test(q)
    ? String(u.id) === q
    : `${u.name} ${u.email}`.toLowerCase().includes(q));
  document.getElementById('list').replaceChildren(...found.map(u => {
    const li = row(u.name, `${u.email}, ID ${u.id}, ${u.active ? 'Active' : 'Disabled'}`);
    li.append(
      button('Reset password', () => {
        selected = u;
        form.hidden = false;
        document.getElementById('who').textContent = `New password for ${u.name}`;
        form.elements.newPassword.focus();
      }),
      button(u.active ? 'Disable' : 'Enable', async () => {
        if (u.active && !confirm(`Disable ${u.name}? They will not be able to log in.`)) return;
        if (await send('PUT', `/api/admin/staff/${u.id}/active`, { active: !u.active })) load();
      }));
    return li;
  }));
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  const newPassword = form.elements.newPassword.value;
  if (await send('PUT', `/api/admin/staff/${selected.id}/password`, { newPassword })) {
    close();
    show(`Password reset for ${selected.name}`);
  }
});

document.getElementById('cancel').addEventListener('click', close);
search.addEventListener('input', render);
load();
