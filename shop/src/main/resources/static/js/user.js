async function greet() {
  const res = await fetch('/api/profile');
  if (!res.ok) return;
  const { name } = await res.json();
  for (const id of ['avatar', 'mini'])
    document.getElementById(id).textContent = name.charAt(0).toUpperCase();
  document.getElementById('hello').textContent = `Hello, ${name}`;
  document.getElementById('sub').textContent = new Date().toLocaleDateString('en-IN',
    { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
}

// Refresh the greeting after the name is changed.
new MutationObserver(() => {
  if (document.getElementById('msg').textContent === 'Name saved') greet();
}).observe(document.getElementById('msg'), { childList: true });

greet();
