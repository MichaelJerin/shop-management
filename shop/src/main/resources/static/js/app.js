async function post(url, body, type) {
  await fetch('/api/auth/csrf');
  const token = document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1];
  const headers = { 'X-XSRF-TOKEN': token };
  if (type) headers['Content-Type'] = type;
  return fetch(url, { method: 'POST', headers, body });
}

const show = text => document.getElementById('msg').textContent = text;

document.getElementById('login')?.addEventListener('submit', async e => {
  e.preventDefault();
  const res = await post('/api/auth/login', new URLSearchParams(new FormData(e.target)));
  if (res.ok) location.href = (await res.text()) === 'ADMIN' ? '/admin.html' : '/home.html';
  else show('Wrong email or password');
});

document.getElementById('register')?.addEventListener('submit', async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  const res = await post('/api/auth/register', JSON.stringify(data), 'application/json');
  if (res.ok) location.href = '/index.html';
  else show(res.status === 409 ? 'Email already registered' : 'Check your details');
});

document.getElementById('logout')?.addEventListener('click', async () => {
  await post('/api/auth/logout');
  location.href = '/index.html';
});

const money = v => '₹' + Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 });

function row(title, sub, amount, kind = '') {
  const li = document.createElement('li');
  const add = (parent, tag, text, cls = '') => {
    const el = parent.appendChild(document.createElement(tag));
    el.textContent = text;
    el.className = cls;
    return el;
  };
  const what = add(li, 'div', '', 'what');
  add(what, 'strong', title);
  add(what, 'small', sub);
  if (amount != null) add(li, 'span', money(amount), 'amt ' + kind);
  return li;
}
