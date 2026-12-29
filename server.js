require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const crypto = require('crypto');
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

// Helper for secure password hashing (built-in Node crypto)
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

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

// Customer Auth: Register
app.post('/api/auth/register', (req, res) => {
  const { name, phone, password } = req.body || {};
  if (!name || !phone || !password) {
    return res.status(400).json({ error: 'Name, phone, and password are required.' });
  }
  const cleanPhone = String(phone).trim();
  const { hash, salt } = hashPassword(password);

  db.run(
    `INSERT INTO users (name, phone, password_hash, salt) VALUES (?, ?, ?, ?)`,
    [String(name).trim().slice(0, 100), cleanPhone.slice(0, 20), hash, salt],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(409).json({ error: 'Phone number already registered. Please sign in.' });
        }
        return res.status(500).json({ error: 'Database error.' });
      }
      res.status(201).json({
        user: { id: this.lastID, name: String(name).trim(), phone: cleanPhone }
      });
    }
  );
});

// Customer Auth: Login
app.post('/api/auth/login', (req, res) => {
  const { phone, password } = req.body || {};
  if (!phone || !password) {
    return res.status(400).json({ error: 'Phone and password are required.' });
  }
  db.get(
    `SELECT id, name, phone, password_hash, salt FROM users WHERE phone = ?`,
    [String(phone).trim()],
    (err, user) => {
      if (err) return res.status(500).json({ error: 'Database error.' });
      if (!user) return res.status(401).json({ error: 'Account not found.' });

      const { hash } = hashPassword(password, user.salt);
      if (hash !== user.password_hash) {
        return res.status(401).json({ error: 'Incorrect password.' });
      }
      res.json({ user: { id: user.id, name: user.name, phone: user.phone } });
    }
  );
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

// Snap-to-Cart: Match scanned list lines against SQLite catalog
app.post('/api/scan-list', (req, res) => {
  const lines = Array.isArray(req.body?.lines) ? req.body.lines : [];
  if (lines.length === 0) {
    return res.status(400).json({ error: 'Provide an array of list lines to match.' });
  }

  db.all(`SELECT * FROM products WHERE in_stock = 1 ORDER BY price ASC`, [], (err, products) => {
    if (err) return res.status(500).json({ error: 'Database error.' });

    const results = lines.map((raw) => {
      const text = String(raw || '').trim();
      const qtyMatch = text.match(/(\d+)\s*$/);
      const qty = qtyMatch ? Math.max(1, parseInt(qtyMatch[1], 10)) : 1;
      const query = text.replace(/\b\d+\s*(kg|g|l|ml|pcs)?\b/gi, '').trim().toLowerCase();

      const words = query.split(/\s+/).filter((w) => w.length > 2);
      const matches = products
        .filter((p) => {
          const hay = `${p.name} ${p.description} ${p.category}`.toLowerCase();
          return words.length === 0 ? false : words.every((w) => hay.includes(w)) || words.some((w) => hay.includes(w));
        })
        .slice(0, 6);

      return { raw: text, qty, options: matches };
    });

    res.json({ results });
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
  const { category, name, unit, price, in_stock, description, image_url } = req.body;
  if (!category || !name || !unit || price === undefined) {
    return res.status(400).json({ error: 'category, name, unit, and price are required.' });
  }

  db.run(
    `INSERT INTO products (category, name, unit, price, in_stock, description, image_url)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      String(category).trim(),
      String(name).trim(),
      String(unit).trim(),
      Number(price),
      in_stock === false || in_stock === 0 ? 0 : 1,
      String(description || '').trim(),
      String(image_url || '').trim()
    ],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to add product' });
      res.status(201).json({ id: this.lastID });
    }
  );
});

// Admin: Update product price or stock status
app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const { price, in_stock, image_url } = req.body;
  db.run(
    'UPDATE products SET price = ?, in_stock = ?, image_url = COALESCE(?, image_url) WHERE id = ?',
    [Number(price), in_stock ? 1 : 0, image_url !== undefined ? String(image_url).trim() : null, Number(req.params.id)],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to update product' });
      if (this.changes === 0) return res.status(404).json({ error: 'Product not found' });
      res.json({ updated: true });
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

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Padmavathi Provisions running on port ${PORT}`);
});
