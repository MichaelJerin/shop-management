const form = document.getElementById('bill');
const itemsBox = document.getElementById('items');
const sheet = document.getElementById('sheet');
let editId = null;

// Kept in this browser only; never sent to the server.
const PAYMENT = ['holder', 'account', 'ifsc', 'swift', 'bank', 'branch', 'aadhaar', 'pan'];
const KEY = 'shop-payment-details';

function fillPayment() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
    for (const name of PAYMENT) form.elements[name].value = saved[name] ?? '';
  } catch {
    show('Could not read the saved payment details');
  }
}

const value = name => form.elements[name].value.trim();
const rupees = n => `₹${Number(n).toLocaleString('en-IN')}/-`;

function addItem(item = {}) {
  const line = document.createElement('div');
  line.className = 'item';
  const name = Object.assign(document.createElement('input'),
    { placeholder: 'Name', required: true, maxLength: 100, value: item.name ?? '' });
  const amount = Object.assign(document.createElement('input'),
    { placeholder: 'Amount', type: 'number', min: '0.01', step: '0.01', required: true, value: item.amount ?? '' });
  const remove = button('✕', () => {
    if (itemsBox.children.length > 1) line.remove();
    preview();
  });
  remove.type = 'button';
  remove.setAttribute('aria-label', 'Remove name');
  line.append(name, amount, remove);
  itemsBox.append(line);
}

const readItems = () => [...itemsBox.children].map(line => {
  const [name, amount] = line.querySelectorAll('input');
  return { name: name.value.trim(), amount: amount.value };
});

// textContent keeps whatever is typed from being read as HTML.
function el(parent, tag, text = '', cls = '') {
  const node = parent.appendChild(document.createElement(tag));
  node.textContent = text;
  node.className = cls;
  return node;
}

const lines = pairs => pairs.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);

function preview() {
  const items = readItems();
  const total = items.reduce((sum, i) => sum + Math.round(Number(i.amount) * 100), 0) / 100;
  sheet.replaceChildren();
  el(sheet, 'h2', 'INVOICE');
  el(sheet, 'p', 'To,');
  const top = el(sheet, 'div', '', 'top');
  const to = el(top, 'div');
  el(el(to, 'p'), 'strong', value('clientName'));
  el(to, 'p', [value('address'), ...lines([['GST', value('gst')]])].filter(Boolean).join('\n'));
  const date = value('billDate').split('-').reverse().join('/');
  el(el(top, 'div'), 'p', `Invoice No: ${value('billNo')}\nInvoice Date: ${date}`);

  const table = el(sheet, 'table');
  const head = el(table, 'tr');
  ['S.No', 'Description', 'Amount'].forEach(t => el(head, 'th', t));
  const body = el(table, 'tr');
  ['1', value('description'), rupees(total)].forEach(t => el(body, 'td', t));

  el(el(sheet, 'p'), 'strong', value('detailsTitle') && value('detailsTitle') + ':');
  items.filter(i => i.name).forEach(i => el(sheet, 'p', `${i.name} - ${Number(i.amount).toLocaleString('en-IN')}`));
  el(sheet, 'p', `Total - ${total.toLocaleString('en-IN')}`, 'block');

  const bank = lines([['Name', value('holder')], ['Account number', value('account')], ['IFSC', value('ifsc')],
    ['SWIFT code', value('swift')], ['Bank name', value('bank')], ['Branch', value('branch')]]);
  if (bank.length) {
    el(el(sheet, 'p', '', 'block'), 'strong', 'Bank Details for Payment:');
    el(sheet, 'p', bank.join('\n'));
  }
  el(sheet, 'p', lines([['Aadhar Number', value('aadhaar')], ['PanCard Number', value('pan')]]).join('\n'), 'block');
}

function reset() {
  form.reset();
  editId = null;
  itemsBox.replaceChildren();
  addItem();
  fillPayment();
  form.elements.billDate.value = new Date().toLocaleDateString('en-CA');
  preview();
}

function open(bill) {
  reset();
  editId = bill.id;
  for (const key of ['billNo', 'billDate', 'clientName', 'description', 'detailsTitle'])
    form.elements[key].value = bill[key] ?? '';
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
    const li = row(`Bill ${b.billNo}: ${b.clientName}`, b.billDate, b.total);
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
  await fetch('/api/auth/csrf');
  const token = document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1];
  // Only the stored fields are sent; address, GST, bank, Aadhaar and PAN stay in the browser.
  const data = Object.fromEntries(['billDate', 'clientName', 'description', 'detailsTitle']
    .map(key => [key, value(key)]));
  data.items = readItems();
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
  load();
  window.print();
});

form.addEventListener('input', preview);
document.getElementById('add').addEventListener('click', () => { addItem(); preview(); });
document.getElementById('new').addEventListener('click', reset);
document.getElementById('keep').addEventListener('click', () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(PAYMENT.map(n => [n, value(n)]))));
    show('Payment details saved');
  } catch {
    show('Could not save the payment details');
  }
});
document.getElementById('forget').addEventListener('click', () => {
  if (!confirm('Delete the saved payment details?')) return;
  localStorage.removeItem(KEY);
  for (const name of PAYMENT) form.elements[name].value = '';
  preview();
  show('Payment details deleted');
});
reset();
load();
