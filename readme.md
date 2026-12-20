# 🎪 Fábrica de Sorrisos

Loja virtual de brinquedos feita com **HTML, Tailwind CSS e JavaScript puro**, sem backend.
O catálogo vem de uma **planilha do Google** e o pedido é finalizado pelo **WhatsApp**, então quem cuida da loja só precisa editar uma planilha.

> Projeto de portfólio com foco em boas práticas: dinheiro em centavos, proteção contra XSS, acessibilidade e código dividido em módulos.

## ✨ Funcionalidades

- **Catálogo** com busca (ignora acentos), filtro por categoria e faixa etária, e ordenação por preço ou nome.
- **Carrinho** em gaveta lateral, com controle de quantidade e limite de estoque. É salvo no navegador, então sobrevive ao recarregar a página.
- **Cupom de desconto** e **barra de progresso para frete grátis**.
- **Checkout pelo WhatsApp**: valida os dados do cliente, monta a mensagem do pedido e abre a conversa. O carrinho só é limpo depois que o cliente confirma que enviou.
- **Catálogo no Google Planilhas**: edite a planilha e a loja atualiza. Se a planilha falhar, a loja usa o último catálogo salvo ou o catálogo padrão.
- **Acessibilidade**: uso completo pelo teclado, foco preso dentro dos diálogos, fechar com `Esc`, rótulos para leitores de tela e respeito a `prefers-reduced-motion`.

## 🧰 Tecnologias

- HTML5 e CSS3
- [Tailwind CSS](https://tailwindcss.com/) 3.4 (via CDN, versão fixa)
- JavaScript (ES Modules), sem frameworks
- [Lucide](https://lucide.dev/) para ícones (versão fixa)
- [canvas-confetti](https://github.com/catdad/canvas-confetti) para a animação de confirmação
- Google Planilhas publicado como CSV

## 📁 Estrutura

```
fabrica-de-sorrisos/
├── index.html
├── style.css
├── modelo-planilha.csv      # modelo para importar no Google Planilhas
├── img/                     # imagens dos produtos (você cria)
└── js/
    ├── main.js              # eventos (event delegation) e inicialização
    ├── config.js            # WhatsApp, frete, cupons, link da planilha
    ├── products.js          # catálogo padrão (reserva)
    ├── sheet.js             # leitura e validação da planilha (CSV)
    ├── cart.js              # estado do carrinho e cálculo dos totais
    ├── catalog.js           # filtros, busca e ordenação
    ├── checkout.js          # validação do cliente e mensagem do WhatsApp
    ├── dialogs.js           # diálogos acessíveis (gaveta e modal)
    ├── ui.js                # renderização do DOM
    └── utils.js             # funções utilitárias puras
```

## 🚀 Como rodar

Como o projeto usa módulos ES, ele **precisa de um servidor local**. Abrir o `index.html` com duplo clique não funciona.

1. Baixe ou clone o repositório.
2. Crie a pasta `img/` e coloque as imagens dos produtos (veja [Imagens](#-imagens)).
3. No VS Code, instale a extensão **Live Server**.
4. Clique com o botão direito no `index.html` e escolha **Open with Live Server**.

## ⚙️ Configuração

Tudo que você personaliza fica em [`js/config.js`](js/config.js):

| Opção                   | O que faz                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------- |
| `storeName`             | Nome da loja usado na mensagem do pedido                                                       |
| `whatsappNumber`        | Número que recebe os pedidos, no formato internacional e só com dígitos (ex.: `5511999999999`) |
| `freeShippingThreshold` | Valor mínimo em centavos para frete grátis (`19900` = R$ 199,00)                               |
| `standardShipping`      | Valor do frete em centavos (`1990` = R$ 19,90)                                                 |
| `pixDiscountPct`        | Desconto do Pix, em %                                                                          |
| `coupons`               | Cupons disponíveis (ex.: `SORRISO10`, `FABRICA10`)                                             |
| `sheetCsvUrl`           | Link CSV da planilha (deixe `""` para usar o catálogo padrão)                                  |

> **Valores em centavos:** todos os preços do projeto são números inteiros em centavos. Isso evita erros de arredondamento com números decimais.

## 📊 Catálogo no Google Planilhas

1. Crie uma planilha com a primeira linha de títulos (use o `modelo-planilha.csv` como base: **Arquivo → Importar**).
2. Vá em **Arquivo → Compartilhar → Publicar na Web**.
3. Escolha a aba dos produtos, o formato **CSV**, e clique em **Publicar**.
4. Copie o link e cole em `sheetCsvUrl`, no `js/config.js`.

Também funcionam o link `/pubhtml` e o link de compartilhamento comum (`/edit#gid=0`, com a planilha compartilhada como "Qualquer pessoa com o link"). A loja converte para CSV automaticamente.

### Colunas

| Coluna         | Obrigatória | Exemplo                                           |
| -------------- | ----------- | ------------------------------------------------- |
| `nome`         | ✅          | Blocos de Montar                                  |
| `preco`        | ✅          | `R$ 64,00`, `64,00` ou `1.234,56`                 |
| `categoria`    |             | Educativos (vazio vira "Outros")                  |
| `faixa_etaria` |             | `3+ anos` (só o número, como `3`, vira "3+ anos") |
| `estoque`      |             | `10` (vazio vira 0, ou seja, "Esgotado")          |
| `descricao`    |             | Texto livre                                       |
| `icone`        |             | 🧱 (vazio vira 🎁)                                |
| `imagem`       |             | `img/blocos.jpg`                                  |
| `id`           |             | Número único (se faltar, é gerado)                |

Os nomes das colunas são flexíveis (por exemplo `Produto`, `Preço`, `Valor`, `Foto`). Linhas sem nome ou sem preço válido são ignoradas.

**Comportamento se algo der errado:**

- Se a planilha não carregar, a loja usa a **última planilha lida com sucesso** (guardada no navegador).
- Se também não houver cópia salva, usa o **catálogo padrão** de `products.js`.
- Nos dois casos aparece um aviso na tela com o motivo (sem acesso, link incompleto, colunas não encontradas).
- Depois de editar a planilha, o Google pode levar alguns minutos para atualizar o link publicado.

## 🖼️ Imagens

Coloque as imagens na pasta `img/`, ao lado do `index.html`, e escreva na coluna `imagem` o caminho relativo, como `img/blocos.jpg`.

- Use nomes simples, sem espaços e sem acentos: `jogo-memoria.jpg`.
- O nome na planilha deve ser idêntico ao do arquivo, incluindo a extensão. No GitHub Pages, maiúsculas e minúsculas fazem diferença.
- Recomendado: imagens quadradas de cerca de 400×400 px e menos de 200 KB.
- Se a imagem não existir, a loja mostra o emoji da coluna `icone`.

## 💰 Regras de negócio

- **Cupom:** percentual sobre o valor dos produtos.
- **Frete grátis:** quando o valor dos produtos, já com o cupom, chega ao mínimo configurado. Caso contrário, aplica-se o frete padrão.
- **Pix:** desconto sobre os produtos já com cupom. O frete não entra na conta.
- **Estoque:** o cliente não consegue colocar no carrinho mais unidades do que o estoque informado.

Todos os valores passam por um único ponto de cálculo (`calculateTotals` em `js/cart.js`), para o carrinho e o checkout nunca mostrarem totais diferentes.

## 🛡️ Decisões técnicas

- **Segurança:** todo texto que vem de produto ou planilha é escapado antes de entrar no HTML, e as notificações usam `textContent`.
- **Carrinho enxuto:** o `localStorage` guarda só `id` e `quantidade`. Preço, nome e estoque sempre vêm do catálogo, e dados adulterados ou de produtos removidos são descartados ao carregar.
- **Sem `onclick` inline:** os eventos usam _event delegation_ com atributos `data-action`.
- **Diálogos acessíveis:** foco inicial, foco preso, fechar com `Esc`, restauração do foco e fundo inerte enquanto um diálogo está aberto.
- **Falhas toleradas:** planilha fora do ar, imagem quebrada ou `localStorage` indisponível não derrubam a loja.
- **Aviso de falha de inicialização:** se algum arquivo estiver faltando ou for de versão diferente, a página mostra um aviso na tela em vez de ficar em branco.

## ⚠️ Limitações conhecidas

- **Não há backend:** o pedido é só uma mensagem de WhatsApp. O estoque não diminui sozinho e não existe pagamento online. Confirme pagamento e entrega pela conversa.
- **Cupons ficam no código:** qualquer pessoa pode ler o `config.js`. Para cupons de verdade, a validação precisa ser feita em um servidor.
- **Tailwind via CDN:** serve para desenvolvimento. Para produção, o ideal é gerar o CSS com o Tailwind CLI ou o Vite.

## 🗺️ Próximos passos

- [ ] Gerar o CSS do Tailwind em build, em vez de usar o CDN
- [ ] Centralizar o telefone do rodapé em `config.js`
- [ ] Testes automatizados para os cálculos de totais
- [ ] Backend simples para registrar pedidos e controlar o estoque

## 👤 Autor

**Alexandre da Silva Santos**
GitHub: [@DevAlexandreSantos](https://github.com/DevAlexandreSantos)
