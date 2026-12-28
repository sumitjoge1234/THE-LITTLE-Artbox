// ==========================================
// THE LITTLE ARTBOX - SITE CONFIGURATION
// Load this file BEFORE app.js and cart.js on every page.
// ==========================================

const CHUMBAK = {
    // Backend URL. Local: http://localhost:5000  |  Live: your Render/hosting URL (no slash at the end)
    API_BASE: "https://the-little-artbox-1-3lpb.onrender.com",
    // WhatsApp number with country code, digits only
    WHATSAPP_NUMBER: "918263089641",

    // Keep these in line with FREE_SHIPPING_ABOVE and SHIPPING_FEE in backend/.env
    FREE_SHIPPING_ABOVE: 499,
    SHIPPING_FEE: 60
};

// Attach the saved login token to every request to our API.
// Admin pages use adminToken, customer pages use userToken.
(function attachAuthToken() {
    const originalFetch = window.fetch.bind(window);

    window.fetch = function (url, options = {}) {
        if (typeof url === "string" && url.startsWith(CHUMBAK.API_BASE)) {
            const isAdminPage = location.pathname.includes("/admin/");
            const token = isAdminPage
                ? localStorage.getItem("adminToken")
                : localStorage.getItem("userToken");

            if (token) {
                options.headers = {
                    ...(options.headers || {}),
                    Authorization: "Bearer " + token
                };
            }
        }
        return originalFetch(url, options);
    };
})();

function imageUrl(file) {
    if (!file) return "";
    if (/^https?:\/\//i.test(file)) return file;
    return CHUMBAK.API_BASE + "/uploads/" + String(file).replace(/^\/+/, "");
}

function rupees(n) {
    return "₹" + Number(n || 0).toLocaleString("en-IN");
}

function escapeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[c]);
}

function showToast(message) {
    const t = document.createElement("div");
    t.textContent = message;
    t.setAttribute("role", "status");
    t.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#123e42;color:#fff;padding:12px 22px;border-radius:30px;z-index:9999;font-weight:700;box-shadow:0 8px 20px #0003";
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2400);
}

// Shared API helper: throws a readable error when the server says no
async function apiCall(path, options = {}) {
    const opts = { ...options };
    if (opts.body && !(opts.body instanceof FormData)) {
        opts.headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
        opts.body = JSON.stringify(opts.body);
    }
    const res = await fetch(CHUMBAK.API_BASE + path, opts);
    let data = {};
    try { data = await res.json(); } catch { /* empty body */ }
    if (!res.ok || data.success === false) {
        throw new Error(data.message || "Something went wrong. Please try again.");
    }
    return data;
}
