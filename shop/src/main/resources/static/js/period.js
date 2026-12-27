const byId = id => document.getElementById(id);

// Returns "?from=..&to=.." for the chosen period, or null if it is incomplete.
function dateQuery() {
  const p = byId('period').value;
  let from = '1900-01-01';
  let to = '9999-12-31';
  if (p === 'day') from = to = byId('day').value;
  if (p === 'month') {
    const [y, m] = byId('month').value.split('-').map(Number);
    from = y ? `${byId('month').value}-01` : '';
    to = y ? `${byId('month').value}-${new Date(y, m, 0).getDate()}` : '';
  }
  if (p === 'year') {
    const y = byId('year').value;
    from = /^\d{4}$/.test(y) ? `${y}-01-01` : '';
    to = from && `${y}-12-31`;
  }
  if (p === 'custom') [from, to] = [byId('from').value, byId('to').value];
  return from && to && from <= to ? `?from=${from}&to=${to}` : null;
}

function watchPeriod(onChange) {
  const now = new Date().toLocaleDateString('en-CA');
  byId('day').value = byId('from').value = byId('to').value = now;
  byId('month').value = now.slice(0, 7);
  byId('year').value = now.slice(0, 4);
  const toggle = () => document.querySelectorAll('[data-p]')
    .forEach(el => el.hidden = el.dataset.p !== byId('period').value);
  toggle();
  ['period', 'day', 'month', 'year', 'from', 'to'].forEach(id =>
    byId(id).addEventListener('change', () => { toggle(); onChange(); }));
}
