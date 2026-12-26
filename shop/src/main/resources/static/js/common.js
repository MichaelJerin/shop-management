const denied = res => res.status === 401 || res.status === 403;

async function send(method, url, data) {
  await fetch('/api/auth/csrf');
  const token = document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1];
  const res = await fetch(url, {
    method,
    headers: { 'X-XSRF-TOKEN': token, 'Content-Type': 'application/json' },
    body: data && JSON.stringify(data)
  });
  if (denied(res)) location.href = '/index.html';
  show(res.ok ? '' : res.status === 409 ? 'Already exists or is in use' : 'Could not save the change');
  return res.ok;
}

function button(label, onClick) {
  const b = document.createElement('button');
  b.textContent = label;
  b.onclick = onClick;
  return b;
}

