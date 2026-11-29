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

const products = [];
categories.forEach((cat, c) => {
    for (let page = 1; page <= 4; page++) {
        for (let i = 1; i <= 10; i++) {
            const idx = c * 40 + (page - 1) * 10 + i;
            const first = c === 0 && page === 1;
            products.push({
                id: "prod_" + idx,
                category: cat,
                page: page,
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

let currentCategory = "Tas Jinjing";
let currentPage = 1;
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

function syncUser() {
    const active = readObject("bagmade_active_user");
    if (!active || !active.email) return;

    active.cart = readArray("bagmade_cart");
    active.transactions = readArray("bagmade_transactions");
    active.shippingAddress = readObject("bagmade_shipping_address");
    localStorage.setItem("bagmade_active_user", JSON.stringify(active));

    const users = readArray("bagmade_users");
    const idx = users.findIndex(u => u && u.email && u.email.toLowerCase() === active.email.toLowerCase());
    if (idx !== -1) {
        users[idx] = { ...users[idx], ...active };
        localStorage.setItem("bagmade_users", JSON.stringify(users));
    }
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

function checkPhone(raw, live) {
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
    ["addrPhone", "errAddrPhone", checkPhone],
    ["addrStreet", "errAddrStreet", checkStreet],
    ["addrSubDistrict", "errAddrSubDistrict", checkSubDistrict],
    ["addrCityPostal", "errAddrCityPostal", checkCityPostal]
];

function hasValidAddress() {
    const saved = readObject("bagmade_shipping_address");
    if (!saved) return false;
    return !checkLabel(saved.labelAlamat, false)
        && !checkRecipient(saved.recipientName, false)
        && !checkPhone(saved.phone, false)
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

    const active = readObject("bagmade_active_user");
    const rawPhone = active && active.phone ? String(active.phone).replace(/[^0-9]/g, "") : "";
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

function showToast(message, isWarning) {
    const box = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = isWarning ? "toast-msg toast-warn" : "toast-msg";
    el.innerHTML = `<span>${isWarning ? "!" : "&#10003;"}</span><span>${message || "Berhasil ditambahkan ke keranjang!"}</span>`;
    box.appendChild(el);
    setTimeout(() => el.remove(), 2200);
}

function goToDetail(id) {
    const item = products.find(p => p.id === id);
    if (!item) return;
    localStorage.setItem("bagmade_selected_product", JSON.stringify({ ...item, stock: getStock(item) }));
    window.location.href = "Detail.html";
}

function addProductToCart(btn, id) {
    const item = products.find(p => p.id === id);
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
    syncUser();

    btn.classList.add("added");
    setTimeout(() => btn.classList.remove("added"), 500);

    updateCartBadge(true);
    showToast("Berhasil ditambahkan ke keranjang!");
}

function buyDirect(id) {
    const item = products.find(p => p.id === id);
    if (!item) return;

    const maxStock = getStock(item);
    if (maxStock <= 0) {
        showToast("Stok barang telah habis!", true);
        return;
    }
    startCheckout([{ ...item, stock: maxStock, qty: 1, note: "" }], "direct");
}

function renderCard(item, showFullName) {
    const stock = getStock(item);
    const empty = stock <= 0;
    return `
        <div class="v-card${empty ? " out-of-stock" : ""}" onclick="goToDetail('${item.id}')">
            <div>
                <div class="v-img-holder">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <p class="v-title">${showFullName ? item.name : item.displayTitle}</p>
                <div class="v-meta">
                    <span>Rp ${item.price.toLocaleString("id-ID")}</span>
                    <span>${empty ? "Stok Habis" : "Stok : " + stock}</span>
                </div>
            </div>
            <div class="v-actions">
                <button type="button" class="btn-v-buy" onclick="event.stopPropagation(); buyDirect('${item.id}')">Beli Sekarang</button>
                <button type="button" class="btn-v-cart" onclick="event.stopPropagation(); addProductToCart(this, '${item.id}')" title="Tambah ke Keranjang">
                    <img src="keranjangp.png" alt="Keranjang">
                </button>
            </div>
        </div>
    `;
}

function renderCatalog() {
    const grid = document.getElementById("productGrid");
    const paginationBar = document.getElementById("paginationBar");
    const keyword = document.getElementById("searchInput").value.trim().toLowerCase();
    const categoryItems = products.filter(p => p.category === currentCategory);

    if (keyword) {
        paginationBar.style.display = "none";
        const words = keyword.split(/\s+/);
        const result = categoryItems.filter(p => {
            const text = `${p.name} ${p.category} ${p.variant} ${p.displayTitle}`.toLowerCase();
            return words.every(w => text.includes(w));
        });

        grid.innerHTML = result.length
            ? result.map(item => renderCard(item, true)).join("")
            : `<div class="not-found-box">Produk tidak ditemukan</div>`;
        return;
    }

    paginationBar.style.display = "flex";
    const items = categoryItems.filter(p => p.page === currentPage);
    const start = (currentPage - 1) * 10 + 1;

    document.getElementById("pageInfo").textContent = `Menampilkan ${start}-${currentPage * 10} dari 40 Produk`;
    grid.innerHTML = items.map(item => renderCard(item, false)).join("");

    document.querySelectorAll(".pg-num").forEach(btn => {
        btn.classList.toggle("active", Number(btn.dataset.page) === currentPage);
    });
}

function loadUserHeader() {
    const topAvatar = document.getElementById("navAvatarTop");
    const dropdownAvatar = document.getElementById("navAvatarDropdown");
    const shortUser = document.getElementById("navShortUser");
    const fullUser = document.getElementById("navFullUser");

    let fullName = fullUser.textContent.trim();
    let avatarSrc = "profil.jpg";
    const raw = (localStorage.getItem("bagmade_active_user") || "").trim();

    if (raw) {
        if (raw.startsWith("{") && raw.endsWith("}")) {
            const user = JSON.parse(raw);
            if (user.username || user.name) {
                fullName = String(user.username || user.name).trim();
            }
            const img = user.avatar ? String(user.avatar).trim() : "";
            if (img && !/^[A-Za-z]:\\/.test(img)) {
                avatarSrc = img;
            }
        } else if (raw.length >= 2 && raw.startsWith('"') && raw.endsWith('"')) {
            const text = JSON.parse(raw).trim();
            if (text) fullName = text;
        } else {
            fullName = raw;
        }
    }

    shortUser.textContent = fullName.length > 7 ? fullName.slice(0, 7) + "..." : fullName;
    fullUser.textContent = fullName.slice(0, 22);
    topAvatar.src = avatarSrc;
    dropdownAvatar.src = avatarSrc;
}

document.addEventListener("DOMContentLoaded", () => {
    updateCartBadge(false);
    loadUserHeader();
    renderCatalog();

    window.addEventListener("pageshow", () => {
        loadUserHeader();
        updateCartBadge(false);
        renderCatalog();
    });
    window.addEventListener("storage", e => {
        if (e.key === "bagmade_active_user") loadUserHeader();
        if (e.key === "bagmade_stock_map" || e.key === "bagmade_cart") {
            updateCartBadge(false);
            renderCatalog();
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

    document.getElementById("btnLogout").addEventListener("click", () => {
        syncUser();
        localStorage.removeItem("bagmade_active_user");
        localStorage.removeItem("bagmade_cart");
        localStorage.removeItem("bagmade_transactions");
        localStorage.removeItem("bagmade_shipping_address");
        localStorage.removeItem("bagmade_checkout_items");
    });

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
        syncUser();

        addrModal.classList.remove("show");
        document.body.style.overflow = "";

        if (pendingCheckout) {
            localStorage.setItem("bagmade_checkout_items", JSON.stringify(pendingCheckout.items));
            localStorage.setItem("bagmade_checkout_source", pendingCheckout.source);
            pendingCheckout = null;
            window.location.href = "Pembayaran.html";
        }
    });

    document.querySelectorAll(".cat-pill").forEach(btn => {
        btn.addEventListener("click", function () {
            document.querySelectorAll(".cat-pill").forEach(b => b.classList.remove("active"));
            this.classList.add("active");
            currentCategory = this.dataset.category;
            currentPage = 1;
            renderCatalog();
        });
    });

    document.querySelectorAll(".pg-num").forEach(btn => {
        btn.addEventListener("click", function () {
            currentPage = Number(this.dataset.page);
            renderCatalog();
        });
    });

    document.getElementById("prevPage").addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            renderCatalog();
        }
    });

    document.getElementById("nextPage").addEventListener("click", () => {
        if (currentPage < 4) {
            currentPage++;
            renderCatalog();
        }
    });

    document.getElementById("searchInput").addEventListener("input", renderCatalog);
});