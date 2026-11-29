const emailPattern = /^[A-Za-z0-9]+([._-][A-Za-z0-9]+)*@([A-Za-z0-9-]+\.)+(com|id|co\.id|ac\.id|sch\.id|or\.id|my\.id|web\.id|go\.id|net|org|edu)$/i;

function getUsers() {
    const raw = (localStorage.getItem("bagmade_users") || "").trim();
    if (raw.startsWith("[") && raw.endsWith("]")) {
        const data = JSON.parse(raw);
        return Array.isArray(data) ? data : [];
    }
    return [];
}

function checkEmail(val, live) {
    if (!val) return live ? "" : "Email wajib diisi";
    if (/\s/.test(val)) return "Email tidak boleh mengandung spasi";
    if (/[^A-Za-z0-9@._-]/.test(val)) return "Email hanya boleh mengandung huruf, angka, dan simbol email yang valid";
    const at = val.indexOf("@");
    const local = at === -1 ? val : val.slice(0, at);
    if (local.length > 111) return "Email maksimal 111 karakter";
    if (live) return "";
    if (!emailPattern.test(val)) return "Format email tidak valid (wajib mengandung @ dan domain seperti .com / .co.id)";
    if (local.length < 6) return "Email minimal 6 karakter";
    return "";
}

function checkPassword(val, live) {
    if (!val) return live ? "" : "Password wajib diisi";
    if (/\s/.test(val)) return "Password tidak boleh mengandung spasi";
    if (/[^A-Za-z0-9!@#$_-]/.test(val)) return "Tanda baca hanya dibolehkan !, @, #, $, _, atau -";
    if (val.length > 24) return "Password maksimal 24 karakter";
    if (live) return "";
    if (val.length < 8) return "Password minimal 8 karakter";
    if (!/[A-Z]/.test(val) || !/[a-z]/.test(val) || !/[0-9]/.test(val)) {
        return "Password wajib gabungan huruf besar, huruf kecil, dan angka";
    }
    return "";
}

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const errEmail = document.getElementById("errLoginEmail");
    const errPassword = document.getElementById("errLoginPassword");
    const showPass = document.getElementById("showPassword");
    const modal = document.getElementById("loginSuccessModal");
    const btnHome = document.getElementById("btnGoHomePage");

    function syncErrorClass() {
        form.classList.toggle("has-error", Boolean(errEmail.textContent || errPassword.textContent));
    }

    function resetForm() {
        form.reset();
        errEmail.textContent = "";
        errPassword.textContent = "";
        form.classList.remove("has-error");
        showPass.checked = false;
        passwordInput.type = "password";
        modal.classList.remove("show");
    }

    window.addEventListener("pageshow", resetForm);

    emailInput.addEventListener("input", () => {
        errEmail.textContent = checkEmail(emailInput.value, true);
        if (errPassword.textContent === "Data akun tidak valid!") {
            errPassword.textContent = "";
        }
        syncErrorClass();
    });

    passwordInput.addEventListener("input", () => {
        errPassword.textContent = checkPassword(passwordInput.value, true);
        syncErrorClass();
    });

    showPass.addEventListener("change", () => {
        passwordInput.type = showPass.checked ? "text" : "password";
    });

    form.addEventListener("submit", e => {
        e.preventDefault();
        const email = emailInput.value;
        const password = passwordInput.value;

        errEmail.textContent = checkEmail(email, false);
        errPassword.textContent = checkPassword(password, false);

        if (errEmail.textContent || errPassword.textContent) {
            syncErrorClass();
            return;
        }

        const matched = getUsers().find(
            u => u && u.email && u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );

        if (!matched) {
            errPassword.textContent = "Data akun tidak valid!";
            syncErrorClass();
            return;
        }

        const cart = Array.isArray(matched.cart) ? matched.cart : [];
        const transactions = Array.isArray(matched.transactions) ? matched.transactions : [];
        const address = matched.shippingAddress && typeof matched.shippingAddress === "object"
            ? matched.shippingAddress
            : null;
        const rawAvatar = matched.avatar ? String(matched.avatar).trim() : "";
        const avatar = rawAvatar && !/^[A-Za-z]:\\/.test(rawAvatar) ? rawAvatar : "profil.jpg";

        const activeUser = {
            username: matched.username || matched.name || "",
            name: matched.name || matched.username || "",
            email: matched.email,
            password: matched.password,
            phone: matched.phone || "",
            gender: matched.gender || "Laki-Laki",
            birthDate: matched.birthDate || "",
            authProvider: matched.authProvider || "local",
            avatar: avatar,
            cart: cart,
            transactions: transactions,
            shippingAddress: address
        };

        localStorage.setItem("bagmade_active_user", JSON.stringify(activeUser));
        localStorage.setItem("bagmade_cart", JSON.stringify(cart));
        localStorage.setItem("bagmade_transactions", JSON.stringify(transactions));
        if (address) {
            localStorage.setItem("bagmade_shipping_address", JSON.stringify(address));
        } else {
            localStorage.removeItem("bagmade_shipping_address");
        }
        localStorage.removeItem("bagmade_checkout_items");

        resetForm();
        if (document.activeElement) document.activeElement.blur();
        modal.classList.add("show");
    });

    btnHome.addEventListener("click", () => {
        window.location.href = "Beranda.html";
    });

    document.addEventListener("keydown", e => {
        if (e.key === "Enter" && !e.repeat && modal.classList.contains("show")) {
            e.preventDefault();
            btnHome.click();
        }
    });
});