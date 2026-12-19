// Configurações centrais da loja.
// ATENÇÃO: todos os valores monetários são em CENTAVOS (inteiros).

export const CONFIG = Object.freeze({
  storeName: "Fábrica de Sorrisos",
  whatsappNumber: "5511995201429", // formato internacional, só dígitos
  freeShippingThreshold: 19900, // R$ 199,00 (valor dos produtos, já com cupom)
  standardShipping: 1990, // R$ 19,90
  pixDiscountPct: 5, // incide só sobre os produtos (não sobre o frete)
  lowStockLimit: 5,
  storageKey: "fs_cart",
  // Cupons no front-end NÃO são segredo: qualquer um vê no código.
  // Para cupons de verdade, valide no servidor.
  coupons: Object.freeze({
    SORRISO10: { pct: 10 },
    FABRICA10: { pct: 10 },
  }),
});

export const PAYMENT = Object.freeze({
  PIX: "Pix",
  CARD: "Cartão de Crédito",
  BOLETO: "Boleto Bancário",
});