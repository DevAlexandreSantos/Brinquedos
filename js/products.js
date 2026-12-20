// Catálogo. Preços em CENTAVOS (6400 = R$ 64,00).
// `idadeMin` é a idade mínima numérica usada no filtro; `faixa_etaria` é só o texto exibido.

export const DEFAULT_PRODUCTS = Object.freeze([
  {
    id: 1,
    nome: "Blocos de Montar",
    categoria: "Blocos & Construção",
    faixa_etaria: "3+ anos",
    idadeMin: 3,
    preco: 6400,
    estoque: 10,
    descricao: "Blocos de montar para criar, imaginar e aprender brincando.",
    icone: "🧱",
    imagem: "img/blocos.jpg",
  },
  {
    id: 2,
    nome: "Jogo da Memória",
    categoria: "Educativos",
    faixa_etaria: "3+ anos",
    idadeMin: 3,
    preco: 3990,
    estoque: 10,
    descricao: "Jogo da memória para estimular concentração e associação.",
    icone: "🧠",
    imagem: "img/jogo-memoria.jpg",
  },
  {
    id: 3,
    nome: "Quebra-Cabeça 200 Peças",
    categoria: "Educativos",
    faixa_etaria: "4+ anos",
    idadeMin: 4,
    preco: 4990,
    estoque: 10,
    descricao: "Quebra-cabeça com 200 peças para diversão e raciocínio.",
    icone: "🧩",
    imagem: "img/quebra-cabeca.jpg",
  },
]);

/** Catálogo em uso: começa com o padrão e é trocado pelo da planilha quando ela carrega. */
export let PRODUCTS = DEFAULT_PRODUCTS;
export const setProducts = (list) => {
  PRODUCTS = list;
};
