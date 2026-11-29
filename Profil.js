const defaultProfile = {
    username: "finsyaabayuu",
    name: "finsyaabayuu",
    email: "finsyaabayu13@gmail.com",
    password: "Bagmade12345",
    phone: "",
    gender: "Laki-Laki",
    birthDate: "",
    avatar: "profil.jpg",
    cart: [],
    transactions: [],
    shippingAddress: null
};

const bannedWords = [
    "bodoh", "goblok", "tolol", "bego", "anjing", "babi",
    "bangsat", "kampret", "kasar", "jahat", "hina", "jelek",
    "sialan", "buruk", "sampah", "negatif"
];

const categories = ["Tas Jinjing", "Tas Selempang", "Tas Tangan", "Tas Rajut"];
const models = [
    "Unisex Duffle Bag Design", "Classic Leather Edition", "Casual Travel Series",
    "Minimalist Daily Carry", "Vintage Handcrafted", "Urban Signature Style",
    "Premium Eco Canvas", "Modern Chic Collection", "Heritage Woven Edition", "Executive Tote Series"
];
const colors = ["Hitam", "Abu-Abu", "Merah", "Cream", "Hijau Tua", "Beige", "Cokelat", "Silver", "Merah Muda", "Navy"];
const productImages = [
    "30_1.png", "2.jpg", "3.png", "4.png", "5.png", "6.jpg", "7.jpg", "8.png", "9.png", "10_21.jpg",
    "40_11.png", "12.png", "13.png", "14.png", "15.jpg", "16.png", "17.jpg", "18.png", "19.png", "20_31.png",
    "10_21.jpg", "22.png", "23.png", "24.png", "25.jpg", "26.png", "27.png", "28.png", "29.png", "30_1.png",
    "20_31.png", "32.png", "33.png", "34.png", "35.png", "36.jpg", "37.png", "38.png", "39.png", "40_11.png"
];

const allProducts = [];
categories.forEach((cat, c) => {
    for (let page = 1; page <= 4; page++) {
        for (let i = 1; i <= 10; i++) {
            const idx = c * 40 + (page - 1) * 10 + i;
            const first = c === 0 && page === 1;
            allProducts.push({
                id: "prod_" + idx,
                category: cat,
                name: `${cat} ${models[i - 1]} - Seri ${page}.${i} (${colors[i - 1]})`,
                displayTitle: first ? "Tas Jinjing Unisex Duffle Bag Design....." : `${cat} ${models[i - 1]} H${page}-${i}.....`,
                price: first ? 299000 : 299000 + (page - 1) * 15000 + c * 10000,
                stock: first ? 30 : 30 - ((page + i) % 10),
                variant: colors[i - 1],
                image: productImages[c * 10 + i - 1]
            });
        }
    }
});

let pendingCheckout = null;

function readArray(key) {
    const raw = (localStorage.getItem(key) || "").trim();
    if (raw.startsWith("[") && raw.endsWith("]")) {
        const data = JSON.parse(raw);
        return Array.isArray(data) ? data : [];
    }
    return [];
}

function readObject(key) {
    const raw = (localStorage.getItem(key) || "").trim();
    return raw.startsWith("{") && raw.endsWith("}") ? JSON.parse(raw) : null;
}

function getStockMap() {
    return readObject("bagmade_stock_map") || {};
}

function getStock(item) {
    if (!item) return 0;
    const map = getStockMap();
    if (Object.prototype.hasOwnProperty.call(map, item.id)) {
        const saved = Number(map[item.id]);
        return Number.isFinite(saved) && saved > 0 ? saved : 0;
    }
    const base = Number(item.stock);
    return Number.isFinite(base) && base >= 0 ? base : 30;
}

function hasBadWord(text) {
    const lower = String(text || "").toLowerCase();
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

function checkUsername(raw, live) {
    const val = String(raw || "");
    if (!val) return live ? "" : "Username wajib diisi";
    if (/\s/.test(val)) return "Username tidak boleh mengandung spasi";
    if (/[A-Z]/.test(val)) return "Username tidak boleh mengandung huruf kapital";
    if (/[^a-z0-9]/.test(val)) return "Username tidak boleh mengandung tanda baca atau tanda hubung";
    if (val.length > 22) return "Username maksimal 22 karakter";
    if (!live && val.length < 4) return "Username minimal 4 karakter";
    if (!live && hasBadWord(val)) return "Dilarang menggunakan kalimat yang bersifat negatif!";
    return "";
}

function checkPassword(raw, live) {
    const val = String(raw || "");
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

function checkProfilePhone(raw, live) {
    const val = String(raw || "");
    if (!val) return live ? "" : "Nomor Telepon wajib diisi";
    if (/\s/.test(val)) return "Nomor Telepon tidak boleh mengandung spasi";
    if (/[A-Za-z]/.test(val)) return "Nomor Telepon tidak boleh mengandung huruf";
    if (/[^0-9]/.test(val)) return "Nomor Telepon hanya boleh angka";
    if (val.length > 15) return "Nomor Telepon maksimal 15 angka";
    if (!live && !/^(08|62)/.test(val)) return "Nomor Telepon wajib diawali 08 atau 62";
    if (!live && val.length < 10) return "Nomor Telepon minimal 10 angka";
    return "";
}

function checkLabel(raw, live) {
    const text = String(raw || "");
    const val = text.trim();
    if (!val) return live ? "" : "Wajib diisi";
    if (/[0-9]/.test(text)) return "Label Alamat tidak boleh mengandung angka";
    if (/[^A-Za-z\s]/.test(text)) return "Label Alamat tidak boleh mengandung simbol atau tanda baca khusus";
    if (val.length > 22) return "Label Alamat maksimal 22 karakter";
    if (!live && val.length < 3) return "Label Alamat minimal 3 karakter";
    return "";
}

function checkRecipient(raw, live) {
    const text = String(raw || "");
    const val = text.trim();
    if (!val) return live ? "" : "Wajib diisi";
    if (/[0-9]/.test(text)) return "Nama Penerima tidak boleh mengandung angka";
    if (/[^A-Za-z\s.,']/.test(text)) return "Tanda baca hanya dibolehkan titik ., koma ,, atau petik '";
    if (val.length > 55) return "Nama Penerima maksimal 55 huruf";
    const letters = (val.match(/[A-Za-z]/g) || []).length;
    if (!live && letters < 3) return "Nama Penerima minimal 3 huruf";
    return "";
}

function checkAddrPhone(raw, live) {
    const val = String(raw || "");
    if (!val.trim()) return live ? "" : "Wajib diisi";
    if (/\s/.test(val)) return "Nomor Telepon tidak boleh mengandung spasi";
    if (/[A-Za-z]/.test(val)) return "Nomor Telepon tidak boleh mengandung huruf";
    if (/[^0-9]/.test(val)) return "Nomor Telepon hanya boleh angka";
    if (val.length > 15) return "Nomor Telepon maksimal 15 angka";
    if (!live && !/^(08|62)/.test(val)) return "Nomor Telepon wajib diawali 08 atau 62";
    if (!live && val.length < 10) return "Nomor Telepon minimal 10 angka";
    return "";
}

function checkStreet(raw, live) {
    const text = String(raw || "");
    const val = text.trim();
    if (!val) return live ? "" : "Wajib diisi";
    if (/[^A-Za-z0-9,\s]/.test(text)) return "Tanda baca hanya dibolehkan tanda baca koma ,";
    if (val.length > 111) return "Alamat Jalan & RT/RW maksimal 111 karakter";
    if (!live && (!/[A-Za-z]/.test(val) || !/[0-9]/.test(val))) return "Alamat Jalan & RT/RW harus gabungan huruf dan angka";
    if (!live && val.length < 10) return "Alamat Jalan & RT/RW minimal 10 karakter";
    return "";
}

function checkSubDistrict(raw, live) {
    const text = String(raw || "");
    const val = text.trim();
    if (!val) return live ? "" : "Wajib diisi";
    if (/[0-9]/.test(text)) return "Kelurahan & Kecamatan tidak boleh mengandung angka";
    if (/[^A-Za-z,\s]/.test(text)) return "Tanda baca hanya dibolehkan tanda baca koma ,";
    if (val.length > 55) return "Kelurahan & Kecamatan maksimal 55 huruf";
    const letters = (val.match(/[A-Za-z]/g) || []).length;
    if (!live && letters < 10) return "Kelurahan & Kecamatan minimal 10 huruf";
    return "";
}

function checkCityPostal(raw, live) {
    const text = String(raw || "");
    const val = text.trim();
    if (!val) return live ? "" : "Wajib diisi";
    if (/[^A-Za-z0-9,\s]/.test(text)) return "Tanda baca hanya dibolehkan tanda baca koma ,";
    if (val.length > 55) return "Kota, Provinsi & Kode Pos maksimal 55 karakter";
    if (live) return "";

    const parts = val.split(",").map(p => p.trim());
    if (parts.length < 2 || parts.some(p => !p)) {
        return "Pisahkan nama daerah dan kode pos dengan tanda baca koma ,";
    }
    const postal = parts[parts.length - 1];
    const regions = parts.slice(0, -1);
    if (regions.some(p => /[0-9]/.test(p))) return "Nama daerah hanya boleh huruf, tidak boleh mengandung angka";
    if (!/^[0-9]+$/.test(postal)) return "Kode pos hanya boleh angka di bagian akhir";
    if (postal.length !== 5) return "Kode pos wajib memuat 5 digit angka";
    if (val.length < 10) return "Kota, Provinsi & Kode Pos minimal 10 karakter";
    return "";
}

const addressFields = [
    ["addrLabel", "errAddrLabel", checkLabel],
    ["addrRecipient", "errAddrRecipient", checkRecipient],
    ["addrPhone", "errAddrPhone", checkAddrPhone],
    ["addrStreet", "errAddrStreet", checkStreet],
    ["addrSubDistrict", "errAddrSubDistrict", checkSubDistrict],
    ["addrCityPostal", "errAddrCityPostal", checkCityPostal]
];

function safeAvatar(val) {
    const raw = val ? String(val).trim() : "";
    return raw && !/^[A-Za-z]:\\/.test(raw) ? raw : "profil.jpg";
}

function getProfile() {
    const raw = (localStorage.getItem("bagmade_active_user") || "").trim();
    if (!raw) {
        localStorage.setItem("bagmade_active_user", JSON.stringify(defaultProfile));
        return { ...defaultProfile };
    }

    if (raw.startsWith("{") && raw.endsWith("}")) {
        const data = JSON.parse(raw);
        return {
            ...defaultProfile,
            ...data,
            name: (data.name || data.username || defaultProfile.name).slice(0, 22),
            username: (data.username || data.name || defaultProfile.username).slice(0, 22),
            avatar: safeAvatar(data.avatar)
        };
    }

    const name = raw.length >= 2 && raw.startsWith('"') && raw.endsWith('"') ? JSON.parse(raw) : raw;
    const merged = { ...defaultProfile, username: name || defaultProfile.username, name: name || defaultProfile.name };
    localStorage.setItem("bagmade_active_user", JSON.stringify(merged));
    return merged;
}

function saveProfile(profile) {
    const synced = {
        ...profile,
        avatar: safeAvatar(profile.avatar),
        cart: readArray("bagmade_cart"),
        transactions: readArray("bagmade_transactions"),
        shippingAddress: readObject("bagmade_shipping_address")
    };
    localStorage.setItem("bagmade_active_user", JSON.stringify(synced));

    const users = readArray("bagmade_users");
    const idx = users.findIndex(u => u && u.email && u.email.toLowerCase() === synced.email.toLowerCase());
    if (idx !== -1) {
        users[idx] = { ...users[idx], ...synced };
        localStorage.setItem("bagmade_users", JSON.stringify(users));
    }
}

function logoutAccount() {
    saveProfile(getProfile());
    localStorage.removeItem("bagmade_active_user");
    localStorage.removeItem("bagmade_cart");
    localStorage.removeItem("bagmade_transactions");
    localStorage.removeItem("bagmade_shipping_address");
    localStorage.removeItem("bagmade_checkout_items");
}

function hasValidAddress() {
    const saved = readObject("bagmade_shipping_address");
    if (!saved) return false;
    return !checkLabel(saved.labelAlamat, false)
        && !checkRecipient(saved.recipientName, false)
        && !checkAddrPhone(saved.phone, false)
        && !checkStreet(saved.streetAddress, false)
        && !checkSubDistrict(saved.subDistrict, false)
        && !checkCityPostal(saved.cityProvincePostal, false);
}

function startCheckout(items, source) {
    if (hasValidAddress()) {
        localStorage.setItem("bagmade_checkout_items", JSON.stringify(items));
        localStorage.setItem("bagmade_checkout_source", source);
        window.location.href = "Pembayaran.html";
        return;
    }

    const active = getProfile();
    const rawPhone = active.phone ? String(active.phone).replace(/[^0-9]/g, "") : "";
    const defaultPhone = /^(08|62)/.test(rawPhone) ? rawPhone : "";

    document.getElementById("addressForm").reset();
    document.getElementById("addrPhone").value = defaultPhone;
    addressFields.forEach(([, errId]) => {
        document.getElementById(errId).textContent = "";
    });

    pendingCheckout = { items, source };
    document.getElementById("addressModal").classList.add("show");
    document.body.style.overflow = "hidden";
}

function cropAvatar(dataUrl, done) {
    const img = new Image();
    img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        canvas.getContext("2d").drawImage(img, sx, sy, side, side, 0, 0, size, size);
        done(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.src = dataUrl;
}

function formatDateID(iso) {
    if (!iso || !iso.includes("-")) return "";
    const p = iso.split("-");
    return p.length === 3 ? `${p[2]}-${p[1]}-${p[0]}` : iso;
}

function showToast(message, isWarning) {
    const box = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = isWarning ? "toast-msg toast-warn" : "toast-msg";
    el.innerHTML = `<span class="toast-check">${isWarning ? "!" : "&#10003;"}</span><span>${message}</span>`;
    box.appendChild(el);
    setTimeout(() => el.remove(), 2500);
}

function renderProfile(profile) {
    const displayName = (profile.name || profile.username || "").trim().slice(0, 22);
    const avatar = safeAvatar(profile.avatar);

    document.getElementById("profileDisplayName").textContent = displayName;
    document.getElementById("profileDisplayEmail").textContent = profile.email;
    document.getElementById("navShortUser").textContent = displayName.length > 7 ? displayName.slice(0, 7) + "..." : displayName;
    document.getElementById("navFullUser").textContent = displayName;

    document.getElementById("navAvatarTop").src = avatar;
    document.getElementById("navAvatarDropdown").src = avatar;
    document.getElementById("profileBigAvatar").src = avatar;

    document.getElementById("inputNama").value = displayName;
    document.getElementById("inputEmail").value = profile.email;
    document.getElementById("inputPassword").value = profile.password;
    document.getElementById("inputPhone").value = String(profile.phone || "").replace(/[^0-9]/g, "");
    document.getElementById("inputGender").value = profile.gender;
    document.getElementById("inputBirthDate").value = profile.birthDate;
    document.getElementById("inputBirthDisplay").value = formatDateID(profile.birthDate);

    document.querySelectorAll(".gender-option-item").forEach(opt => {
        opt.classList.toggle("selected", opt.dataset.value === profile.gender);
    });
}

function getCart() {
    if (localStorage.getItem("bagmade_cart") === null) {
        localStorage.setItem("bagmade_cart", "[]");
        return [];
    }
    return readArray("bagmade_cart");
}

function updateCartBadge(animate) {
    const badge = document.getElementById("cartBadge");
    const cartBtn = document.getElementById("navCartBtn");
    badge.textContent = getCart().length;
    if (animate) {
        cartBtn.classList.remove("bump");
        void cartBtn.offsetWidth;
        cartBtn.classList.add("bump");
    }
}

function openDetail(id) {
    const item = allProducts.find(p => p.id === id);
    if (!item) return;
    localStorage.setItem("bagmade_selected_product", JSON.stringify({ ...item, stock: getStock(item) }));
    window.location.href = "Detail.html";
}

function addToCartAnim(btn, id) {
    const item = allProducts.find(p => p.id === id);
    if (!item) return;

    const maxStock = getStock(item);
    if (maxStock <= 0) {
        showToast("Stok barang telah habis!", true);
        return;
    }

    const cart = getCart();
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
        if (existing.qty >= maxStock) {
            showToast("Stok barang telah tercapai!", true);
            return;
        }
        existing.qty += 1;
        existing.stock = maxStock;
        if (item.image) existing.image = item.image;
    } else {
        cart.push({ ...item, stock: maxStock, qty: 1, checked: true });
    }
    localStorage.setItem("bagmade_cart", JSON.stringify(cart));
    saveProfile(getProfile());

    btn.classList.add("added");
    setTimeout(() => btn.classList.remove("added"), 500);

    updateCartBadge(true);
    showToast("Berhasil ditambahkan ke keranjang!");
}

function buyNow(id) {
    const item = allProducts.find(p => p.id === id);
    if (!item) return;

    const maxStock = getStock(item);
    if (maxStock <= 0) {
        showToast("Stok barang telah habis!", true);
        return;
    }
    startCheckout([{ ...item, stock: maxStock, qty: 1, note: "" }], "direct");
}

document.addEventListener("DOMContentLoaded", () => {
    const mainContent = document.getElementById("mainContent");
    const searchSection = document.getElementById("searchSection");
    const searchGrid = document.getElementById("searchGrid");
    const searchInput = document.getElementById("searchInput");

    function renderSearch() {
        const keyword = searchInput.value.trim().toLowerCase();
        if (!keyword) {
            mainContent.style.display = "block";
            searchSection.style.display = "none";
            return;
        }

        mainContent.style.display = "none";
        searchSection.style.display = "block";

        const words = keyword.split(/\s+/);
        const result = allProducts.filter(p => {
            const text = `${p.name} ${p.category} ${p.variant} ${p.displayTitle}`.toLowerCase();
            return words.every(w => text.includes(w));
        });

        if (!result.length) {
            searchGrid.innerHTML = `<div class="not-found-box">Produk tidak ditemukan</div>`;
            return;
        }

        searchGrid.innerHTML = result.slice(0, 18).map(item => {
            const stock = getStock(item);
            const empty = stock <= 0;
            return `
                <div class="h-catalog-item${empty ? " out-of-stock" : ""}">
                    <div class="h-card-box" onclick="openDetail('${item.id}')">
                        <img class="h-card-img" src="${item.image}" alt="${item.name}">
                        <div class="h-card-info">
                            <p class="h-card-title">${item.name}</p>
                            <div class="h-card-meta">
                                <span>Rp ${item.price.toLocaleString("id-ID")}</span>
                                <span>${empty ? "Stok Habis" : "Stok : " + stock}</span>
                            </div>
                        </div>
                    </div>
                    <div class="h-card-buttons">
                        <button type="button" class="btn-h-buy" onclick="buyNow('${item.id}')">Beli Sekarang</button>
                        <button type="button" class="btn-h-cart" onclick="addToCartAnim(this, '${item.id}')" title="Tambah ke Keranjang">
                            <img src="keranjangp.png" alt="Keranjang">
                        </button>
                    </div>
                </div>
            `;
        }).join("");
    }

    let profile = getProfile();
    renderProfile(profile);
    updateCartBadge(false);

    window.addEventListener("pageshow", () => {
        profile = getProfile();
        renderProfile(profile);
        updateCartBadge(false);
        if (searchInput.value.trim()) renderSearch();
    });
    window.addEventListener("storage", e => {
        if (e.key === "bagmade_active_user") {
            profile = getProfile();
            renderProfile(profile);
        }
        if (e.key === "bagmade_stock_map" || e.key === "bagmade_cart") {
            updateCartBadge(false);
            if (searchInput.value.trim()) renderSearch();
        }
    });

    const wrap = document.getElementById("profileDropdownWrap");
    const backdrop = document.getElementById("navBackdrop");

    wrap.addEventListener("mouseenter", () => {
        wrap.classList.add("open");
        backdrop.classList.add("show");
    });
    wrap.addEventListener("mouseleave", () => {
        wrap.classList.remove("open");
        backdrop.classList.remove("show");
    });
    backdrop.addEventListener("click", () => {
        wrap.classList.remove("open");
        backdrop.classList.remove("show");
    });

    const boxNama = document.getElementById("boxNama");
    const inputNama = document.getElementById("inputNama");
    const errNama = document.getElementById("errNama");

    const boxPassword = document.getElementById("boxPassword");
    const inputPassword = document.getElementById("inputPassword");
    const errPassword = document.getElementById("errPassword");

    const boxPhone = document.getElementById("boxPhone");
    const inputPhone = document.getElementById("inputPhone");
    const errPhone = document.getElementById("errPhone");

    const boxGender = document.getElementById("boxGender");
    const genderOptions = document.getElementById("genderOptions");

    const boxBirth = document.getElementById("boxBirth");
    const inputBirthDate = document.getElementById("inputBirthDate");

    function closeActiveEdits(except) {
        if (except !== "nama" && boxNama.classList.contains("editing")) {
            inputNama.value = (profile.name || profile.username || "").trim().slice(0, 22);
            inputNama.readOnly = true;
            boxNama.classList.remove("editing");
            errNama.textContent = "";
        }
        if (except !== "password" && boxPassword.classList.contains("editing")) {
            inputPassword.value = profile.password;
            inputPassword.type = "password";
            inputPassword.readOnly = true;
            boxPassword.classList.remove("editing");
            errPassword.textContent = "";
        }
        if (except !== "phone" && boxPhone.classList.contains("editing")) {
            inputPhone.value = String(profile.phone || "").replace(/[^0-9]/g, "");
            inputPhone.readOnly = true;
            boxPhone.classList.remove("editing");
            errPhone.textContent = "";
        }
        if (except !== "gender") {
            genderOptions.classList.remove("show");
        }
        if (except !== "birth" && (boxBirth.classList.contains("editing") || boxBirth.classList.contains("date-active"))) {
            inputBirthDate.value = profile.birthDate;
            boxBirth.classList.remove("date-active", "editing");
        }
    }

    const inputAvatarFile = document.getElementById("inputAvatarFile");
    document.getElementById("btnEditAvatar").addEventListener("click", () => {
        closeActiveEdits("avatar");
        inputAvatarFile.click();
    });

    inputAvatarFile.addEventListener("change", () => {
        const file = inputAvatarFile.files[0];
        if (!file || !file.type.startsWith("image/")) {
            inputAvatarFile.value = "";
            return;
        }
        const reader = new FileReader();
        reader.onload = e => {
            if (!e.target.result) return;
            cropAvatar(e.target.result, imgUrl => {
                profile.avatar = imgUrl;
                saveProfile(profile);
                renderProfile(profile);
                showToast("Foto profil berhasil diperbarui!");
                inputAvatarFile.value = "";
            });
        };
        reader.readAsDataURL(file);
    });

    document.getElementById("btnEditNama").addEventListener("click", () => {
        closeActiveEdits("nama");
        errNama.textContent = "";
        boxNama.classList.add("editing");
        inputNama.readOnly = false;
        inputNama.focus();
        inputNama.setSelectionRange(inputNama.value.length, inputNama.value.length);
    });

    inputNama.addEventListener("input", () => {
        if (!inputNama.readOnly) {
            errNama.textContent = checkUsername(inputNama.value, true);
        }
    });

    function saveNama() {
        const err = checkUsername(inputNama.value, false);
        if (err) {
            errNama.textContent = err;
            inputNama.focus();
            return;
        }
        profile.name = inputNama.value;
        profile.username = inputNama.value;
        saveProfile(profile);
        inputNama.readOnly = true;
        boxNama.classList.remove("editing");
        errNama.textContent = "";
        renderProfile(profile);
        showToast("Username berhasil diperbarui!");
    }

    document.getElementById("btnSaveNama").addEventListener("click", saveNama);
    inputNama.addEventListener("keydown", e => {
        if (inputNama.readOnly) return;
        if (e.key === "Enter") {
            e.preventDefault();
            saveNama();
        } else if (e.key === "Escape") {
            closeActiveEdits("");
        }
    });

    document.getElementById("btnEditPassword").addEventListener("click", () => {
        closeActiveEdits("password");
        errPassword.textContent = "";
        boxPassword.classList.add("editing");
        inputPassword.type = "text";
        inputPassword.readOnly = false;
        inputPassword.focus();
        inputPassword.setSelectionRange(inputPassword.value.length, inputPassword.value.length);
    });

    inputPassword.addEventListener("input", () => {
        if (!inputPassword.readOnly) {
            errPassword.textContent = checkPassword(inputPassword.value, true);
        }
    });

    function savePassword() {
        const err = checkPassword(inputPassword.value, false);
        if (err) {
            errPassword.textContent = err;
            inputPassword.focus();
            return;
        }
        profile.password = inputPassword.value;
        saveProfile(profile);
        inputPassword.type = "password";
        inputPassword.readOnly = true;
        boxPassword.classList.remove("editing");
        errPassword.textContent = "";
        renderProfile(profile);
        showToast("Password berhasil diperbarui!");
    }

    document.getElementById("btnSavePassword").addEventListener("click", savePassword);
    inputPassword.addEventListener("keydown", e => {
        if (inputPassword.readOnly) return;
        if (e.key === "Enter") {
            e.preventDefault();
            savePassword();
        } else if (e.key === "Escape") {
            closeActiveEdits("");
        }
    });

    document.getElementById("btnEditPhone").addEventListener("click", () => {
        closeActiveEdits("phone");
        errPhone.textContent = "";
        boxPhone.classList.add("editing");
        inputPhone.value = String(profile.phone || "").replace(/[^0-9]/g, "");
        inputPhone.readOnly = false;
        inputPhone.focus();
        inputPhone.setSelectionRange(inputPhone.value.length, inputPhone.value.length);
    });

    inputPhone.addEventListener("input", () => {
        if (!inputPhone.readOnly) {
            errPhone.textContent = checkProfilePhone(inputPhone.value, true);
        }
    });

    function savePhone() {
        const err = checkProfilePhone(inputPhone.value, false);
        if (err) {
            errPhone.textContent = err;
            inputPhone.focus();
            return;
        }
        profile.phone = inputPhone.value;
        saveProfile(profile);
        inputPhone.readOnly = true;
        boxPhone.classList.remove("editing");
        errPhone.textContent = "";
        renderProfile(profile);
        showToast("Nomor Telepon berhasil diperbarui!");
    }

    document.getElementById("btnSavePhone").addEventListener("click", savePhone);
    inputPhone.addEventListener("keydown", e => {
        if (inputPhone.readOnly) return;
        if (e.key === "Enter") {
            e.preventDefault();
            savePhone();
        } else if (e.key === "Escape") {
            closeActiveEdits("");
        }
    });

    function toggleGender(e) {
        e.stopPropagation();
        closeActiveEdits("gender");
        genderOptions.classList.toggle("show");
    }

    document.getElementById("btnGenderDropdown").addEventListener("click", toggleGender);
    boxGender.addEventListener("click", toggleGender);

    document.querySelectorAll(".gender-option-item").forEach(option => {
        option.addEventListener("click", e => {
            e.stopPropagation();
            profile.gender = option.dataset.value;
            saveProfile(profile);
            renderProfile(profile);
            genderOptions.classList.remove("show");
            showToast("Jenis Kelamin berhasil diperbarui!");
        });
    });

    document.addEventListener("click", () => {
        genderOptions.classList.remove("show");
    });

    document.getElementById("btnEditBirth").addEventListener("click", () => {
        closeActiveEdits("birth");
        boxBirth.classList.add("date-active", "editing");
        if (typeof inputBirthDate.showPicker === "function") {
            inputBirthDate.showPicker();
        } else {
            inputBirthDate.focus();
        }
    });

    inputBirthDate.addEventListener("change", () => {
        if (inputBirthDate.value) {
            profile.birthDate = inputBirthDate.value;
            saveProfile(profile);
            renderProfile(profile);
            showToast("Tanggal Lahir berhasil diperbarui!");
        }
        boxBirth.classList.remove("date-active", "editing");
    });

    inputBirthDate.addEventListener("blur", () => {
        boxBirth.classList.remove("date-active", "editing");
    });

    document.getElementById("btnProfileLogout").addEventListener("click", () => {
        logoutAccount();
        window.location.href = "index.html";
    });
    document.getElementById("btnLogout").addEventListener("click", logoutAccount);

    const addrModal = document.getElementById("addressModal");
    addressFields.forEach(([inputId, errId, check]) => {
        document.getElementById(inputId).addEventListener("input", function () {
            document.getElementById(errId).textContent = check(this.value, true);
        });
    });

    document.getElementById("btnCancelAddr").addEventListener("click", () => {
        addrModal.classList.remove("show");
        document.body.style.overflow = "";
        pendingCheckout = null;
    });

    document.getElementById("addressForm").addEventListener("submit", e => {
        e.preventDefault();
        let hasError = false;
        const values = {};

        addressFields.forEach(([inputId, errId, check]) => {
            const val = document.getElementById(inputId).value;
            const err = check(val, false);
            document.getElementById(errId).textContent = err;
            if (err) hasError = true;
            values[inputId] = val.trim();
        });

        if (hasError) return;

        localStorage.setItem("bagmade_shipping_address", JSON.stringify({
            labelAlamat: values.addrLabel,
            recipientName: values.addrRecipient,
            phone: values.addrPhone,
            streetAddress: values.addrStreet,
            subDistrict: values.addrSubDistrict,
            cityProvincePostal: values.addrCityPostal
        }));
        saveProfile(getProfile());

        addrModal.classList.remove("show");
        document.body.style.overflow = "";

        if (pendingCheckout) {
            localStorage.setItem("bagmade_checkout_items", JSON.stringify(pendingCheckout.items));
            localStorage.setItem("bagmade_checkout_source", pendingCheckout.source);
            pendingCheckout = null;
            window.location.href = "Pembayaran.html";
        }
    });

    searchInput.addEventListener("input", renderSearch);
});