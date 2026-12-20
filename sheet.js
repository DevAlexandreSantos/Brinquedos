// Leitura dos produtos a partir de uma planilha do Google publicada como CSV.
// Sem DOM. Aceita nomes de coluna flexíveis (ver COLUMN_ALIASES).

import { normalize } from "./utils.js";

const COLUMN_ALIASES = {
  id: ["id", "codigo", "sku"],
  nome: ["nome", "produto", "nome do produto", "item", "name", "titulo"],
  categoria: ["categoria", "category"],
  faixa_etaria: ["faixa_etaria", "faixa etaria", "faixa", "idade"],
  idadeMin: ["idade_min", "idade minima", "idademin"],
  preco: ["preco", "valor", "preco de venda", "preco unitario", "valor unitario", "price"],
  estoque: ["estoque", "stock", "quantidade", "qtd"],
  descricao: ["descricao", "description", "detalhes"],
  icone: ["icone", "emoji"],
  imagem: ["imagem", "foto", "image", "img"],
};

const slug = (text) => normalize(text).replace(/[\s-]+/g, "_");
const HEADER_LOOKUP = new Map(
  Object.entries(COLUMN_ALIASES).flatMap(([key, names]) => names.map((n) => [slug(n), key])),
);

/** Parser de CSV (aspas, "" escapado, vírgulas e quebras de linha dentro de aspas, BOM). */
export function parseCSV(text) {
  const src = String(text).replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"' && field === "") {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += c;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

/** "R$ 1.234,56" | "64,00" | "64.5" | "64" -> centavos (ou NaN). */
export function parsePrice(raw) {
  let s = String(raw ?? "").replace(/[^\d.,]/g, "");
  if (!s) return NaN;
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma !== -1 && lastDot !== -1) {
    // o último separador é o decimal
    const decimal = lastComma > lastDot ? "," : ".";
    const thousand = decimal === "," ? "." : ",";
    s = s.split(thousand).join("").replace(decimal, ".");
  } else if (lastComma !== -1) {
    s = s.replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, ""); // "1.234" = mil duzentos e trinta e quatro
  }
  const value = Number(s);
  return Number.isFinite(value) ? Math.round(value * 100) : NaN;
}

/** Converte o texto CSV em produtos válidos. Lança Error com mensagem clara se a planilha não servir. */
export function parseSheet(csvText) {
  const [header, ...body] = parseCSV(csvText);
  if (!header) throw new Error("a planilha está vazia.");

  const col = {};
  header.forEach((h, i) => {
    const key = HEADER_LOOKUP.get(slug(h));
    if (key && !(key in col)) col[key] = i;
  });
  if (col.nome === undefined || col.preco === undefined) {
    const found = header.map((h) => h.trim()).filter(Boolean).slice(0, 8).join(", ") || "nenhuma";
    throw new Error(
      `não achei as colunas "nome" e "preco" na primeira linha (colunas lidas: ${found}). ` +
        "Se aparecer HTML/login aí, a planilha não está publicada como CSV.",
    );
  }

  const rows = [];
  for (const cells of body) {
    const get = (key) => (col[key] === undefined ? "" : (cells[col[key]] ?? "").trim());
    const nome = get("nome");
    const preco = parsePrice(get("preco"));
    if (!nome || !Number.isFinite(preco) || preco <= 0) continue; // linha incompleta: ignora
    rows.push({ get, nome, preco });
  }

  // IDs: respeita os da planilha (únicos e inteiros) e gera os que faltam.
  const used = new Set();
  const explicit = rows.map(({ get }) => {
    const id = Number.parseInt(get("id"), 10);
    if (!Number.isInteger(id) || id <= 0 || used.has(id)) return null;
    used.add(id);
    return id;
  });
  let next = 1;

  const products = rows.map(({ get, nome, preco }, index) => {
    let id = explicit[index];
    if (id === null) {
      while (used.has(next)) next++;
      id = next;
      used.add(id);
    }
    let faixa = get("faixa_etaria");
    if (/^\d+$/.test(faixa)) faixa = `${faixa}+ anos`;
    const explicitMin = Number.parseInt(get("idadeMin"), 10);
    const idadeMin = Number.isInteger(explicitMin)
      ? explicitMin
      : Number.parseInt((faixa.match(/\d+/) ?? ["0"])[0], 10);
    const imagem = get("imagem");

    return {
      id,
      nome,
      categoria: get("categoria") || "Outros",
      faixa_etaria: faixa || "Todas as idades",
      idadeMin,
      preco,
      estoque: Math.max(0, Number.parseInt(get("estoque"), 10) || 0),
      descricao: get("descricao"),
      icone: get("icone") || "🎁",
      imagem: /^\s*javascript:/i.test(imagem) ? "" : imagem,
    };
  });

  if (products.length === 0) throw new Error("nenhuma linha com nome e preço válidos.");
  return products;
}

export async function fetchSheetCSV(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Aceita o link em qualquer formato que o usuário costuma copiar e devolve um link CSV:
 *  - .../pubhtml  (Publicar na Web > "Página da Web")  -> .../pub?output=csv
 *  - .../pub?... sem output=csv                         -> acrescenta output=csv
 *  - .../d/ID/edit#gid=0 (link de compartilhamento)     -> .../gviz/tq?tqx=out:csv&gid=0
 *    (a planilha precisa estar como "Qualquer pessoa com o link: leitor")
 */
export function normalizeSheetUrl(rawUrl) {
  const raw = String(rawUrl ?? "").trim();
  if (!raw) return "";
  let url;
  try {
    url = new URL(raw);
  } catch {
    return raw;
  }
  if (url.hostname !== "docs.google.com") return raw;

  const gid = url.searchParams.get("gid") ?? new URLSearchParams(url.hash.replace(/^#/, "")).get("gid");

  const published = url.pathname.match(/^\/spreadsheets\/d\/e\/([^/]+)\/pub(html)?$/);
  if (published) {
    const out = new URL(`https://docs.google.com/spreadsheets/d/e/${published[1]}/pub`);
    out.searchParams.set("output", "csv");
    if (gid) {
      out.searchParams.set("gid", gid);
      out.searchParams.set("single", "true");
    }
    return out.toString();
  }

  const shared = url.pathname.match(/^\/spreadsheets\/d\/([^/]+)/);
  if (shared) {
    const out = new URL(`https://docs.google.com/spreadsheets/d/${shared[1]}/gviz/tq`);
    out.searchParams.set("tqx", "out:csv");
    if (gid) out.searchParams.set("gid", gid);
    return out.toString();
  }
  return raw;
}

/** Texto curto e útil para o aviso na tela. */
export function describeSheetError(error) {
  if (error?.name === "AbortError") return "a planilha demorou demais para responder.";
  const http = /^HTTP (\d+)/.exec(error?.message ?? "");
  if (http) {
    return ["401", "403", "404"].includes(http[1])
      ? `sem acesso (HTTP ${http[1]}). Publique a planilha na web como CSV ou compartilhe como "qualquer pessoa com o link".`
      : `o Google respondeu com erro (HTTP ${http[1]}).`;
  }
  if (error instanceof TypeError) {
    return "não consegui acessar o link (sem internet, link incompleto ou planilha não pública).";
  }
  return error?.message ?? "erro desconhecido.";
}
