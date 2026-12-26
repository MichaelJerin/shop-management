const nameForm = document.getElementById('name');
const passwordForm = document.getElementById('password');

async function load() {
  const res = await fetch('/api/profile');
  if (denied(res)) return location.href = '/index.html';
  if (!res.ok) return show('Could not load your profile');
  const p = await res.json();
  document.getElementById('uid').textContent = p.id;
  document.getElementById('email').textContent = p.email;
  nameForm.elements.name.value = p.name;
}

nameForm.addEventListener('submit', async e => {
  e.preventDefault();
  if (await send('PUT', '/api/profile', { name: nameForm.elements.name.value })) show('Name saved');
});

passwordForm.addEventListener('submit', async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(passwordForm));
  if (await send('PUT', '/api/profile/password', data)) {
    passwordForm.reset();
    show('Password changed');
  } else show('Password not changed. Check your current password.');
});

load();
