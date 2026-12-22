// ==========================================
// THE LITTLE ARTBOX - CUSTOMER LOGIN / REGISTER
// ==========================================

let mode = "login";

document.addEventListener("DOMContentLoaded", () => {
    if (localStorage.getItem("userToken")) {
        location.href = "dashboard.html";
        return;
    }

    document.querySelectorAll("[data-mode]").forEach(btn => {
        btn.addEventListener("click", () => setMode(btn.dataset.mode));
    });

    document.getElementById("auth-form").addEventListener("submit", submitAuth);
    setMode("login");
});

function setMode(next) {
    mode = next;
    const isRegister = mode === "register";
    document.getElementById("register-only").style.display = isRegister ? "block" : "none";
    document.getElementById("submit-btn").textContent = isRegister ? "Create account" : "Login";
    document.querySelectorAll("[data-mode]").forEach(b => {
        b.classList.toggle("active", b.dataset.mode === mode);
    });
    document.getElementById("auth-msg").textContent = "";
}

async function submitAuth(event) {
    event.preventDefault();

    const form = event.target;
    const btn = document.getElementById("submit-btn");
    const msg = document.getElementById("auth-msg");
    const body = {
        email: form.email.value.trim(),
        password: form.password.value
    };
    if (mode === "register") {
        body.name = form.name.value.trim();
        body.phone = form.phone.value.trim();
    }

    btn.disabled = true;
    msg.style.color = "#6f7775";
    msg.textContent = "Please wait...";

    try {
        const data = await apiCall(mode === "register" ? "/api/auth/register" : "/api/auth/login", {
            method: "POST",
            body
        });

        localStorage.setItem("userToken", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        const next = new URLSearchParams(location.search).get("redirect");
        location.href = next ? "../" + next : "dashboard.html";
    } catch (err) {
        msg.style.color = "#c90054";
        msg.textContent = err.message;
    } finally {
        btn.disabled = false;
    }
}
