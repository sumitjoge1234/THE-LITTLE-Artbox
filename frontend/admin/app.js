
/* ==========================================
   THE LITTLE ARTBOX - ADMIN DASHBOARD
   FRONTEND + BACKEND INTEGRATION
========================================== */

// ==========================================
// API CONFIGURATION
// ==========================================

const API_BASE_URL = "https://the-little-artbox-1-3lpb.onrender.com";
const API = API_BASE_URL + "/api";
const UPLOAD_URL = API_BASE_URL + "/uploads/";

let products = [];
let categories = [];

// ==========================================
// API HELPER
// ==========================================

async function apiRequest(endpoint, options = {}) {

    const token = localStorage.getItem("adminToken");
    const headers = { ...(options.headers || {}) };
    if (token) headers.Authorization = "Bearer " + token;
    const response = await fetch(API + endpoint, { ...options, headers });

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("Server returned invalid response");
    }

    if (!response.ok || result.success === false) {
        throw new Error(
            result.message || result.error || "API request failed"
        );
    }

    return result;
}

// ==========================================
// GET ARRAY
// ==========================================

function getArray(result) {

    if (Array.isArray(result)) return result;

    if (Array.isArray(result.data)) return result.data;

    if (Array.isArray(result.categories)) return result.categories;

    if (Array.isArray(result.products)) return result.products;

    return [];
}

// ==========================================
// CATEGORY NAME
// ==========================================

function getCategoryName(category) {

    if (typeof category === "string") {
        return category.trim();
    }

    return String(
        category.name ||
        category.category_name ||
        category.category ||
        category.title ||
        ""
    ).trim();
}

// ==========================================
// LOAD CATEGORIES FROM DATABASE
// ==========================================

async function loadCategories() {

    const select = document.getElementById("art-category");

    if (!select) {
        console.error("Category dropdown #art-category not found");
        return;
    }

    select.innerHTML =
        '<option value="">Loading Categories...</option>';

    try {

        console.log("Loading categories from:", API + "/categories");

        const result = await apiRequest("/categories");

        categories = getArray(result);

        const uniqueCategories = categories.filter(category => category && category.id);

        select.innerHTML =
            '<option value="">Select Category</option>';

        uniqueCategories.forEach(category => {
            const option = document.createElement("option");
            option.value = category.id;
            option.textContent = getCategoryName(category);
            select.appendChild(option);
        });

        console.log("Categories Loaded:", uniqueCategories);

        if (uniqueCategories.length === 0) {

            console.warn("No categories found in database");

            select.innerHTML =
                '<option value="">No Categories Found</option>';
        }

    } catch (error) {

        console.error("CATEGORY LOADING ERROR:", error);

        select.innerHTML =
            '<option value="">Categories Load Failed</option>';

        alert("Categories load nahi hui: " + error.message);
    }
}

// ==========================================
// HTML SAFETY
// ==========================================

function safe(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// ==========================================
// IMAGE URL
// ==========================================

function productImage(product) {

    const image =
        product.image ||
        product.image_url ||
        product.product_image ||
        "";

    if (!image) return "";

    if (image.startsWith("http")) return image;

    return UPLOAD_URL + String(image).replace(/^\/+/, "");
}

// ==========================================
// LOAD PRODUCTS
// ==========================================

async function loadAdminProducts() {

    const container = document.getElementById("admin-products");

    if (!container) return;

    try {

        container.innerHTML = "Loading products...";

        const result = await apiRequest("/products");

        products = getArray(result);

        displayAdminProducts();

        const count = document.getElementById("admin-product-count");

        if (count) {
            count.textContent = products.length;
        }

    } catch (error) {

        console.error("Products Error:", error);

        container.innerHTML =
            `<p>Products load nahi hue: ${safe(error.message)}</p>`;
    }
}

// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function displayAdminProducts() {

    const container = document.getElementById("admin-products");

    if (!container) return;

    if (!products.length) {

        container.innerHTML = "<p>No artwork added yet.</p>";
        return;
    }

    container.innerHTML = products.map(product => {

        const id = Number(product.id);
        const image = productImage(product);

        return `
            <div class="admin-product-item"
                 style="display:flex;align-items:center;gap:15px;
                 padding:15px;border-bottom:1px solid #ddd;
                 flex-wrap:wrap;">

                ${image ? `
                    <img src="${safe(image)}"
                         alt="${safe(product.title || product.name)}"
                         style="width:80px;height:80px;
                         object-fit:cover;border-radius:8px;"
                         onerror="this.style.display='none'">
                ` : ""}

                <div style="flex:1;min-width:150px;">

                    <h3>${safe(product.title || product.name)}</h3>

                    <p>Price: ₹${safe(product.price)}</p>

                    <p>
                        Category:
                        ${safe(product.category_name || product.category || "")}
                    </p>

                    <p>Stock: ${safe(product.stock ?? 0)}</p>

                </div>

                <button class="btn btn-outline"
                        onclick="editAdminProduct(${id})">
                    Edit
                </button>

                <button class="btn btn-pink"
                        onclick="deleteAdminProduct(${id})">
                    Delete
                </button>

            </div>
        `;

    }).join("");
}

// ==========================================
// ADD PRODUCT
// ==========================================

async function addAdminProduct(event) {

    event.preventDefault();

    const form = document.getElementById("add-product-form");

    const name = document.getElementById("art-name").value.trim();

    const price = document.getElementById("art-price").value;

    const category = document.getElementById("art-category").value;

    const image = document.getElementById("art-image").files[0];

    const description =
        document.getElementById("art-description").value.trim();

    const stock = document.getElementById("art-stock").value;

    if (!name || !price || !category || !image) {
        alert("Please fill all required fields!");
        return;
    }

    if (!image.type.startsWith("image/")) {
        alert("Please select a valid image!");
        return;
    }

    const formData = new FormData();

    formData.append("name", name);
    formData.append("title", name);
    formData.append("price", price);
    formData.append("category_id", category);
    formData.append("description", description);
    formData.append("stock", stock);
    formData.append("image", image);

    const submitButton = form.querySelector('button[type="submit"]');

    try {

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Adding...";
        }

        const result = await apiRequest("/products/add", {
            method: "POST",
            body: formData
        });

        alert(result.message || "Artwork added successfully!");

        form.reset();

        await loadCategories();

        await loadAdminProducts();

    } catch (error) {

        console.error("Add Product Error:", error);

        alert("Product add failed: " + error.message);

    } finally {

        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "＋ Add Artwork";
        }
    }
}

// ==========================================
// EDIT PRODUCT
// ==========================================

async function editAdminProduct(id) {

    const product = products.find(
        item => Number(item.id) === Number(id)
    );

    if (!product) return;

    const name = prompt(
        "Artwork Name:",
        product.title || product.name || ""
    );

    if (name === null) return;

    const price = prompt("Price:", product.price || "");

    if (price === null) return;

    const description = prompt(
        "Description:",
        product.description || ""
    );

    if (description === null) return;

    const stock = prompt(
        "Available Stock:",
        product.stock ?? 0
    );

    if (stock === null) return;

    const formData = new FormData();

    formData.append("name", name);
    formData.append("title", name);
    formData.append("price", price);
    formData.append("description", description);
    formData.append("stock", stock);

    try {

        const result = await apiRequest(
            `/products/update/${id}`,
            {
                method: "PUT",
                body: formData
            }
        );

        alert(result.message || "Artwork updated successfully!");

        await loadAdminProducts();

    } catch (error) {

        console.error("Update Error:", error);

        alert("Update failed: " + error.message);
    }
}

// ==========================================
// DELETE PRODUCT
// ==========================================

async function deleteAdminProduct(id) {

    if (!confirm("Are you sure you want to delete this artwork?")) {
        return;
    }

    try {

        const result = await apiRequest(
            `/products/delete/${id}`,
            {
                method: "DELETE"
            }
        );

        alert(result.message || "Artwork deleted successfully!");

        await loadAdminProducts();

    } catch (error) {

        console.error("Delete Error:", error);

        alert("Delete failed: " + error.message);
    }
}

// ==========================================
// INITIALIZE ADMIN DASHBOARD
// ==========================================

document.addEventListener("DOMContentLoaded", async () => {

    const form = document.getElementById("add-product-form");

    if (form) {
        form.addEventListener("submit", addAdminProduct);
    }

    console.log("Kiyashil Arts Admin Dashboard Initialized!");

    await loadCategories();

    await loadAdminProducts();

});
