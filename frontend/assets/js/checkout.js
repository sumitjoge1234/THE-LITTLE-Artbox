// ==========================================
// THE LITTLE ARTBOX - CHECKOUT (address, payment, place order)
// ==========================================

let addresses = [];
let selectedAddressId = null;

document.addEventListener("DOMContentLoaded", init);

async function init() {
    if (!localStorage.getItem("userToken")) {
        location.href = "user/login.html?redirect=checkout.html";
        return;
    }

    if (Cart.items().length === 0) {
        document.getElementById("checkout-box").innerHTML = `
            <div class="empty-state"><h3>Your cart is empty</h3><p><a href="shop.html" style="color:#e90062;font-weight:800">Continue shopping</a></p></div>`;
        return;
    }

    document.getElementById("addr-form").addEventListener("submit", saveNewAddress);
    document.getElementById("place-btn").addEventListener("click", placeOrder);
    document.querySelectorAll("input[name=pay]").forEach(r => {
        r.addEventListener("change", () => {});
    });

    renderSummary();
    await loadAddresses();
}

async function loadAddresses() {
    try {
        const data = await apiCall("/api/auth/me");
        addresses = data.user.addresses || [];
    } catch (err) {
        if (/login|expired/i.test(err.message)) {
            localStorage.removeItem("userToken");
            location.href = "user/login.html?redirect=checkout.html";
            return;
        }
        showError(err.message);
    }

    const def = addresses[0];
    selectedAddressId = def ? def._id : null;
    renderAddresses();
}

function renderAddresses() {
    const list = document.getElementById("addr-list");
    const addBox = document.getElementById("addr-add-box");

    if (addresses.length === 0) {
        list.innerHTML = `<p class="muted">No saved address yet. Add one below.</p>`;
        addBox.style.display = "block";
        return;
    }

    addBox.style.display = "none";
    list.innerHTML = addresses.map(a => `
        <label class="addr-card ${a._id === selectedAddressId ? "selected" : ""}">
            <input type="radio" name="address" value="${a._id}" ${a._id === selectedAddressId ? "checked" : ""}>
            <div>
                <b>${escapeText(a.fullName)}</b> · ${escapeText(a.phone)}<br>
                ${escapeText(a.line1)}${a.line2 ? ", " + escapeText(a.line2) : ""}<br>
                ${escapeText(a.city)}, ${escapeText(a.state)} - ${escapeText(a.pincode)}
            </div>
        </label>`).join("") +
        `<button type="button" class="link-btn" id="show-add">+ Add a new address</button>`;

    list.querySelectorAll("input[name=address]").forEach(r => {
        r.addEventListener("change", () => {
            selectedAddressId = r.value;
            renderAddresses();
        });
    });

    document.getElementById("show-add").onclick = () => {
        addBox.style.display = addBox.style.display === "block" ? "none" : "block";
    };
}

async function saveNewAddress(event) {
    event.preventDefault();
    const f = event.target;
    const body = Object.fromEntries(new FormData(f));

    try {
        const data = await apiCall("/api/auth/addresses", { method: "POST", body });
        addresses = data.addresses;
        selectedAddressId = addresses[addresses.length - 1]._id;
        f.reset();
        renderAddresses();
        showToast("Address saved");
    } catch (err) {
        showError(err.message);
    }
}

function renderSummary() {
    const items = Cart.items();
    document.getElementById("summary-items").innerHTML = items.map(i => `
        <div class="row"><span>${escapeText(i.title)} × ${i.qty}</span><span>${rupees(i.price * i.qty)}</span></div>`).join("");

    const ship = Cart.shipping();
    document.getElementById("sum-sub").textContent = rupees(Cart.subtotal());
    document.getElementById("sum-ship").textContent = ship ? rupees(ship) : "FREE";
    document.getElementById("sum-total").textContent = rupees(Cart.total());
}

async function placeOrder() {
    showError("");

    if (!selectedAddressId) return showError("Please select a delivery address");

    const pay = document.querySelector("input[name=pay]:checked");
    const btn = document.getElementById("place-btn");

    const body = {
        items: Cart.items().map(i => ({ productId: i.productId, qty: i.qty })),
        addressId: selectedAddressId,
        paymentMethod: pay ? pay.value : "COD"
    };

    btn.disabled = true;
    btn.textContent = "Placing order...";

    try {
        const data = await apiCall("/api/orders", { method: "POST", body });
        Cart.clear();
        location.href = `order-success.html?id=${data.order._id}`;
    } catch (err) {
        showError(err.message);
        btn.disabled = false;
        btn.textContent = "Place your order";
    }
}

function showError(msg) {
    const el = document.getElementById("checkout-error");
    el.textContent = msg;
    el.style.display = msg ? "block" : "none";
}
