// Renderização do DOM. Todo texto dinâmico passa por escapeHtml (ou textContent).

import { CONFIG } from "./config.js";
import { calculateTotals, getCoupon, getLines } from "./cart.js";
import { escapeHtml, formatBRL, pluralize } from "./utils.js";

const $ = (id) => document.getElementById(id);

export const refreshIcons = () => window.lucide?.createIcons();

const CATEGORY_STYLES = {
    Todos: { cardBg: "bg-amber-50", badge: "bg-amber-100 text-amber-800" },
    "Blocos & Construção": { cardBg: "bg-amber-50", badge: "bg-amber-100 text-amber-900" },
    "Aventura & Espaço": { cardBg: "bg-blue-50", badge: "bg-blue-100 text-blue-800" },
    Educativos: { cardBg: "bg-emerald-50", badge: "bg-emerald-100 text-emerald-800" },
    "Criatividade & Arte": { cardBg: "bg-rose-50", badge: "bg-rose-100 text-rose-800" },
    "Clássicos & Pelúcias": { cardBg: "bg-purple-50", badge: "bg-purple-100 text-purple-800" },
};

// ---------------------------------------------------------------------
// Toast
// ---------------------------------------------------------------------
export function showToast(message, type = "success") {
    const tone =
        type === "success"
            ? "bg-brand-navy text-white border-brand-yellow"
            : "bg-brand-coral-dark text-white border-brand-navy";

    const toast = document.createElement("div");
    toast.className = `${tone} border-2 px-4 py-3 rounded-2xl shadow-xl font-medium text-sm flex items-center gap-2.5 transform transition-all duration-300 motion-reduce:transition-none translate-y-4 opacity-0 pointer-events-auto`;

    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = type === "success" ? "✨" : "⚠️";
    const text = document.createElement("span");
    text.textContent = message; // textContent: nunca interpreta HTML
    toast.append(icon, text);

    $("toast-container").appendChild(toast);
    requestAnimationFrame(() => toast.classList.remove("translate-y-4", "opacity-0"));
    setTimeout(() => {
        toast.classList.add("translate-y-4", "opacity-0");
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}

// ---------------------------------------------------------------------
// Catálogo
// ---------------------------------------------------------------------
export function renderCategoryPills(categories, active) {
    $("category-pills").innerHTML = categories
        .map((cat) => {
            const isActive = cat === active;
            const classes = isActive
                ? "bg-brand-navy text-white border-brand-navy shadow-sm"
                : "bg-brand-cream text-slate-700 border-slate-200 hover:border-brand-navy";
            return `<button type="button" data-action="set-category" data-category="${escapeHtml(cat)}" aria-pressed="${isActive}" class="shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-bold border-2 transition cursor-pointer ${classes}">${escapeHtml(cat)}</button>`;
        })
        .join("");
}

/** Imagem do produto; se falhar, o listener de `error` (main.js) troca pelo emoji de data-fallback. */
function productMedia(product, imgClass, size) {
    const icon = product.icone || "🎁";
    if (!product.imagem) return `<span aria-hidden="true">${escapeHtml(icon)}</span>`;
    return `<img src="${escapeHtml(product.imagem)}" alt="${escapeHtml(product.nome)}" width="${size}" height="${size}" loading="lazy" decoding="async" data-fallback="${escapeHtml(icon)}" class="${imgClass}">`;
}

function productCard(product) {
    const style = CATEGORY_STYLES[product.categoria] ?? CATEGORY_STYLES.Todos;
    const outOfStock = product.estoque <= 0;
    const lowStock = !outOfStock && product.estoque <= CONFIG.lowStockLimit;
    const name = escapeHtml(product.nome);

    const stockBadge = outOfStock
        ? `<span class="absolute top-3 right-3 bg-slate-200 text-slate-700 font-bold text-xs px-2.5 py-1 rounded-full">Esgotado</span>`
        : lowStock
            ? `<span class="absolute top-3 right-3 bg-brand-coral-dark text-white font-bold text-xs px-2.5 py-1 rounded-full animate-pulse motion-reduce:animate-none">Últimas ${product.estoque} un!</span>`
            : `<span class="absolute top-3 right-3 bg-white/80 text-emerald-800 font-semibold text-xs px-2.5 py-1 rounded-full">${product.estoque} em estoque</span>`;

    const buttonClasses = outOfStock
        ? "bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed"
        : "bg-brand-yellow hover:bg-amber-400 text-brand-navy border-brand-navy shadow-btn active:translate-y-0.5 cursor-pointer";

    return `
    <article class="bg-white border-2 border-brand-navy rounded-3xl overflow-hidden shadow-playful hover:shadow-playful-hover hover:-translate-y-1 transition-all duration-200 flex flex-col">
      <div class="${style.cardBg} p-6 relative border-b-2 border-brand-navy/10 flex flex-col items-center justify-center min-h-[175px]">
        <span class="absolute top-3 left-3 bg-white border border-brand-navy text-brand-navy font-display font-bold text-xs px-2.5 py-1 rounded-full shadow-sm">${escapeHtml(product.faixa_etaria)}</span>
        ${stockBadge}
        <div class="text-6xl sm:text-7xl drop-shadow-sm transform transition-transform duration-300 hover:scale-110 select-none my-2">
          ${productMedia(product, "w-32 h-32 object-contain", 128)}
        </div>
      </div>
      <div class="p-5 flex-1 flex flex-col justify-between">
        <div>
          <span class="inline-block ${style.badge} text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg mb-2">${escapeHtml(product.categoria)}</span>
          <h3 class="font-display font-bold text-xl text-brand-navy leading-snug">${name}</h3>
          <p class="text-sm text-slate-600 mt-1.5 line-clamp-2">${escapeHtml(product.descricao)}</p>
        </div>
        <div class="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <span class="text-[11px] text-slate-500 block font-medium">À vista ou 3x s/ juros</span>
            <span class="font-display font-bold text-2xl text-brand-navy">${formatBRL(product.preco)}</span>
          </div>
          <button type="button" data-action="add" data-id="${product.id}" ${outOfStock ? "disabled" : ""}
            aria-label="${outOfStock ? "Indisponível" : "Adicionar"}: ${name}"
            class="${buttonClasses} font-display font-bold text-sm px-4 py-2.5 rounded-2xl border-2 transition inline-flex items-center gap-1.5">
            <i data-lucide="plus" aria-hidden="true" class="w-4 h-4"></i>
            <span>${outOfStock ? "Indisponível" : "Adicionar"}</span>
          </button>
        </div>
      </div>
    </article>`;
}

export function renderProducts(list) {
    const grid = $("product-grid");
    const empty = $("empty-state");
    $("product-count-badge").textContent = `Mostrando ${pluralize(list.length, "brinquedo", "brinquedos")}`;

    if (list.length === 0) {
        grid.innerHTML = "";
        empty.classList.remove("hidden");
        return;
    }
    empty.classList.add("hidden");
    grid.innerHTML = list.map(productCard).join("");
    refreshIcons();
}

// ---------------------------------------------------------------------
// Carrinho
// ---------------------------------------------------------------------
function cartLine({ qty, product }) {
    const name = escapeHtml(product.nome);
    const btn = "w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-brand-navy flex items-center justify-center cursor-pointer";
    return `
    <div class="bg-white border-2 border-slate-200 rounded-2xl p-3 flex items-center gap-3">
      <div class="w-14 h-14 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-3xl shrink-0">
        ${productMedia(product, "w-12 h-12 object-contain", 48)}
      </div>
      <div class="flex-1 min-w-0">
        <h5 class="font-display font-bold text-sm text-brand-navy truncate">${name}</h5>
        <div class="text-xs font-bold text-blue-700 mt-0.5">${formatBRL(product.preco)}</div>
        <div class="flex items-center gap-2 mt-2">
          <button type="button" data-action="cart-dec" data-id="${product.id}" aria-label="Diminuir quantidade de ${name}" class="${btn}">-</button>
          <span class="text-xs font-bold w-5 text-center" aria-label="Quantidade: ${qty}">${qty}</span>
          <button type="button" data-action="cart-inc" data-id="${product.id}" aria-label="Aumentar quantidade de ${name}" class="${btn}">+</button>
        </div>
      </div>
      <button type="button" data-action="cart-remove" data-id="${product.id}" aria-label="Remover ${name} do carrinho" title="Remover" class="p-2 text-slate-500 hover:text-red-700 transition cursor-pointer">
        <i data-lucide="trash-2" aria-hidden="true" class="w-4 h-4"></i>
      </button>
    </div>`;
}

export function renderCart() {
    const lines = getLines();
    const t = calculateTotals(null);
    const coupon = getCoupon();
    const itemsLabel = pluralize(t.totalItems, "item", "itens");

    // Cabeçalho / botão do carrinho
    $("cart-badge").textContent = t.totalItems;
    $("cart-trigger").setAttribute("aria-label", `Abrir carrinho, ${itemsLabel}`);
    $("cart-subtitle").textContent = `${t.totalItems} ${t.totalItems === 1 ? "item selecionado" : "itens selecionados"}`;

    // Barra de frete grátis
    const pct = Math.min(100, Math.round((t.afterDiscount / CONFIG.freeShippingThreshold) * 100));
    const remaining = Math.max(0, CONFIG.freeShippingThreshold - t.afterDiscount);
    $("shipping-progress-bar").style.width = `${pct}%`;
    $("shipping-progress-track").setAttribute("aria-valuenow", String(pct));
    $("shipping-progress-text").innerHTML =
        t.afterDiscount >= CONFIG.freeShippingThreshold
            ? `<span class="text-emerald-800 font-bold">🎉 Parabéns! Você ganhou Frete Grátis!</span><span>100%</span>`
            : `<span>Faltam <strong>${formatBRL(remaining)}</strong> para Frete Grátis!</span><span>${pct}%</span>`;

    // Totais
    $("cart-subtotal").textContent = formatBRL(t.subtotal);
    $("cart-discount-row").classList.toggle("hidden", t.discount === 0);
    $("cart-discount-label").textContent = coupon ? `Desconto (${coupon.code})` : "Desconto";
    $("cart-discount").textContent = `- ${formatBRL(t.discount)}`;
    $("cart-shipping").textContent = t.shipping === 0 ? "GRÁTIS" : formatBRL(t.shipping);
    $("cart-total").textContent = formatBRL(t.total);
    $("cart-pix-note").textContent = `Pagando com Pix você ganha mais ${CONFIG.pixDiscountPct}% de desconto nos produtos.`;

    // Itens
    const container = $("cart-items-container");
    if (lines.length === 0) {
        $("cart-footer").classList.add("hidden");
        container.innerHTML = `
      <div class="text-center py-12 space-y-3">
        <div class="text-6xl" aria-hidden="true">🛒</div>
        <h4 class="font-display font-bold text-xl text-brand-navy">Seu carrinho está vazio</h4>
        <p class="text-sm text-slate-600 max-w-xs mx-auto">Que tal escolher alguns brinquedos incríveis para encher esta caixa de alegria?</p>
        <button type="button" data-action="close-cart" class="mt-2 bg-brand-yellow text-brand-navy font-display font-bold text-sm px-5 py-2.5 rounded-xl border-2 border-brand-navy shadow-btn cursor-pointer">Ver Brinquedos</button>
      </div>`;
        return;
    }

    $("cart-footer").classList.remove("hidden");
    container.innerHTML = lines.map(cartLine).join("");
    refreshIcons();
}

export function showCouponFeedback(result) {
    const el = $("coupon-feedback");
    if (result.cleared) {
        el.classList.add("hidden");
        return;
    }
    const ok = result.ok;
    el.textContent = ok
        ? `🎉 Cupom ${result.coupon.code} aplicado! ${result.coupon.pct}% de desconto no subtotal.`
        : "❌ Cupom inválido. Experimente SORRISO10.";
    el.className = `text-xs mt-1 font-semibold block ${ok ? "text-emerald-800" : "text-red-700"}`;
}

export function resetCouponUI() {
    $("coupon-input").value = "";
    $("coupon-feedback").classList.add("hidden");
}

// ---------------------------------------------------------------------
// Checkout
// ---------------------------------------------------------------------
export function renderCheckoutSummary(payment) {
    const t = calculateTotals(payment);
    const coupon = getCoupon();

    $("checkout-items-count").textContent = pluralize(t.totalItems, "item", "itens");
    $("checkout-subtotal").textContent = formatBRL(t.subtotal);
    $("checkout-discount-row").classList.toggle("hidden", t.discount === 0);
    $("checkout-discount-label").textContent = coupon ? `Cupom (${coupon.code}):` : "Cupom:";
    $("checkout-discount").textContent = `- ${formatBRL(t.discount)}`;
    $("checkout-shipping").textContent = t.shipping === 0 ? "GRÁTIS" : formatBRL(t.shipping);
    $("checkout-pix-row").classList.toggle("hidden", t.pixDiscount === 0);
    $("checkout-pix-label").textContent = `Desconto Pix (${CONFIG.pixDiscountPct}%):`;
    $("checkout-pix-discount").textContent = `- ${formatBRL(t.pixDiscount)}`;
    $("checkout-final-total").textContent = formatBRL(t.total);
}

export function showCheckoutView(view) {
    $("checkout-form").classList.toggle("hidden", view !== "form");
    $("checkout-whatsapp-view").classList.toggle("hidden", view !== "whatsapp");
}

export function renderWhatsAppView({ orderCode, customer, payment, total, url }) {
    $("order-number-display").textContent = orderCode;
    $("success-cust-name").textContent = customer.name;
    $("success-cust-address").textContent = customer.address;
    $("success-payment").textContent = payment;
    $("success-total").textContent = formatBRL(total);
    $("whatsapp-reopen").href = url;
}

const FIELDS = ["name", "phone", "address"];

export function clearFieldError(input) {
    const err = document.getElementById(`err-${input.id}`);
    input.removeAttribute("aria-invalid");
    if (err) {
        err.textContent = "";
        err.classList.add("hidden");
    }
}

export function clearFieldErrors() {
    FIELDS.forEach((f) => clearFieldError($(`cust-${f}`)));
}

export function showFieldErrors(errors) {
    clearFieldErrors();
    let first = null;
    for (const field of FIELDS) {
        if (!errors[field]) continue;
        const input = $(`cust-${field}`);
        const err = $(`err-cust-${field}`);
        input.setAttribute("aria-invalid", "true");
        err.textContent = errors[field];
        err.classList.remove("hidden");
        first ??= input;
    }
    first?.focus();
}