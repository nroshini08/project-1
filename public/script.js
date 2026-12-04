const STORAGE_KEYS = { cart: "bloom-bliss-cart", wishlist: "bloom-bliss-wishlist" };
const fallbackImage = "photo-1490750967868-88aa4486c946";
let products = [];
let activeCategory = "All flowers";
let searchTerm = "";
let toastTimeout;

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

let cart = readStorage(STORAGE_KEYS.cart, []);
let wishlist = readStorage(STORAGE_KEYS.wishlist, []);
const money = (amount) => `$${Number(amount).toFixed(0)}`;
const imageUrl = (id, width = 700) => `https://images.unsplash.com/${id || fallbackImage}?auto=format&fit=crop&w=${width}&q=82`;
const productGrid = document.getElementById("productGrid");
const filterPills = document.getElementById("filterPills");
const overlay = document.getElementById("overlay");
const cartDrawer = document.getElementById("cartDrawer");
const wishlistDrawer = document.getElementById("wishlistDrawer");
const checkoutModal = document.getElementById("checkoutModal");

function saveState() {
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
  renderCounts();
}

function renderCounts() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("drawerCartCount").textContent = `(${count})`;
  document.getElementById("wishlistCount").textContent = wishlist.length;
  document.getElementById("drawerWishlistCount").textContent = `(${wishlist.length})`;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function createFilters() {
  const categories = ["All flowers", ...new Set(products.map((product) => product.category))];
  filterPills.innerHTML = categories.map((category) =>
    `<button class="filter-pill${category === activeCategory ? " active" : ""}" type="button" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`
  ).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function renderProducts() {
  const filtered = products.filter((product) => {
    const matchesCategory = activeCategory === "All flowers" || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });
  if (!filtered.length) {
    productGrid.innerHTML = '<div class="empty-state">No flowers found just yet. Try another search or occasion.</div>';
    return;
  }
  productGrid.innerHTML = filtered.map((product, index) => {
    const isSaved = wishlist.includes(product.id);
    return `<article class="product-card" style="animation-delay:${Math.min(index * 45, 270)}ms">
      <div class="product-image-wrap">
        <img class="product-image" src="${imageUrl(product.image)}" alt="${escapeHtml(product.name)} bouquet" loading="lazy">
        ${product.badge ? `<span class="product-badge">${escapeHtml(product.badge)}</span>` : ""}
        <button class="heart-button${isSaved ? " is-saved" : ""}" type="button" data-wishlist="${product.id}" aria-label="${isSaved ? "Remove from" : "Add to"} wishlist">${isSaved ? "♥" : "♡"}</button>
        <button class="quick-add" type="button" data-add="${product.id}">Add to bag — ${money(product.price)} <span>＋</span></button>
      </div>
      <div class="product-info"><div class="product-meta"><h3>${escapeHtml(product.name)}</h3><span class="product-price">${money(product.price)}</span></div><p class="product-description">${escapeHtml(product.description)}</p></div>
    </article>`;
  }).join("");
}

function productById(id) {
  return products.find((product) => product.id === id);
}

function addToCart(id) {
  const product = productById(id);
  if (!product) return;
  const item = cart.find((entry) => entry.id === id);
  if (item) item.quantity = Math.min(item.quantity + 1, 99);
  else cart.push({ id, quantity: 1 });
  saveState();
  renderCart();
  showToast(`${product.name} added to your bag`);
}

function toggleWishlist(id) {
  if (wishlist.includes(id)) wishlist = wishlist.filter((savedId) => savedId !== id);
  else wishlist.push(id);
  saveState();
  renderProducts();
  renderWishlist();
}

function renderCart() {
  const container = document.getElementById("cartItems");
  const validItems = cart.filter((item) => productById(item.id));
  if (validItems.length !== cart.length) {
    cart = validItems;
    saveState();
  }
  if (!cart.length) {
    container.innerHTML = '<div class="empty-state">Your bag is waiting for something lovely.</div>';
    document.getElementById("cartSubtotal").textContent = money(0);
    return;
  }
  container.innerHTML = cart.map((item) => {
    const product = productById(item.id);
    return `<div class="cart-line">
      <img src="${imageUrl(product.image, 220)}" alt="">
      <div><h3>${escapeHtml(product.name)}</h3><p>${money(product.price)}</p><div class="quantity-control"><button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button type="button" data-quantity="${product.id}" data-change="1" aria-label="Increase quantity">+</button></div></div>
      <div class="line-end"><strong>${money(product.price * item.quantity)}</strong><button class="remove-item" type="button" data-remove="${product.id}">Remove</button></div>
    </div>`;
  }).join("");
  const subtotal = cart.reduce((sum, item) => sum + productById(item.id).price * item.quantity, 0);
  document.getElementById("cartSubtotal").textContent = money(subtotal);
}

function renderWishlist() {
  const container = document.getElementById("wishlistItems");
  const savedProducts = wishlist.map(productById).filter(Boolean);
  if (!savedProducts.length) {
    container.innerHTML = '<div class="empty-state">Your wishlist is ready for a little love.</div>';
    return;
  }
  container.innerHTML = savedProducts.map((product) => `<div class="wishlist-line">
    <img src="${imageUrl(product.image, 220)}" alt="">
    <div><h3>${escapeHtml(product.name)}</h3><p>${money(product.price)}</p></div>
    <button type="button" data-add="${product.id}">Add to bag</button>
  </div>`).join("");
}

function openPanel(panel) {
  closeAll();
  overlay.classList.add("is-visible");
  panel.classList.add("is-open");
  panel.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}

function openCheckout() {
  if (!cart.length) {
    showToast("Your bag is empty — find a lovely bunch first.");
    return;
  }
  closeAll();
  overlay.classList.add("is-visible");
  checkoutModal.classList.add("is-open");
  checkoutModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}

function closeAll() {
  overlay.classList.remove("is-visible");
  [cartDrawer, wishlistDrawer, checkoutModal].forEach((panel) => {
    panel.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
  });
  document.body.classList.remove("no-scroll");
}

filterPills.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  filterPills.querySelectorAll(".filter-pill").forEach((pill) => pill.classList.toggle("active", pill === button));
  renderProducts();
});

productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  const wishlistButton = event.target.closest("[data-wishlist]");
  if (addButton) addToCart(addButton.dataset.add);
  if (wishlistButton) toggleWishlist(wishlistButton.dataset.wishlist);
});

document.getElementById("cartItems").addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    cart = cart.filter((item) => item.id !== removeButton.dataset.remove);
    saveState();
    renderCart();
    return;
  }
  if (quantityButton) {
    const item = cart.find((entry) => entry.id === quantityButton.dataset.quantity);
    if (!item) return;
    item.quantity = Math.min(99, item.quantity + Number(quantityButton.dataset.change));
    if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== item.id);
    saveState();
    renderCart();
  }
});

document.getElementById("wishlistItems").addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) addToCart(addButton.dataset.add);
});

document.getElementById("searchInput").addEventListener("input", (event) => {
  searchTerm = event.target.value.trim().toLowerCase();
  renderProducts();
});
document.getElementById("searchFocus").addEventListener("click", () => {
  document.getElementById("searchInput").focus();
  document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
});
document.getElementById("allFlowersLink").addEventListener("click", () => {
  activeCategory = "All flowers";
  createFilters();
  renderProducts();
});
document.querySelectorAll("[data-filter]").forEach((link) => link.addEventListener("click", () => {
  activeCategory = link.dataset.filter;
  createFilters();
  renderProducts();
}));
document.getElementById("cartToggle").addEventListener("click", () => {
  renderCart();
  openPanel(cartDrawer);
});
document.getElementById("wishlistToggle").addEventListener("click", () => {
  renderWishlist();
  openPanel(wishlistDrawer);
});
document.getElementById("checkoutOpen").addEventListener("click", openCheckout);
document.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", closeAll));
overlay.addEventListener("click", closeAll);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeAll();
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    document.getElementById("searchInput").focus();
    document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
  }
});

document.getElementById("menuToggle").addEventListener("click", (event) => {
  const nav = document.getElementById("mainNav");
  const expanded = nav.classList.toggle("is-open");
  event.currentTarget.setAttribute("aria-expanded", String(expanded));
});
document.querySelectorAll("#mainNav a").forEach((link) => link.addEventListener("click", () => {
  document.getElementById("mainNav").classList.remove("is-open");
  document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
}));

document.getElementById("newsletterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  document.getElementById("newsletterMessage").textContent = "You're on the list — lovely things are on their way!";
  event.currentTarget.reset();
});

document.getElementById("checkoutForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const error = document.getElementById("checkoutError");
  const submitButton = form.querySelector('button[type="submit"]');
  error.textContent = "";
  submitButton.disabled = true;
  submitButton.textContent = "Placing your order…";
  const fields = Object.fromEntries(new FormData(form).entries());
  const { note, ...customer } = fields;
  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer, note, items: cart })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "We couldn't place that order. Please try again.");
    cart = [];
    saveState();
    renderCart();
    form.reset();
    closeAll();
    showToast(`Order ${result.orderNumber} confirmed — thank you!`);
  } catch (requestError) {
    error.textContent = requestError.message;
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Place demo order <span>↗</span>';
  }
});

async function loadProducts() {
  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error("The flower collection couldn't be loaded.");
    products = await response.json();
    if (!Array.isArray(products) || !products.length) throw new Error("The flower collection is empty.");
    createFilters();
    renderProducts();
    renderCart();
    renderWishlist();
    renderCounts();
  } catch (error) {
    productGrid.innerHTML = `<div class="empty-state">${escapeHtml(error.message)} Please refresh to try again.</div>`;
  }
}

loadProducts();
