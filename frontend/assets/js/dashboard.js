// ==========================================
// THE LITTLE ARTBOX - MY ACCOUNT (orders + addresses)
// ==========================================

const STEPS = ["Placed", "Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered"];

document.addEventListener("DOMContentLoaded", () => {
    if (!localStorage.getItem("userToken")) {
        location.href = "login.html";
        return;
    }

    document.querySelectorAll("[data-tab]").forEach(btn => {
        btn.addEventListener("click", () => showTab(btn.dataset.tab));
    });
    document.getElementById("logout-btn").addEventListener("click", logout);
    document.getElementById("new-addr-form").addEventListener("submit", addAddress);

    showTab("orders");
});

function showTab(name) {
    document.querySelectorAll("[data-tab]").forEach(b => b.classList.toggle("active", b.dataset.tab === name));
    document.querySelectorAll("[data-panel]").forEach(p => {
        p.style.display = p.dataset.panel === name ? "block" : "none";
    });
    if (name === "orders") loadOrders();
    if (name === "addresses") loadProfile();
}

function logout() {
    localStorage.removeItem("userToken");
    localStorage.removeItem("user");
    location.href = "login.html";
}

// ---------- Orders ----------

async function loadOrders() {
    const box = document.getElementById("orders-list");
    box.innerHTML = "<p class='muted'>Loading your orders...</p>";

    try {
        const data = await apiCall("/api/orders/mine");
        if (!data.orders.length) {
            box.innerHTML = `<div class="empty-state"><h3>No orders yet</h3><a href="shop.html" style="color:#e90062;font-weight:800">Start shopping</a></div>`;
            return;
        }
        box.innerHTML = data.orders.map(renderOrder).join("");
        box.querySelectorAll("[data-cancel]").forEach(btn => {
            btn.addEventListener("click", () => cancelOrder(btn.dataset.cancel));
        });
    } catch (err) {
        box.innerHTML = `<p style="color:#c90054">${escapeText(err.message)}</p>`;
    }
}

function renderOrder(o) {
    const cancelled = o.status === "Cancelled";
    const current = STEPS.indexOf(o.status);
    const steps = cancelled
        ? `<p style="color:#c90054;font-weight:800">Cancelled${o.cancelReason ? ": " + escapeText(o.cancelReason) : ""}</p>`
        : `<div class="status-steps">${STEPS.map((s, i) =>
            `<div class="${i <= current ? "done" : ""}">${s}</div>`).join("")}</div>`;

    const canCancel = ["Placed", "Confirmed"].includes(o.status);
    const items = o.items.map(i => `
        <div class="order-line">
            <span>${escapeText(i.title)} × ${i.qty}</span>
            <span>${rupees(i.lineTotal)}</span>
        </div>`).join("");

    return `
        <div class="order-card">
            <div class="order-head">
                <div><b>${escapeText(o.orderNumber)}</b><br><small class="muted">${new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</small></div>
                <div style="text-align:right"><b>${rupees(o.total)}</b><br><small>${escapeText(o.paymentMethod)} · ${escapeText(o.paymentStatus)}</small></div>
            </div>
            ${steps}
            ${items}
            <p class="muted" style="margin-top:8px">Ship to: ${escapeText(o.shippingAddress.fullName)}, ${escapeText(o.shippingAddress.city)} - ${escapeText(o.shippingAddress.pincode)}</p>
            ${canCancel ? `<button class="link-btn danger" data-cancel="${o._id}">Cancel order</button>` : ""}
        </div>`;
}

async function cancelOrder(id) {
    if (!confirm("Cancel this order? Items will be released back to stock.")) return;
    try {
        await apiCall(`/api/orders/${id}/cancel`, { method: "PUT", body: { reason: "Cancelled by customer" } });
        showToast("Order cancelled");
        loadOrders();
    } catch (err) {
        alert(err.message);
    }
}

// ---------- Addresses ----------

async function loadProfile() {
    try {
        const data = await apiCall("/api/auth/me");
        const u = data.user;
        document.getElementById("profile-name").textContent = u.name;
        document.getElementById("profile-email").textContent = u.email;
        renderAddressList(u.addresses || []);
    } catch (err) {
        document.getElementById("addr-list").innerHTML = `<p style="color:#c90054">${escapeText(err.message)}</p>`;
    }
}

function renderAddressList(addresses) {
    const box = document.getElementById("addr-list");
    if (!addresses.length) {
        box.innerHTML = "<p class='muted'>No addresses saved yet.</p>";
        return;
    }
    box.innerHTML = addresses.map(a => `
        <div class="addr-card">
            <div>
                <b>${escapeText(a.fullName)}</b> · ${escapeText(a.phone)}<br>
                ${escapeText(a.line1)}${a.line2 ? ", " + escapeText(a.line2) : ""}<br>
                ${escapeText(a.city)}, ${escapeText(a.state)} - ${escapeText(a.pincode)}
            </div>
            <button class="link-btn danger" data-del="${a._id}">Remove</button>
        </div>`).join("");

    box.querySelectorAll("[data-del]").forEach(btn => {
        btn.addEventListener("click", async () => {
            if (!confirm("Remove this address?")) return;
            try {
                const d = await apiCall("/api/auth/addresses/" + btn.dataset.del, { method: "DELETE" });
                renderAddressList(d.addresses);
            } catch (err) { alert(err.message); }
        });
    });
}

async function addAddress(event) {
    event.preventDefault();
    const f = event.target;
    try {
        const d = await apiCall("/api/auth/addresses", { method: "POST", body: Object.fromEntries(new FormData(f)) });
        f.reset();
        renderAddressList(d.addresses);
        showToast("Address saved");
    } catch (err) {
        alert(err.message);
    }
}
