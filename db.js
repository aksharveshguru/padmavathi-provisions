const imageMap = require('./imageMap');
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
  ['Fresh Produce', 'Ooty Carrots', '500g', 45, 1, 'Crisp, sweet farm carrots'],
  ['Fresh Produce', 'Nati Tomatoes', '1 kg', 38, 1, 'Tangy local country tomatoes'],
  ['Fresh Produce', 'Palak (Spinach)', '1 bunch', 25, 1, 'Cleaned leafy green spinach'],
  ['Fresh Produce', 'Yelakki Bananas', '500g', 52, 1, 'Sweet small Karnataka bananas'],
  ['Dry Fruits & Spices', 'California Almonds', '250g', 240, 1, 'Premium raw whole badam'],
  ['Dry Fruits & Spices', 'W320 Cashews', '250g', 265, 1, 'Whole crunchy Goan-grade cashews'],
  ['Dry Fruits & Spices', 'Byadagi Chilli Powder', '200g', 135, 1, 'Rich red colour, mild heat'],
  ['Dry Fruits & Spices', 'Green Cardamom', '50g', 180, 1, 'Aromatic bold elaichi pods'],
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
  ['Dairy & Beverages', 'Nandini GoodLife Milk', '1 L', 68, 1, 'Nandini · Toned UHT milk tetrapack'],
  ['Dairy & Beverages', 'Pure Cow Ghee', '500ml', 360, 1, 'Traditional aromatic ghee'],
  ['Dairy & Beverages', 'Chikmagalur Filter Coffee', '250g', 175, 1, '80:20 roasted coffee & chicory'],
  ['Dairy & Beverages', 'Fresh Set Curd', '500g', 36, 1, 'Thick creamy dahi cup'],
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
  ['Personal Care', 'Mysore Rose Soap', '100g', 25, 1, 'KSDL · Classic rose bathing bar'],
  ['Personal Care', 'Mysore Carbolic Soap', '150g', 30, 1, 'KSDL · Traditional carbolic bar'],
  ['Personal Care', 'Mysore Sandal Herbal Care', '100g', 30, 1, 'KSDL · Sandal & herbal oil soap'],
  ['Personal Care', 'Mysore Sandal Baby Soap', '75g', 40, 1, 'KSDL · Gentle mild baby bar'],
  ['Personal Care', 'Mysore Sandal Classic', '75g', 41, 1, 'KSDL · Pure sandalwood oil soap'],
  ['Personal Care', 'Mysore Sandal Classic Moisturising', '75g', 45, 1, 'KSDL · Added moisturising cream'],
  ['Personal Care', 'Mysore Sandal Classic', '125g', 60, 1, 'KSDL · Pure sandalwood oil soap'],
  ['Personal Care', 'Mysore Sandal Classic', '150g', 71, 1, 'KSDL · Large classic bar'],
  ['Personal Care', 'Mysore Sandal Gold', '125g', 87, 1, 'KSDL · Premium enriched sandal soap'],
  ['Personal Care', 'Mysore Sandal Centennial', '100g', 97, 1, 'KSDL · Heritage special edition'],
  ['Personal Care', 'Mysore Sandal Soap Trio', '3 × 150g', 211, 1, 'KSDL · Value pack of 3'],
  ['Personal Care', 'Mysore Sandal Gold Sixer', '750g', 475, 1, 'KSDL · Gift/family pack of 6'],
  ['Personal Care', 'Mysore Sandal Millennium', '150g', 800, 1, 'KSDL · Ultra-premium luxury sandal bar'],
  ['Personal Care', 'Dove Cream Beauty Bar', '50g', 25, 1, 'Dove · ¼ moisturising cream'],
  ['Personal Care', 'Dove Cream Beauty Bar', '2 × 50g', 51, 1, 'Dove · Twin pack'],
  ['Personal Care', 'Dove Serum Bar', '100g', 58, 1, 'Dove · Nutrient serum bathing bar'],
  ['Personal Care', 'Dove Serum Bar Trio', '3 × 75g', 148, 1, 'Dove · Pack of 3'],
  ['Personal Care', 'Dove Serum Bar Deep Nourish', '3 × 125g', 246, 1, 'Dove · Pack of 3 large bars'],
  ['Personal Care', 'Dove Care & Protect Bar', '4 × 100g', 288, 1, 'Dove · Buy 3 Get 1 Free pack'],
  ['Personal Care', 'Dove Pro-Ceramide Serum Bar', '3 × 125g', 289, 1, 'Dove · Skin barrier care pack'],
  ['Personal Care', 'Dove Sandal Glow / Pink Radiance', '3 × 125g', 299, 1, 'Dove · Fragrant nourishing bar'],
  ['Personal Care', 'Dove Deep Nourish Serum Bar', '4 × 125g', 336, 1, 'Dove · Value family pack'],
  ['Personal Care', 'Dove Serum Bar Collection', '5 × 125g', 399, 1, 'Dove · 5-bar pack'],
  ['Personal Care', 'Dove Deep Nourish Mega Pack', '8 × 125g', 705, 1, 'Dove · 1kg mega family pack'],
  ['Personal Care', 'Pears Pure & Gentle', '3 × 125g', 204, 1, 'Pears · Transparent glycerine soap'],
  ['Personal Care', 'Pears Pure & Gentle', '4 × 125g', 256, 1, 'Pears · Value family pack'],
  ['Personal Care', 'Pears Variety Pack', '5 × 125g', 268, 1, 'Pears · Assorted glycerine pack'],
  ['Personal Care', 'Pears Soft & Fresh Mint', '4 × 125g', 302, 1, 'Pears · Cooling mint glycerine'],
  ['Personal Care', 'Santoor Sandal & Turmeric Mini', '4 × 41g', 38, 1, 'Santoor · Travel mini pack'],
  ['Personal Care', 'Santoor Sandal & Almond', '3 × 150g', 121, 1, 'Santoor · Value trio pack'],
  ['Personal Care', 'Santoor Sandal & Turmeric', '4 × 100g', 144, 1, 'Santoor · Everyday family pack'],
  ['Personal Care', 'Santoor Fresh Skin Aloe & Lime', '4 × 100g', 150, 1, 'Santoor · Refreshing lime & aloe'],
  ['Personal Care', 'Santoor Sandal & Turmeric', '4 × 150g', 221, 1, 'Santoor · Large 4-bar pack'],
  ['Personal Care', 'Santoor PureGlo Glycerine Almond', '3 × 125g', 280, 1, 'Santoor · Glycerine almond oil'],
  ['Personal Care', 'Godrej No. 1 Sandal & Turmeric', '4 × 40g', 38, 1, 'Godrej · Mini 4-bar pack'],
  ['Personal Care', 'Cinthol Lime Mini', '4 × 38g', 38, 1, 'Godrej · Mini refreshing pack'],
  ['Personal Care', 'Godrej No. 1 Lime / Sandal / Jasmine', '5 × 100g', 107, 1, 'Godrej · Buy 4 Get 1 Free'],
  ['Personal Care', 'Godrej No. 1 Sandal & Turmeric', '3 × 150g', 136, 1, 'Godrej · Large trio pack'],
  ['Personal Care', 'Cinthol Health Soap', '3 × 100g', 147, 1, 'Godrej · Deo & germ protection'],
  ['Personal Care', 'Cinthol Cool', '4 × 100g', 157, 1, 'Godrej · Menthol cool pack'],
  ['Personal Care', 'Cinthol Lime', '4 × 100g', 170, 1, 'Godrej · Zesty lime pack'],
  ['Personal Care', 'Godrej No. 1 Lime & Aloe Vera', '3 × 150g', 172, 1, 'Godrej · Budget Grade-1 trio'],
  ['Personal Care', 'Cinthol Original', '4 × 100g', 179, 1, 'Godrej · Classic high-TFM soap'],
  ['Personal Care', 'Cinthol Lime Refreshing', '4 × 150g', 186, 1, 'Godrej · Large family lime pack'],
  ['Personal Care', 'Cinthol Original', '4 × 150g', 243, 1, 'Godrej · Large original pack'],
  ['Personal Care', 'Lifebuoy Germ Guard Mini', '4 × 40g', 39, 1, 'Lifebuoy · Pocket mini pack'],
  ['Personal Care', 'Lifebuoy Total', '5 × 100g', 114, 1, 'Lifebuoy · Family 5-bar pack'],
  ['Personal Care', 'Lifebuoy Germ Guard+', '4 × 125g', 145, 1, 'Lifebuoy · Daily antibacterial'],
  ['Personal Care', 'Dettol Original', '4 × 100g', 152, 1, 'Dettol · Trusted germ protection'],
  ['Personal Care', 'Dettol Icy Cool', '4 × 100g', 167, 1, 'Dettol · Menthol refreshing soap'],
  ['Personal Care', 'Dettol Skincare Moisturizing', '4 × 150g', 206, 1, 'Dettol · Gentle moisture bar'],
  ['Personal Care', 'Dettol Original Mega', '5 × 150g', 290, 1, 'Dettol · Value 5-bar pack'],
  ['Personal Care', 'Lux Glow Lush Rose Mini', '4 × 39g', 39, 1, 'Lux · Mini 4-bar pack'],
  ['Personal Care', 'Medimix Classic 18 Herbs Mini', '5 × 36g', 50, 1, 'Medimix · Buy 4 Get 1 Free'],
  ['Personal Care', 'Lux Radiant Glow Rose', '5 × 100g', 133, 1, 'Lux · Buy 4 Get 1 Free'],
  ['Personal Care', 'Lux Flaw-Less Glow Jasmine', '3 × 150g', 148, 1, 'Lux · Jasmine beauty bar trio'],
  ['Personal Care', 'Lux Radiant Glow Rose', '3 × 150g', 152, 1, 'Lux · Rose & Vitamin C+E'],
  ['Personal Care', 'Medimix Classic 18 Herbs', '3 × 125g', 154, 1, 'Medimix · Bonus 75g free'],
  ['Personal Care', 'Lux Fresh Splash Water Lily', '3 × 150g', 174, 1, 'Lux · Cooling water lily'],
  ['Personal Care', 'Medimix Classic 18 Herbs', '4 × 125g', 191, 1, 'Medimix · Ayurvedic herbal pack'],
  ['Personal Care', 'Medimix Natural Glycerine', '4 × 125g', 221, 1, 'Medimix · Moisturising herbal'],
  ['Personal Care', 'Lux Creamy Perfection', '4 × 125g', 237, 1, 'Lux · Rich cream beauty bar'],
  ['Personal Care', 'Lux International Creamy Perfection', '500g', 315, 1, 'Lux · Imported-style cream pack'],
  ['Personal Care', 'Chandrika Ayurvedic Soap', '3 × 125g', 161, 1, 'Chandrika · Buy 3 Get 2 Free'],
  ['Personal Care', 'Liril Lime Soap', '4 × 125g', 161, 1, 'Liril · Zesty lemon & tea tree'],
  ['Personal Care', 'Fiama Lemongrass Gel Bar', '3 × 125g', 117, 1, 'Fiama · Refreshing gel bar'],
  ['Personal Care', 'Fiama Celebration Gel Bar Pack', '4 × 125g', 288, 1, 'Fiama · Buy 4 Get 1 Free'],
  ['Personal Care', 'Fiama Hokkaido Milk Bar', '5 × 125g', 394, 1, 'Fiama · Moisturising milk bars'],
  ['Personal Care', 'Nivea Creme Soft Soap', '4 × 125g', 338, 1, 'Nivea · Almond oil & moisture'],
  ['Personal Care', 'Park Avenue Luxury Bar', '125g', 45, 1, "Park Avenue · Men's fragrant bar"],
  ['Personal Care', 'Park Avenue Cool Blue Pack', '4 × 125g', 195, 1, 'Park Avenue · Cool deo 4-pack'],
  ['Personal Care', 'Grace Lime Fresh Beauty Soap', '3 × 150g', 77, 1, 'Grace · Budget lime trio'],
  ['Personal Care', 'Grace Gentle Touch Rose', '3 × 150g', 87, 1, 'Grace · Floral trio pack'],
  ['Personal Care', 'Grace Fragrant Bouquet Soap', '6 × 150g', 164, 1, 'Grace · Value 6-bar pack'],
  ['Personal Care', 'Jo Lime Soap', '4 × 150g', 110, 1, 'Jo · Family lime value pack'],
  ['Personal Care', 'Hand Aid Health+ Soap', '4 × 125g', 99, 1, 'Hand Aid · Budget hygiene pack'],
  ['Personal Care', 'Ayurmix Herbal Soap', '5 × 125g', 71, 1, 'Ayurmix · Value herbal 5-pack'],
  ['Personal Care', 'Chandan Sparsh Gold Soap', '3 × 150g', 116, 1, 'Chandan Sparsh · Sandal trio'],
  ['Personal Care', 'Mild & Clear Glycerine & Oils', '5 × 100g', 140, 1, 'Mild & Clear · Natural oils pack'],
  ['Personal Care', 'Mild & Clear Glycerine & Mint', '4 × 125g', 145, 1, 'Mild & Clear · Cooling mint pack'],
  ['Personal Care', 'Mild & Clear The Happy Pack', '5 × 125g', 180, 1, 'Mild & Clear · Assorted 5-pack'],
  ['Personal Care', 'Dove Daily Shine / Hair Fall', '80 ml', 60, 1, 'Dove · Everyday care shampoo'],
  ['Personal Care', 'Dove Intense Repair', '80 ml', 65, 1, 'Dove · Damage repair shampoo'],
  ['Personal Care', 'Dove Daily Shine / Dandruff Care', '180 ml', 161, 1, 'Dove · Mid-size bottle'],
  ['Personal Care', 'Dove Hair Fall Rescue', '340 ml', 283, 1, 'Dove · Medium family bottle'],
  ['Personal Care', 'Dove Hair Fall Rescue', '650 ml', 512, 1, 'Dove · Large pump bottle'],
  ['Personal Care', 'Dove Daily Shine', '1 L', 520, 1, 'Dove · Value 1L family pump'],
  ['Personal Care', 'Head & Shoulders Cool Menthol', '80 ml', 79, 1, 'H&S · Anti-dandruff mini'],
  ['Personal Care', 'Head & Shoulders Anti-Hairfall / Silky', '180 ml', 218, 1, 'H&S · Everyday anti-dandruff'],
  ['Personal Care', 'Head & Shoulders Smooth & Silky 2-in-1', '340 ml', 260, 1, 'H&S · Shampoo + conditioner'],
  ['Personal Care', 'Head & Shoulders Cool Menthol 2-in-1', '340 ml', 285, 1, 'H&S · Cooling menthol 2-in-1'],
  ['Personal Care', 'Head & Shoulders Smooth & Silky', '650 ml', 591, 1, 'H&S · Large family pump'],
  ['Personal Care', 'Head & Shoulders Cool Menthol Large', '650 ml', 604, 1, 'H&S · Large cooling pump'],
  ['Personal Care', 'Sunsilk Thick & Long', '340 ml', 234, 1, 'Sunsilk · Biotin & aloe care'],
  ['Personal Care', 'Sunsilk Long & Healthy Growth', '340 ml', 324, 1, 'Sunsilk · Nourishing growth'],
  ['Personal Care', 'Sunsilk Radiant Black Shine', '650 ml', 365, 1, 'Sunsilk · Amla & pearl shine'],
  ['Personal Care', 'Sunsilk Luscious Thick & Long', '1 L', 365, 1, 'Sunsilk · Value 1L pump'],
  ['Personal Care', 'Pantene Hair Fall Control', '180 ml', 192, 1, 'Pantene · Pro-V strengthening'],
  ['Personal Care', 'Clear Complete Active Care', '170 ml', 187, 1, 'Clear · Anti-dandruff formula'],
  ['Personal Care', "L'Oréal Fall Resist 3X", '192.5 ml', 199, 1, "L'Oréal · Arginine hair fall care"],
  ['Personal Care', 'TRESemmé Keratin Smooth', '340 ml', 252, 1, 'TRESemmé · Salon-smooth shine'],
  ['Personal Care', "L'Oréal Hyaluron Pure 72H", '340 ml', 493, 1, "L'Oréal · Scalp & hydration"],
  ['Personal Care', "L'Oréal Hyaluron Moisture", '1 L', 568, 1, "L'Oréal · Large value pump"],
  ['Personal Care', 'TRESemmé Keratin Smooth Large', '1 L', 891, 1, 'TRESemmé · Salon value bottle'],
  ['Personal Care', 'Himalaya Anti-Dandruff', '80 ml', 69, 1, 'Himalaya · Tea tree & rosemary'],
  ['Personal Care', 'Himalaya Anti-Dandruff', '200 ml', 162, 1, 'Himalaya · Herbal scalp care'],
  ['Personal Care', 'Himalaya Anti-Hair Fall', '200 ml', 146, 1, 'Himalaya · Bhringaraja care'],
  ['Personal Care', 'Himalaya Gentle Daily Protein', '400 ml', 145, 1, 'Himalaya · Everyday mild shampoo'],
  ['Personal Care', 'Himalaya Damage Repair Protein', '700 ml', 405, 1, 'Himalaya · Large herbal pump'],
  ['Personal Care', 'Himalaya Gentle Daily Protein', '700 ml', 475, 1, 'Himalaya · Family pump bottle'],
  ['Personal Care', 'Himalaya Soothes Scalp Dandruff', '700 ml', 599, 1, 'Himalaya · Large anti-dandruff'],
  ['Personal Care', 'Park Avenue Beer Shampoo', '180 ml', 115, 1, 'Park Avenue · Anti-dandruff'],
  ['Personal Care', 'Patanjali Kesh Kanti Cleanser', '450 ml', 128, 1, 'Patanjali · Herbal hair cleanser'],
  ['Personal Care', 'Park Avenue Shiny & Bouncy Beer', '190 ml', 133, 1, 'Park Avenue · Conditioning beer'],
  ['Personal Care', 'Ayur Herbals Amla Shikakai Reetha', '500 ml', 170, 1, 'Ayur · Traditional herbal wash'],
  ['Personal Care', 'Park Avenue Beer Shampoo Large', '350 ml', 206, 1, 'Park Avenue · Anti-dandruff'],
  ['Personal Care', 'Dabur Vatika Health Shampoo', '640 ml', 298, 1, 'Dabur · Henna & herbal care'],
  ['Personal Care', 'Biotique Fresh Neem Shampoo', '650 ml', 359, 1, 'Biotique · Anti-dandruff pump'],
  ['Personal Care', 'Plum Peptides Coconut Shampoo', '250 ml', 329, 1, 'Plum · Sulphate-free D2C care'],
  ['Personal Care', 'Mamaearth Rosemary Anti-Hair Fall', '250 ml', 349, 1, 'Mamaearth · Rosemary & methi'],
  ['Personal Care', 'Pilgrim Redensyl & Anagain', '200 ml', 399, 1, 'Pilgrim · Hair growth shampoo'],
  ['Personal Care', 'Bare Anatomy Anti-Hair Fall', '250 ml', 484, 1, 'Bare Anatomy · Peptide formula'],
  ['Personal Care', 'WishCare Multi-Peptide', '250 ml', 499, 1, 'WishCare · Scalp & hair fall care'],
  ['Personal Care', 'Mamaearth Onion Shampoo', '400 ml', 599, 1, 'Mamaearth · Large pump bottle'],
  ['Personal Care', 'Colgate Strong Teeth Mini', '100g', 55, 1, 'Colgate · Everyday cavity protection'],
  ['Personal Care', 'Pepsodent / Close-Up Small', '100g', 60, 1, 'HUL · Daily germ & fresh breath'],
  ['Personal Care', 'Dabur Red / Meswak', '100g', 65, 1, 'Dabur · Ayurvedic dental care'],
  ['Personal Care', 'Patanjali Dant Kanti', '200g', 105, 1, 'Patanjali · Herbal family pack'],
  ['Personal Care', 'Dabur Red Gel (Pack of 2)', '2 × 150g', 134, 1, 'Dabur · Twin value pack'],
  ['Personal Care', 'Colgate Whitening Mini', '25g', 137, 1, 'Colgate · Travel whitening paste'],
  ['Personal Care', 'Colgate Herbal', '200g', 140, 1, 'Colgate · Natural calcium & herbs'],
  ['Personal Care', 'Close-Up Ever Fresh', '300g', 185, 1, 'Close-Up · Red hot fresh gel'],
  ['Personal Care', 'Pepsodent Germicheck', '300g', 185, 1, 'Pepsodent · 12-hour germ protection'],
  ['Personal Care', 'Colgate Strong Teeth Family', '500g', 210, 1, 'Colgate · Large family pack'],
  ['Personal Care', 'Sensodyne Fresh Mint / Rapid Relief', '100g', 215, 1, 'Sensodyne · Sensitivity relief'],
  ['Personal Care', 'Colgate Visible White O2', '100g', 265, 1, 'Colgate · Active oxygen whitening'],
  ['Personal Care', 'Colgate Bulk Value Pack', '800g', 280, 1, 'Colgate · Saver family pack'],
  ['Household Essentials', 'Rin Detergent Bar', '130g', 10, 1, 'Rin · Everyday fabric bar'],
  ['Household Essentials', 'Nirma Yellow Detergent', '500g', 25, 1, 'Nirma · Economy wash powder'],
  ['Household Essentials', 'Sunlight Bar', '150g', 30, 1, 'Sunlight · Gentle colour-care bar'],
  ['Household Essentials', 'Nirma Active Powder', '1 kg', 48, 1, 'Nirma · Budget washing powder'],
  ['Household Essentials', 'Rin Bright / Advanced', '500g', 52, 1, 'Rin · Bright clean powder'],
  ['Household Essentials', 'Ghadi Detergent Powder', '1 kg', 81, 1, 'Ghadi · Value everyday powder'],
  ['Household Essentials', 'Wheel Active 2-in-1 Blue', '1 kg', 84, 1, 'Wheel · Lemon & jasmine freshness'],
  ['Household Essentials', 'Tide Naturals Lemon & Chandan', '1 kg', 99, 1, 'Tide · Gentle everyday powder'],
  ['Household Essentials', 'Rin Bright / Advanced', '1 kg', 100, 1, 'Rin · Value 1kg pouch'],
  ['Household Essentials', 'Sunlight Colour Care', '1 kg', 112, 1, 'Sunlight · Protects fabric colour'],
  ['Household Essentials', 'Rin Matic Top Load Liquid', '850 ml', 112, 1, 'Rin · Machine wash liquid pouch'],
  ['Household Essentials', 'Rin Refresh Lemon & Rose', '1 kg', 116, 1, 'Rin · Fresh scent powder'],
  ['Household Essentials', 'Tide Plus Double Power', '970g', 123, 1, 'Tide · Deep clean stain removal'],
  ['Household Essentials', 'Vim Lemon Dishwash Gel', '500 ml', 125, 1, 'Vim · Grease-cutting liquid gel'],
  ['Household Essentials', 'Nirma Yellow Powder', '2 kg', 128, 1, 'Nirma · Economy 2kg pack'],
  ['Household Essentials', 'Surf Excel Easy Wash', '1 kg', 128, 1, 'Surf Excel · Everyday stain remover'],
  ['Household Essentials', 'Henko Stain Care', '1 kg', 140, 1, 'Henko · Nano-fibre stain care'],
  ['Household Essentials', 'Tide Power Gel Liquid', '1 kg', 159, 1, 'Tide · Concentrated liquid wash'],
  ['Household Essentials', 'Ariel Perfect Wash', '1 kg', 168, 1, 'Ariel · Tough stain removal'],
  ['Household Essentials', 'Surf Excel Quick Wash', '1 kg', 216, 1, 'Surf Excel · Fast hand-wash formula'],
  ['Household Essentials', 'Surf Excel Matic Top Load Liquid', '1 L', 228, 1, 'Surf Excel · Top load liquid'],
  ['Household Essentials', 'Tide Naturals Family Pack', '3 kg', 235, 1, 'Tide · Value 3kg bag'],
  ['Household Essentials', 'Rin Matic Top Load Liquid', '2 kg', 241, 1, 'Rin · Refill family pouch'],
  ['Household Essentials', 'Surf Excel Matic Front Load Powder', '1 kg', 253, 1, 'Surf Excel · Low-foam front load'],
  ['Household Essentials', 'Surf Excel Matic Top Load Powder', '1 kg', 260, 1, 'Surf Excel · Top load machine'],
  ['Household Essentials', 'Henko Matic Top Load Powder', '1 kg', 270, 1, 'Henko · Machine care powder'],
  ['Household Essentials', 'Godrej Fab Liquid Pouch', '2 kg', 272, 1, 'Godrej · Smart value liquid'],
  ['Household Essentials', 'Ariel Matic Top Load Powder', '1 kg', 290, 1, 'Ariel · Top load machine'],
  ['Household Essentials', 'Sunlight Colour Care', '3 kg', 300, 1, 'Sunlight · Family 3kg pack'],
  ['Household Essentials', 'Henko Matic Front Load Powder', '1 kg', 300, 1, 'Henko · Front load formula'],
  ['Household Essentials', 'Ariel Matic Front Load Powder', '1 kg', 315, 1, 'Ariel · Front load machine'],
  ['Household Essentials', 'Surf Excel Matic Top Load Liquid', '2 kg', 364, 1, 'Surf Excel · Large refill pouch'],
  ['Household Essentials', 'Tide Power Gel Liquid', '3.2 kg', 372, 1, 'Tide · Mega refill pouch'],
  ['Household Essentials', 'Surf Excel Matic Front Load Liquid', '2 kg', 411, 1, 'Surf Excel · Front load refill'],
  ['Household Essentials', 'Tide Matic Pods', '357g', 499, 1, 'Tide · Convenient wash pods'],
  ['Household Essentials', 'Ariel Perfect Wash Family', '5 kg', 699, 1, 'Ariel · Large 5kg bucket/bag'],
  ['Household Essentials', 'Surf Excel Matic Top Load Liquid', '4 kg', 738, 1, 'Surf Excel · Mega 4kg refill'],
  ['Household Essentials', 'Surf Excel Matic Front Load Liquid', '4 kg', 791, 1, 'Surf Excel · Mega 4kg refill'],
  ['Household Essentials', 'Ariel Matic Top Load Powder', '4 kg', 1111, 1, 'Ariel · Large 4kg pack'],
  ['Household Essentials', 'Surf Excel Matic Top Load Powder', '6 kg', 1177, 1, 'Surf Excel · Jumbo 6kg bag'],
  ['Household Essentials', 'Ariel Matic Front Load Powder', '4 kg', 1237, 1, 'Ariel · Large 4kg pack'],
  ['Household Essentials', 'Surf Excel Matic Front Load Powder', '6 kg', 1297, 1, 'Surf Excel · Jumbo 6kg bag'],
  ['Health & Wellness', 'Dettol Antiseptic Liquid', '250ml', 145, 1, 'Dettol · First aid & surface antiseptic'],
  ['Health & Wellness', 'Savlon Antiseptic Liquid', '250ml', 135, 1, 'Savlon · Gentle germ protection liquid'],
  ['Health & Wellness', 'Band-Aid Washproof Strips', '20 pcs', 50, 1, 'Band-Aid · Waterproof adhesive bandages'],
  ['Health & Wellness', 'Vicks VapoRub', '50g', 165, 1, 'Vicks · Relief from cold, cough & blocked nose'],
  ['Health & Wellness', 'Eno Fruit Salt (Lemon)', '6 sachets', 54, 1, 'Eno · Fast acidity relief'],
  ['Health & Wellness', 'Electral ORS Powder', '21.8g', 22, 1, 'Electral · Oral rehydration salts'],
  ['Health & Wellness', 'Whisper Ultra Clean Pads', '7 pcs', 95, 1, 'Whisper · XL+ sanitary pads'],
  ['Health & Wellness', 'Stayfree Secure XL Pads', '6 pcs', 45, 1, 'Stayfree · Cottony soft dry cover']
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
        cost_price REAL NOT NULL DEFAULT 0,
        in_stock INTEGER NOT NULL DEFAULT 1,
        description TEXT DEFAULT '',
        image_url TEXT DEFAULT '',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Safe migrations for existing store.db
    db.run(`ALTER TABLE products ADD COLUMN image_url TEXT DEFAULT ''`, () => {});
    db.run(`ALTER TABLE products ADD COLUMN cost_price REAL NOT NULL DEFAULT 0`, () => {});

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
        assigned_staff TEXT DEFAULT '',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`ALTER TABLE orders ADD COLUMN assigned_staff TEXT DEFAULT ''`, () => {});

    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS staff (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        phone TEXT DEFAULT '',
        salary REAL NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'Active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'General',
        amount REAL NOT NULL,
        expense_date TEXT NOT NULL,
        notes TEXT DEFAULT '',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run("UPDATE products SET image_url = '' WHERE image_url LIKE '%openfoodfacts.org%'");
    db.get('SELECT COUNT(*) AS count FROM products', (err, row) => {
      if (err) return console.error(err.message);
      if (row.count === 0) {
        const stmt = db.prepare(`
          INSERT INTO products (category, name, unit, price, cost_price, in_stock, description, image_url)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        seedProducts.forEach((item) => {
          const imgUrl = item[6] || imageMap[item[1]] || '';
          const estCost = Math.round(item[3] * 0.82 * 100) / 100; // Default 18% margin estimate
          stmt.run([item[0], item[1], item[2], item[3], estCost, item[4], item[5], imgUrl]);
        });
        stmt.finalize();
        console.log('Seeded ' + seedProducts.length + ' products.');
      }
    });
  });
}

module.exports = { db, initDb };
