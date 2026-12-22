require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
const { db, initDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'change-this-password';
const WHATSAPP_NUMBER = process.env.WHATSAPP_NUMBER || '919876543210';

initDb();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Middleware to protect Admin routes
function requireAdmin(req, res, next) {
  const provided = req.headers['x-admin-password'];
  if (!provided || provided !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Unauthorized: Invalid admin password' });
  }
  next();
}

// Public config (returns WhatsApp number, never exposes admin password)
app.get('/api/config', (req, res) => {
  res.json({ whatsappNumber: WHATSAPP_NUMBER });
});

// Public: Get all products (optional ?category= filter)
app.get('/api/products', (req, res) => {
  const { category } = req.query;
  const sql = category && category !== 'All'
    ? 'SELECT * FROM products WHERE category = ? ORDER BY category, name'
    : 'SELECT * FROM products ORDER BY category, name';
  const params = category && category !== 'All' ? [category] : [];

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(rows);
  });
});

// Public: Place a new order
app.post('/api/orders', (req, res) => {
  const { customer_name, phone, fulfillment_type, address, items } = req.body;

  if (!customer_name || !phone || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Name, phone, and at least one item are required.' });
  }

  const totalAmount = items.reduce(
    (sum, item) => sum + (Number(item.price) * Number(item.qty || 1)),
    0
  );

  const sql = `
    INSERT INTO orders (customer_name, phone, fulfillment_type, address, items_json, total_amount)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  const params = [
    String(customer_name).trim().slice(0, 100),
    String(phone).trim().slice(0, 20),
    fulfillment_type === 'Delivery' ? 'Delivery' : 'Pickup',
    String(address || '').trim().slice(0, 300),
    JSON.stringify(items),
    Math.round(totalAmount * 100) / 100
  ];

  db.run(sql, params, function (err) {
    if (err) return res.status(500).json({ error: 'Could not save order' });
    res.status(201).json({ orderId: this.lastID, totalAmount: params[5] });
  });
});

// Admin: Add a product
app.post('/api/admin/products', requireAdmin, (req, res) => {
  const { category, name, unit, price, in_stock, description } = req.body;
  if (!category || !name || !unit || price === undefined) {
    return res.status(400).json({ error: 'category, name, unit, and price are required.' });
  }

  db.run(
    `INSERT INTO products (category, name, unit, price, in_stock, description)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      String(category).trim(),
      String(name).trim(),
      String(unit).trim(),
      Number(price),
      in_stock === false || in_stock === 0 ? 0 : 1,
      String(description || '').trim()
    ],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to add product' });
      res.status(201).json({ id: this.lastID });
    }
  );
});
// Admin: Update order status (Pending -> Confirmed -> Packed -> Out for Delivery -> Delivered)
app.put('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
  const allowed = ['Pending', 'Confirmed', 'Packed', 'Out for Delivery', 'Delivered', 'Cancelled'];
  const { status } = req.body;
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  db.run(
    'UPDATE orders SET status = ? WHERE id = ?',
    [status, Number(req.params.id)],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to update status' });
      if (this.changes === 0) return res.status(404).json({ error: 'Order not found' });
      res.json({ updated: true, status });
    }
  );
});

// Public: Customer Track Order by Order ID + Phone Number
app.get('/api/orders/track', (req, res) => {
  const { id, phone } = req.query;
  if (!id || !phone) {
    return res.status(400).json({ error: 'Order ID and phone number are required.' });
  }
  db.get(
    'SELECT id, customer_name, fulfillment_type, items_json, total_amount, status, created_at FROM orders WHERE id = ? AND phone = ?',
    [Number(id), String(phone).trim()],
    (err, row) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (!row) return res.status(404).json({ error: 'No matching order found. Check your Order ID and phone number.' });
      res.json({
        id: row.id,
        customer_name: row.customer_name,
        fulfillment_type: row.fulfillment_type,
        items: JSON.parse(row.items_json || '[]'),
        total_amount: row.total_amount,
        status: row.status,
        created_at: row.created_at
      });
    }
  );
});

// Admin: Delete product
app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  db.run('DELETE FROM products WHERE id = ?', [Number(req.params.id)], function (err) {
    if (err) return res.status(500).json({ error: 'Failed to delete product' });
    res.json({ deleted: true });
  });
});

// Admin: Get all orders
app.get('/api/admin/orders', requireAdmin, (req, res) => {
  db.all('SELECT * FROM orders ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to load orders' });
    res.json(rows.map((r) => ({ ...r, items: JSON.parse(r.items_json || '[]') })));
  });
});

app.listen(PORT, () => {
  console.log(`Padmavathi Provisions running at http://localhost:${PORT}`);
});
