// ==========================================
// THE LITTLE ARTBOX - PRODUCT DETAIL PAGE
// ==========================================

let currentProduct = null;
let buyQty = 1;

document.addEventListener("DOMContentLoaded", loadProductPage);

async function loadProductPage() {
    const id = new URLSearchParams(location.search).get("id");
    const box = document.getElementById("product-box");

    if (!id) {
        box.innerHTML = `<div class="empty-state"><h3>Product not found</h3><a href="shop.html">Back to shop</a></div>`;
        return;
    }

    try {
        const data = await apiCall("/api/products/" + encodeURIComponent(id));
        currentProduct = data.product;
        document.title = currentProduct.title + " | THE LITTLE Artbox";
        renderProduct();
    } catch (err) {
        box.innerHTML = `<div class="empty-state"><h3>${escapeText(err.message)}</h3><a href="shop.html">Back to shop</a></div>`;
    }
}

function renderProduct() {
    const p = currentProduct;
    const stock = Number(p.stock) || 0;
    const img = imageUrl(p.image);

    document.getElementById("product-box").innerHTML = `
        <div class="detail-grid">
            <div class="detail-art">
                ${img ? `<img src="${escapeText(img)}" alt="${escapeText(p.title)}" style="width:100%;height:100%;object-fit:contain;border-radius:18px">` : "✿"}
            </div>

            <div class="detail-copy">
                <p class="eyebrow">${escapeText(p.category_name || "ART COLLECTION")}</p>
                <h1>${escapeText(p.title)}</h1>
                <p class="price">${rupees(p.price)}</p>
                <p>${escapeText(p.description || "Beautiful artwork for your home.")}</p>

                <p class="${stock > 0 ? "in-stock" : "out-stock"}">
                    ● ${stock > 0 ? "In stock" : "Out of stock"}
                </p>

                ${stock > 0 ? `
                <div>
                    <label style="font-weight:800">Quantity</label><br>
                    <select id="qty" class="qty" aria-label="Quantity">
                        ${Array.from({ length: Math.min(stock, 10) }, (_, i) =>
                            `<option value="${i + 1}">${i + 1}</option>`).join("")}
                    </select>
                </div>` : ""}

                <div class="product-actions" style="justify-content:flex-start;gap:12px;flex-wrap:wrap;margin-top:18px">
                    <button class="small-btn" style="padding:13px 22px" ${stock > 0 ? "" : "disabled"} onclick="addFromDetail()">Add to Cart</button>
                    <button class="small-btn" style="padding:13px 22px;background:#123e42" ${stock > 0 ? "" : "disabled"} onclick="buyNow()">Buy Now</button>
                </div>

                <p style="margin-top:22px">
                    <a href="${whatsappLink()}" target="_blank" rel="noopener" style="color:#168b50;font-weight:800">💬 Order this on WhatsApp</a>
                </p>
            </div>
        </div>`;
}

function selectedQty() {
    const el = document.getElementById("qty");
    return el ? Number(el.value) : 1;
}

function addFromDetail() {
    addProductToCart(currentProduct, selectedQty());
}

function buyNow() {
    addProductToCart(currentProduct, selectedQty());
    if (Cart.count() > 0) location.href = "checkout.html";
}

function whatsappLink() {
    const p = currentProduct;
    const text = `Hello THE LITTLE Artbox! I want to order: ${p.title} (${rupees(p.price)}). Please share details.`;
    return `https://wa.me/${CHUMBAK.WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
