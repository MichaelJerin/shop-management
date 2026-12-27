const form = document.getElementById('bill');
const itemsBox = document.getElementById('items');
const sheet = document.getElementById('sheet');
let editId = null;

// These stay in this browser so they are typed only once. They are never sent to the server.
const BANK = [['holder', 'Name'], ['account', 'Account number'], ['ifsc', 'IFSC'], ['swift', 'SWIFT code'],
  ['bank', 'Bank name'], ['branch', 'Branch']];
const IDS = [['aadhaar', 'Aadhaar number'], ['pan', 'PAN number']];
const KEPT = ['fromName', 'fromAddress', 'fromEmail', 'upi', 'gst', ...[...BANK, ...IDS].map(([n]) => n)];
const KEY = 'shop-bill-from';

const value = name => form.elements[name].value.trim();
const rupees = n => `₹${Number(n).toLocaleString('en-IN')}`;

function addItem(item = {}) {
  const line = document.createElement('div');
  line.className = 'item';
  const field = props => line.appendChild(Object.assign(document.createElement('input'), { required: true }, props));
  field({ placeholder: 'Item', maxLength: 100, value: item.name ?? '' });
  field({ type: 'number', placeholder: 'Qty', min: 1, max: 999, value: item.quantity ?? 1 });
  field({ type: 'number', placeholder: 'Price', min: '0.01', max: '99999', step: '0.01', value: item.price ?? '' });
  const remove = button('✕', () => {
    if (itemsBox.children.length > 1) line.remove();
    preview();
  });
  remove.type = 'button';
  remove.setAttribute('aria-label', 'Remove item');
  line.append(remove);
  itemsBox.append(line);
}

const readItems = () => [...itemsBox.children].map(line => {
  const [name, quantity, price] = [...line.querySelectorAll('input')].map(i => i.value.trim());
  return { name, quantity: Number(quantity), price };
});

// textContent keeps whatever is typed from being read as HTML.
function el(parent, tag, text = '', cls = '') {
  const node = parent.appendChild(document.createElement(tag));
  node.textContent = text;
  node.className = cls;
  return node;
}

function labelled(parent, label, text) {
  const p = el(parent, 'p');
  el(p, 'strong', `${label} `);
  p.append(text);
}

function keepDetails() {
  localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(KEPT.map(n => [n, value(n)]))));
}

function preview() {
  const upi = value('payMethod') === 'UPI';
  document.getElementById('upiBox').hidden = !upi;
  sheet.replaceChildren();
  const inner = el(sheet, 'div', '', 'inner');

  const head = el(inner, 'div', '', 'head');
  const logo = el(head, 'img');
  logo.alt = 'Your logo';
  logo.onerror = () => logo.replaceWith('YOUR LOGO');
  logo.src = '/img/logo.png';
  el(head, 'p', `NO. ${value('billNo') || '------'}`);

  el(inner, 'h2', 'INVOICE');
  const date = new Date(value('billDate'));
  labelled(inner, 'Date:', isNaN(date) ? '' : date.toLocaleDateString('en-GB',
    { day: '2-digit', month: 'long', year: 'numeric' }));

  const parties = el(inner, 'div', '', 'parties');
  for (const [title, keys] of [['Billed to:', ['clientName', 'toAddress', 'toEmail']],
                               ['From:', ['fromName', 'fromAddress', 'fromEmail']]]) {
    const box = el(parties, 'div');
    el(el(box, 'p'), 'strong', title);
    el(box, 'p', keys.map(value).filter(Boolean).join('\n'));
    if (keys[0] === 'fromName' && value('gst')) el(box, 'p', `GST: ${value('gst')}`);
  }

  const table = el(inner, 'table');
  const addRow = (cells, tag = 'td', cls = '') => {
    const tr = el(table, 'tr', '', cls);
    cells.forEach(c => el(tr, tag, c));
  };
  addRow(['Item', 'Quantity', 'Price', 'Amount'], 'th');
  let paise = 0;
  for (const i of readItems()) {
    const amount = Math.round(Number(i.price) * 100) * i.quantity;
    paise += amount;
    addRow([i.name, i.quantity || '', rupees(i.price), rupees(amount / 100)]);
  }
  addRow(['', '', 'Total', rupees(paise / 100)], 'td', 'total');

  const owes = value('status') === 'balance';
  const paidPaise = owes ? Math.round(Number(value('paid')) * 100) : paise;
  const left = rupees((paise - paidPaise) / 100);
  document.getElementById('paidBox').hidden = document.getElementById('due').hidden = !owes;
  form.elements.paid.required = owes;
  form.elements.paid.max = paise / 100;
  document.getElementById('due').textContent = `Balance left: ${left}`;
  if (owes) {
    addRow(['', '', 'Paid', rupees(paidPaise / 100)]);
    addRow(['', '', 'Balance', left], 'td', 'total');
  } else labelled(inner, 'Status:', 'Paid in full');

  labelled(inner, 'Payment method:', value('payMethod'));
  if (upi) labelled(inner, 'UPI number:', value('upi'));
  if (value('note')) labelled(inner, 'Note:', value('note'));

  const bank = BANK.filter(([n]) => value(n));
  if (bank.length) el(el(inner, 'p'), 'strong', 'Bank details for payment:');
  bank.forEach(([n, label]) => el(inner, 'p', `${label}: ${value(n)}`));
  IDS.filter(([n]) => value(n)).forEach(([n, label]) => el(inner, 'p', `${label}: ${value(n)}`));

  sheet.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 700 150" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#d0d1d3" d="M0 25C150 10 270 40 370 105L370 150H0Z"/>
    <path fill="#474747" d="M40 150C150 80 270 70 390 82C540 96 610 80 700 0V150Z"/></svg>`);
}

function reset() {
  form.reset();
  editId = null;
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  KEPT.forEach(n => form.elements[n].value = saved[n] ?? '');
  itemsBox.replaceChildren();
  addItem();
  form.elements.billDate.value = new Date().toLocaleDateString('en-CA');
  preview();
}

function open(bill) {
  reset();
  editId = bill.id;
  for (const key of ['billNo', 'billDate', 'clientName', 'note'])
    form.elements[key].value = bill[key] ?? '';
  form.elements.payMethod.value = bill.payMethod ?? 'Cash';
  if (bill.paid < bill.total) {
    form.elements.status.value = 'balance';
    form.elements.paid.value = bill.paid;
  }
  itemsBox.replaceChildren();
  bill.items.forEach(addItem);
  preview();
  scrollTo(0, 0);
}

async function load() {
  const res = await fetch('/api/admin/bills');
  if (denied(res)) return location.href = '/index.html';
  if (!res.ok) return show('Could not load bills');
  document.getElementById('list').replaceChildren(...(await res.json()).map(b => {
    const li = row(`Bill ${b.billNo}: ${b.clientName}`, b.paid < b.total ? `${b.billDate}, balance ${rupees(b.total - b.paid)}` : `${b.billDate}, paid`, b.total);
    li.append(
      button('Open', () => open(b)),
      button('Delete', async () => {
        if (confirm('Delete this bill?') && await send('DELETE', `/api/admin/bills/${b.id}`)) {
          reset();
          load();
        }
      }));
    return li;
  }));
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  show('');
  keepDetails();
  await fetch('/api/auth/csrf');
  const token = document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1];
  // Addresses, emails, GST, UPI, bank and ID details are printed only, never sent.
  const data = Object.fromEntries(['billDate', 'clientName', 'payMethod', 'note'].map(k => [k, value(k)]));
  data.items = readItems();
  data.paid = value('status') === 'balance' ? value('paid') : null;
  const res = await fetch('/api/admin/bills' + (editId ? `/${editId}` : ''), {
    method: editId ? 'PUT' : 'POST',
    headers: { 'X-XSRF-TOKEN': token, 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (denied(res)) return location.href = '/index.html';
  if (!res.ok) return show('Could not save the bill');
  const bill = await res.json();
  editId = bill.id;
  form.elements.billNo.value = bill.billNo;
  preview();
  await sheet.querySelector('img')?.decode().catch(() => {});
  load();
  window.print();
});

form.addEventListener('input', preview);
document.getElementById('add').addEventListener('click', () => { addItem(); preview(); });
document.getElementById('new').addEventListener('click', reset);
document.getElementById('keep').addEventListener('click', () => {
  keepDetails();
  show('Details saved');
});
document.getElementById('forget').addEventListener('click', () => {
  if (!confirm('Delete all saved details?')) return;
  localStorage.removeItem(KEY);
  KEPT.forEach(n => form.elements[n].value = '');
  preview();
  show('Saved details deleted');
});
reset();
load();
