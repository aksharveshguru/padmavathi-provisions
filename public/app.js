const THEME_META = {
  'All': {
    pill: 'Heritage Forest · All Essentials',
    title: 'Everyday provisions, thoughtfully stocked.',
    desc: 'Fresh local produce, pure dairy, handpicked spices, and pantry staples from our neighborhood store to your kitchen.'
  },
  'Fresh Produce': {
    pill: 'Garden Green · Farm Fresh',
    title: 'Crisp produce, picked for today.',
    desc: 'Seasonal vegetables, leafy greens, and sweet Karnataka bananas replenished every morning.'
  },
  'Dry Fruits & Spices': {
    pill: 'Warm Amber · Pantry Gold',
    title: 'Bold spices and whole dry fruits.',
    desc: 'Aromatic Byadagi chilli, bold cardamom, raw almonds, and crunchy W320 cashews.'
  },
  'Bakery & Snacks': {
    pill: 'Toasted Cream · Evening Tea',
    title: 'Warm bakes and crisp snacks.',
    desc: 'Multigrain loaves, homestyle butter chakli, ragi biscuits, and roasted makhana.'
  },
  'Dairy & Beverages': {
    pill: 'Cool Slate · Morning Rituals',
    title: 'Pure dairy and filter coffee.',
    desc: 'Fresh curd, aromatic cow ghee, milk packs, and Chikmagalur 80:20 coffee.'
  },
  'Pantry Staples': {
    pill: 'Warm Stone · Kitchen Core',
    title: 'Dependable staples for daily cooking.',
    desc: 'Aged Sona Masoori rice, atta, dal, cooking oils, and everyday home essentials.'
  },
  'Personal Care': {
    pill: 'Soft Linen · Bath & Daily Care',
    title: 'Soaps, shampoos, and oral care.',
    desc: 'Every trusted family brand from ₹25 starter bars to large value packs.'
  },
  'Household Essentials': {
    pill: 'Crisp Slate · Home Care',
    title: 'Detergents and daily cleaners.',
    desc: 'Hand-wash powders, Matic liquids, bars, and dishwash gels for spotless homes.'
  },
  'Health & Wellness': {
    pill: 'Calm Teal · OTC Essentials',
    title: 'Everyday health and first-aid care.',
    desc: 'Antiseptics, bandages, cold relief, ORS, and hygiene essentials delivered with your groceries.'
  }
};

let allProducts = [];
let activeCategory = 'All';
let cart = {};
let whatsappNumber = '919876543210';

const productGrid = document.getElementById('productGrid');
const itemCountText = document.getElementById('itemCountText');
const searchInput = document.getElementById('searchInput');
const cartCountEl = document.getElementById('cartCount');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const deliveryNoteEl = document.getElementById('deliveryNote');
const deliveryFillEl = document.getElementById('deliveryFill');
const openCheckoutBtn = document.getElementById('openCheckoutBtn');

async function init() {
  document.getElementById('year').textContent = new Date().getFullYear();
  try {
    const [prodRes, cfgRes] = await Promise.all([
      fetch('/api/products'),
      fetch('/api/config')
    ]);
    allProducts = await prodRes.json();
    const cfg = await cfgRes.json();
    if (cfg.whatsappNumber) whatsappNumber = cfg.whatsappNumber;
  } catch (err) {
    itemCountText.textContent = 'Could not load store catalog. Is the server running?';
    return;
  }
  renderProducts();
  updateCartUI();
}

function setTheme(category) {
  activeCategory = category;
  document.documentElement.setAttribute('data-theme', category);
  const meta = THEME_META[category] || THEME_META['All'];
  document.getElementById('moodPill').textContent = meta.pill;
  document.getElementById('heroTitle').textContent = meta.title;
  document.getElementById('heroDesc').textContent = meta.desc;
  document.querySelectorAll('.tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.category === category);
  });
  renderProducts();
}

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = allProducts.filter((p) => {
    const matchCat = activeCategory === 'All' || p.category === activeCategory;
    const matchText = !query || p.name.toLowerCase().includes(query) || (p.description || '').toLowerCase().includes(query);
    return matchCat && matchText;
  });

  itemCountText.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? 'item' : 'items'}`;
  if (filtered.length === 0) {
    productGrid.innerHTML = '<div style="padding:32px;color:#5A625E;">No matching products found.</div>';
    return;
  }

  productGrid.innerHTML = filtered.map((p) => {
    const qty = cart[p.id] || 0;
    const outOfStock = !p.in_stock;
    let actionHtml = `<button class="add-btn" onclick="changeQty(${p.id}, 1)">Add</button>`;
    if (outOfStock) {
      actionHtml = `<button class="add-btn" disabled>Out of Stock</button>`;
    } else if (qty > 0) {
      actionHtml = `
        <div class="stepper">
          <button onclick="changeQty(${p.id}, -1)">−</button>
          <span>${qty}</span>
          <button onclick="changeQty(${p.id}, 1)">+</button>
        </div>`;
    }

    return `
      <article class="product-card">
        <div>
          <div class="card-cat">${p.category}</div>
          <h3 class="card-name">${p.name}</h3>
          <p class="card-desc">${p.description || ''}</p>
        </div>
        <div class="card-footer">
          <div class="price-wrap">
            <span class="card-price">₹${p.price}</span>
            <span class="card-unit">${p.unit}</span>
          </div>
          ${actionHtml}
        </div>
      </article>
    `;
  }).join('');
}

window.changeQty = function (id, delta) {
  const next = (cart[id] || 0) + delta;
  if (next <= 0) delete cart[id];
  else cart[id] = next;
  renderProducts();
  updateCartUI();
};

function updateCartUI() {
  const entries = Object.entries(cart).map(([id, qty]) => {
    const product = allProducts.find((p) => p.id === Number(id));
    return product ? { ...product, qty } : null;
  }).filter(Boolean);

  const count = entries.reduce((sum, i) => sum + i.qty, 0);
  const total = entries.reduce((sum, i) => sum + i.price * i.qty, 0);

  cartCountEl.textContent = count;
  cartTotalEl.textContent = `₹${total}`;
  openCheckoutBtn.disabled = count === 0;

  const pct = Math.min(100, Math.round((total / 499) * 100));
  deliveryFillEl.style.width = `${pct}%`;
  deliveryNoteEl.textContent = total >= 499
    ? 'Free local delivery unlocked'
    : `Add ₹${499 - total} more for free local delivery`;

  if (entries.length === 0) {
    cartItemsEl.innerHTML = '<p class="empty-cart">Your basket is empty.</p>';
    return;
  }

  cartItemsEl.innerHTML = entries.map((item) => `
    <div class="cart-row">
      <div>
        <div class="cart-row-title">${item.name}</div>
        <div class="cart-row-sub">₹${item.price} · ${item.unit}</div>
      </div>
      <div class="stepper">
        <button onclick="changeQty(${item.id}, -1)">−</button>
        <span>${item.qty}</span>
        <button onclick="changeQty(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join('');
}

// Drawer & Modal Controls
const cartDrawer = document.getElementById('cartDrawer');
const cartBackdrop = document.getElementById('cartBackdrop');
const checkoutModal = document.getElementById('checkoutModal');

function toggleCart(open) {
  cartDrawer.classList.toggle('open', open);
  cartBackdrop.classList.toggle('open', open);
}
document.getElementById('openCartBtn').addEventListener('click', () => toggleCart(true));
document.getElementById('closeCartBtn').addEventListener('click', () => toggleCart(false));
cartBackdrop.addEventListener('click', () => toggleCart(false));

openCheckoutBtn.addEventListener('click', () => {
  toggleCart(false);
  document.getElementById('checkoutForm').hidden = false;
  document.getElementById('orderConfirmation').hidden = true;
  checkoutModal.classList.add('open');
});
document.getElementById('closeCheckoutBtn').addEventListener('click', () => {
  checkoutModal.classList.remove('open');
});
document.getElementById('fulfillmentType').addEventListener('change', (e) => {
  document.getElementById('addressWrap').style.display = e.target.value === 'Delivery' ? 'flex' : 'none';
});

document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const submitBtn = document.getElementById('submitOrderBtn');
  submitBtn.disabled = true;

  const items = Object.entries(cart).map(([id, qty]) => {
    const p = allProducts.find((item) => item.id === Number(id));
    return { id: p.id, name: p.name, unit: p.unit, price: p.price, qty };
  });

  const payload = {
    customer_name: document.getElementById('custName').value.trim(),
    phone: document.getElementById('custPhone').value.trim(),
    fulfillment_type: document.getElementById('fulfillmentType').value,
    address: document.getElementById('custAddress').value.trim(),
    items
  };

  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Order failed');

    const lines = [
      `*New Order #${data.orderId} — Padmavathi Provisions*`,
      `Name: ${payload.customer_name}`,
      `Phone: ${payload.phone}`,
      `Type: ${payload.fulfillment_type}`,
      payload.address ? `Address: ${payload.address}` : '',
      '',
      ...items.map((i) => `• ${i.name} (${i.unit}) × ${i.qty} = ₹${i.price * i.qty}`),
      '',
      `*Total: ₹${data.totalAmount}*`
    ].filter(Boolean).join('\n');

    const waUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(lines)}`;

    cart = {};
    renderProducts();
    updateCartUI();

    document.getElementById('checkoutForm').hidden = true;
    const conf = document.getElementById('orderConfirmation');
    conf.hidden = false;
    conf.innerHTML = `
      <h3>Order #${data.orderId} Saved</h3>
      <p style="font-size:13px;color:#5A625E;">Tap below to send your order summary to the store on WhatsApp.</p>
      <a href="${waUrl}" target="_blank" rel="noopener" class="primary-btn">Send on WhatsApp</a>
    `;
  } catch (err) {
    alert(err.message);
  } finally {
    submitBtn.disabled = false;
  }
});

// Category tabs, Search & Scroll Progress
document.getElementById('categoryTabs').addEventListener('click', (e) => {
  if (e.target.classList.contains('tab')) setTheme(e.target.dataset.category);
});
searchInput.addEventListener('input', renderProducts);
window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
  document.getElementById('scrollProgress').style.width = `${pct}%`;
});

init();
