// Gerenciador de diálogos acessíveis (drawer do carrinho e modal de checkout):
// foco inicial, focus trap, Esc, bloqueio de scroll, restauração de foco
// e conteúdo de fundo inerte (#page).

const $ = (id) => document.getElementById(id);

const FOCUSABLE = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
].join(",");

let current = null; // "cart" | "checkout" | null
let lastFocus = null; // elemento que abriu o diálogo
let backdropTimer = null;

const isVisible = (el) => el.getClientRects().length > 0;
const focusables = (root) => [...root.querySelectorAll(FOCUSABLE)].filter(isVisible);

const dialogs = {
    cart: {
        root: () => $("cart-drawer"),
        show() {
            const drawer = $("cart-drawer");
            const backdrop = $("cart-backdrop");
            clearTimeout(backdropTimer); // evita esconder o backdrop de uma reabertura rápida
            drawer.inert = false;
            backdrop.classList.remove("hidden");
            void backdrop.offsetWidth; // força reflow para a transição de opacidade rodar
            backdrop.classList.remove("opacity-0");
            drawer.classList.remove("translate-x-full");
        },
        hide() {
            const drawer = $("cart-drawer");
            const backdrop = $("cart-backdrop");
            drawer.inert = true;
            drawer.classList.add("translate-x-full");
            backdrop.classList.add("opacity-0");
            backdropTimer = setTimeout(() => backdrop.classList.add("hidden"), 300);
        },
    },
    checkout: {
        root: () => $("checkout-panel"),
        show: () => $("checkout-modal").classList.remove("hidden"),
        hide: () => $("checkout-modal").classList.add("hidden"),
    },
};

export const isOpen = (name) => current === name;

/** Foca o elemento marcado com data-autofocus (visível), senão o primeiro focável, senão o painel. */
export function focusInitial() {
    if (!current) return;
    const root = dialogs[current].root();
    const target =
        [...root.querySelectorAll("[data-autofocus]")].find(isVisible) ?? focusables(root)[0] ?? root;
    target.focus({ preventScroll: true });
}

export function openDialog(name) {
    if (current === name) return;
    if (current) dialogs[current].hide(); // troca de diálogo: mantém o foco de origem
    else lastFocus = document.activeElement;

    current = name;
    dialogs[name].show();
    $("page").inert = true;
    document.documentElement.classList.add("scroll-lock");
    focusInitial();
}

export function closeDialog({ restoreFocus = true } = {}) {
    if (!current) return;
    dialogs[current].hide();
    current = null;
    $("page").inert = false;
    document.documentElement.classList.remove("scroll-lock");

    if (restoreFocus) {
        const canFocusOrigin =
            lastFocus && lastFocus.isConnected && isVisible(lastFocus) && !lastFocus.closest("[inert]");
        (canFocusOrigin ? lastFocus : $("cart-trigger"))?.focus({ preventScroll: true });
    }
    lastFocus = null;
}

document.addEventListener("keydown", (e) => {
    if (!current) return;

    if (e.key === "Escape") {
        e.preventDefault();
        closeDialog();
        return;
    }
    if (e.key !== "Tab") return;

    const root = dialogs[current].root();
    const items = focusables(root);
    if (items.length === 0) {
        e.preventDefault();
        root.focus();
        return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const outside = !root.contains(document.activeElement);

    if (e.shiftKey && (outside || document.activeElement === first)) {
        e.preventDefault();
        last.focus();
    } else if (!e.shiftKey && (outside || document.activeElement === last)) {
        e.preventDefault();
        first.focus();
    }
});