const products = [
  { id: "bakso-rambutan", name: "Bakso Rambutan", cartName: "Bakso Rambutan (2 pcs)", category: "makanan", price: 2500, priceUnit: "/ 2 pcs", emoji: "🍡", image: "images/foto-produk/bakso rambutan.jpeg", tag: "Isi 2" },
  { id: "beef-katsu", name: "Beef Katsu", category: "makanan", price: 2000, emoji: "🍖", image: "images/foto-produk/beef katsu.jpeg", tag: "Gurih" },
  { id: "burger-mini", name: "Burger Mini", category: "makanan", price: 3000, emoji: "🍔", image: "images/foto-produk/burger mini.jpeg", tag: "Mini bites" },
  { id: "cookies", name: "Cookies", category: "makanan", price: 5000, emoji: "🍪", image: "images/foto-produk/cookies.jpeg", tag: "Fresh baked" },
  { id: "enoki-crispy", name: "Enoki Crispy", cartName: "Enoki Crispy (per pack)", category: "makanan", price: 3000, priceUnit: "/ pack", emoji: "🍄", image: "images/foto-produk/enoki crispy.jpeg", tag: "Per pack" },
  { id: "es-mambo", name: "Es Mambo", category: "minuman", price: 2000, emoji: "🍧", image: "images/foto-produk/es mambo.jpeg", tag: "Segar" },
  { id: "ube-jumbo", name: "Ube Ube Creamy Jumbo", category: "minuman", price: 15000, emoji: "🧋", image: "images/foto-produk/foto es ubeube cremy dan jagung cremy versi jumbo.jpeg", tag: "Ukuran jumbo" },
  { id: "jagung-jumbo", name: "Jagung Creamy Jumbo", category: "minuman", price: 15000, emoji: "🥤", image: "images/foto-produk/foto es ubeube cremy dan jagung cremy versi jumbo.jpeg", tag: "Ukuran jumbo" },
  { id: "jagung-kecil", name: "Jagung Creamy Kecil", category: "minuman", price: 12000, emoji: "🥤", image: "images/foto-produk/jagung creamy kecil.jpeg", tag: "Ukuran kecil" },
  { id: "mochi-coklat", name: "Mochi Coklat", category: "makanan", price: 2000, emoji: "🍡", image: "images/foto-produk/mochi coklat.jpeg", tag: "Manis" },
  { id: "odeng-asam-manis", name: "Odeng Asam Manis", category: "makanan", price: 2000, emoji: "🍢", image: "images/foto-produk/odeng asam manis.jpeg", tag: "Favorit" },
  { id: "risol-mayo", name: "Risol Mayo", category: "makanan", price: 2000, emoji: "🥟", image: "images/foto-produk/risol mayo.jpeg", tag: "Gurih" },
  { id: "samyang-roll", name: "Samyang Roll", category: "makanan", price: 2000, emoji: "🌯", image: "images/foto-produk/samyang roll (2).jpeg", tag: "Pedas nagih" },
  { id: "ube-kecil", name: "Ube Ube Creamy Kecil", category: "minuman", price: 12000, emoji: "🧋", image: "images/foto-produk/ube creamy kecil.jpeg", tag: "Ukuran kecil" }
];

const whatsappNumber = "6285867539742";
const rupiah = (amount) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount || 0);
const readCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("lapak-genz-cart") || "[]");
    return Array.isArray(saved)
      ? saved.filter((item) => item && typeof item.id === "string" && Number.isInteger(item.qty) && item.qty > 0)
        .filter((item) => item.id.startsWith("gift-") || products.some((product) => product.id === item.id))
        .map((item) => {
          const currentProduct = products.find((product) => product.id === item.id);
          return currentProduct ? { ...item, name: currentProduct.cartName || currentProduct.name, price: currentProduct.price } : item;
        })
      : [];
  } catch {
    return [];
  }
};
let cart = readCart();
let activeFilter = "semua";
let toastTimer;

const productGrid = document.querySelector("#product-grid");
const cartOverlay = document.querySelector("#cart-overlay");
const cartItems = document.querySelector("#cart-items");
const cartSummary = document.querySelector("#cart-summary");
const cartEmpty = document.querySelector("#cart-empty");
const checkoutForm = document.querySelector("#checkout-form");

function renderProducts() {
  const query = document.querySelector("#product-search").value.trim().toLocaleLowerCase("id-ID");
  const visible = products.filter((product) => {
    const matchesCategory = activeFilter === "semua" || product.category === activeFilter;
    return matchesCategory && product.name.toLocaleLowerCase("id-ID").includes(query);
  });
  document.querySelector("#results-label").textContent = `${visible.length} pilihan ${activeFilter === "semua" ? "menu" : activeFilter}`;
  productGrid.innerHTML = visible.length ? visible.map((product, index) => `
    <article class="product-card" style="animation-delay:${Math.min(index * 45, 180)}ms">
      <div class="product-image" data-emoji="${product.emoji}">
        <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.hidden=true;this.parentElement.classList.add('image-fallback')">
        <span class="product-tag">${product.tag}</span>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <div class="product-title-row"><h3 class="product-title">${product.name}</h3></div>
        <span class="product-price">${rupiah(product.price)}${product.priceUnit ? ` ${product.priceUnit}` : ""}</span>
        <button class="add-button" type="button" data-add-product="${product.id}">Tambah ke Keranjang <span aria-hidden="true">+</span></button>
      </div>
    </article>`).join("") : '<div class="empty-results">Belum ketemu. Coba kata pencarian lain, ya.</div>';
}

function persistCart() {
  localStorage.setItem("lapak-genz-cart", JSON.stringify(cart));
}

function calculateCart() {
  return cart.reduce((totals, item) => {
    totals.count += item.qty;
    if (Number.isFinite(item.price)) totals.subtotal += item.price * item.qty;
    else totals.unknown += item.qty;
    return totals;
  }, { count: 0, subtotal: 0, unknown: 0 });
}

function renderCart() {
  const totals = calculateCart();
  document.querySelector("#cart-count").textContent = totals.count;
  document.querySelector("#cart-title-count").textContent = `(${totals.count})`;
  document.querySelector("#cart-subtotal").textContent = rupiah(totals.subtotal);
  document.querySelector("#checkout-total").textContent = rupiah(totals.subtotal);
  document.querySelector("#cart-note").textContent = totals.unknown
    ? `${totals.unknown} item perlu konfirmasi harga. Ongkir dihitung terpisah.`
    : "Ongkir dihitung terpisah saat konfirmasi.";
  document.querySelector("#checkout-warning").hidden = totals.unknown === 0;
  cartEmpty.classList.toggle("is-visible", cart.length === 0);
  cartItems.hidden = cart.length === 0;
  cartSummary.hidden = cart.length === 0;
  cartItems.innerHTML = cart.map((item) => `
    <article class="cart-item">
      <div><h3 class="cart-item-name">${escapeHTML(item.name)}</h3>${item.detail ? `<p class="cart-item-detail">${escapeHTML(item.detail)}</p>` : ""}<span class="cart-item-price">${Number.isFinite(item.price) ? rupiah(item.price * item.qty) : "Harga dikonfirmasi via WhatsApp"}</span></div>
      <div class="cart-item-controls"><div class="quantity-control"><button type="button" aria-label="Kurangi ${escapeHTML(item.name)}" data-quantity="-1" data-cart-id="${escapeHTML(item.id)}">−</button><span>${item.qty}</span><button type="button" aria-label="Tambah ${escapeHTML(item.name)}" data-quantity="1" data-cart-id="${escapeHTML(item.id)}">+</button></div><button class="remove-item" type="button" data-remove-id="${escapeHTML(item.id)}">Hapus</button></div>
    </article>`).join("");
  if (cart.length === 0) {
    checkoutForm.hidden = true;
    document.querySelector("#checkout-toggle").hidden = false;
  }
  persistCart();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function addToCart(item) {
  const existing = cart.find((entry) => entry.id === item.id);
  if (existing) existing.qty += 1;
  else cart.push({ ...item, qty: 1 });
  renderCart();
  showToast(`${item.name} ditambahkan ke keranjang`);
}

function renderGiftChoices() {
  document.querySelector("#gift-products").innerHTML = products.map((product) => `
    <label class="pick-item"><input type="checkbox" name="giftProduct" value="${product.id}"><span class="custom-check"></span><span>${product.name}<small>${rupiah(product.price)}${product.priceUnit ? ` ${product.priceUnit}` : ""}</small></span></label>`).join("");
}

function updateGiftTotal() {
  const size = document.querySelector('input[name="boxSize"]:checked');
  let total = Number(size?.dataset.price || 0);
  let unknown = 0;
  document.querySelectorAll('input[name="giftProduct"]:checked').forEach((input) => {
    const product = products.find((entry) => entry.id === input.value);
    if (product && Number.isFinite(product.price)) total += product.price;
    else if (product) unknown += 1;
  });
  total += Math.max(0, Number(document.querySelector("#gift-extra-price").value) || 0);
  document.querySelector("#gift-total").textContent = rupiah(total);
  document.querySelector("#gift-price-note").textContent = unknown ? `${unknown} pilihan makanan perlu konfirmasi harga.` : "Harga belum termasuk ongkir.";
}

function openCart() {
  cartOverlay.hidden = false;
  document.body.classList.add("no-scroll");
  document.querySelector(".icon-button").focus();
}

function closeCart() {
  cartOverlay.hidden = true;
  document.body.classList.remove("no-scroll");
  document.querySelector("#cart-trigger").focus();
}

function makeOrderMessage(formData) {
  const totals = calculateCart();
  const lines = cart.map((item) => `- ${item.name} x${item.qty}: ${Number.isFinite(item.price) ? rupiah(item.price * item.qty) : "harga dikonfirmasi"}${item.detail ? `\n  ${item.detail}` : ""}`);
  const name = formData?.get("name")?.toString().trim();
  const phone = formData?.get("phone")?.toString().trim();
  const location = formData?.get("location")?.toString().trim();
  const payment = formData?.get("payment")?.toString().trim();
  const note = formData?.get("note")?.toString().trim();
  return [
    "Halo LAPAK GEN Z! Saya mau pesan:",
    "",
    ...lines,
    "",
    `Subtotal sementara: ${rupiah(totals.subtotal)}`,
    totals.unknown ? `Catatan: ${totals.unknown} item perlu konfirmasi harga.` : "",
    "",
    name ? `Nama: ${name}` : "",
    phone ? `WhatsApp: ${phone}` : "",
    location ? `Alamat/lokasi: ${location}` : "",
    payment ? `Metode pembayaran: ${payment}` : "",
    note ? `Catatan: ${note}` : ""
  ].filter(Boolean).join("\n");
}

// Product listing and search
productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-product]");
  if (!button) return;
  const product = products.find((item) => item.id === button.dataset.addProduct);
  if (product) addToCart({ id: product.id, name: product.cartName || product.name, price: product.price });
});
document.querySelector("#product-search").addEventListener("input", renderProducts);
document.querySelectorAll("[data-filter]").forEach((button) => button.addEventListener("click", () => {
  activeFilter = button.dataset.filter;
  document.querySelectorAll("[data-filter]").forEach((filterButton) => filterButton.classList.toggle("is-active", filterButton === button));
  renderProducts();
}));
document.querySelectorAll("[data-nav-filter]").forEach((link) => link.addEventListener("click", () => {
  activeFilter = link.dataset.navFilter;
  document.querySelectorAll("[data-filter]").forEach((button) => button.classList.toggle("is-active", button.dataset.filter === activeFilter));
  renderProducts();
}));
document.querySelector(".search-box").addEventListener("click", () => document.querySelector("#product-search").focus());
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    document.querySelector("#product-search").focus();
  }
  if (event.key === "Escape" && !cartOverlay.hidden) closeCart();
});

// Gift box builder
renderGiftChoices();
document.querySelector("#gift-form").addEventListener("change", updateGiftTotal);
document.querySelector("#gift-extra-price").addEventListener("input", updateGiftTotal);
document.querySelector("#gift-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const checkedProducts = [...document.querySelectorAll('input[name="giftProduct"]:checked')].map((input) => products.find((product) => product.id === input.value)).filter(Boolean);
  const sizeInput = document.querySelector('input[name="boxSize"]:checked');
  const sizeName = { mini: "Mini", medium: "Medium", premium: "Premium" }[sizeInput.value];
  const extrasName = document.querySelector("#gift-extra").value.trim();
  const extrasPrice = Math.max(0, Number(document.querySelector("#gift-extra-price").value) || 0);
  const knownProductsTotal = checkedProducts.reduce((sum, product) => sum + (Number.isFinite(product.price) ? product.price : 0), 0);
  const hasUnknownPrice = checkedProducts.some((product) => !Number.isFinite(product.price));
  const total = Number(sizeInput.dataset.price) + knownProductsTotal + extrasPrice;
  const details = [`Box ${sizeName}`, ...checkedProducts.map((product) => product.name)];
  if (extrasName) details.push(`Tambahan: ${extrasName}${extrasPrice ? ` (${rupiah(extrasPrice)})` : ""}`);
  if (document.querySelector("#gift-card").checked) details.push(`Kartu ucapan: ${document.querySelector("#gift-message").value.trim() || "pesan menyusul"}`);
  if (document.querySelector("#gift-request").value.trim()) details.push(`Permintaan: ${document.querySelector("#gift-request").value.trim()}`);
  const giftId = `gift-${Date.now()}`;
  addToCart({ id: giftId, name: "Custom Gift Box", price: hasUnknownPrice ? null : total, detail: details.join(" • ") });
  document.querySelector("#cart-trigger").focus();
  openCart();
});

// Cart and checkout
cartItems.addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove-id]");
  if (quantityButton) {
    const item = cart.find((entry) => entry.id === quantityButton.dataset.cartId);
    if (!item) return;
    item.qty += Number(quantityButton.dataset.quantity);
    if (item.qty <= 0) cart = cart.filter((entry) => entry !== item);
    renderCart();
  }
  if (removeButton) {
    cart = cart.filter((entry) => entry.id !== removeButton.dataset.removeId);
    renderCart();
  }
});
document.querySelector("#cart-trigger").addEventListener("click", openCart);
document.querySelectorAll("[data-open-cart]").forEach((button) => button.addEventListener("click", openCart));
document.querySelectorAll("[data-close-cart]").forEach((button) => button.addEventListener("click", closeCart));
document.querySelector("#checkout-toggle").addEventListener("click", () => {
  if (!cart.length) return;
  checkoutForm.hidden = false;
  document.querySelector("#checkout-toggle").hidden = true;
  checkoutForm.scrollIntoView({ behavior: "smooth", block: "start" });
  document.querySelector("#buyer-name").focus({ preventScroll: true });
});
document.querySelector("#back-to-cart").addEventListener("click", () => {
  checkoutForm.hidden = true;
  document.querySelector("#checkout-toggle").hidden = false;
});
checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!cart.length) return;
  const message = makeOrderMessage(new FormData(checkoutForm));
  const recipient = whatsappNumber.replace(/\D/g, "");
  if (!recipient) {
    showToast("Nomor WhatsApp toko belum diatur");
    return;
  }
  window.location.href = `https://api.whatsapp.com/send?phone=${recipient}&text=${encodeURIComponent(message)}`;
});

// Mobile navigation
const menuToggle = document.querySelector("#menu-toggle");
menuToggle.addEventListener("click", () => {
  const isOpen = document.querySelector("#main-nav").classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll("#main-nav a").forEach((link) => link.addEventListener("click", () => {
  document.querySelector("#main-nav").classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

document.querySelector("#current-year").textContent = new Date().getFullYear();
renderProducts();
renderCart();
updateGiftTotal();
