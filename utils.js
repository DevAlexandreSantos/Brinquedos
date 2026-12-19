// Funções utilitárias puras (sem DOM).

const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Escapa texto para uso seguro dentro de template strings de HTML (conteúdo e atributos). */
export const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);

/** Formata centavos como moeda brasileira. */
export const formatBRL = (cents) =>
    (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Percentual de um valor em centavos, arredondado para centavo inteiro. */
export const percentOf = (cents, pct) => Math.round((cents * pct) / 100);

/** Minúsculas e sem acentos, para busca ("memoria" encontra "Memória"). */
export const normalize = (value) =>
    String(value ?? "")
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase()
        .trim();

export const debounce = (fn, wait = 150) => {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), wait);
    };
};

export const pluralize = (n, one, many) => `${n} ${n === 1 ? one : many}`;