// Filtros e ordenação do catálogo. Sem DOM.

import { PRODUCTS } from "./products.js";
import { normalize } from "./utils.js";

const DEFAULT_FILTERS = Object.freeze({
  category: "Todos",
  query: "",
  age: "all",
  sort: "featured",
});

export const filters = { ...DEFAULT_FILTERS };
export const resetFilters = () => Object.assign(filters, DEFAULT_FILTERS);

const CATEGORY_ORDER = [
  "Blocos & Construção",
  "Educativos",
  "Criatividade & Arte",
  "Aventura & Espaço",
  "Clássicos & Pelúcias",
];

const AGE_RANGES = { "1+": [1, 2], "3+": [3, 4], "5+": [5, 6], "7+": [7, Infinity] };

const searchIndex = new WeakMap();
function searchText(product) {
  if (!searchIndex.has(product)) {
    searchIndex.set(product, normalize(`${product.nome} ${product.descricao} ${product.categoria}`));
  }
  return searchIndex.get(product);
}

/** Só categorias que realmente têm produtos (as conhecidas primeiro, depois as extras). */
export function getCategories() {
  const present = new Set(PRODUCTS.map((p) => p.categoria));
  const known = CATEGORY_ORDER.filter((c) => present.has(c));
  const extras = [...present].filter((c) => !CATEGORY_ORDER.includes(c));
  return ["Todos", ...known, ...extras];
}

function matchesAge(product, age) {
  if (age === "all") return true;
  const range = AGE_RANGES[age];
  if (!range) return true;
  const min = product.idadeMin ?? (parseInt(product.faixa_etaria, 10) || 0);
  return min >= range[0] && min <= range[1];
}

export function getVisibleProducts() {
  const query = normalize(filters.query);
  const list = PRODUCTS.filter(
    (p) =>
      (filters.category === "Todos" || p.categoria === filters.category) &&
      (!query || searchText(p).includes(query)) &&
      matchesAge(p, filters.age),
  );

  if (filters.sort === "price-asc") list.sort((a, b) => a.preco - b.preco);
  else if (filters.sort === "price-desc") list.sort((a, b) => b.preco - a.preco);
  else if (filters.sort === "name-asc") list.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  return list;
}
