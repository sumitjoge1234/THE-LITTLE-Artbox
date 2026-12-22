// ==========================================
// THE LITTLE ARTBOX - CART PAGE
// ==========================================

document.addEventListener("DOMContentLoaded", renderCart);

function renderCart() {
    const box = document.getElementById("cart-box");
    const items = Cart.items();

    if (items.length === 0) {
        box.innerHTML = `
            <div class="empty-state">
                <h3>Your cart is empty</h3>
                <p>Find something little and lovely.</p>
                <p><a href="shop.html" style="color:#e90062;font-weight:800">Start shopping</a></p>
            </div>`;
        return;
    }

    const left = Math.max(0, CHUMBAK.FREE_SHIPPING_ABOVE - Cart.subtotal());

    box.innerHTML = `
        <div class="cart-layout">
            <div class="box">
                ${items.map(i => `
                    <div class="cart-row">
                        <div class="cart-thumb">${i.image ? `<img src="${escapeText(i.image)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:10px">` : "✿"}</div>
                        <div>
                            <b>${escapeText(i.title)}</b>
                            <div class="muted">${rupees(i.price)} each</div>
                            <div class="qty-ctl">
                                <button type="button" data-dec="${i.productId}" aria-label="Decrease">−</button>
                                <span>${i.qty}</span>
                                <button type="button" data-inc="${i.productId}" aria-label="Increase">+</button>
                            </div>
                        </div>
                        <b>${rupees(i.price * i.qty)}</b>
                        <button type="button" class="link-btn danger remove" data-rm="${i.productId}">Remove</button>
                    </div>`).join("")}
            </div>

            <aside class="box summary">
                <h3 class="box-title">Order summary</h3>
                <p class="${left ? "muted" : "in-stock"}" style="font-size:.9rem">
                    ${left ? `Add ${rupees(left)} more for free delivery` : "🎉 You get free delivery"}
                </p>
                <div class="row"><span>Subtotal</span><span>${rupees(Cart.subtotal())}</span></div>
                <div class="row"><span>Delivery</span><span>${Cart.shipping() ? rupees(Cart.shipping()) : "FREE"}</span></div>
                <div class="row total"><span>Total</span><span>${rupees(Cart.total())}</span></div>
                <a class="btn-pink btn block" href="checkout.html">Proceed to checkout</a>
                <a class="btn block" style="margin-top:10px;background:#168b50;color:#fff" target="_blank" rel="noopener" href="${cartWhatsappLink(items)}">💬 Order on WhatsApp</a>
            </aside>
        </div>`;

    box.querySelectorAll("[data-inc]").forEach(b => b.onclick = () => changeQty(b.dataset.inc, 1));
    box.querySelectorAll("[data-dec]").forEach(b => b.onclick = () => changeQty(b.dataset.dec, -1));
    box.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { Cart.remove(b.dataset.rm); renderCart(); });
}

function changeQty(productId, delta) {
    const item = Cart.items().find(i => i.productId === productId);
    if (!item) return;
    if (delta > 0 && item.qty >= (item.stock || 10)) return showToast(`Only ${item.stock} available`);
    Cart.setQty(productId, item.qty + delta);
    renderCart();
}

function cartWhatsappLink(items) {
    const lines = items.map(i => `- ${i.title} x${i.qty} (${rupees(i.price * i.qty)})`).join("\n");
    const text = `Hello Chumbak Art! I want to order:\n${lines}\nTotal: ${rupees(Cart.total())}`;
    return `https://wa.me/${CHUMBAK.WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
