// ==========================================
// THE LITTLE ARTBOX - SHOPPING CART
// Cart lives in the browser (localStorage). The server re-checks prices
// and stock when the order is placed.
// ==========================================

const CART_KEY = "chumbak_cart";

const Cart = {
    items() {
        try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
        catch { return []; }
    },

    save(items) {
        localStorage.setItem(CART_KEY, JSON.stringify(items));
        updateCartCount();
    },

    add(item) {
        const items = this.items();
        const found = items.find(i => i.productId === item.productId);
        if (found) {
            found.qty = Math.min(found.qty + item.qty, found.stock || 10);
            found.stock = item.stock;
        } else {
            items.push(item);
        }
        this.save(items);
    },

    setQty(productId, qty) {
        const items = this.items();
        const found = items.find(i => i.productId === productId);
        if (!found) return;
        found.qty = Math.max(1, Math.min(qty, found.stock || 10));
        this.save(items);
    },

    remove(productId) {
        this.save(this.items().filter(i => i.productId !== productId));
    },

    clear() {
        this.save([]);
    },

    count() {
        return this.items().reduce((sum, i) => sum + i.qty, 0);
    },

    subtotal() {
        return this.items().reduce((sum, i) => sum + i.price * i.qty, 0);
    },

    shipping() {
        const sub = this.subtotal();
        if (sub === 0) return 0;
        return sub >= CHUMBAK.FREE_SHIPPING_ABOVE ? 0 : CHUMBAK.SHIPPING_FEE;
    },

    total() {
        return this.subtotal() + this.shipping();
    }
};

function updateCartCount() {
    const n = Cart.count();
    document.querySelectorAll("#cart-count").forEach(el => { el.textContent = n; });
}

// Called from product cards on the shop and home pages
function addToCartFromList(productId) {
    const list = typeof productsCache !== "undefined" ? productsCache : [];
    const p = list.find(x => String(x.id) === String(productId));
    if (!p) return showToast("Product not found");
    addProductToCart(p, 1);
}

// Buy Now: add the item and go straight to checkout
function buyNowFromList(productId) {
    const list = typeof productsCache !== "undefined" ? productsCache : [];
    const p = list.find(x => String(x.id) === String(productId));
    if (!p) return showToast("Product not found");
    if (addProductToCart(p, 1) !== false) location.href = "checkout.html";
}

function addProductToCart(p, qty) {
    const stock = Number(p.stock) || 0;
    if (stock <= 0) { showToast("Sorry, this item is out of stock"); return false; }

    const current = Cart.items().find(i => i.productId === String(p.id));
    const alreadyInCart = current ? current.qty : 0;
    if (alreadyInCart + qty > stock) { showToast(`Only ${stock} available`); return false; }

    Cart.add({
        productId: String(p.id),
        title: p.title || p.name || "Art Product",
        price: Number(p.price),
        image: imageUrl(p.image),
        stock,
        qty
    });
    showToast("Added to cart");
    return true;
}

document.addEventListener("DOMContentLoaded", updateCartCount);
