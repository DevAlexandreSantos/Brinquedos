// Estado do carrinho e cálculo de totais. Sem DOM.
// O carrinho guarda APENAS { id, qty }: preço, nome e estoque vêm sempre do catálogo.

import { CONFIG } from "./config.js";
import { PRODUCTS } from "./products.js";
import { percentOf } from "./utils.js";

let items = []; // [{ id, qty }]
let coupon = null; // { code, pct }

export const getProduct = (id) => PRODUCTS.find((p) => p.id === id);

/** Valida o que veio do localStorage: descarta lixo, produtos inexistentes e limita ao estoque. */
function sanitize(list) {
  if (!Array.isArray(list)) return [];
  const qtyById = new Map();
  for (const entry of list) {
    const id = Number(entry?.id);
    const qty = Math.floor(Number(entry?.qty));
    const product = getProduct(id);
    if (!product || product.estoque <= 0 || !Number.isFinite(qty) || qty < 1) continue;
    qtyById.set(id, (qtyById.get(id) ?? 0) + qty);
  }
  return [...qtyById].map(([id, qty]) => ({
    id,
    qty: Math.min(qty, getProduct(id).estoque),
  }));
}

function persist() {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(items));
  } catch {
    /* storage indisponível: o carrinho continua funcionando em memória */
  }
}

export function loadCart() {
  try {
    const raw = localStorage.getItem(CONFIG.storageKey);
    items = sanitize(raw ? JSON.parse(raw) : []);
  } catch {
    items = [];
  }
}

/** Linhas do carrinho já combinadas com o produto do catálogo. */
export const getLines = () =>
  items.map(({ id, qty }) => ({ id, qty, product: getProduct(id) }));

export function addItem(id) {
  const product = getProduct(id);
  if (!product || product.estoque <= 0) return { ok: false, reason: "unavailable" };

  const line = items.find((i) => i.id === id);
  if (line) {
    if (line.qty >= product.estoque) {
      return { ok: false, reason: "stock", limit: product.estoque };
    }
    line.qty += 1;
  } else {
    items.push({ id, qty: 1 });
  }
  persist();
  return { ok: true, product };
}

export function changeQty(id, delta) {
  const index = items.findIndex((i) => i.id === id);
  const product = getProduct(id);
  if (index === -1 || !product) return { ok: false, reason: "missing" };

  const next = items[index].qty + delta;
  if (next <= 0) {
    items.splice(index, 1);
  } else if (next > product.estoque) {
    return { ok: false, reason: "stock", limit: product.estoque };
  } else {
    items[index].qty = next;
  }
  persist();
  return { ok: true };
}

export function removeItem(id) {
  items = items.filter((i) => i.id !== id);
  persist();
}

export function clearCart() {
  items = [];
  persist();
}

export const getCoupon = () => coupon;
export const clearCoupon = () => {
  coupon = null;
};

export function applyCoupon(raw) {
  const code = String(raw ?? "").trim().toUpperCase();
  if (!code) {
    coupon = null;
    return { ok: true, cleared: true, coupon: null };
  }
  if (!Object.hasOwn(CONFIG.coupons, code)) {
    coupon = null;
    return { ok: false, coupon: null };
  }
  coupon = { code, pct: CONFIG.coupons[code].pct };
  return { ok: true, cleared: false, coupon };
}

/**
 * Única fonte de verdade para os valores (tudo em centavos inteiros).
 * Regras:
 *  - cupom: % sobre os produtos;
 *  - frete grátis: valor dos produtos JÁ COM cupom >= limite;
 *  - Pix: % sobre os produtos já com cupom (o frete não entra);
 *  - `payment` null = forma de pagamento ainda não escolhida (carrinho).
 */
export function calculateTotals(payment = null) {
  const subtotal = items.reduce((sum, { id, qty }) => sum + getProduct(id).preco * qty, 0);
  const discount = coupon ? percentOf(subtotal, coupon.pct) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping =
    subtotal === 0 || afterDiscount >= CONFIG.freeShippingThreshold ? 0 : CONFIG.standardShipping;
  const pixDiscount = payment === "Pix" ? percentOf(afterDiscount, CONFIG.pixDiscountPct) : 0;
  const total = afterDiscount + shipping - pixDiscount;
  const totalItems = items.reduce((sum, { qty }) => sum + qty, 0);

  return { subtotal, discount, afterDiscount, shipping, pixDiscount, total, totalItems };
}
