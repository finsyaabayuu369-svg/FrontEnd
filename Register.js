const emailPattern = /^[A-Za-z0-9]+([._-][A-Za-z0-9]+)*@([A-Za-z0-9-]+\.)+(com|id|co\.id|ac\.id|sch\.id|or\.id|my\.id|web\.id|go\.id|net|org|edu)$/i;
const bannedWords = [
    "bodoh", "goblok", "tolol", "bego", "anjing", "babi",
    "bangsat", "kampret", "kasar", "jahat", "hina", "jelek",
    "sialan", "buruk", "sampah", "negatif"
];

function getUsers() {
    const raw = (localStorage.getItem("bagmade_users") || "").trim();
    if (raw.startsWith("[") && raw.endsWith("]")) {
        const data = JSON.parse(raw);
        return Array.isArray(data) ? data : [];
    }
    return [];
}

function hasBadWord(text) {
    const lower = text.toLowerCase();
    const normal = lower
        .replace(/0/g, "o")
        .replace(/1/g, "i")
        .replace(/3/g, "e")
        .replace(/4/g, "a")
        .replace(/5/g, "s")
        .replace(/7/g, "t")
        .replace(/8/g, "b");
    return bannedWords.some(w => lower.includes(w) || normal.includes(w));
}

function checkUsername(val, live) {
    if (!val) return live ? "" : "Username wajib diisi";
    if (/\s/.test(val)) return "Username tidak boleh mengandung spasi";
    if (/[A-Z]/.test(val)) return "Username tidak boleh mengandung huruf kapital";
    if (/[^a-z0-9]/.test(val)) return "Username tidak boleh mengandung tanda baca atau tanda hubung";
    if (val.length > 22) return "Username maksimal 22 karakter";
    if (!live && val.length < 4) return "Username minimal 4 karakter";
    if (!live && hasBadWord(val)) return "Dilarang menggunakan kalimat yang bersifat negatif!";
    return "";
}

function checkEmail(val, live, users) {
    if (!val) return live ? "" : "Email wajib diisi";
    if (/\s/.test(val)) return "Email tidak boleh mengandung spasi";
    if (/[^A-Za-z0-9@._-]/.test(val)) return "Email hanya boleh mengandung huruf, angka, dan simbol email yang valid";
    const at = val.indexOf("@");
    const local = at === -1 ? val : val.slice(0, at);
    if (local.length > 111) return "Email maksimal 111 karakter";
    if (live) return "";
    if (!emailPattern.test(val)) return "Format email tidak valid (wajib mengandung @ dan domain seperti .com / .co.id)";
    if (local.length < 6) return "Email minimal 6 karakter";
    if (hasBadWord(val)) return "Dilarang menggunakan kalimat yang bersifat negatif!";
    if (users.some(u => u && u.email && u.email.toLowerCase() === val.toLowerCase())) {
        return "Email telah terdaftar!";
    }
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
    if (hasBadWord(val)) return "Dilarang menggunakan kalimat yang bersifat negatif!";
    return "";
}

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("registerForm");
    const usernameInput = document.getElementById("username");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const errUsername = document.getElementById("errRegUsername");
    const errEmail = document.getElementById("errRegEmail");
    const errPassword = document.getElementById("errRegPassword");
    const showPass = document.getElementById("showPassword");
    const modal = document.getElementById("registerSuccessModal");
    const btnLogin = document.getElementById("btnGoLoginPage");

    function syncErrorClass() {
        const hasErr = Boolean(errUsername.textContent || errEmail.textContent || errPassword.textContent);
        form.classList.toggle("has-error", hasErr);
    }

    function resetForm() {
        form.reset();
        errUsername.textContent = "";
        errEmail.textContent = "";
        errPassword.textContent = "";
        form.classList.remove("has-error");
        showPass.checked = false;
        passwordInput.type = "password";
        modal.classList.remove("show");
    }

    window.addEventListener("pageshow", resetForm);

    usernameInput.addEventListener("input", () => {
        errUsername.textContent = checkUsername(usernameInput.value, true);
        syncErrorClass();
    });

    emailInput.addEventListener("input", () => {
        errEmail.textContent = checkEmail(emailInput.value, true, []);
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
        const username = usernameInput.value;
        const email = emailInput.value;
        const password = passwordInput.value;
        const users = getUsers();

        errUsername.textContent = checkUsername(username, false);
        errEmail.textContent = checkEmail(email, false, users);
        errPassword.textContent = checkPassword(password, false);

        if (errUsername.textContent || errEmail.textContent || errPassword.textContent) {
            syncErrorClass();
            return;
        }

        users.push({
            username: username,
            name: username,
            email: email,
            password: password,
            phone: "",
            gender: "Laki-Laki",
            birthDate: "",
            authProvider: "local",
            avatar: "profil.jpg",
            cart: [],
            transactions: [],
            shippingAddress: null
        });
        localStorage.setItem("bagmade_users", JSON.stringify(users));

        resetForm();
        if (document.activeElement) document.activeElement.blur();
        modal.classList.add("show");
    });

    btnLogin.addEventListener("click", () => {
        window.location.href = "Login.html";
    });

    document.addEventListener("keydown", e => {
        if (e.key === "Enter" && !e.repeat && modal.classList.contains("show")) {
            e.preventDefault();
            btnLogin.click();
        }
    });
});