for (const input of document.querySelectorAll('input[type=password]')) {
  const box = document.createElement('div');
  box.className = 'pw';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.textContent = 'Show';
  toggle.setAttribute('aria-label', 'Show password');
  toggle.onclick = () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    toggle.textContent = show ? 'Hide' : 'Show';
    toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  };
  input.replaceWith(box);
  box.append(input, toggle);
}
