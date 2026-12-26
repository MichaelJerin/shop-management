const charts = {};
const COLORS = ['#a569bd', '#e95252', '#73b061', '#f0a030', '#6f9bd1', '#4db6ac', '#d4779c', '#8d99a6'];

function draw(id, type, data, options = {}) {
  charts[id]?.destroy();
  charts[id] = new Chart(document.getElementById(id), {
    type, data, options: { responsive: true, maintainAspectRatio: false, ...options }
  });
}

function byCategory(list, type) {
  const totals = {};
  for (const t of list.filter(t => t.category.type === type))
    totals[t.category.name] = (totals[t.category.name] || 0) + Number(t.amount);
  return Object.entries(totals).sort((a, b) => b[1] - a[1]);
}

function pie(id, entries) {
  const total = entries.reduce((sum, [, v]) => sum + v, 0);
  draw(id, 'pie', {
    labels: entries.length
      ? entries.map(([name, v]) => `${name} (${Math.round(v / total * 100)}%)`)
      : ['No entries'],
    datasets: [{
      data: entries.length ? entries.map(e => e[1]) : [1],
      backgroundColor: entries.length ? entries.map((_, i) => COLORS[i % COLORS.length]) : ['#cfd8e3']
    }]
  }, { plugins: { legend: { position: 'bottom' }, tooltip: { enabled: entries.length > 0 } } });
}

// Groups by day, or by month when the range is longer than about two months.
function trend(d) {
  const start = new Date(d.from), end = new Date(d.to);
  const monthly = (end - start) / 86400000 > 62;
  const size = monthly ? 7 : 10;
  const buckets = new Map();
  for (const day = new Date(start); day <= end; day.setUTCDate(day.getUTCDate() + 1))
    buckets.set(day.toISOString().slice(0, size), { INCOME: 0, EXPENSE: 0 });
  for (const t of d.transactions)
    buckets.get(t.txnDate.slice(0, size))[t.category.type] += Number(t.amount);
  const values = [...buckets.values()];
  const area = (label, key, color) => ({
    label, data: values.map(v => v[key]), borderColor: color, backgroundColor: color + '66',
    fill: true, cubicInterpolationMode: 'monotone', borderWidth: 2, pointRadius: values.length > 1 ? 0 : 5
  });
  const net = values.map(v => v.INCOME - v.EXPENSE);
  draw('profit', 'bar', {
    labels: [...buckets.keys()],
    datasets: [{ label: 'Profit or loss', data: net, maxBarThickness: 40,
      backgroundColor: net.map(v => v < 0 ? '#e95252' : '#73b061') }]
  }, { plugins: { legend: { display: false } } });
  draw('trend', 'line', {
    labels: [...buckets.keys()],
    datasets: [area('Income', 'INCOME', '#6f9bd1'), area('Expense', 'EXPENSE', '#a569bd')]
  }, { interaction: { mode: 'index', intersect: false }, scales: { y: { beginAtZero: true } } });
}

const margin = d => Number(d.income) > 0 ? d.net / d.income * 100 : null;
let latest = 0;

function delta(id, now, before, label, lowerIsBetter = false, points = false) {
  const el = document.getElementById(id + '-delta');
  el.className = '';
  if (now == null || before == null || (!points && Number(before) === 0)) {
    el.textContent = 'No earlier data to compare';
    return;
  }
  const change = points ? now - before : (now - before) / Math.abs(before) * 100;
  if (change !== 0) el.className = (change > 0) !== lowerIsBetter ? 'in' : 'out';
  el.textContent = `${change > 0 ? '↑' : change < 0 ? '↓' : ''} ${Math.abs(change).toFixed(1)}${points ? ' points' : '%'} ${label}`;
}

// Compares with the same number of days immediately before the selected range.
async function compare(d) {
  const request = ++latest;
  const day = 86400000;
  const from = Date.parse(d.from);
  const days = (Date.parse(d.to) - from) / day + 1;
  const iso = ms => new Date(ms).toISOString().slice(0, 10);
  const res = await fetch(`/api/admin/dashboard?period=custom&from=${iso(from - days * day)}&to=${iso(from - day)}`);
  if (!res.ok || request !== latest) return;
  const prev = await res.json();
  if (request !== latest) return;
  const label = days === 1 ? 'vs previous day' : `vs previous ${days} days`;
  delta('income', d.income, prev.income, label);
  delta('exp', d.expense, prev.expense, label, true);
  delta('net', d.net, prev.net, label);
  delta('margin', margin(d), margin(prev), label, false, true);
}

function renderCharts(d) {
  const m = margin(d);
  document.getElementById('margin').textContent = m == null ? '–' : `${m.toFixed(1)}%`;
  compare(d);
  if (!window.Chart) return show('Charts could not load. Check your internet connection.');
  trend(d);
  pie('spend', byCategory(d.transactions, 'EXPENSE'));
  pie('earn', byCategory(d.transactions, 'INCOME'));
}
