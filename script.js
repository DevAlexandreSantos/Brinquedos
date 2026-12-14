tailwind.config = {
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                display: ['Fredoka', 'sans-serif'],
            },
            colors: {
                brand: {
                    cream: '#FFFDF7',
                    yellow: '#FFD166',
                    amber: '#F59E0B',
                    blue: '#2563EB',
                    coral: '#EF4444',
                    emerald: '#10B981',
                    navy: '#1E293B',
                }
            },
            boxShadow: {
                'playful': '0 6px 0 0 rgba(30, 41, 59, 0.08)',
                'playful-hover': '0 10px 0 0 rgba(30, 41, 59, 0.12)',
                'btn': '0 4px 0 0 rgba(0, 0, 0, 0.15)',
            }
        }
    }
}

// ---------------------------------------------------------------------
// APLICACAO
// ---------------------------------------------------------------------
// ---------------------------------------------------------------------
// 1. DEFAULT CATALOG DATA (12 Toys matching user specification)
// ---------------------------------------------------------------------
const DEFAULT_PRODUCTS = [
    {
        id: 1,
        nome: "Blocos de Montar Criativos",
        categoria: "Blocos & Construção",
        faixa_etaria: "3+ anos",
        preco: 89.90,
        estoque: 18,
        descricao: "Balde com 120 peças coloridas de encaixe fácil para construir castelos, carros e robôs.",
        icone: "🧱"
    },
    {
        id: 2,
        nome: "Foguete Espacial Explorer",
        categoria: "Aventura & Espaço",
        faixa_etaria: "4+ anos",
        preco: 134.90,
        estoque: 9,
        descricao: "Nave espacial com luzes, sons de contagem regressiva e 2 mini astronautas articulados.",
        icone: "🚀"
    },
    {
        id: 3,
        nome: "Pião Musical Colorido",
        categoria: "Clássicos & Pelúcias",
        faixa_etaria: "1+ anos",
        preco: 49.90,
        estoque: 25,
        descricao: "Clássico pião giratório com melodias alegres e luzes suaves que encantam os bebês.",
        icone: "🪀"
    },
    {
        id: 4,
        nome: "Kit Pequeno Cientista",
        categoria: "Educativos",
        faixa_etaria: "7+ anos",
        preco: 119.90,
        estoque: 12,
        descricao: "Laboratório infantil com tubos de ensaio, lupa, pipetas e 15 experimentos seguros e divertidos.",
        icone: "🔬"
    },
    {
        id: 5,
        nome: "Quebra-Cabeça Mapa do Brasil",
        categoria: "Educativos",
        faixa_etaria: "5+ anos",
        preco: 64.90,
        estoque: 20,
        descricao: "60 peças em madeira reflorestada ilustradas com animais, culturas e capitais de cada estado.",
        icone: "🧩"
    },
    {
        id: 6,
        nome: "Pelúcia Urso Astronauta",
        categoria: "Clássicos & Pelúcias",
        faixa_etaria: "2+ anos",
        preco: 94.90,
        estoque: 14,
        descricao: "Ursinho super macio e hipoalergênico com traje espacial brilhante removível.",
        icone: "🧸"
    },
    {
        id: 7,
        nome: "Oficina de Madeira Montessoriana",
        categoria: "Blocos & Construção",
        faixa_etaria: "3+ anos",
        preco: 149.90,
        estoque: 7,
        descricao: "Bancada completa com martelinho, chaves, parafusos e engrenagens de madeira natural.",
        icone: "🛠️"
    },
    {
        id: 8,
        nome: "Jogo da Memória Animais",
        categoria: "Educativos",
        faixa_etaria: "3+ anos",
        preco: 39.90,
        estoque: 30,
        descricao: "36 peças cartonadas resistentes com ilustrações vibrantes da fauna brasileira.",
        icone: "🦁"
    },
    {
        id: 9,
        nome: "Trenzinho de Engrenagens",
        categoria: "Blocos & Construção",
        faixa_etaria: "2+ anos",
        preco: 109.90,
        estoque: 11,
        descricao: "Locomotiva colorida com engrenagens giratórias interligadas que estimulam a coordenação motora.",
        icone: "🚂"
    },
    {
        id: 10,
        nome: "Kit Pintura Aquarela Mágica",
        categoria: "Criatividade & Arte",
        faixa_etaria: "4+ anos",
        preco: 59.90,
        estoque: 22,
        descricao: "Estojo portátil com 24 pastilhas laváveis, pincéis especiais e bloco de papel texturizado.",
        icone: "🎨"
    },
    {
        id: 11,
        nome: "Robô Programável Kids",
        categoria: "Aventura & Espaço",
        faixa_etaria: "6+ anos",
        preco: 189.90,
        estoque: 5,
        descricao: "Robô interativo que dança, desvia de obstáculos e ensina lógica de programação sem telas.",
        icone: "🤖"
    },
    {
        id: 12,
        nome: "Castelo Encantado de Blocos",
        categoria: "Blocos & Construção",
        faixa_etaria: "5+ anos",
        preco: 159.90,
        estoque: 8,
        descricao: "Conjunto com 240 blocos pastel e vibrantes, torres, bandeirinhas e personagens mágicos.",
        icone: "🏰"
    }
];

// ---------------------------------------------------------------------
// 2. APPLICATION STATE
// ---------------------------------------------------------------------
let products = [...DEFAULT_PRODUCTS];
let cart = [];
let activeCategory = "Todos";
let searchQuery = "";
let ageFilter = "all";
let sortFilter = "featured";
let appliedCoupon = null; // e.g., { code: 'SORRISO10', discountPct: 0.10 }

const FREE_SHIPPING_THRESHOLD = 199.00;
const STANDARD_SHIPPING_COST = 19.90;

// Category Visual Themes
const CATEGORY_STYLES = {
    "Todos": { bg: "bg-brand-navy", text: "text-white", cardBg: "bg-amber-50", badge: "bg-amber-100 text-amber-800" },
    "Blocos & Construção": { bg: "bg-brand-amber", text: "text-brand-navy", cardBg: "bg-amber-50", badge: "bg-amber-100 text-amber-900" },
    "Aventura & Espaço": { bg: "bg-brand-blue", text: "text-white", cardBg: "bg-blue-50", badge: "bg-blue-100 text-blue-800" },
    "Educativos": { bg: "bg-brand-emerald", text: "text-white", cardBg: "bg-emerald-50", badge: "bg-emerald-100 text-emerald-800" },
    "Criatividade & Arte": { bg: "bg-brand-coral", text: "text-white", cardBg: "bg-rose-50", badge: "bg-rose-100 text-rose-800" },
    "Clássicos & Pelúcias": { bg: "bg-purple-600", text: "text-white", cardBg: "bg-purple-50", badge: "bg-purple-100 text-purple-800" }
};

// ---------------------------------------------------------------------
// 3. INITIALIZATION & LOCAL STORAGE
// ---------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    // Load saved cart if exists
    try {
        const savedCart = localStorage.getItem("fs_cart");
        if (savedCart) cart = JSON.parse(savedCart);
    } catch (e) { console.warn("Could not read cart from storage"); }

    renderCategoryPills();
    renderProducts();
    updateCartUI();
    lucide.createIcons();

    // Event Listeners for Filters
    document.getElementById("search-input").addEventListener("input", (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        renderProducts();
    });
    document.getElementById("age-filter").addEventListener("change", (e) => {
        ageFilter = e.target.value;
        renderProducts();
    });
    document.getElementById("sort-filter").addEventListener("change", (e) => {
        sortFilter = e.target.value;
        renderProducts();
    });
});

// ---------------------------------------------------------------------
// 4. FORMATTING & TOAST HELPERS
// ---------------------------------------------------------------------
function formatBRL(value) {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    const bgColor = type === "success" ? "bg-brand-navy text-white border-brand-yellow" : "bg-brand-coral text-white border-brand-navy";
    toast.className = `${bgColor} border-2 px-4 py-3 rounded-2xl shadow-xl font-medium text-sm flex items-center gap-2.5 transform transition-all duration-300 translate-y-4 opacity-0 pointer-events-auto`;
    toast.innerHTML = `<span>${type === "success" ? "✨" : "⚠️"}</span><span>${message}</span>`;
    container.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.remove("translate-y-4", "opacity-0");
    });

    setTimeout(() => {
        toast.classList.add("translate-y-4", "opacity-0");
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}

// ---------------------------------------------------------------------
// 5. CATALOG RENDERING & FILTERING
// ---------------------------------------------------------------------
function renderCategoryPills() {
    const categories = ["Todos", "Blocos & Construção", "Educativos", "Criatividade & Arte", "Aventura & Espaço", "Clássicos & Pelúcias"];
    // Also include any extra categories present in the catalog
    products.forEach(p => {
        if (p.categoria && !categories.includes(p.categoria)) {
            categories.push(p.categoria);
        }
    });

    const container = document.getElementById("category-pills");
    container.innerHTML = categories.map(cat => {
        const isActive = activeCategory === cat;
        const activeClasses = isActive
            ? "bg-brand-navy text-white border-brand-navy shadow-sm"
            : "bg-brand-cream text-slate-700 border-slate-200 hover:border-brand-navy";
        return `
                    <button
                        onclick="setCategory('${cat.replace(/'/g, "\\'")}')"
                        class="shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-bold border-2 transition cursor-pointer ${activeClasses}">
                        ${cat}
                    </button>
                `;
    }).join("");
}

function setCategory(cat) {
    activeCategory = cat;
    renderCategoryPills();
    renderProducts();
}

function resetFilters() {
    activeCategory = "Todos";
    searchQuery = "";
    ageFilter = "all";
    sortFilter = "featured";
    document.getElementById("search-input").value = "";
    document.getElementById("age-filter").value = "all";
    document.getElementById("sort-filter").value = "featured";
    renderCategoryPills();
    renderProducts();
}

function matchesAgeFilter(ageString, filter) {
    if (filter === "all") return true;
    const num = parseInt(ageString) || 0;
    if (filter === "1+") return num >= 1 && num <= 2;
    if (filter === "3+") return num >= 3 && num <= 4;
    if (filter === "5+") return num >= 5 && num <= 6;
    if (filter === "7+") return num >= 7;
    return true;
}

function renderProducts() {
    let filtered = products.filter(p => {
        const matchCat = activeCategory === "Todos" || p.categoria === activeCategory;
        const matchSearch = !searchQuery ||
            p.nome.toLowerCase().includes(searchQuery) ||
            p.descricao.toLowerCase().includes(searchQuery) ||
            p.categoria.toLowerCase().includes(searchQuery);
        const matchAge = matchesAgeFilter(p.faixa_etaria, ageFilter);
        return matchCat && matchSearch && matchAge;
    });

    // Sorting
    if (sortFilter === "price-asc") {
        filtered.sort((a, b) => a.preco - b.preco);
    } else if (sortFilter === "price-desc") {
        filtered.sort((a, b) => b.preco - a.preco);
    } else if (sortFilter === "name-asc") {
        filtered.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    }

    const grid = document.getElementById("product-grid");
    const emptyState = document.getElementById("empty-state");
    const countBadge = document.getElementById("product-count-badge");

    countBadge.textContent = `Mostrando ${filtered.length} ${filtered.length === 1 ? "brinquedo" : "brinquedos"}`;

    if (filtered.length === 0) {
        grid.innerHTML = "";
        emptyState.classList.remove("hidden");
        return;
    }

    emptyState.classList.add("hidden");

    grid.innerHTML = filtered.map(product => {
        const style = CATEGORY_STYLES[product.categoria] || CATEGORY_STYLES["Todos"];
        const outOfStock = product.estoque <= 0;
        const lowStock = product.estoque > 0 && product.estoque <= 5;

        return `
                    <article class="bg-white border-2 border-brand-navy rounded-3xl overflow-hidden shadow-playful hover:shadow-playful-hover hover:-translate-y-1 transition-all duration-200 flex flex-col">
                        <!-- Top Illustration Area -->
                        <div class="${style.cardBg} p-6 relative border-b-2 border-brand-navy/10 flex flex-col items-center justify-center min-h-[175px]">
                            <!-- Age Badge -->
                            <span class="absolute top-3 left-3 bg-white border border-brand-navy text-brand-navy font-display font-bold text-xs px-2.5 py-1 rounded-full shadow-2xs">
                                ${product.faixa_etaria}
                            </span>

                            <!-- Stock Indicator -->
                            ${outOfStock
                ? `<span class="absolute top-3 right-3 bg-slate-200 text-slate-600 font-bold text-xs px-2.5 py-1 rounded-full">Esgotado</span>`
                : lowStock
                    ? `<span class="absolute top-3 right-3 bg-brand-coral text-white font-bold text-xs px-2.5 py-1 rounded-full animate-pulse">Últimas ${product.estoque} un!</span>`
                    : `<span class="absolute top-3 right-3 bg-white/80 text-emerald-700 font-semibold text-xs px-2.5 py-1 rounded-full">${product.estoque} em estoque</span>`
            }

                            <!-- Stylized Emoji / Toy Icon -->
                            <div class="text-6xl sm:text-7xl drop-shadow-sm transform transition-transform duration-300 hover:scale-110 select-none my-2">
                                ${product.icone || "🎁"}
                            </div>
                        </div>

                        <!-- Card Content -->
                        <div class="p-5 flex-1 flex flex-col justify-between">
                            <div>
                                <span class="inline-block ${style.badge} text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg mb-2">
                                    ${product.categoria}
                                </span>
                                <h3 class="font-display font-bold text-xl text-brand-navy leading-snug">
                                    ${product.nome}
                                </h3>
                                <p class="text-sm text-slate-600 mt-1.5 line-clamp-2">
                                    ${product.descricao}
                                </p>
                            </div>

                            <!-- Price & Add Button -->
                            <div class="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                                <div>
                                    <span class="text-[11px] text-slate-400 block font-medium">À vista ou 3x s/ juros</span>
                                    <span class="font-display font-bold text-2xl text-brand-navy">
                                        ${formatBRL(product.preco)}
                                    </span>
                                </div>
                                <button
                                    onclick="addToCart(${product.id})"
                                    ${outOfStock ? "disabled" : ""}
                                    class="${outOfStock
                ? "bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed"
                : "bg-brand-yellow hover:bg-amber-400 text-brand-navy border-brand-navy shadow-btn active:translate-y-0.5 cursor-pointer"
            } font-display font-bold text-sm px-4 py-2.5 rounded-2xl border-2 transition inline-flex items-center gap-1.5">
                                    <i data-lucide="plus" class="w-4 h-4"></i>
                                    <span>${outOfStock ? "Indisponível" : "Adicionar"}</span>
                                </button>
                            </div>
                        </div>
                    </article>
                `;
    }).join("");

    lucide.createIcons();
}

// ---------------------------------------------------------------------
// 6. SHOPPING CART LOGIC
// ---------------------------------------------------------------------
function saveCart() {
    try {
        localStorage.setItem("fs_cart", JSON.stringify(cart));
    } catch (e) { }
}

function toggleCart(open) {
    const backdrop = document.getElementById("cart-backdrop");
    const drawer = document.getElementById("cart-drawer");
    if (open) {
        backdrop.classList.remove("hidden");
        requestAnimationFrame(() => drawer.classList.remove("translate-x-full"));
    } else {
        drawer.classList.add("translate-x-full");
        setTimeout(() => backdrop.classList.add("hidden"), 300);
    }
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product || product.estoque <= 0) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
        if (existing.qty >= product.estoque) {
            showToast(`Limite de estoque atingido (${product.estoque} un.)`, "error");
            return;
        }
        existing.qty += 1;
    } else {
        cart.push({
            id: product.id,
            nome: product.nome,
            preco: product.preco,
            icone: product.icone,
            maxStock: product.estoque,
            qty: 1
        });
    }

    saveCart();
    updateCartUI();
    showToast(`"${product.nome}" adicionado ao carrinho!`);
}

function updateCartQty(productId, delta) {
    const index = cart.findIndex(item => item.id === productId);
    if (index === -1) return;

    const newQty = cart[index].qty + delta;
    if (newQty <= 0) {
        cart.splice(index, 1);
    } else if (newQty > cart[index].maxStock) {
        showToast(`Apenas ${cart[index].maxStock} unidades disponíveis.`, "error");
        return;
    } else {
        cart[index].qty = newQty;
    }

    saveCart();
    updateCartUI();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
}

function applyCoupon() {
    const input = document.getElementById("coupon-input").value.trim().toUpperCase();
    const feedback = document.getElementById("coupon-feedback");

    if (!input) {
        appliedCoupon = null;
        feedback.classList.add("hidden");
        updateCartUI();
        return;
    }

    if (input === "SORRISO10" || input === "FABRICA10") {
        appliedCoupon = { code: input, discountPct: 0.10 };
        feedback.textContent = `🎉 Cupom ${input} aplicado! 10% de desconto no subtotal.`;
        feedback.className = "text-xs mt-1 text-brand-emerald font-semibold block";
        showToast("Cupom de 10% aplicado com sucesso!");
    } else {
        appliedCoupon = null;
        feedback.textContent = "❌ Cupom inválido. Experimente SORRISO10.";
        feedback.className = "text-xs mt-1 text-brand-coral font-semibold block";
    }

    updateCartUI();
}

function calculateTotals() {
    const subtotal = cart.reduce((acc, item) => acc + item.preco * item.qty, 0);
    const discount = appliedCoupon ? subtotal * appliedCoupon.discountPct : 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    const shipping = subtotal === 0 ? 0 : (afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST);
    const total = afterDiscount + shipping;
    const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);

    return { subtotal, discount, afterDiscount, shipping, total, totalItems };
}

function updateCartUI() {
    const { subtotal, discount, afterDiscount, shipping, total, totalItems } = calculateTotals();

    // Update Header Badge & Subtitle
    document.getElementById("cart-badge").textContent = totalItems;
    document.getElementById("cart-subtitle").textContent = `${totalItems} ${totalItems === 1 ? "item selecionado" : "itens selecionados"}`;

    // Update Free Shipping Bar
    const pct = Math.min(100, Math.round((afterDiscount / FREE_SHIPPING_THRESHOLD) * 100));
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);
    const progressText = document.getElementById("shipping-progress-text");
    const progressBar = document.getElementById("shipping-progress-bar");

    progressBar.style.width = `${pct}%`;
    if (afterDiscount >= FREE_SHIPPING_THRESHOLD) {
        progressText.innerHTML = `<span class="text-brand-emerald font-bold">🎉 Parabéns! Você ganhou Frete Grátis!</span><span>100%</span>`;
    } else {
        progressText.innerHTML = `<span>Faltam <strong>${formatBRL(remaining)}</strong> para Frete Grátis!</span><span>${pct}%</span>`;
    }

    // Render Items
    const container = document.getElementById("cart-items-container");
    const footer = document.getElementById("cart-footer");

    if (cart.length === 0) {
        footer.classList.add("hidden");
        container.innerHTML = `
                    <div class="text-center py-12 space-y-3">
                        <div class="text-6xl">🛒</div>
                        <h4 class="font-display font-bold text-xl text-brand-navy">Seu carrinho está vazio</h4>
                        <p class="text-sm text-slate-500 max-w-xs mx-auto">Que tal escolher alguns brinquedos incríveis para encher esta caixa de alegria?</p>
                        <button onclick="toggleCart(false)" class="mt-2 bg-brand-yellow text-brand-navy font-display font-bold text-sm px-5 py-2.5 rounded-xl border-2 border-brand-navy shadow-btn cursor-pointer">
                            Ver Brinquedos
                        </button>
                    </div>
                `;
        return;
    }

    footer.classList.remove("hidden");
    container.innerHTML = cart.map(item => `
                <div class="bg-white border-2 border-slate-200 rounded-2xl p-3 flex items-center gap-3">
                    <div class="w-14 h-14 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-3xl shrink-0">
                        ${item.icone || "🎁"}
                    </div>
                    <div class="flex-1 min-w-0">
                        <h5 class="font-display font-bold text-sm text-brand-navy truncate">${item.nome}</h5>
                        <div class="text-xs font-bold text-brand-blue mt-0.5">${formatBRL(item.preco)}</div>
                        <div class="flex items-center gap-2 mt-2">
                            <button onclick="updateCartQty(${item.id}, -1)" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-brand-navy flex items-center justify-center cursor-pointer">-</button>
                            <span class="text-xs font-bold w-5 text-center">${item.qty}</span>
                            <button onclick="updateCartQty(${item.id}, 1)" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-brand-navy flex items-center justify-center cursor-pointer">+</button>
                        </div>
                    </div>
                    <button onclick="removeFromCart(${item.id})" class="p-2 text-slate-400 hover:text-brand-coral transition cursor-pointer" title="Remover">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </div>
            `).join("");

    // Update Totals Display
    document.getElementById("cart-subtotal").textContent = formatBRL(subtotal);
    const discountRow = document.getElementById("cart-discount-row");
    if (discount > 0) {
        discountRow.classList.remove("hidden");
        document.getElementById("cart-discount").textContent = `- ${formatBRL(discount)}`;
    } else {
        discountRow.classList.add("hidden");
    }
    document.getElementById("cart-shipping").textContent = shipping === 0 ? "GRÁTIS" : formatBRL(shipping);
    document.getElementById("cart-total").textContent = formatBRL(total);

    lucide.createIcons();
}

// ---------------------------------------------------------------------
// 7. CHECKOUT MODAL & ORDER COMPLETION (SITE & WHATSAPP)
// ---------------------------------------------------------------------
function openCheckoutModal() {
    if (cart.length === 0) return;
    toggleCart(false);
    document.getElementById("checkout-form-view").classList.remove("hidden");
    document.getElementById("checkout-success-view").classList.add("hidden");
    updateCheckoutSummary();
    document.getElementById("checkout-modal").classList.remove("hidden");
}

function closeCheckoutModal() {
    document.getElementById("checkout-modal").classList.add("hidden");
}

function getSelectedPayment() {
    const checked = document.querySelector('input[name="payment-method"]:checked');
    return checked ? checked.value : "Pix";
}

function updateCheckoutSummary() {
    const { total, totalItems } = calculateTotals();
    const payment = getSelectedPayment();
    const isPix = payment === "Pix";
    const pixDiscount = isPix ? total * 0.05 : 0;
    const finalTotal = total - pixDiscount;

    document.getElementById("checkout-items-count").textContent = `${totalItems} ${totalItems === 1 ? "item" : "itens"}`;
    const pixRow = document.getElementById("checkout-pix-row");
    if (isPix) {
        pixRow.classList.remove("hidden");
        document.getElementById("checkout-pix-discount").textContent = `- ${formatBRL(pixDiscount)}`;
    } else {
        pixRow.classList.add("hidden");
    }
    document.getElementById("checkout-final-total").textContent = formatBRL(finalTotal);
    return finalTotal;
}

function validateCheckoutForm() {
    const name = document.getElementById("cust-name").value.trim();
    const phone = document.getElementById("cust-phone").value.trim();
    const address = document.getElementById("cust-address").value.trim();

    if (!name || !phone || !address) {
        showToast("Por favor, preencha nome, telefone e endereço para entrega.", "error");
        return null;
    }
    return {
        name,
        phone,
        address,
        gift: document.getElementById("cust-gift").checked,
        payment: getSelectedPayment(),
        finalTotal: updateCheckoutSummary()
    };
}

function finishOrderOnSite() {
    const data = validateCheckoutForm();
    if (!data) return;

    const orderCode = "FS-" + Math.floor(10000 + Math.random() * 90000);
    document.getElementById("order-number-display").textContent = orderCode;
    document.getElementById("success-cust-name").textContent = data.name;
    document.getElementById("success-cust-address").textContent = data.address;
    document.getElementById("success-payment").textContent = data.payment;
    document.getElementById("success-total").textContent = formatBRL(data.finalTotal);

    document.getElementById("checkout-form-view").classList.add("hidden");
    document.getElementById("checkout-success-view").classList.remove("hidden");

    // Festive Confetti!
    if (typeof confetti === "function") {
        confetti({
            particleCount: 90,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#FFD166', '#2563EB', '#EF4444', '#10B981']
        });
    }
}

function finishOrderWhatsApp() {
    const data = validateCheckoutForm();
    if (!data) return;

    const itemsList = cart.map(i => `• ${i.qty}x ${i.nome} (${formatBRL(i.preco * i.qty)})`).join("\n");
    const giftText = data.gift ? "Sim (Embrulho Grátis 🎀)" : "Não";
    const couponText = appliedCoupon ? `\n*Cupom aplicado:* ${appliedCoupon.code}` : "";

    const message =
        `🎪 *NOVO PEDIDO - FÁBRICA DE SORRISOS* 🎪\n\n` +
        `*Cliente:* ${data.name}\n` +
        `*Telefone:* ${data.phone}\n` +
        `*Endereço:* ${data.address}\n` +
        `*Embrulho Presente:* ${giftText}\n\n` +
        `*Itens do Pedido:*\n${itemsList}\n` +
        `${couponText}\n` +
        `*Pagamento:* ${data.payment}\n` +
        `*Total Final:* *${formatBRL(data.finalTotal)}*\n\n` +
        `Olá! Gostaria de confirmar meu pedido acima. 😊`;

    const whatsappNumber = "5511995201429"; // Replace with your WhatsApp number in international format
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
    finishOrderOnSite();
}

function closeAndResetAfterOrder() {
    cart = [];
    appliedCoupon = null;
    saveCart();
    updateCartUI();
    closeCheckoutModal();
}