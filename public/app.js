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
let prevTotal = 0;
let authMode = 'login';
let currentUser = null;

// Cached geometry for 60fps S-Wave scrolling
let shelfCards = [];
let cardCenters = [];
let lastActiveIdx = -1;
let waveRafPending = false;

const shelfViewport = document.getElementById('shelfViewport');
const productGrid = document.getElementById('productGrid');
const shelfThumb = document.getElementById('shelfThumb');
const itemCountText = document.getElementById('itemCountText');
const searchInput = document.getElementById('searchInput');
const cartCountEl = document.getElementById('cartCount');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const deliveryMeterEl = document.getElementById('deliveryMeter');
const deliveryNoteEl = document.getElementById('deliveryNote');
const deliveryFillEl = document.getElementById('deliveryFill');
const openCheckoutBtn = document.getElementById('openCheckoutBtn');

/* ========================
1. 3D VAULT SPLASH & AUTH
   ======================== */
function runVaultSplash() {
  const overlay = document.getElementById('vaultOverlay');
  const loader = document.getElementById('vaultLoader');
  const loginStage = document.getElementById('loginStage');
  const pctEl = document.getElementById('vaultPct');
  const fillEl = document.getElementById('vaultBarFill');

  const saved = localStorage.getItem('pp_user');
  if (saved) {
    try { currentUser = JSON.parse(saved); applyUser(); } catch (_) {}
  }

  let pct = 0;
  const timer = setInterval(() => {
    pct = Math.min(100, pct + Math.floor(Math.random() * 14 + 8));
    pctEl.textContent = `${pct}%`;
    fillEl.style.width = `${pct}%`;
    if (pct >= 100) {
      clearInterval(timer);
      loader.classList.add('fade-out');
      setTimeout(() => {
        if (currentUser) {
          openVaultDoors(overlay);
        } else {
          loginStage.hidden = false;
        }
      }, 320);
    }
  }, 90);
}

function openVaultDoors(overlay) {
  overlay.classList.add('doors-open');
  setTimeout(() => overlay.classList.add('hidden'), 850);
}

function applyUser() {
  if (!currentUser) return;
  const greet = document.getElementById('userGreeting');
  greet.textContent = `Hi, ${currentUser.name.split(' ')[0]}`;
  greet.hidden = false;
  document.getElementById('custName').value = currentUser.name;
  document.getElementById('custPhone').value = currentUser.phone;
}

const loginCard = document.getElementById('loginCard');
loginCard.addEventListener('mousemove', (e) => {
  const r = loginCard.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  loginCard.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 12}deg)`;
});
loginCard.addEventListener('mouseleave', () => {
  loginCard.style.transform = 'rotateY(0deg) rotateX(0deg)';
});

document.querySelectorAll('.auth-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    authMode = btn.dataset.mode;
    document.querySelectorAll('.auth-tab').forEach((b) => b.classList.toggle('active', b === btn));
    document.getElementById('authNameWrap').hidden = authMode === 'login';
    document.getElementById('authSubmitBtn').textContent = authMode === 'login' ? 'Sign In' : 'Create Account';
    document.getElementById('authError').textContent = '';
  });
});

document.getElementById('authForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = document.getElementById('authError');
  errEl.textContent = '';
  const body = {
    phone: document.getElementById('authPhone').value.trim(),
    password: document.getElementById('authPassword').value
  };
  if (authMode === 'register') body.name = document.getElementById('authName').value.trim();

  try {
    const res = await fetch(authMode === 'login' ? '/api/auth/login' : '/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Authentication failed');
    currentUser = data.user;
    localStorage.setItem('pp_user', JSON.stringify(currentUser));
    applyUser();
    document.getElementById('loginStage').hidden = true;
    openVaultDoors(document.getElementById('vaultOverlay'));
  } catch (err) {
    errEl.textContent = err.message;
  }
});

document.getElementById('guestBtn').addEventListener('click', () => {
  document.getElementById('loginStage').hidden = true;
  openVaultDoors(document.getElementById('vaultOverlay'));
});

/* ========================
2. CATALOG & 60FPS S-WAVE
   ======================== */
async function init() {
  document.getElementById('year').textContent = new Date().getFullYear();
  runVaultSplash();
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
  shelfViewport.scrollLeft = 0;
  renderProducts();
}

function cacheShelfGeometry() {
  shelfCards = Array.from(productGrid.querySelectorAll('.product-card'));
  cardCenters = shelfCards.map((c) => c.offsetLeft + c.offsetWidth * 0.5);
  lastActiveIdx = -1;
}

function getInitials(name) {
  return String(name || 'P')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();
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
    shelfCards = [];
    cardCenters = [];
    return;
  }

  productGrid.innerHTML = filtered.map((p) => {
    const qty = cart[p.id] || 0;
    const outOfStock = !p.in_stock;
    let actionHtml = `<button class="add-btn" onclick="event.stopPropagation(); changeQty(${p.id}, 1, this)">+ Add</button>`;
    if (outOfStock) {
      actionHtml = `<button class="add-btn" disabled>Out of Stock</button>`;
    } else if (qty > 0) {
      actionHtml = `
        <div class="stepper" onclick="event.stopPropagation()">
          <button onclick="changeQty(${p.id}, -1, this)">−</button>
          <span>${qty}</span>
          <button onclick="changeQty(${p.id}, 1, this)">+</button>
        </div>`;
    }

    const safeUrl = (p.image_url || '').trim();
    const mediaHtml = safeUrl
      ? `<div class="card-img-wrap">
           <img src="${safeUrl}" alt="${p.name}" class="card-img" loading="lazy"
                onerror="this.parentElement.classList.add('img-fallback'); this.remove();" />
           <span class="card-img-monogram">${getInitials(p.name)}</span>
         </div>`
      : `<div class="card-img-wrap img-fallback">
           <span class="card-img-monogram">${getInitials(p.name)}</span>
         </div>`;

    return `
      <article class="product-card" data-id="${p.id}" onclick="openProductDetail(${p.id})">
        <div>
          ${mediaHtml}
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

  cacheShelfGeometry();
  scheduleSWave();
}

function scheduleSWave() {
  if (waveRafPending) return;
  waveRafPending = true;
  requestAnimationFrame(updateSWave);
}

function updateSWave() {
  waveRafPending = false;
  if (shelfCards.length === 0) return;

  const vpWidth = shelfViewport.clientWidth;
  const scrollLeft = shelfViewport.scrollLeft;
  const vpCenter = scrollLeft + vpWidth * 0.5;
  const half = Math.max(1, vpWidth * 0.5);

  let closestIdx = 0;
  let minDist = Infinity;

  for (let i = 0; i < shelfCards.length; i++) {
    const rawDist = cardCenters[i] - vpCenter;
    const absRaw = Math.abs(rawDist);
    if (absRaw > vpWidth * 1.15) continue;

    const dist = rawDist / half;
    const abs = Math.abs(dist);
    const waveY = Math.sin(dist * 2.04) * 28;
    const rotY = Math.max(-20, Math.min(20, -dist * 16));
    const popZ = Math.max(0, 1 - abs) * 58;
    const scale = 0.93 + Math.max(0, 1 - abs) * 0.12;

    const card = shelfCards[i];
    card.style.transform = `translate3d(0, ${waveY.toFixed(1)}px, ${popZ.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
    card.style.opacity = Math.max(0.5, 1 - abs * 0.42).toFixed(2);

    if (abs < minDist) {
      minDist = abs;
      closestIdx = i;
    }
  }

  if (closestIdx !== lastActiveIdx) {
    if (lastActiveIdx >= 0 && shelfCards[lastActiveIdx]) {
      shelfCards[lastActiveIdx].classList.remove('active-drawer');
    }
    shelfCards[closestIdx].classList.add('active-drawer');
    lastActiveIdx = closestIdx;
  }

  const maxScroll = Math.max(1, shelfViewport.scrollWidth - vpWidth);
  const pct = (scrollLeft / maxScroll) * 86;
  shelfThumb.style.transform = `translateX(${pct}%)`;
}

window.centerDrawer = function (card) {
  const targetLeft = card.offsetLeft - (shelfViewport.clientWidth * 0.5) + (card.offsetWidth * 0.5);
  shelfViewport.scrollTo({ left: targetLeft, behavior: 'smooth' });
};

shelfViewport.addEventListener('scroll', scheduleSWave, { passive: true });
shelfViewport.addEventListener('wheel', (e) => {
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    e.preventDefault();
    shelfViewport.scrollLeft += e.deltaY * 1.1;
  }
}, { passive: false });

// Smooth click-and-drag support on desktop (prevents accidental opens while scrolling)
let isDown = false;
let hasDragged = false;
let dragStartX = 0;
let dragStartScroll = 0;

shelfViewport.addEventListener('mousedown', (e) => {
  if (e.target.closest('button')) return;
  isDown = true;
  hasDragged = false;
  dragStartX = e.pageX;
  dragStartScroll = shelfViewport.scrollLeft;
  shelfViewport.classList.add('dragging');
});
window.addEventListener('mouseup', () => {
  isDown = false;
  shelfViewport.classList.remove('dragging');
  setTimeout(() => { hasDragged = false; }, 60);
});
shelfViewport.addEventListener('mousemove', (e) => {
  if (!isDown) return;
  const diff = e.pageX - dragStartX;
  if (Math.abs(diff) > 6) hasDragged = true;
  shelfViewport.scrollLeft = dragStartScroll - diff * 1.2;
});

document.getElementById('shelfPrevBtn').addEventListener('click', () => {
  shelfViewport.scrollBy({ left: -290, behavior: 'smooth' });
});
document.getElementById('shelfNextBtn').addEventListener('click', () => {
  shelfViewport.scrollBy({ left: 290, behavior: 'smooth' });
});
window.addEventListener('resize', () => {
  cacheShelfGeometry();
  scheduleSWave();
});

/* ========================
3. CART + PARABOLA + BLAST
   ======================== */
function flyToCart(originEl) {
  if (!originEl) return;
  const start = originEl.getBoundingClientRect();
  const target = document.getElementById('openCartBtn').getBoundingClientRect();
  const dot = document.createElement('div');
  dot.className = 'fly-dot';
  dot.textContent = '+1';
  dot.style.left = `${start.left}px`;
  dot.style.top = `${start.top}px`;
  document.body.appendChild(dot);

  const dx = target.left + target.width / 2 - start.left;
  const dy = target.top + target.height / 2 - start.top;
  const anim = dot.animate([
    { transform: 'translate(0, 0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 90}px) scale(1.15)`, opacity: 0.95 },
    { transform: `translate(${dx}px, ${dy}px) scale(0.4)`, opacity: 0.2 }
  ], { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  anim.onfinish = () => {
    dot.remove();
    const btn = document.getElementById('openCartBtn');
    btn.classList.add('bump');
    setTimeout(() => btn.classList.remove('bump'), 220);
  };
}

function triggerDeliveryBlast() {
  const canvas = document.getElementById('blastCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ['#1B3B2B', '#B8924A', '#F7F3EB', '#2F6F4E', '#D9B66C'];
  const parts = Array.from({ length: 90 }, () => ({
    x: canvas.width * 0.85,
    y: canvas.height * 0.12,
    vx: (Math.random() - 0.65) * 14,
    vy: Math.random() * -8 - 2,
    size: Math.random() * 7 + 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * Math.PI,
    life: 1
  }));

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    parts.forEach((p) => {
      if (p.life <= 0) return;
      alive = true;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32;
      p.rot += 0.14;
      p.life -= 0.014;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    });
    if (alive) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(frame);
}

window.changeQty = function (id, delta, originEl) {
  const next = (cart[id] || 0) + delta;
  if (next <= 0) delete cart[id];
  else cart[id] = next;
  if (delta > 0) flyToCart(originEl);
  const keepScroll = shelfViewport.scrollLeft;
  renderProducts();
  shelfViewport.scrollLeft = keepScroll;
  scheduleSWave();
  updateCartUI();
};

function updateCartUI() {
  const entries = Object.entries(cart).map(([id, qty]) => {
    const product = allProducts.find((p) => p.id === Number(id));
    return product ? { ...product, qty } : null;
  }).filter(Boolean);

  const count = entries.reduce((sum, i) => sum + i.qty, 0);
  const total = entries.reduce((sum, i) => sum + i.price * i.qty, 0);

  if (prevTotal < 499 && total >= 499) triggerDeliveryBlast();
  prevTotal = total;

  cartCountEl.textContent = count;
  cartTotalEl.textContent = `₹${total}`;
  openCheckoutBtn.disabled = count === 0;

  const pct = Math.min(100, Math.round((total / 499) * 100));
  deliveryFillEl.style.width = `${pct}%`;
  deliveryMeterEl.classList.toggle('unlocked', total >= 499);
  deliveryNoteEl.textContent = total >= 499
    ? 'Free local delivery unlocked!'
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

/* ========================
4. SNAP-TO-CART SCANNER
   ======================== */
const scanModal = document.getElementById('scanModal');
const scanResultsEl = document.getElementById('scanResults');
const scanFooter = document.getElementById('scanFooter');

document.getElementById('openScanBtn').addEventListener('click', () => scanModal.classList.add('open'));
document.getElementById('closeScanBtn').addEventListener('click', () => scanModal.classList.remove('open'));
document.getElementById('scanFileInput').addEventListener('change', (e) => {
  const f = e.target.files[0];
  document.getElementById('scanFileName').textContent = f ? `Selected: ${f.name}` : 'Camera or gallery image (optional demo)';
});
document.getElementById('fillDemoListBtn').addEventListener('click', () => {
  document.getElementById('scanLinesInput').value = 'mysore sandal soap 2\nsunflower oil 1\ntoor dal 1\ncolgate 1';
});

document.getElementById('matchListBtn').addEventListener('click', async () => {
  const lines = document.getElementById('scanLinesInput').value
    .split('\n').map((s) => s.trim()).filter(Boolean);
  if (lines.length === 0) return;

  scanResultsEl.innerHTML = '<p style="font-size:12px;color:#5A625E;">Matching against store catalog...</p>';
  try {
    const res = await fetch('/api/scan-list', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lines })
    });
    const data = await res.json();
    const rows = data.results || [];
    if (rows.length === 0) { scanFooter.hidden = true; return; }

    scanResultsEl.innerHTML = rows.map((r, idx) => {
      if (!r.options || r.options.length === 0) {
        return `<div class="scan-row"><span>—</span><div><strong>${r.raw}</strong><br><small>No close match found</small></div><span></span></div>`;
      }
      const opts = r.options.map((o) => `<option value="${o.id}">${o.name} (${o.unit}) — ₹${o.price}</option>`).join('');
      return `
        <div class="scan-row">
          <input type="checkbox" class="scan-check" data-idx="${idx}" checked />
          <div>
            <strong>${r.raw}</strong>
            <select class="scan-select" data-idx="${idx}">${opts}</select>
          </div>
          <input type="number" class="scan-qty" data-idx="${idx}" min="1" value="${r.qty}" />
        </div>
      `;
    }).join('');
    scanFooter.hidden = false;
  } catch (err) {
    scanResultsEl.innerHTML = '<p style="font-size:12px;color:#9b2c2c;">Could not match list right now.</p>';
  }
});

document.getElementById('addAllScannedBtn').addEventListener('click', () => {
  document.querySelectorAll('.scan-check:checked').forEach((chk) => {
    const idx = chk.dataset.idx;
    const sel = document.querySelector(`.scan-select[data-idx="${idx}"]`);
    const qtyEl = document.querySelector(`.scan-qty[data-idx="${idx}"]`);
    if (sel) {
      const id = Number(sel.value);
      const qty = Math.max(1, Number(qtyEl.value) || 1);
      cart[id] = (cart[id] || 0) + qty;
    }
  });
  scanModal.classList.remove('open');
  renderProducts();
  updateCartUI();
  toggleCart(true);
});

/* ========================
5. DRAWER & CHECKOUT
   ======================== */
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
document.getElementById('closeCheckoutBtn').addEventListener('click', () => checkoutModal.classList.remove('open'));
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
      <div class="wax-stamp">CONFIRMED</div>
      <h3>Order #${data.orderId} Sent to Store</h3>
      <p style="font-size:13px;color:#5A625E;">Your order is now live in the Admin Portal for packing &amp; delivery. You can also send a copy via WhatsApp below.</p>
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
}, { passive: true });

/* ========================
6. PRODUCT DETAIL MODAL (PDP)
   ======================== */
const pdpModal = document.getElementById('productDetailModal');
let activePdpProduct = null;
let pdpQty = 1;

window.openProductDetail = function (id) {
  if (hasDragged) return; // Ignore click if the user was dragging the shelf
  const p = allProducts.find((item) => item.id === Number(id));
  if (!p) return;

  // Smoothly pull the clicked card forward in the curved shelf
  const cardEl = productGrid.querySelector(`.product-card[data-id="${id}"]`);
  if (cardEl && typeof window.centerDrawer === 'function') {
    window.centerDrawer(cardEl);
  }

  activePdpProduct = p;
  pdpQty = 1;

  document.getElementById('pdpCategory').textContent = p.category;
  document.getElementById('pdpName').textContent = p.name;
  document.getElementById('pdpDesc').textContent = p.description || 'Quality everyday essential stocked fresh at Padmavathi Provisions.';
  document.getElementById('pdpPrice').textContent = `₹${p.price}`;
  document.getElementById('pdpUnit').textContent = p.unit;
  document.getElementById('pdpQtyVal').textContent = pdpQty;

  const badge = document.getElementById('pdpStockBadge');
  badge.textContent = p.in_stock ? 'In Stock' : 'Out of Stock';
  badge.classList.toggle('out', !p.in_stock);

  document.getElementById('pdpAddBtn').disabled = !p.in_stock;
  document.getElementById('pdpBuyNowBtn').disabled = !p.in_stock;

  const imgWrap = document.getElementById('pdpImgWrap');
  const img = document.getElementById('pdpImg');
  document.getElementById('pdpMonogram').textContent = getInitials(p.name);
  const safeUrl = (p.image_url || '').trim();
  if (safeUrl) {
    imgWrap.classList.remove('img-fallback');
    img.src = safeUrl;
    img.alt = p.name;
    img.onerror = () => imgWrap.classList.add('img-fallback');
  } else {
    img.removeAttribute('src');
    imgWrap.classList.add('img-fallback');
  }

  const helpMsg = `Hi Padmavathi Provisions, I have a question about *${p.name}* (${p.unit} — ₹${p.price}).`;
  document.getElementById('pdpWhatsappHelp').href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(helpMsg)}`;

  const recs = allProducts
    .filter((item) => item.category === p.category && item.id !== p.id)
    .slice(0, 4);
  document.getElementById('pdpRecsGrid').innerHTML = recs.map((r) => `
    <div class="pdp-rec-card" onclick="openProductDetail(${r.id})">
      <div class="pdp-rec-name">${r.name}</div>
      <div class="pdp-rec-price">₹${r.price} <span style="font-weight:400;color:#5A625E;font-size:11px;">· ${r.unit}</span></div>
    </div>
  `).join('');

  pdpModal.classList.add('open');
  pdpModal.setAttribute('aria-hidden', 'false');
};

document.getElementById('closePdpBtn').addEventListener('click', () => {
  pdpModal.classList.remove('open');
  pdpModal.setAttribute('aria-hidden', 'true');
});
pdpModal.addEventListener('click', (e) => {
  if (e.target === pdpModal) {
    pdpModal.classList.remove('open');
    pdpModal.setAttribute('aria-hidden', 'true');
  }
});

document.getElementById('pdpQtyMinus').addEventListener('click', () => {
  if (pdpQty > 1) {
    pdpQty--;
    document.getElementById('pdpQtyVal').textContent = pdpQty;
  }
});
document.getElementById('pdpQtyPlus').addEventListener('click', () => {
  pdpQty++;
  document.getElementById('pdpQtyVal').textContent = pdpQty;
});

document.getElementById('pdpAddBtn').addEventListener('click', () => {
  if (!activePdpProduct || !activePdpProduct.in_stock) return;
  cart[activePdpProduct.id] = (cart[activePdpProduct.id] || 0) + pdpQty;
  const keepScroll = shelfViewport.scrollLeft;
  renderProducts();
  shelfViewport.scrollLeft = keepScroll;
  scheduleSWave();
  updateCartUI();
  pdpModal.classList.remove('open');
  toggleCart(true);
});

document.getElementById('pdpBuyNowBtn').addEventListener('click', () => {
  if (!activePdpProduct || !activePdpProduct.in_stock) return;
  cart[activePdpProduct.id] = (cart[activePdpProduct.id] || 0) + pdpQty;
  updateCartUI();
  pdpModal.classList.remove('open');
  document.getElementById('checkoutForm').hidden = false;
  document.getElementById('orderConfirmation').hidden = true;
  checkoutModal.classList.add('open');
});

init();
