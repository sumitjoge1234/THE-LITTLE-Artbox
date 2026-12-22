// ==========================================
// THE LITTLE ARTBOX - ADMIN: ORDER MANAGEMENT
// ==========================================

const ADMIN_STATUSES = ["Placed", "Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered", "Cancelled"];
const ADMIN_PAYMENT = ["Pending", "Paid", "Failed", "Refunded"];

document.addEventListener("DOMContentLoaded", () => {
    if (!localStorage.getItem("adminToken")) {
        location.href = "login.html";
        return;
    }
    document.getElementById("order-filter").addEventListener("change", loadAdminOrders);
    document.getElementById("refresh-orders").addEventListener("click", loadAdminOrders);
    loadAdminOrders();
});

async function loadAdminOrders() {
    const box = document.getElementById("admin-orders");
    const status = document.getElementById("order-filter").value;
    box.innerHTML = "<p class='muted'>Loading orders...</p>";

    try {
        const data = await apiCall("/api/orders/admin/all" + (status ? "?status=" + encodeURIComponent(status) : ""));
        document.getElementById("order-count").textContent = data.orders.length;

        if (!data.orders.length) {
            box.innerHTML = "<p class='muted'>No orders found.</p>";
            return;
        }

        box.innerHTML = `
            <div style="overflow-x:auto">
            <table class="admin-products-table">
                <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th></th></tr></thead>
                <tbody>${data.orders.map(orderRow).join("")}</tbody>
            </table></div>`;

        box.querySelectorAll("[data-save]").forEach(btn => {
            btn.addEventListener("click", () => saveOrder(btn.dataset.save));
        });
    } catch (err) {
        box.innerHTML = `<p style="color:#c90054">${escapeText(err.message)}</p>`;
    }
}

function orderRow(o) {
    const user = o.user || {};
    const addr = o.shippingAddress || {};
    const statusOpts = ADMIN_STATUSES.map(s =>
        `<option ${s === o.status ? "selected" : ""} value="${s}">${s}</option>`).join("");
    const payOpts = ADMIN_PAYMENT.map(s =>
        `<option ${s === o.paymentStatus ? "selected" : ""} value="${s}">${s}</option>`).join("");
    const locked = o.status === "Cancelled";

    return `
        <tr>
            <td><b>${escapeText(o.orderNumber)}</b><br><small>${new Date(o.createdAt).toLocaleString("en-IN")}</small></td>
            <td>${escapeText(user.name || "")}<br><small>${escapeText(user.email || "")}</small><br><small>${escapeText(addr.phone || "")}</small><br><small>${escapeText(addr.city || "")}, ${escapeText(addr.pincode || "")}</small></td>
            <td>${o.items.map(i => `${escapeText(i.title)} × ${i.qty}`).join("<br>")}</td>
            <td><b>${rupees(o.total)}</b><br><small>${escapeText(o.paymentMethod)}</small></td>
            <td><select id="pay-${o._id}" ${locked ? "disabled" : ""}>${payOpts}</select></td>
            <td><select id="st-${o._id}" ${locked ? "disabled" : ""}>${statusOpts}</select></td>
            <td><button class="small-btn" data-save="${o._id}" ${locked ? "disabled" : ""}>Save</button></td>
        </tr>`;
}

async function saveOrder(id) {
    const status = document.getElementById("st-" + id).value;
    const paymentStatus = document.getElementById("pay-" + id).value;
    try {
        await apiCall("/api/orders/admin/" + id, { method: "PUT", body: { status, paymentStatus } });
        showToast("Order updated");
        loadAdminOrders();
    } catch (err) {
        alert(err.message);
    }
}
