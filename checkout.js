// Validação do cliente e montagem da mensagem de WhatsApp. Sem DOM.

import { CONFIG } from "./config.js";
import { formatBRL } from "./utils.js";

/** Código de referência do pedido (identifica a conversa no WhatsApp). */
export const generateOrderCode = () => "FS-" + Date.now().toString(36).toUpperCase().slice(-6);

export function validateCustomer({ name, phone, address }) {
    const errors = {};
    if (name.trim().length < 3 || !/\p{L}/u.test(name)) {
        errors.name = "Informe seu nome completo.";
    }
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) {
        errors.phone = "Informe um telefone com DDD, ex.: (11) 99999-9999.";
    }
    if (address.trim().length < 8) {
        errors.address = "Informe rua, número, bairro e cidade.";
    }
    return { ok: Object.keys(errors).length === 0, errors };
}

export function buildWhatsAppMessage({ orderCode, customer, gift, payment, lines, coupon, totals }) {
    const itemsList = lines
        .map(({ product, qty }) => `• ${qty}x ${product.nome} (${formatBRL(product.preco * qty)})`)
        .join("\n");

    return [
        `🎪 *NOVO PEDIDO ${orderCode} - ${CONFIG.storeName.toUpperCase()}* 🎪`,
        "",
        `*Cliente:* ${customer.name}`,
        `*Telefone:* ${customer.phone}`,
        `*Endereço:* ${customer.address}`,
        `*Embrulho Presente:* ${gift ? "Sim (Embrulho Grátis 🎀)" : "Não"}`,
        "",
        "*Itens do Pedido:*",
        itemsList,
        "",
        `*Subtotal:* ${formatBRL(totals.subtotal)}`,
        coupon ? `*Cupom ${coupon.code}:* - ${formatBRL(totals.discount)}` : null,
        `*Frete:* ${totals.shipping === 0 ? "GRÁTIS" : formatBRL(totals.shipping)}`,
        totals.pixDiscount > 0
            ? `*Desconto Pix (${CONFIG.pixDiscountPct}%):* - ${formatBRL(totals.pixDiscount)}`
            : null,
        `*Pagamento:* ${payment}`,
        `*Total Final:* *${formatBRL(totals.total)}*`,
        "",
        "Olá! Gostaria de confirmar meu pedido acima. 😊",
    ]
        .filter((line) => line !== null)
        .join("\n");
}

export const buildWhatsAppUrl = (message) =>
    `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;