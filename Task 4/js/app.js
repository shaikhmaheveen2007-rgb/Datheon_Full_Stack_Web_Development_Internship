/**
 * Maison Aura — Interactive E-Commerce Storefront
 * Fetches live products from FakeStoreAPI, renders dynamic catalog,
 * manages search/filter/sort, wishlist, slide-out cart drawer with
 * localStorage persistence, and simulated checkout confirmation.
 */

const CONFIG = {
  API_URL: 'https://fakestoreapi.com/products',
  USD_TO_INR: 84,
  TAX_RATE: 0.18,
  FREE_SHIPPING_THRESHOLD: 2999,
  SHIPPING_CHARGE: 149,
  STORAGE_CART_KEY: 'maison_aura_cart_v1',
  STORAGE_WISHLIST_KEY: 'maison_aura_wishlist_v1',
};

const CATEGORY_LABELS = {
  electronics: 'Electronics',
  jewelery: 'Jewelry',
  "men's clothing": "Men's Clothing",
  "women's clothing": "Women's Clothing",
};

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const state = {
  products: [],
  filteredProducts: [],
  cart: loadFromStorage(CONFIG.STORAGE_CART_KEY, []),
  wishlist: loadFromStorage(CONFIG.STORAGE_WISHLIST_KEY, []),
  activeCategory: 'all',
  searchQuery: '',
  sortBy: 'featured',
  wishlistOnly: false,
  isLoading: true,
  fetchError: null,
};

const dom = {
  productGrid: document.getElementById('productGrid'),
  resultsCount: document.getElementById('resultsCount'),
  emptyState: document.getElementById('emptyState'),
  emptyStateTitle: document.getElementById('emptyStateTitle'),
  emptyStateMessage: document.getElementById('emptyStateMessage'),
  resetFiltersBtn: document.getElementById('resetFiltersBtn'),
  searchInput: document.getElementById('searchInput'),
  clearSearchBtn: document.getElementById('clearSearchBtn'),
  sortSelect: document.getElementById('sortSelect'),
  filterPills: document.querySelectorAll('.filter-pill'),
  navCategoryBtns: document.querySelectorAll('[data-nav-category]'),
  wishlistFilterBtn: document.getElementById('wishlistFilterBtn'),
  wishlistCount: document.getElementById('wishlistCount'),
  wishlistBanner: document.getElementById('wishlistBanner'),
  exitWishlistBtn: document.getElementById('exitWishlistBtn'),
  headerSearchBtn: document.getElementById('headerSearchBtn'),
  heroPopularBtn: document.getElementById('heroPopularBtn'),
  mobileMenuBtn: document.getElementById('mobileMenuBtn'),
  mobileNavPanel: document.getElementById('mobileNavPanel'),

  // Cart Drawer Elements
  openCartBtn: document.getElementById('openCartBtn'),
  closeCartBtn: document.getElementById('closeCartBtn'),
  cartDrawer: document.getElementById('cartDrawer'),
  drawerOverlay: document.getElementById('drawerOverlay'),
  cartCount: document.getElementById('cartCount'),
  drawerItemCount: document.getElementById('drawerItemCount'),
  cartItemsContainer: document.getElementById('cartItemsContainer'),
  cartFooter: document.getElementById('cartFooter'),
  shippingProgressBox: document.getElementById('shippingProgressBox'),
  shippingProgressText: document.getElementById('shippingProgressText'),
  shippingProgressFill: document.getElementById('shippingProgressFill'),
  cartSubtotal: document.getElementById('cartSubtotal'),
  cartTax: document.getElementById('cartTax'),
  cartShipping: document.getElementById('cartShipping'),
  cartTotal: document.getElementById('cartTotal'),
  proceedCheckoutBtn: document.getElementById('proceedCheckoutBtn'),

  // Modals & Footer Shortcuts
  quickViewModal: document.getElementById('quickViewModal'),
  quickViewBody: document.getElementById('quickViewBody'),
  closeQuickViewBtn: document.getElementById('closeQuickViewBtn'),

  checkoutModal: document.getElementById('checkoutModal'),
  closeCheckoutBtn: document.getElementById('closeCheckoutBtn'),
  checkoutFormView: document.getElementById('checkoutFormView'),
  orderConfirmationView: document.getElementById('orderConfirmationView'),
  checkoutForm: document.getElementById('checkoutForm'),
  checkoutFormError: document.getElementById('checkoutFormError'),
  checkoutOrderSummaryMeta: document.getElementById('checkoutOrderSummaryMeta'),
  checkoutAmountDue: document.getElementById('checkoutAmountDue'),
  confirmationSubtitle: document.getElementById('confirmationSubtitle'),
  confirmationReceipt: document.getElementById('confirmationReceipt'),
  continueShoppingBtn: document.getElementById('continueShoppingBtn'),

  footerOpenBagBtn: document.getElementById('footerOpenBagBtn'),
  footerSavedBtn: document.getElementById('footerSavedBtn'),
  toastContainer: document.getElementById('toastContainer'),
};

/* ==========================================================================
   Storage & Formatting Helpers
   ========================================================================== */
function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function toINR(usdPrice) {
  return Math.max(99, Math.round(Number(usdPrice) * CONFIG.USD_TO_INR));
}

function formatINR(amount) {
  return inrFormatter.format(amount);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = String(text ?? '');
  return div.innerHTML;
}

function getCategoryLabel(apiCategory) {
  return CATEGORY_LABELS[apiCategory] || apiCategory;
}

function getProductBadge(product) {
  const rate = product.rating?.rate ?? 0;
  const count = product.rating?.count ?? 0;
  if (rate >= 4.5 || (rate >= 4.1 && count >= 200)) {
    return { text: 'Popular', variant: 'popular' };
  }
  if (rate >= 3.8 && product.id % 4 === 0) {
    return { text: 'New', variant: 'new' };
  }
  return null;
}

function renderStarsMarkup(rate) {
  const rounded = Math.round(rate * 2) / 2;
  let stars = '';
  for (let i = 1; i <= 5; i += 1) {
    const filled = i <= Math.floor(rounded);
    const fillAttr = filled ? 'currentColor' : 'none';
    stars += `
      <svg width="12" height="12" viewBox="0 0 24 24" fill="${fillAttr}" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>`;
  }
  return stars;
}

function showToast(message) {
  dom.toastContainer.innerHTML = '';
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  dom.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
    setTimeout(() => toast.remove(), 220);
  }, 2400);
}

/* ==========================================================================
   Data Fetching from FakeStoreAPI
   ========================================================================== */
async function fetchProducts() {
  state.isLoading = true;
  state.fetchError = null;
  renderLoadingSkeletons();
  dom.emptyState.hidden = true;
  dom.resultsCount.textContent = 'Loading collection...';

  try {
    const response = await fetch(CONFIG.API_URL);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const rawProducts = await response.json();

    state.products = rawProducts.map((item) => ({
      ...item,
      priceInr: toINR(item.price),
      displayCategory: getCategoryLabel(item.category),
      badge: getProductBadge(item),
    }));

    // Sync any stale cart items with fresh metadata while preserving quantities
    syncCartWithCatalog();
    applyFiltersAndRender();
  } catch (error) {
    state.fetchError = error.message || 'Unable to load products right now.';
    dom.productGrid.innerHTML = '';
    dom.resultsCount.textContent = '0 pieces';
    dom.emptyStateTitle.textContent = 'Unable to connect to catalog';
    dom.emptyStateMessage.textContent = 'Please check your internet connection and try loading the collection again.';
    dom.resetFiltersBtn.textContent = 'Retry Loading';
    dom.emptyState.hidden = false;
  } finally {
    state.isLoading = false;
  }
}

function syncCartWithCatalog() {
  if (!state.products.length || !state.cart.length) return;
  const catalogMap = new Map(state.products.map((p) => [p.id, p]));
  state.cart = state.cart
    .map((item) => {
      const fresh = catalogMap.get(item.id);
      if (!fresh) return item;
      return {
        id: fresh.id,
        title: fresh.title,
        image: fresh.image,
        priceInr: fresh.priceInr,
        category: fresh.displayCategory,
        quantity: item.quantity,
      };
    })
    .filter((item) => item.quantity > 0);
  saveToStorage(CONFIG.STORAGE_CART_KEY, state.cart);
  renderCart();
}

/* ==========================================================================
   Filtering, Searching & Sorting
   ========================================================================== */
function matchesCategory(product, category) {
  if (category === 'all') return true;
  if (category === 'electronics') return product.category === 'electronics';
  if (category === 'jewelry') return product.category === 'jewelery';
  if (category === 'clothing') {
    return product.category === "men's clothing" || product.category === "women's clothing";
  }
  return true;
}

function applyFiltersAndRender() {
  if (state.fetchError) return;

  const query = state.searchQuery.trim().toLowerCase();

  let list = state.products.filter((product) => {
    if (state.wishlistOnly && !state.wishlist.includes(product.id)) {
      return false;
    }
    if (!matchesCategory(product, state.activeCategory)) {
      return false;
    }
    if (query) {
      const haystack = `${product.title} ${product.displayCategory} ${product.description}`.toLowerCase();
      return haystack.includes(query);
    }
    return true;
  });

  switch (state.sortBy) {
    case 'price-asc':
      list = [...list].sort((a, b) => a.priceInr - b.priceInr);
      break;
    case 'price-desc':
      list = [...list].sort((a, b) => b.priceInr - a.priceInr);
      break;
    case 'rating-desc':
      list = [...list].sort((a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0));
      break;
    default:
      break;
  }

  state.filteredProducts = list;
  updateActiveFilterUI();
  renderProducts();
}

function updateActiveFilterUI() {
  dom.filterPills.forEach((pill) => {
    const isActive = pill.dataset.category === state.activeCategory;
    pill.classList.toggle('is-active', isActive);
    pill.setAttribute('aria-pressed', String(isActive));
  });

  dom.navCategoryBtns.forEach((btn) => {
    if (btn.classList.contains('nav-link')) {
      btn.classList.toggle('is-active', btn.dataset.navCategory === state.activeCategory && !state.wishlistOnly);
    }
  });

  dom.wishlistFilterBtn.setAttribute('aria-pressed', String(state.wishlistOnly));
  dom.wishlistBanner.hidden = !state.wishlistOnly;
  dom.clearSearchBtn.hidden = state.searchQuery.length === 0;
}

/* ==========================================================================
   Product Grid Rendering
   ========================================================================== */
function renderLoadingSkeletons() {
  const skeletons = Array.from({ length: 8 }, () => `
    <div class="skeleton-card" aria-hidden="true">
      <div class="skeleton-box skeleton-img"></div>
      <div class="skeleton-box skeleton-line skeleton-line--short"></div>
      <div class="skeleton-box skeleton-line skeleton-line--medium"></div>
      <div class="skeleton-box skeleton-line skeleton-line--short"></div>
      <div class="skeleton-box skeleton-btn"></div>
    </div>
  `).join('');
  dom.productGrid.innerHTML = skeletons;
}

function renderProducts() {
  const products = state.filteredProducts;
  const count = products.length;
  dom.resultsCount.textContent = `${count} ${count === 1 ? 'piece' : 'pieces'}`;

  if (count === 0) {
    dom.productGrid.innerHTML = '';
    dom.emptyStateTitle.textContent = state.wishlistOnly
      ? 'Your wishlist is empty'
      : 'No matching pieces found';
    dom.emptyStateMessage.textContent = state.wishlistOnly
      ? 'Tap the heart icon on any piece to save it here for later.'
      : 'Try adjusting your search or clearing active category filters.';
    dom.resetFiltersBtn.textContent = state.wishlistOnly ? 'Browse Full Catalog' : 'Reset Filters';
    dom.emptyState.hidden = false;
    return;
  }

  dom.emptyState.hidden = true;

  dom.productGrid.innerHTML = products
    .map((product) => {
      const isWishlisted = state.wishlist.includes(product.id);
      const rate = (product.rating?.rate ?? 0).toFixed(1);
      const reviews = product.rating?.count ?? 0;
      const badgeHtml = product.badge
        ? `<span class="product-badge product-badge--${product.badge.variant}">${escapeHtml(product.badge.text)}</span>`
        : '';

      return `
        <article class="product-card" data-product-id="${product.id}">
          <div class="product-media" data-quick-view="${product.id}" role="button" tabindex="0" aria-label="Quick view ${escapeHtml(product.title)}">
            ${badgeHtml}
            <button
              type="button"
              class="wishlist-btn ${isWishlisted ? 'is-wishlisted' : ''}"
              data-wishlist-id="${product.id}"
              aria-label="${isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}"
              aria-pressed="${isWishlisted}"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
            </button>
            <img
              src="${escapeHtml(product.image)}"
              alt="${escapeHtml(product.title)}"
              class="product-img"
              loading="lazy"
            />
          </div>

          <div class="product-body">
            <div class="product-meta-row">
              <span class="product-category">${escapeHtml(product.displayCategory)}</span>
              <span class="product-rating" aria-label="Rated ${rate} out of 5 from ${reviews} reviews">
                <span class="rating-stars">${renderStarsMarkup(Number(rate))}</span>
                <span class="rating-score">${rate}</span>
                <span class="rating-count">(${reviews})</span>
              </span>
            </div>

            <h3 class="product-title" data-quick-view="${product.id}" title="${escapeHtml(product.title)}">
              ${escapeHtml(product.title)}
            </h3>

            <div class="product-footer">
              <div class="product-price">${formatINR(product.priceInr)}</div>
              <button type="button" class="add-to-cart-btn" data-add-cart="${product.id}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                  <path d="M3 6h18" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
                <span>Add to Cart</span>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

/* ==========================================================================
   Wishlist Logic
   ========================================================================== */
function toggleWishlist(productId) {
  const index = state.wishlist.indexOf(productId);
  if (index > -1) {
    state.wishlist.splice(index, 1);
    showToast('Removed from saved items');
  } else {
    state.wishlist.push(productId);
    showToast('Saved to wishlist');
  }
  saveToStorage(CONFIG.STORAGE_WISHLIST_KEY, state.wishlist);
  updateWishlistBadge();
  applyFiltersAndRender();
}

function updateWishlistBadge() {
  const count = state.wishlist.length;
  dom.wishlistCount.textContent = String(count);
  dom.wishlistCount.hidden = count === 0;
}

/* ==========================================================================
   Shopping Cart State & Calculations
   ========================================================================== */
function addToCart(productId, triggerButton = null) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;

  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({
      id: product.id,
      title: product.title,
      image: product.image,
      priceInr: product.priceInr,
      category: product.displayCategory,
      quantity: 1,
    });
  }

  saveToStorage(CONFIG.STORAGE_CART_KEY, state.cart);
  renderCart();
  showToast('Added to your shopping bag');

  if (triggerButton) {
    const labelSpan = triggerButton.querySelector('span');
    triggerButton.classList.add('is-added');
    if (labelSpan) labelSpan.textContent = 'Added to Bag';
    setTimeout(() => {
      triggerButton.classList.remove('is-added');
      if (labelSpan) labelSpan.textContent = 'Add to Cart';
    }, 1100);
  }
}

function updateCartQuantity(productId, delta) {
  const item = state.cart.find((entry) => entry.id === productId);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  saveToStorage(CONFIG.STORAGE_CART_KEY, state.cart);
  renderCart();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((entry) => entry.id !== productId);
  saveToStorage(CONFIG.STORAGE_CART_KEY, state.cart);
  renderCart();
  showToast('Item removed from bag');
}

function calculateCartTotals() {
  const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = state.cart.reduce((sum, item) => sum + item.priceInr * item.quantity, 0);
  const tax = Math.round(subtotal * CONFIG.TAX_RATE);
  const shipping = subtotal === 0 || subtotal >= CONFIG.FREE_SHIPPING_THRESHOLD
    ? 0
    : CONFIG.SHIPPING_CHARGE;
  const grandTotal = subtotal + tax + shipping;

  return { totalItems, subtotal, tax, shipping, grandTotal };
}

function renderCart() {
  const { totalItems, subtotal, tax, shipping, grandTotal } = calculateCartTotals();

  dom.cartCount.textContent = String(totalItems);
  dom.drawerItemCount.textContent = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;

  // Free shipping progress bar
  if (subtotal === 0) {
    dom.shippingProgressText.textContent = `Complimentary shipping on orders above ${formatINR(CONFIG.FREE_SHIPPING_THRESHOLD)}`;
    dom.shippingProgressFill.style.width = '0%';
  } else if (subtotal >= CONFIG.FREE_SHIPPING_THRESHOLD) {
    dom.shippingProgressText.textContent = 'You have unlocked complimentary express shipping.';
    dom.shippingProgressFill.style.width = '100%';
  } else {
    const remaining = CONFIG.FREE_SHIPPING_THRESHOLD - subtotal;
    const pct = Math.min(100, Math.round((subtotal / CONFIG.FREE_SHIPPING_THRESHOLD) * 100));
    dom.shippingProgressText.textContent = `Add ${formatINR(remaining)} more for complimentary shipping`;
    dom.shippingProgressFill.style.width = `${pct}%`;
  }

  if (state.cart.length === 0) {
    dom.cartItemsContainer.innerHTML = `
      <div class="cart-empty-state">
        <div class="cart-empty-icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
            <path d="M3 6h18" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
        </div>
        <h3>Your bag is empty</h3>
        <p>Explore our curated catalog to add timeless pieces to your bag.</p>
        <button type="button" class="btn btn-primary" id="emptyBagContinueBtn">Explore Collection</button>
      </div>
    `;
    dom.cartFooter.hidden = true;
    return;
  }

  dom.cartFooter.hidden = false;

  dom.cartItemsContainer.innerHTML = `
    <div class="cart-items-list">
      ${state.cart
        .map((item) => `
          <div class="cart-item" data-cart-id="${item.id}">
            <div class="cart-item-thumb">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" />
            </div>
            <div class="cart-item-details">
              <div class="cart-item-top">
                <h4 class="cart-item-title">${escapeHtml(item.title)}</h4>
                <button type="button" class="cart-remove-btn" data-remove-id="${item.id}" aria-label="Remove ${escapeHtml(item.title)}">
                  Remove
                </button>
              </div>
              <span class="cart-item-unit-price">${formatINR(item.priceInr)} each</span>
              <div class="cart-item-controls">
                <div class="qty-stepper" aria-label="Quantity controls">
                  <button type="button" class="qty-btn" data-qty-dec="${item.id}" aria-label="Decrease quantity">&minus;</button>
                  <span class="qty-value">${item.quantity}</span>
                  <button type="button" class="qty-btn" data-qty-inc="${item.id}" aria-label="Increase quantity">+</button>
                </div>
                <span class="cart-item-line-total">${formatINR(item.priceInr * item.quantity)}</span>
              </div>
            </div>
          </div>
        `)
        .join('')}
    </div>
  `;

  dom.cartSubtotal.textContent = formatINR(subtotal);
  dom.cartTax.textContent = formatINR(tax);
  dom.cartShipping.textContent = shipping === 0 ? 'Free' : formatINR(shipping);
  dom.cartTotal.textContent = formatINR(grandTotal);
}

/* ==========================================================================
   Slide-Out Right Cart Drawer Controls
   ========================================================================== */
function openCartDrawer() {
  dom.drawerOverlay.hidden = false;
  requestAnimationFrame(() => {
    dom.drawerOverlay.classList.add('is-visible');
    dom.cartDrawer.classList.add('is-open');
  });
  dom.cartDrawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
}

function closeCartDrawer() {
  dom.drawerOverlay.classList.remove('is-visible');
  dom.cartDrawer.classList.remove('is-open');
  dom.cartDrawer.setAttribute('aria-hidden', 'true');
  if (dom.quickViewModal.hidden && dom.checkoutModal.hidden) {
    document.body.classList.remove('no-scroll');
  }
  setTimeout(() => {
    if (!dom.cartDrawer.classList.contains('is-open')) {
      dom.drawerOverlay.hidden = true;
    }
  }, 340);
}

/* ==========================================================================
   Quick View Modal
   ========================================================================== */
function openQuickView(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;

  const rate = (product.rating?.rate ?? 0).toFixed(1);
  const reviews = product.rating?.count ?? 0;

  dom.quickViewBody.innerHTML = `
    <div class="quick-view-media">
      <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" />
    </div>
    <div class="quick-view-info">
      <span class="product-category">${escapeHtml(product.displayCategory)}</span>
      <h2 id="quickViewTitle">${escapeHtml(product.title)}</h2>
      <div class="product-rating">
        <span class="rating-stars">${renderStarsMarkup(Number(rate))}</span>
        <span class="rating-score">${rate}</span>
        <span class="rating-count">(${reviews} reviews)</span>
      </div>
      <div class="quick-view-price">${formatINR(product.priceInr)}</div>
      <p class="quick-view-desc">${escapeHtml(product.description)}</p>
      <button type="button" class="btn btn-primary btn-full" id="quickViewAddBtn" data-qv-id="${product.id}">
        Add to Shopping Bag
      </button>
    </div>
  `;

  dom.quickViewModal.hidden = false;
  document.body.classList.add('no-scroll');
}

function closeQuickView() {
  dom.quickViewModal.hidden = true;
  if (!dom.cartDrawer.classList.contains('is-open') && dom.checkoutModal.hidden) {
    document.body.classList.remove('no-scroll');
  }
}

/* ==========================================================================
   Simulated Checkout & Order Confirmation
   ========================================================================== */
function openCheckoutModal() {
  if (state.cart.length === 0) return;

  const { totalItems, grandTotal } = calculateCartTotals();
  dom.checkoutOrderSummaryMeta.textContent = `${totalItems} ${totalItems === 1 ? 'item' : 'items'} · Total ${formatINR(grandTotal)}`;
  dom.checkoutAmountDue.textContent = formatINR(grandTotal);

  dom.checkoutFormView.hidden = false;
  dom.orderConfirmationView.hidden = true;
  dom.checkoutFormError.hidden = true;

  closeCartDrawer();
  dom.checkoutModal.hidden = false;
  document.body.classList.add('no-scroll');
}

function closeCheckoutModal() {
  dom.checkoutModal.hidden = true;
  document.body.classList.remove('no-scroll');
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  const formData = new FormData(dom.checkoutForm);
  const name = String(formData.get('custName') || '').trim();
  const email = String(formData.get('custEmail') || '').trim();
  const address = String(formData.get('custAddress') || '').trim();
  const city = String(formData.get('custCity') || '').trim();
  const pin = String(formData.get('custPin') || '').trim();
  const paymentMethod = String(formData.get('paymentMethod') || 'UPI');

  if (!name || !email || !address || !city || !/^\d{6}$/.test(pin)) {
    dom.checkoutFormError.textContent = 'Please complete all shipping fields with a valid 6-digit PIN code.';
    dom.checkoutFormError.hidden = false;
    return;
  }

  dom.checkoutFormError.hidden = true;

  const { totalItems, subtotal, tax, shipping, grandTotal } = calculateCartTotals();
  const orderId = `MA-${Math.floor(100000 + Math.random() * 900000)}`;
  const deliveryDate = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  dom.confirmationSubtitle.textContent = `Order confirmation sent to ${email}. Your pieces are being prepared.`;
  dom.confirmationReceipt.innerHTML = `
    <div class="receipt-row"><span>Order Reference</span><strong>${orderId}</strong></div>
    <div class="receipt-row"><span>Recipient</span><strong>${escapeHtml(name)}</strong></div>
    <div class="receipt-row"><span>Delivery Address</span><strong>${escapeHtml(city)} - ${escapeHtml(pin)}</strong></div>
    <div class="receipt-row"><span>Payment Method</span><strong>${escapeHtml(paymentMethod)}</strong></div>
    <div class="receipt-row"><span>Estimated Delivery</span><strong>${deliveryDate}</strong></div>
    <div class="receipt-divider"></div>
    <div class="receipt-row"><span>Items (${totalItems})</span><span>${formatINR(subtotal)}</span></div>
    <div class="receipt-row"><span>Tax (18% GST)</span><span>${formatINR(tax)}</span></div>
    <div class="receipt-row"><span>Shipping</span><span>${shipping === 0 ? 'Free' : formatINR(shipping)}</span></div>
    <div class="receipt-divider"></div>
    <div class="receipt-row"><strong>Total Paid</strong><strong>${formatINR(grandTotal)}</strong></div>
  `;

  // Clear cart and persist
  state.cart = [];
  saveToStorage(CONFIG.STORAGE_CART_KEY, state.cart);
  renderCart();
  dom.checkoutForm.reset();

  dom.checkoutFormView.hidden = true;
  dom.orderConfirmationView.hidden = false;
}

/* ==========================================================================
   Navigation & Event Wiring
   ========================================================================== */
function selectCategoryAndScroll(category) {
  state.activeCategory = category;
  state.wishlistOnly = false;
  applyFiltersAndRender();
  document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  dom.mobileNavPanel.hidden = true;
  dom.mobileMenuBtn.setAttribute('aria-expanded', 'false');
}

function resetAllFilters() {
  if (state.fetchError) {
    fetchProducts();
    return;
  }
  state.activeCategory = 'all';
  state.searchQuery = '';
  state.sortBy = 'featured';
  state.wishlistOnly = false;
  dom.searchInput.value = '';
  dom.sortSelect.value = 'featured';
  applyFiltersAndRender();
}

function initEventListeners() {
  // Category filter pills
  dom.filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      state.activeCategory = pill.dataset.category;
      applyFiltersAndRender();
    });
  });

  // Navbar & Footer category buttons
  dom.navCategoryBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectCategoryAndScroll(btn.dataset.navCategory);
    });
  });

  // Mobile Menu Toggle
  dom.mobileMenuBtn.addEventListener('click', () => {
    const isExpanded = dom.mobileMenuBtn.getAttribute('aria-expanded') === 'true';
    dom.mobileMenuBtn.setAttribute('aria-expanded', String(!isExpanded));
    dom.mobileNavPanel.hidden = isExpanded;
  });

  // Search Input & Clear
  dom.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    applyFiltersAndRender();
  });

  dom.clearSearchBtn.addEventListener('click', () => {
    state.searchQuery = '';
    dom.searchInput.value = '';
    dom.searchInput.focus();
    applyFiltersAndRender();
  });

  // Header search icon focuses catalog search
  dom.headerSearchBtn.addEventListener('click', () => {
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => dom.searchInput.focus(), 350);
  });

  // Hero "Explore Top Rated" button
  dom.heroPopularBtn.addEventListener('click', () => {
    state.activeCategory = 'all';
    state.wishlistOnly = false;
    state.sortBy = 'rating-desc';
    dom.sortSelect.value = 'rating-desc';
    applyFiltersAndRender();
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  });

  // Sort Select
  dom.sortSelect.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    applyFiltersAndRender();
  });

  // Wishlist Filter Toggle
  const toggleWishlistView = () => {
    state.wishlistOnly = !state.wishlistOnly;
    applyFiltersAndRender();
    if (state.wishlistOnly) {
      document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
    }
  };

  dom.wishlistFilterBtn.addEventListener('click', toggleWishlistView);
  dom.footerSavedBtn.addEventListener('click', () => {
    state.wishlistOnly = true;
    applyFiltersAndRender();
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  });

  dom.exitWishlistBtn.addEventListener('click', () => {
    state.wishlistOnly = false;
    applyFiltersAndRender();
  });

  dom.resetFiltersBtn.addEventListener('click', resetAllFilters);

  // Product Grid Delegated Actions (Add to Cart, Wishlist, Quick View)
  dom.productGrid.addEventListener('click', (e) => {
    const wishlistBtn = e.target.closest('[data-wishlist-id]');
    if (wishlistBtn) {
      e.stopPropagation();
      toggleWishlist(Number(wishlistBtn.dataset.wishlistId));
      return;
    }

    const addCartBtn = e.target.closest('[data-add-cart]');
    if (addCartBtn) {
      addToCart(Number(addCartBtn.dataset.addCart), addCartBtn);
      return;
    }

    const quickViewTrigger = e.target.closest('[data-quick-view]');
    if (quickViewTrigger) {
      openQuickView(Number(quickViewTrigger.dataset.quickView));
    }
  });

  dom.productGrid.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const quickViewTrigger = e.target.closest('[data-quick-view]');
      if (quickViewTrigger && !e.target.closest('button')) {
        e.preventDefault();
        openQuickView(Number(quickViewTrigger.dataset.quickView));
      }
    }
  });

  // Cart Drawer Open / Close
  dom.openCartBtn.addEventListener('click', openCartDrawer);
  dom.footerOpenBagBtn.addEventListener('click', openCartDrawer);
  dom.closeCartBtn.addEventListener('click', closeCartDrawer);
  dom.drawerOverlay.addEventListener('click', closeCartDrawer);

  // Cart Drawer Delegated Actions (+, -, Remove, Empty Continue)
  dom.cartItemsContainer.addEventListener('click', (e) => {
    const incBtn = e.target.closest('[data-qty-inc]');
    if (incBtn) {
      updateCartQuantity(Number(incBtn.dataset.qtyInc), 1);
      return;
    }

    const decBtn = e.target.closest('[data-qty-dec]');
    if (decBtn) {
      updateCartQuantity(Number(decBtn.dataset.qtyDec), -1);
      return;
    }

    const removeBtn = e.target.closest('[data-remove-id]');
    if (removeBtn) {
      removeFromCart(Number(removeBtn.dataset.removeId));
      return;
    }

    if (e.target.closest('#emptyBagContinueBtn')) {
      closeCartDrawer();
      document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
    }
  });

  // Quick View Modal Events
  dom.closeQuickViewBtn.addEventListener('click', closeQuickView);
  dom.quickViewModal.addEventListener('click', (e) => {
    if (e.target === dom.quickViewModal) closeQuickView();
    const qvAddBtn = e.target.closest('#quickViewAddBtn');
    if (qvAddBtn) {
      addToCart(Number(qvAddBtn.dataset.qvId), qvAddBtn);
    }
  });

  // Checkout Modal Events
  dom.proceedCheckoutBtn.addEventListener('click', openCheckoutModal);
  dom.closeCheckoutBtn.addEventListener('click', closeCheckoutModal);
  dom.continueShoppingBtn.addEventListener('click', closeCheckoutModal);
  dom.checkoutModal.addEventListener('click', (e) => {
    if (e.target === dom.checkoutModal) closeCheckoutModal();
  });
  dom.checkoutForm.addEventListener('submit', handleCheckoutSubmit);

  // Escape Key Closes Open Overlays
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!dom.checkoutModal.hidden) {
      closeCheckoutModal();
    } else if (!dom.quickViewModal.hidden) {
      closeQuickView();
    } else if (dom.cartDrawer.classList.contains('is-open')) {
      closeCartDrawer();
    }
  });
}

/* ==========================================================================
   Initialize Application
   ========================================================================== */
function init() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  updateWishlistBadge();
  renderCart();
  initEventListeners();
  fetchProducts();
}

document.addEventListener('DOMContentLoaded', init);
