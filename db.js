const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'store.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to connect to SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database at', dbPath);
  }
});

const seedProducts = [
  // Fresh Produce
  ['Fresh Produce', 'Ooty Carrots', '500g', 45, 1, 'Crisp, sweet farm carrots'],
  ['Fresh Produce', 'Nati Tomatoes', '1 kg', 38, 1, 'Tangy local country tomatoes'],
  ['Fresh Produce', 'Palak (Spinach)', '1 bunch', 25, 1, 'Cleaned leafy green spinach'],
  ['Fresh Produce', 'Yelakki Bananas', '500g', 52, 1, 'Sweet small Karnataka bananas'],
  // Dry Fruits & Spices
  ['Dry Fruits & Spices', 'California Almonds', '250g', 240, 1, 'Premium raw whole badam'],
  ['Dry Fruits & Spices', 'W320 Cashews', '250g', 265, 1, 'Whole crunchy Goan-grade cashews'],
  ['Dry Fruits & Spices', 'Byadagi Chilli Powder', '200g', 135, 1, 'Rich red colour, mild heat'],
  ['Dry Fruits & Spices', 'Green Cardamom', '50g', 180, 1, 'Aromatic bold elaichi pods'],
  // Bakery & Snacks
  ['Bakery & Snacks', 'Multigrain Loaf', '400g', 65, 1, 'Freshly baked soft sliced bread'],
  ['Bakery & Snacks', 'Butter Chakli', '200g', 85, 1, 'Crispy homestyle spiral murukku'],
  ['Bakery & Snacks', 'Ragi Biscuits', '250g', 75, 1, 'Baked finger millet tea biscuits'],
  ['Bakery & Snacks', 'Roasted Makhana', '100g', 115, 1, 'Lightly salted fox nuts'],
  // Dairy & Beverages
  ['Dairy & Beverages', 'Nandini GoodLife Milk', '1 L', 68, 1, 'Toned UHT milk tetrapack'],
  ['Dairy & Beverages', 'Pure Cow Ghee', '500ml', 360, 1, 'Traditional aromatic ghee'],
  ['Dairy & Beverages', 'Chikmagalur Filter Coffee', '250g', 175, 1, '80:20 roasted coffee & chicory'],
  ['Dairy & Beverages', 'Fresh Set Curd', '500g', 36, 1, 'Thick creamy dahi cup'],
  // Pantry Staples
  ['Pantry Staples', 'Sona Masoori Rice', '5 kg', 345, 1, 'Aged raw rice for daily meals'],
  ['Pantry Staples', 'Cold-Pressed Groundnut Oil', '1 L', 260, 1, 'Unrefined wood-pressed oil'],
  ['Pantry Staples', 'Aashirvaad Shudh Chakki Atta', '5 kg', 245, 1, '100% whole wheat flour'],
  ['Pantry Staples', 'Tata Sampann Toor Dal', '1 kg', 155, 1, 'Unpolished yellow pigeon peas'],
  ['Pantry Staples', 'Sunpure Sunflower Oil', '1 L', 172, 1, 'Refined cooking oil'],
  ['Pantry Staples', 'Tata Salt Iodised', '1 kg', 32, 1, 'Vacuum evaporated iodised salt'],
  ['Pantry Staples', 'Surf Excel Easy Wash', '1 kg', 135, 1, 'Detergent powder for bright wash'],
  ['Pantry Staples', 'Vim Lemon Dishwash Gel', '500ml', 125, 1, 'Grease-cutting liquid dishwash'],
  // Health & Wellness (OTC Add-Ons)
  ['Health & Wellness', 'Dettol Antiseptic Liquid', '250ml', 145, 1, 'First aid & surface antiseptic'],
  ['Health & Wellness', 'Savlon Antiseptic Liquid', '250ml', 135, 1, 'Gentle germ protection liquid'],
  ['Health & Wellness', 'Band-Aid Washproof Strips', '20 pcs', 50, 1, 'Waterproof adhesive bandages'],
  ['Health & Wellness', 'Vicks VapoRub', '50g', 165, 1, 'Relief from cold, cough & blocked nose'],
  ['Health & Wellness', 'Eno Fruit Salt (Lemon)', '6 sachets', 54, 1, 'Fast acidity relief'],
  ['Health & Wellness', 'Electral ORS Powder', '21.8g', 22, 1, 'Oral rehydration salts'],
  ['Health & Wellness', 'Whisper Ultra Clean Pads', '7 pcs', 95, 1, 'XL+ sanitary pads'],
  ['Health & Wellness', 'Stayfree Secure XL Pads', '6 pcs', 45, 1, 'Cottony soft dry cover']
];

function initDb() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category TEXT NOT NULL,
        name TEXT NOT NULL,
        unit TEXT NOT NULL,
        price REAL NOT NULL,
        in_stock INTEGER NOT NULL DEFAULT 1,
        description TEXT DEFAULT '',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        fulfillment_type TEXT NOT NULL,
        address TEXT DEFAULT '',
        items_json TEXT NOT NULL,
        total_amount REAL NOT NULL,
        status TEXT NOT NULL DEFAULT 'Pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.get('SELECT COUNT(*) AS count FROM products', (err, row) => {
      if (err) return console.error(err.message);
      if (row.count === 0) {
        const stmt = db.prepare(`
          INSERT INTO products (category, name, unit, price, in_stock, description)
          VALUES (?, ?, ?, ?, ?, ?)
        `);
        seedProducts.forEach((item) => stmt.run(item));
        stmt.finalize();
        console.log('Seeded ' + seedProducts.length + ' starter products.');
      }
    });
  });
}

module.exports = { db, initDb };