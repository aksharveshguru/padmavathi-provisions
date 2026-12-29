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
  // ========================
  // FRESH PRODUCE
  // ========================
  ['Fresh Produce', 'Ooty Carrots', '500g', 45, 1, 'Crisp, sweet farm carrots'],
  ['Fresh Produce', 'Nati Tomatoes', '1 kg', 38, 1, 'Tangy local country tomatoes'],
  ['Fresh Produce', 'Palak (Spinach)', '1 bunch', 25, 1, 'Cleaned leafy green spinach'],
  ['Fresh Produce', 'Yelakki Bananas', '500g', 52, 1, 'Sweet small Karnataka bananas'],

  // ========================
  // DRY FRUITS & SPICES
  // ========================
  ['Dry Fruits & Spices', 'California Almonds', '250g', 240, 1, 'Premium raw whole badam'],
  ['Dry Fruits & Spices', 'W320 Cashews', '250g', 265, 1, 'Whole crunchy Goan-grade cashews'],
  ['Dry Fruits & Spices', 'Byadagi Chilli Powder', '200g', 135, 1, 'Rich red colour, mild heat'],
  ['Dry Fruits & Spices', 'Green Cardamom', '50g', 180, 1, 'Aromatic bold elaichi pods'],

  // ========================
  // BAKERY & SNACKS (including Biscuits & Cookies)
  // ========================
  ['Bakery & Snacks', 'Multigrain Loaf', '400g', 65, 1, 'Freshly baked soft sliced bread'],
  ['Bakery & Snacks', 'Butter Chakli', '200g', 85, 1, 'Crispy homestyle spiral murukku'],
  ['Bakery & Snacks', 'Ragi Biscuits', '250g', 75, 1, 'Baked finger millet tea biscuits'],
  ['Bakery & Snacks', 'Roasted Makhana', '100g', 115, 1, 'Lightly salted fox nuts'],
  ['Bakery & Snacks', 'Parle-G Glucose Biscuits', '250g', 30, 1, 'Parle · Classic everyday tea biscuit'],
  ['Bakery & Snacks', 'Britannia Good Day Cashew', '100g', 25, 1, 'Britannia · Crunchy cashew cookies'],
  ['Bakery & Snacks', 'Britannia Marie Gold', '250g', 45, 1, 'Britannia · Light & crisp tea-time biscuit'],
  ['Bakery & Snacks', 'Sunfeast Dark Fantasy Choco Fills', '75g', 35, 1, 'Sunfeast · Molten chocolate-filled cookies'],
  ['Bakery & Snacks', 'Oreo Chocolate Cream', '120g', 35, 1, 'Cadbury · Classic sandwich cream biscuits'],
  ['Bakery & Snacks', 'Britannia Bourbon', '150g', 40, 1, 'Britannia · Chocolate cream biscuit'],
  ['Bakery & Snacks', 'Milk Rusk / Suji Toast', '300g', 60, 1, 'Britannia / Elite · Crispy bakery rusk'],
  ['Bakery & Snacks', "McVitie's Digestive Original", '400g', 95, 1, "McVitie's · High-fibre wheat biscuits"],
  ['Bakery & Snacks', 'Unibic Assorted Cookies', '300g', 110, 1, 'Unibic · Choco chip, butter & oatmeal'],
  ['Bakery & Snacks', 'Parle-G Gold Family Pack', '1 kg', 125, 1, 'Parle · Large value family pack'],
  ['Bakery & Snacks', 'Dark Fantasy Choco Fills Big Pack', '300g', 185, 1, 'Sunfeast · Large celebration pack'],
  ['Bakery & Snacks', 'Unibic Celebration Tin', '500g', 275, 1, 'Unibic · Premium assorted cookies gift tin'],

  // ========================
  // DAIRY & BEVERAGES
  // ========================
  ['Dairy & Beverages', 'Nandini GoodLife Milk', '1 L', 68, 1, 'Nandini · Toned UHT milk tetrapack'],
  ['Dairy & Beverages', 'Pure Cow Ghee', '500ml', 360, 1, 'Traditional aromatic ghee'],
  ['Dairy & Beverages', 'Chikmagalur Filter Coffee', '250g', 175, 1, '80:20 roasted coffee & chicory'],
  ['Dairy & Beverages', 'Fresh Set Curd', '500g', 36, 1, 'Thick creamy dahi cup'],

  // ========================
  // PANTRY STAPLES (including Cooking Oils)
  // ========================
  ['Pantry Staples', 'Sona Masoori Rice', '5 kg', 345, 1, 'Aged raw rice for daily meals'],
  ['Pantry Staples', 'Aashirvaad Shudh Chakki Atta', '5 kg', 245, 1, 'Aashirvaad · 100% whole wheat flour'],
  ['Pantry Staples', 'Tata Sampann Toor Dal', '1 kg', 155, 1, 'Tata Sampann · Unpolished yellow pigeon peas'],
  ['Pantry Staples', 'Tata Salt Iodised', '1 kg', 32, 1, 'Tata · Vacuum evaporated iodised salt'],
  ['Pantry Staples', 'Gold Winner Refined Sunflower Oil', '500 ml', 91, 1, 'Gold Winner · Everyday cooking oil pouch'],
  ['Pantry Staples', 'Fortune Kachi Ghani Mustard Oil', '500 ml', 118, 1, 'Fortune · Cold-pressed mustard oil bottle'],
  ['Pantry Staples', 'Ruchi Gold Palmolein Oil', '650 g', 154, 1, 'Ruchi Gold · Economy frying oil pouch'],
  ['Pantry Staples', 'Mr. Gold Refined Rice Bran Oil', '1 L', 162, 1, 'Mr. Gold · Heart-friendly refined pouch'],
  ['Pantry Staples', 'Daily Good Refined Sunflower Oil', '1 L', 164, 1, 'Daily Good · Value sunflower oil'],
  ['Pantry Staples', 'Fortune Refined Sunflower Oil', '1 L', 167, 1, 'Fortune · Light & healthy sunflower pouch'],
  ['Pantry Staples', 'Dhara Refined Sunflower Oil', '910 g', 167, 1, 'Dhara · Refined cooking oil pouch'],
  ['Pantry Staples', 'Freedom Refined Sunflower Oil', '1 L', 168, 1, 'Freedom · Everyday refined pouch'],
  ['Pantry Staples', 'Gold Winner Refined Sunflower Oil', '1 L', 172, 1, 'Gold Winner · Refined sunflower pouch'],
  ['Pantry Staples', 'Freedom Rice Bran Oil', '1 L', 172, 1, 'Freedom · Physically refined rice bran'],
  ['Pantry Staples', 'Sunpure Refined Sunflower Oil', '1 L', 173, 1, 'Sunpure · Chemically free sunflower oil'],
  ['Pantry Staples', 'Fortune Rice Bran Oil', '1 L', 174, 1, 'Fortune · Balanced everyday cooking oil'],
  ['Pantry Staples', 'Freedom Refined Sunflower Bottle', '1 L', 176, 1, 'Freedom · Easy-pour PET bottle'],
  ['Pantry Staples', 'Jivo Kachi Ghani Mustard Oil', '1 L', 195, 1, 'Jivo · Cold-pressed mustard oil'],
  ['Pantry Staples', 'Freedom Double Filtered Groundnut Oil', '1 L', 197, 1, 'Freedom · Rich traditional groundnut oil'],
  ['Pantry Staples', 'Saffola Gold Multi-source Oil', '910 g', 201, 1, 'Saffola · Blended heart-care cooking oil'],
  ['Pantry Staples', 'Dhara Groundnut Oil', '1 L', 211, 1, 'Dhara · Pure filtered groundnut pouch'],
  ['Pantry Staples', 'Fortune Kachi Ghani Mustard Oil', '1 L', 232, 1, 'Fortune · Traditional pungent mustard bottle'],
  ['Pantry Staples', 'Sunpure Kachi Ghani Oil', '1 L', 234, 1, 'Sunpure · Cold-pressed mustard oil bottle'],
  ['Pantry Staples', 'Dhara Kachi Ghani Mustard Oil', '1 L', 236, 1, 'Dhara · Pure cold-pressed mustard bottle'],
  ['Pantry Staples', 'Cold-Pressed Groundnut Oil', '1 L', 260, 1, 'Unrefined wood-pressed oil'],
  ['Pantry Staples', 'Saffola Cold Pressed Kachi Ghani Mustard', '1 L', 269, 1, 'Saffola · Wood-pressed mustard oil'],
  ['Pantry Staples', 'Figaro Extra Virgin Olive Oil', '250 ml', 290, 1, 'Figaro · Cold-extracted olive oil'],
  ['Pantry Staples', 'Saffola Cold Pressed Groundnut Oil', '1 L', 315, 1, 'Saffola · Cold-pressed peanut oil'],
  ['Pantry Staples', 'Organic India Cold Pressed Mustard Oil', '1 L', 321, 1, 'Organic India · Certified organic oil'],
  ['Pantry Staples', 'KLF Coconad Coconut Oil', '900 ml', 326, 1, 'KLF · Pure roasted coconut cooking oil'],
  ['Pantry Staples', 'Sunpure Sunflower Oil Bottle', '2 L', 358, 1, 'Sunpure · Family 2L value bottle'],
  ['Pantry Staples', 'Organic India Cold Pressed Groundnut', '1 L', 418, 1, 'Organic India · Unrefined organic oil'],
  ['Pantry Staples', 'Organic India Virgin Coconut Oil', '500 ml', 464, 1, 'Organic India · Cold-pressed virgin coconut'],
  ['Pantry Staples', 'Idhayam Gingelly (Sesame) Oil', '1 L', 480, 1, 'Idhayam · Traditional South Indian gingelly'],
  ['Pantry Staples', 'Figaro Extra Virgin Olive Oil', '1 L', 1165, 1, 'Figaro · Large 1L gourmet bottle'],
  ['Pantry Staples', 'Figaro Extra Light Olive Oil', '2 L', 1749, 1, 'Figaro · Large cooking olive oil tin'],

  // ========================
  // PERSONAL CARE — SOAPS (Full Range)
  // ========================
  ['Personal Care', 'Mysore Rose Soap', '100g', 25, 1, 'KSDL · Classic rose bathing bar'],
  ['Personal Care', 'Mysore Carbolic Soap', '150g', 30, 1, 'KSDL · Traditional carbolic bar'],
  ['Personal Care', 'Mysore Sandal Herbal Care', '100g', 30, 1, 'KSDL · Sandal & herbal oil soap'],
  ['Personal Care', 'Mysore Sandal Baby Soap
