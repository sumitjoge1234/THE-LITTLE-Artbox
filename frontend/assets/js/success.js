// ==========================================
// THE LITTLE ARTBOX - ORDER CONFIRMATION
// ==========================================

document.addEventListener("DOMContentLoaded", async () => {
    const id = new URLSearchParams(location.search).get("id");
    const box = document.getElementById("success-box");

    if (!id) {
        box.innerHTML = `<div class="empty-state"><h3>No order selected</h3><a href="shop.html">Shop now</a></div>`;
        return;
    }

    try {
        const data = await apiCall("/api/orders/" + encodeURIComponent(id));
        const o = data.order;
        const waText = `Hello THE LITTLE Artbox! I placed order ${o.orderNumber} for ${rupees(o.total)} (${o.paymentMethod}). Please confirm.`;

        box.innerHTML = `
            <div class="big" style="font-size:3.5rem">🎉</div>
            <h1 style="font-family:'Playfair Display',serif;color:#123e42">Thank you for your order!</h1>
            <p style="margin:10px 0">Order <b>${escapeText(o.orderNumber)}</b> has been placed.</p>
            <p>Total: <b>${rupees(o.total)}</b> · Payment: <b>${escapeText(o.paymentMethod)}</b></p>
            <p class="muted" style="margin:8px 0 22px">Delivering to ${escapeText(o.shippingAddress.fullName)}, ${escapeText(o.shippingAddress.city)}</p>
            <div class="btn-row" style="justify-content:center;display:flex;gap:12px;flex-wrap:wrap">
                <a class="btn-pink btn" href="user/dashboard.html">Track my order</a>
                <a class="btn-outline btn" href="https://wa.me/${CHUMBAK.WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener">Confirm on WhatsApp</a>
                <a class="btn-outline btn" href="shop.html">Keep shopping</a>
            </div>`;
    } catch (err) {
        box.innerHTML = `<div class="empty-state"><h3>${escapeText(err.message)}</h3><a href="user/dashboard.html">Go to my orders</a></div>`;
    }
});
