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
// In-memory cache for /api/products (cleared automatically on admin edits)
let productsCache = null;
function clearProductsCache() {
  productsCache = null;
}

// Simple built-in IP rate limiter for POST /api/orders (max 5 orders per 10 min)
const orderRateMap = new Map();
function limitOrders(req, res, next) {
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const maxReqs = 5;
  const history = (orderRateMap.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (history.length >= maxReqs) {
    return res.status(429).json({ error: 'Too many orders placed recently. Please wait a few minutes and try again.' });
  }
  history.push(now);
  orderRateMap.set(ip, history);
  next();
}

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

function requireAdmin(req, res, next) {
  const provided = req.headers['x-admin-password'];
  if (!provided || provided !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Unauthorized: Invalid admin password' });
  }
  next();
}

// Public config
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

// Public: Get all products (cached in memory for speed)
app.get('/api/products', (req, res) => {
  const { category } = req.query;
  const sendFiltered = (rows) => {
    if (category && category !== 'All') {
      return res.json(rows.filter((r) => r.category === category));
    }
    res.json(rows);
  };

  if (productsCache) return sendFiltered(productsCache);

  db.all('SELECT * FROM products ORDER BY category, name', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    productsCache = rows;
    sendFiltered(rows);
  });
});

// Snap-to-Cart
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

// Public: Place order (rate-limited + server-side price verification)
app.post('/api/orders', limitOrders, (req, res) => {
  const { customer_name, phone, fulfillment_type, address, items } = req.body;

  if (!customer_name || !phone || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Name, phone, and at least one item are required.' });
  }

  db.all('SELECT id, name, price, in_stock FROM products', [], (err, dbProducts) => {
    if (err) return res.status(500).json({ error: 'Could not verify product prices.' });

    const byId = new Map(dbProducts.map((p) => [Number(p.id), p]));
    const verifiedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const qty = Math.max(1, Math.min(99, parseInt(item.qty, 10) || 1));
      const real = byId.get(Number(item.id));
      if (!real) continue;
      verifiedItems.push({
        id: real.id,
        name: real.name,
        price: Number(real.price),
        qty
      });
      totalAmount += Number(real.price) * qty;
    }

    if (verifiedItems.length === 0) {
      return res.status(400).json({ error: 'No valid products found in order.' });
    }

    const sql = `
      INSERT INTO orders (customer_name, phone, fulfillment_type, address, items_json, total_amount)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const params = [
      String(customer_name).trim().slice(0, 100),
      String(phone).trim().slice(0, 20),
      fulfillment_type === 'Delivery' ? 'Delivery' : 'Pickup',
      String(address || '').trim().slice(0, 300),
      JSON.stringify(verifiedItems),
      Math.round(totalAmount * 100) / 100
    ];

    db.run(sql, params, function (dbErr) {
      if (dbErr) return res.status(500).json({ error: 'Could not save order' });
      res.status(201).json({ orderId: this.lastID, totalAmount: params[5] });
    });
  });
});

// ========================
// ADMIN: PRODUCTS
// ========================
app.post('/api/admin/products', requireAdmin, (req, res) => {
  const { category, name, unit, price, cost_price, in_stock, description, image_url } = req.body;
  if (!category || !name || !unit || price === undefined) {
    return res.status(400).json({ error: 'category, name, unit, and price are required.' });
  }

  const sellingPrice = Number(price);
  const costVal = cost_price !== undefined && cost_price !== '' ? Number(cost_price) : Math.round(sellingPrice * 0.82 * 100) / 100;

  db.run(
    `INSERT INTO products (category, name, unit, price, cost_price, in_stock, description, image_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      String(category).trim(),
      String(name).trim(),
      String(unit).trim(),
      sellingPrice,
      costVal,
      in_stock === false || in_stock === 0 ? 0 : 1,
      String(description || '').trim(),
      String(image_url || '').trim()
    ],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to add product' });
      clearProductsCache();
      res.status(201).json({ id: this.lastID });
    }
  );
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const { price, cost_price, in_stock, image_url } = req.body;
  db.run(
    `UPDATE products
     SET price = ?,
         cost_price = COALESCE(?, cost_price),
         in_stock = ?,
         image_url = COALESCE(?, image_url)
     WHERE id = ?`,
    [
      Number(price),
      cost_price !== undefined && cost_price !== '' ? Number(cost_price) : null,
      in_stock ? 1 : 0,
      image_url !== undefined ? String(image_url).trim() : null,
      Number(req.params.id)
    ],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to update product' });
      if (this.changes === 0) return res.status(404).json({ error: 'Product not found' });
      clearProductsCache();
      res.json({ updated: true });
    }
  );
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  db.run('DELETE FROM products WHERE id = ?', [Number(req.params.id)], function (err) {
    if (err) return res.status(500).json({ error: 'Failed to delete product' });
    clearProductsCache();
    res.json({ deleted: true });
  });
});

// ========================
// ADMIN: ORDERS & STATUS
// ========================
app.get('/api/admin/orders', requireAdmin, (req, res) => {
  db.all('SELECT * FROM orders ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to load orders' });
    res.json(rows.map((r) => ({ ...r, items: JSON.parse(r.items_json || '[]') })));
  });
});

app.put('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const { status, assigned_staff } = req.body || {};
  const allowed = ['Pending', 'Packed', 'Out for Delivery', 'Delivered', 'Cancelled'];
  const nextStatus = allowed.includes(status) ? status : null;
  const staffVal = assigned_staff !== undefined ? String(assigned_staff).trim() : null;

  db.run(
    `UPDATE orders
     SET status = COALESCE(?, status),
         assigned_staff = COALESCE(?, assigned_staff)
     WHERE id = ?`,
    [nextStatus, staffVal, Number(req.params.id)],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to update order' });
      if (this.changes === 0) return res.status(404).json({ error: 'Order not found' });
      res.json({ updated: true });
    }
  );
});

// ========================
// ADMIN: CUSTOMERS DIRECTORY
// ========================
app.get('/api/admin/customers', requireAdmin, (req, res) => {
  db.all('SELECT id, name, phone, created_at FROM users ORDER BY created_at DESC', [], (err, users) => {
    if (err) return res.status(500).json({ error: 'Failed to load users' });
    db.all('SELECT * FROM orders ORDER BY created_at DESC', [], (oErr, orders) => {
      if (oErr) return res.status(500).json({ error: 'Failed to load orders' });

      const map = new Map();
      users.forEach((u) => {
        const key = String(u.phone).replace(/\D/g, '').slice(-10) || u.phone;
        map.set(key, {
          name: u.name,
          phone: u.phone,
          address: '',
          orderCount: 0,
          totalSpent: 0,
          lastOrderAt: null,
          registered: true
        });
      });

      orders.forEach((o) => {
        const key = String(o.phone).replace(/\D/g, '').slice(-10) || o.phone;
        if (!map.has(key)) {
          map.set(key, {
            name: o.customer_name,
            phone: o.phone,
            address: o.address || '',
            orderCount: 0,
            totalSpent: 0,
            lastOrderAt: null,
            registered: false
          });
        }
        const entry = map.get(key);
        if (!entry.address && o.address) entry.address = o.address;
        if (o.status !== 'Cancelled') {
          entry.orderCount += 1;
          entry.totalSpent += Number(o.total_amount || 0);
        }
        if (!entry.lastOrderAt || o.created_at > entry.lastOrderAt) {
          entry.lastOrderAt = o.created_at;
        }
      });

      res.json(Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent));
    });
  });
});

// ========================
// ADMIN: STAFF MANAGEMENT
// ========================
app.get('/api/admin/staff', requireAdmin, (req, res) => {
  db.all('SELECT * FROM staff ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to load staff' });
    res.json(rows);
  });
});

app.post('/api/admin/staff', requireAdmin, (req, res) => {
  const { name, role, phone, salary, status } = req.body || {};
  if (!name || !role) {
    return res.status(400).json({ error: 'Name and role are required.' });
  }
  db.run(
    `INSERT INTO staff (name, role, phone, salary, status) VALUES (?, ?, ?, ?, ?)`,
    [
      String(name).trim(),
      String(role).trim(),
      String(phone || '').trim(),
      Number(salary || 0),
      status === 'Inactive' ? 'Inactive' : 'Active'
    ],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to add staff member' });
      res.status(201).json({ id: this.lastID });
    }
  );
});

app.put('/api/admin/staff/:id', requireAdmin, (req, res) => {
  const { status, salary } = req.body || {};
  db.run(
    `UPDATE staff SET status = COALESCE(?, status), salary = COALESCE(?, salary) WHERE id = ?`,
    [status || null, salary !== undefined ? Number(salary) : null, Number(req.params.id)],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to update staff' });
      res.json({ updated: true });
    }
  );
});

app.delete('/api/admin/staff/:id', requireAdmin, (req, res) => {
  db.run('DELETE FROM staff WHERE id = ?', [Number(req.params.id)], function (err) {
    if (err) return res.status(500).json({ error: 'Failed to delete staff' });
    res.json({ deleted: true });
  });
});

// ========================
// ADMIN: EXPENSES & P&L
// ========================
app.get('/api/admin/expenses', requireAdmin, (req, res) => {
  db.all('SELECT * FROM expenses ORDER BY expense_date DESC, id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to load expenses' });
    res.json(rows);
  });
});

app.post('/api/admin/expenses', requireAdmin, (req, res) => {
  const { title, category, amount, expense_date, notes } = req.body || {};
  if (!title || amount === undefined) {
    return res.status(400).json({ error: 'Title and amount are required.' });
  }
  const dateStr = expense_date || new Date().toISOString().slice(0, 10);
  db.run(
    `INSERT INTO expenses (title, category, amount, expense_date, notes) VALUES (?, ?, ?, ?, ?)`,
    [
      String(title).trim(),
      String(category || 'General').trim(),
      Number(amount),
      dateStr,
      String(notes || '').trim()
    ],
    function (err) {
      if (err) return res.status(500).json({ error: 'Failed to save expense' });
      res.status(201).json({ id: this.lastID });
    }
  );
});

app.delete('/api/admin/expenses/:id', requireAdmin, (req, res) => {
  db.run('DELETE FROM expenses WHERE id = ?', [Number(req.params.id)], function (err) {
    if (err) return res.status(500).json({ error: 'Failed to delete expense' });
    res.json({ deleted: true });
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Padmavathi Provisions running on port ${PORT}`);
});
