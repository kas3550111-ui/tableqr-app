const express = require('express'), fs = require('fs'), path = require('path');
const app = express();
const FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');
const PW = process.env.ADMIN_PASSWORD || '';
if (!PW) console.warn('WARNING: set ADMIN_PASSWORD, admin is locked until you do.');
let S = { items: [
{id:1,name:'Paneer Tikka',cat:'Starters',price:220},{id:2,name:'Chicken 65',cat:'Starters',price:240},{id:3,name:'Veg Spring Roll',cat:'Starters',price:140},
{id:4,name:'Butter Chicken',cat:'Mains',price:320},{id:5,name:'Paneer Butter Masala',cat:'Mains',price:280},{id:6,name:'Dal Makhani',cat:'Mains',price:220},{id:7,name:'Chicken Biryani',cat:'Mains',price:260},
{id:8,name:'Butter Naan',cat:'Bread',price:45},{id:9,name:'Tandoori Roti',cat:'Bread',price:25},
{id:10,name:'Masala Chai',cat:'Drinks',price:30},{id:11,name:'Fresh Lime Soda',cat:'Drinks',price:70},{id:12,name:'Gulab Jamun',cat:'Dessert',price:80}],
orders: [], nid: 13, oid: 1 };
try { S = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) {}
const persist = () => fs.writeFile(FILE, JSON.stringify(S), () => {});
const isAdmin = req => PW && req.get('x-admin') === PW;
const guard = (req, res, next) => isAdmin(req) ? next() : res.status(401).json({ error: 'unauthorized' });
app.use(express.json({ limit: '100kb' }));
app.get(['/', '/index.html'], (req, res) => {
let h = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
const name = (process.env.BRAND_NAME || 'Red Chilli').replace(/[<>&"'\\]/g, ''), col = (process.env.BRAND_COLOR || '#D62828').replace(/[^#0-9a-zA-Z]/g, '');
h = h.replace("UPI_ID='yourname@upi'", 'UPI_ID=' + JSON.stringify(process.env.UPI_ID || 'yourname@upi'));
h = h.replace("UPI_NAME='My Restaurant'", 'UPI_NAME=' + JSON.stringify(process.env.UPI_NAME || name));
h = h.replace('<title>Table Menu – QR ordering demo</title>', '<title>' + name + ' – Menu</title>');
h = h.replace('<h1>Our menu</h1>', '<h1>' + name + ' 🌶️</h1>');
h = h.replace('</head>', '<style>:root{--acc:' + col + ';--acc-ink:#fff}:root:not([data-theme="light"]){--acc:' + col + ';--acc-ink:#fff}</style></head>');
h = h.replace('</body>', '<script src="/inject.js"></script></body>');
res.type('html').send(h);
});
app.use(express.static(path.join(__dirname, 'public')));
app.get('/api/state', (req, res) => res.json({
items: S.items, nid: S.nid, admin: !!isAdmin(req), orders: isAdmin(req) ? S.orders : [] }));
app.post('/api/order', (req, res) => {
const b = req.body || {}, lines = [];
let total = 0;
for (const l of Array.isArray(b.lines) ? b.lines : []) {
const it = S.items.find(i => i.name === l.name), q = Math.min(Math.max(parseInt(l.q) || 0, 0), 50);
if (it && q) { lines.push({ name: it.name, q, price: it.price }); total += q * it.price; }
}
if (!lines.length) return res.status(400).json({ error: 'empty order' });
const o = { id: S.oid++, table: Math.min(Math.max(parseInt(b.table) || 1, 1), 99), lines, total,
status: 'New', pay: String(b.pay || 'Cash').slice(0, 30), paid: false,
time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }) };
S.orders.unshift(o); persist();
res.json({ id: o.id, total });
});
app.put('/api/items', guard, (req, res) => {
const items = (req.body.items || []).slice(0, 500).map(i => ({
id: +i.id, name: String(i.name).slice(0, 80), cat: String(i.cat).slice(0, 40), price: Math.max(+i.price || 0, 0) }));
S.items = items; S.nid = Math.max(+req.body.nid || 0, S.nid, ...items.map(i => i.id + 1));
persist(); res.json({ ok: true });
});
app.patch('/api/orders/:id', guard, (req, res) => {
const o = S.orders.find(x => x.id == req.params.id);
if (!o) return res.status(404).json({ error: 'not found' });
if (['New', 'Preparing', 'Served'].includes(req.body.status)) o.status = req.body.status;
if (req.body.paid === true) o.paid = true;
persist(); res.json({ ok: true });
});
app.listen(process.env.PORT || 3000, () => console.log('Running'));
