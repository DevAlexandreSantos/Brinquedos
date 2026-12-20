// Ponto de entrada: liga eventos (event delegation) e orquestra os módulos.

import { CONFIG, PAYMENT } from "./config.js";
import {
  addItem,
  applyCoupon,
  calculateTotals,
  changeQty,
  clearCart,
  clearCoupon,
  getCoupon,
  getLines,
  loadCart,
  removeItem,
} from "./cart.js";
import { filters, getCategories, getVisibleProducts, resetFilters } from "./catalog.js";
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  generateOrderCode,
  validateCustomer,
} from "./checkout.js";
import { closeDialog, focusInitial, openDialog } from "./dialogs.js";
import {
  clearFieldError,
  clearFieldErrors,
  refreshIcons,
  renderCart,
  renderCategoryPills,
  renderCheckoutSummary,
  renderLoading,
  renderProducts,
  renderWhatsAppView,
  resetCouponUI,
  showCheckoutView,
  showCouponFeedback,
  showFieldErrors,
  showToast,
} from "./ui.js";
import { DEFAULT_PRODUCTS, setProducts } from "./products.js";
import { describeSheetError, fetchSheetCSV, normalizeSheetUrl, parseSheet } from "./sheet.js";
import { debounce } from "./utils.js";

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------
// Imagens quebradas: troca pelo emoji (o evento `error` não "borbulha", por isso captura)
// ---------------------------------------------------------------------
document.addEventListener(
  "error",
  (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.dataset.fallback) return;
    const span = document.createElement("span");
    span.setAttribute("aria-hidden", "true");
    span.textContent = img.dataset.fallback;
    img.replaceWith(span);
  },
  true,
);

// ---------------------------------------------------------------------
// Catálogo
// ---------------------------------------------------------------------
const refreshPills = () => renderCategoryPills(getCategories(), filters.category);
const refreshProducts = () => renderProducts(getVisibleProducts());

function handleResetFilters() {
  resetFilters();
  $("search-input").value = "";
  $("age-filter").value = "all";
  $("sort-filter").value = "featured";
  refreshPills();
  refreshProducts();
}

// ---------------------------------------------------------------------
// Carrinho
// ---------------------------------------------------------------------
function stockToast(result) {
  if (result.reason === "stock") {
    showToast(`Limite de estoque atingido (${result.limit} un.)`, "error");
  }
}

function handleAdd(id) {
  const result = addItem(id);
  if (!result.ok) return stockToast(result);
  renderCart();
  showToast(`"${result.product.nome}" adicionado ao carrinho!`);
}

function handleChangeQty(id, delta) {
  const result = changeQty(id, delta);
  if (!result.ok) return stockToast(result);
  renderCart();
}

function handleApplyCoupon(e) {
  e.preventDefault();
  const result = applyCoupon($("coupon-input").value);
  showCouponFeedback(result);
  if (result.ok && !result.cleared) showToast(`Cupom de ${result.coupon.pct}% aplicado com sucesso!`);
  renderCart();
}

// ---------------------------------------------------------------------
// Checkout (pedido finalizado pelo WhatsApp)
// ---------------------------------------------------------------------
const getSelectedPayment = () =>
  document.querySelector('input[name="payment-method"]:checked')?.value ?? PAYMENT.PIX;

function openCheckout() {
  if (getLines().length === 0) return;
  showCheckoutView("form");
  renderCheckoutSummary(getSelectedPayment());
  openDialog("checkout");
}

function readCustomer() {
  return {
    name: $("cust-name").value,
    phone: $("cust-phone").value.trim(),
    address: $("cust-address").value.trim(),
  };
}

function handleCheckoutSubmit(e) {
  e.preventDefault();
  if (getLines().length === 0) return closeDialog();

  const customer = readCustomer();
  customer.name = customer.name.trim();
  const { ok, errors } = validateCustomer(customer);
  if (!ok) {
    showFieldErrors(errors);
    showToast("Confira os campos destacados.", "error");
    return;
  }
  clearFieldErrors();

  const payment = getSelectedPayment();
  const totals = calculateTotals(payment);
  const orderCode = generateOrderCode();
  const message = buildWhatsAppMessage({
    orderCode,
    customer,
    gift: $("cust-gift").checked,
    payment,
    lines: getLines(),
    coupon: getCoupon(),
    totals,
  });
  const url = buildWhatsAppUrl(message);

  // O carrinho NÃO é limpo aqui: só depois que o cliente confirmar que enviou a mensagem.
  window.open(url, "_blank", "noopener");
  renderWhatsAppView({ orderCode, customer, payment, total: totals.total, url });
  showCheckoutView("whatsapp");
  focusInitial();
}

function confirmSent() {
  clearCart();
  clearCoupon();
  resetCouponUI();
  $("checkout-form").reset();
  clearFieldErrors();
  renderCart();
  closeDialog();
  showToast("Obrigado! Vamos confirmar seu pedido pelo WhatsApp.");
  if (typeof confetti === "function") {
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#FFD166", "#2563EB", "#EF4444", "#10B981"],
      disableForReducedMotion: true,
    });
  }
}

function backToOrder() {
  showCheckoutView("form");
  renderCheckoutSummary(getSelectedPayment());
  focusInitial();
}

// ---------------------------------------------------------------------
// Event delegation
// ---------------------------------------------------------------------
document.addEventListener("click", (e) => {
  // Clique no fundo escuro do modal de checkout (fora do painel)
  if (e.target.id === "checkout-modal") return closeDialog();

  const el = e.target.closest("[data-action]");
  if (!el) return;
  const id = Number(el.dataset.id);

  switch (el.dataset.action) {
    case "open-cart": return openDialog("cart");
    case "close-cart": return closeDialog();
    case "open-checkout": return openCheckout();
    case "close-checkout": return closeDialog();
    case "set-category":
      filters.category = el.dataset.category;
      refreshPills();
      return refreshProducts();
    case "reset-filters": return handleResetFilters();
    case "add": return handleAdd(id);
    case "cart-inc": return handleChangeQty(id, 1);
    case "cart-dec": return handleChangeQty(id, -1);
    case "cart-remove":
      removeItem(id);
      return renderCart();
    case "confirm-sent": return confirmSent();
    case "back-to-order": return backToOrder();
  }
});

// ---------------------------------------------------------------------
// Catálogo: planilha do Google (se configurada) com fallback seguro
// ---------------------------------------------------------------------
function readCachedSheet() {
  try {
    const csv = localStorage.getItem(CONFIG.catalogCacheKey);
    return csv ? parseSheet(csv) : null;
  } catch {
    return null;
  }
}

async function loadCatalog() {
  if (!CONFIG.sheetCsvUrl) {
    console.info("[Fábrica de Sorrisos] sheetCsvUrl está vazio em js/config.js: usando o catálogo padrão.");
    return setProducts(DEFAULT_PRODUCTS);
  }

  renderLoading();
  try {
    const csv = await fetchSheetCSV(normalizeSheetUrl(CONFIG.sheetCsvUrl), CONFIG.sheetTimeoutMs);
    const products = parseSheet(csv); // valida antes de guardar
    setProducts(products);
    console.info(`[Fábrica de Sorrisos] Catálogo carregado da planilha: ${products.length} produto(s).`);
    try {
      localStorage.setItem(CONFIG.catalogCacheKey, csv);
    } catch {
      /* sem cache: tudo bem */
    }
  } catch (error) {
    console.warn("Falha ao ler a planilha:", error);
    const cached = readCachedSheet();
    setProducts(cached ?? DEFAULT_PRODUCTS);
    showToast(
      `Planilha: ${describeSheetError(error)} ` +
        (cached ? "Mostrando o último catálogo salvo." : "Mostrando o catálogo padrão."),
      "error",
      9000,
    );
  }
}

// ---------------------------------------------------------------------
// Inicialização
// ---------------------------------------------------------------------
async function init() {
  window.__fsReady = true; // a página confere isto para avisar se a loja não iniciou
  console.info("[Fábrica de Sorrisos] v3 (módulos + planilha) iniciada.");
  // Eventos primeiro: a página responde mesmo enquanto a planilha carrega.
  $("search-input").addEventListener(
    "input",
    debounce((e) => {
      filters.query = e.target.value;
      refreshProducts();
    }, 150),
  );
  $("age-filter").addEventListener("change", (e) => {
    filters.age = e.target.value;
    refreshProducts();
  });
  $("sort-filter").addEventListener("change", (e) => {
    filters.sort = e.target.value;
    refreshProducts();
  });
  $("coupon-form").addEventListener("submit", handleApplyCoupon);

  const form = $("checkout-form");
  form.addEventListener("submit", handleCheckoutSubmit);
  form.addEventListener("change", (e) => {
    if (e.target.name === "payment-method") renderCheckoutSummary(getSelectedPayment());
  });
  form.addEventListener("input", (e) => {
    if (e.target.getAttribute("aria-invalid") === "true") clearFieldError(e.target);
  });

  refreshIcons();
  await loadCatalog();
  loadCart(); // depois do catálogo: valida ids e estoque do carrinho salvo
  refreshPills();
  refreshProducts();
  renderCart();
  refreshIcons();
}

init();
