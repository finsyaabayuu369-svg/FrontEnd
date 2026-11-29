const productImages = [
    "30_1.png", "2.jpg", "3.png", "4.png", "5.png", "6.jpg", "7.jpg", "8.png", "9.png", "10_21.jpg",
    "40_11.png", "12.png", "13.png", "14.png", "15.jpg", "16.png", "17.jpg", "18.png", "19.png", "20_31.png",
    "10_21.jpg", "22.png", "23.png", "24.png", "25.jpg", "26.png", "27.png", "28.png", "29.png", "30_1.png",
    "20_31.png", "32.png", "33.png", "34.png", "35.png", "36.jpg", "37.png", "38.png", "39.png", "40_11.png"
];

const ONGKIR = 49000;
const ASURANSI = 1000;

let checkoutItems = [];
let receiptCode = "";
let totalTagihan = 0;
let paymentDetected = false;
let timerId = null;

function setScrollLock(locked) {
    const val = locked ? "hidden" : "";
    document.documentElement.style.overflow = val;
    document.body.style.overflow = val;
}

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

function formatRp(num) {
    return "Rp" + num.toLocaleString("id-ID");
}

function todayDateID() {
    const months = [
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];
    const now = new Date();
    return `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
}

function getUsedCodes() {
    const used = new Set(readArray("bagmade_receipt_primary_keys").map(String));
    readArray("bagmade_transactions").forEach(trx => {
        if (trx && trx.code) used.add(String(trx.code));
    });
    return used;
}

function saveReceiptCode(code) {
    const used = getUsedCodes();
    used.add(String(code));
    localStorage.setItem("bagmade_receipt_primary_keys", JSON.stringify(Array.from(used)));
}

function createUniqueCode(usedSet) {
    let code = "";
    do {
        const t = Date.now().toString().slice(-6);
        const r = String(Math.floor(1000 + Math.random() * 9000));
        code = `BM-${t}${r}`;
    } while (usedSet.has(code));
    usedSet.add(code);
    return code;
}

function resolveOrderImage(item) {
    const raw = item && item.image ? String(item.image).trim() : "";
    if (raw && !/^[A-Za-z]:\\/.test(raw)) return raw;

    const id = item && item.id ? String(item.id) : "";
    if (id.startsWith("prod_")) {
        const num = parseInt(id.slice(5), 10);
        if (num >= 1) {
            const cat = Math.floor((num - 1) / 40);
            const pos = (num - 1) % 10;
            if (productImages[cat * 10 + pos]) return productImages[cat * 10 + pos];
        }
    }

    const fromCart = readArray("bagmade_cart").find(
        c => c.id === id && c.image && !/^[A-Za-z]:\\/.test(String(c.image).trim())
    );
    if (fromCart) return String(fromCart.image).trim();

    const selected = readObject("bagmade_selected_product");
    if (selected && selected.id === id && selected.image && !/^[A-Za-z]:\\/.test(String(selected.image).trim())) {
        return String(selected.image).trim();
    }
    return "";
}

function showToast(message, isWarning) {
    const box = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = isWarning ? "toast-msg toast-warn" : "toast-msg";
    el.innerHTML = `<span>${isWarning ? "!" : "&#10003;"}</span><span>${message}</span>`;
    box.appendChild(el);
    setTimeout(() => el.remove(), 2200);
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

function updateCartBadge() {
    document.getElementById("cartBadge").textContent = readArray("bagmade_cart").length;
}

function renderAddress() {
    const saved = readObject("bagmade_shipping_address");
    if (!saved) {
        document.getElementById("displayRecipientName").textContent = "Belum ada alamat";
        document.getElementById("displayFullAddress").textContent = "Silakan klik Ganti untuk mendaftarkan alamat pengiriman.";
        return;
    }

    const label = saved.labelAlamat ? `${saved.labelAlamat} - ` : "";
    const phone = saved.phone ? ` (${saved.phone})` : "";
    document.getElementById("displayRecipientName").textContent = label + (saved.recipientName || "") + phone;

    const parts = [
        saved.streetAddress || saved.fullAddress,
        saved.subDistrict || saved.region,
        saved.cityProvincePostal || saved.cityProvince,
        saved.cityProvincePostal ? "" : saved.postalCode
    ].filter(Boolean);
    document.getElementById("displayFullAddress").textContent = parts.join(", ");
}

function renderOrders() {
    const list = document.getElementById("ordersListContainer");
    if (!checkoutItems.length) {
        list.innerHTML = `<div class="not-found-box">Belum ada pesanan untuk dibayar</div>`;
        totalTagihan = 0;
        document.getElementById("labelTotalBarang").textContent = "Total Harga (0 Barang)";
        document.getElementById("valTotalHarga").textContent = "Rp0";
        document.getElementById("valOngkir").textContent = "Rp0";
        document.getElementById("valAsuransi").textContent = "Rp0";
        document.getElementById("valTotalTagihan").textContent = "Rp0";
        return;
    }

    list.innerHTML = checkoutItems.map((item, idx) => {
        const note = item.note || "";
        const safeNote = note.replace(/"/g, "&quot;");
        const img = resolveOrderImage(item);
        return `
            <div class="order-item-card">
                <div class="order-number-label">Pesanan ${idx + 1}</div>
                <div class="order-main-row">
                    <div class="order-prod-left">
                        <img class="order-img-box" src="${img}" alt="${item.name}">
                        <div class="order-prod-info">
                            <h3>${item.name}</h3>
                            <p>${item.variant || "Merah Muda"}</p>
                        </div>
                    </div>
                    <div class="order-qty-price">${item.qty} x ${formatRp(item.price)}</div>
                </div>
                <div class="order-note-bar">
                    <div class="note-left">
                        <img src="catatan.png" alt="Catatan" class="note-badge-icon">
                        <input
                            type="text"
                            class="note-input"
                            maxlength="200"
                            placeholder="Kasih Catatan (Opsional)"
                            value="${safeNote}"
                            oninput="updateOrderNote(${idx}, this)"
                        >
                    </div>
                    <span class="note-counter" id="noteCounter_${idx}">${note.length}/200</span>
                </div>
            </div>
        `;
    }).join("");

    const subtotal = checkoutItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    totalTagihan = subtotal + ONGKIR + ASURANSI;

    document.getElementById("labelTotalBarang").textContent = `Total Harga (${checkoutItems.length} Barang)`;
    document.getElementById("valTotalHarga").textContent = formatRp(subtotal);
    document.getElementById("valOngkir").textContent = formatRp(ONGKIR);
    document.getElementById("valAsuransi").textContent = formatRp(ASURANSI);
    document.getElementById("valTotalTagihan").textContent = formatRp(totalTagihan);
}

function updateOrderNote(index, input) {
    checkoutItems[index].note = input.value;
    localStorage.setItem("bagmade_checkout_items", JSON.stringify(checkoutItems));
    document.getElementById(`noteCounter_${index}`).textContent = `${input.value.length}/200`;
}

function formatTimer(sec) {
    const h = String(Math.floor(sec / 3600)).padStart(2, "0");
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
}

function stopTimer() {
    clearInterval(timerId);
    timerId = null;
}

function startTimer() {
    stopTimer();
    const deadline = Date.now() + 30 * 60 * 1000;
    const display = document.getElementById("mtTimerDisplay");
    display.textContent = formatTimer(30 * 60);

    timerId = setInterval(() => {
        const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        display.textContent = formatTimer(left);

        if (left <= 0) {
            stopTimer();
            document.getElementById("midtransModal").classList.remove("show");
            setScrollLock(false);
            showToast("Batas waktu pembayaran habis. Silakan ulangi transaksi.", true);
        }
    }, 1000);
}

function openQrisModal() {
    if (!checkoutItems.length) return;
    if (checkoutItems.some(item => getStock(item) <= 0)) {
        showToast("Stok barang telah habis!", true);
        return;
    }
    if (checkoutItems.some(item => getStock(item) < item.qty)) {
        showToast("Stok barang telah tercapai!", true);
        return;
    }
    if (!hasValidAddress()) {
        document.getElementById("btnOpenAddressModal").click();
        return;
    }

    receiptCode = createUniqueCode(getUsedCodes());
    paymentDetected = false;
    localStorage.setItem("bagmade_payment_received", "false");

    document.getElementById("mtTotalAmount").textContent = formatRp(totalTagihan);
    document.getElementById("mtOrderId").textContent = `Order ID #${receiptCode}`;
    document.getElementById("mtDetailOngkir").textContent = formatRp(ONGKIR);
    document.getElementById("mtDetailAsuransi").textContent = formatRp(ASURANSI);
    document.getElementById("mtDetailTotal").textContent = formatRp(totalTagihan);

    document.getElementById("mtDetailItems").innerHTML = checkoutItems.map(item => `
        <div class="mt-detail-line">
            <span class="mt-detail-item-name">${item.qty}x ${item.name}</span>
            <span>${formatRp(item.price * item.qty)}</span>
        </div>
    `).join("");

    document.getElementById("mtOrderDetails").style.display = "none";
    document.getElementById("mtDetailArrow").classList.remove("open");
    document.getElementById("mtHowSteps").style.display = "none";

    document.getElementById("mtViewQris").style.display = "flex";
    document.getElementById("mtViewSuccess").style.display = "none";

    document.getElementById("midtransModal").classList.add("show");
    setScrollLock(true);
    startTimer();
}

function finishPayment() {
    stopTimer();
    localStorage.removeItem("bagmade_payment_received");

    const stockMap = getStockMap();
    checkoutItems.forEach(item => {
        const current = Object.prototype.hasOwnProperty.call(stockMap, item.id)
            ? Math.max(0, Number(stockMap[item.id]) || 0)
            : getStock(item);
        stockMap[item.id] = Math.max(0, current - item.qty);
    });
    localStorage.setItem("bagmade_stock_map", JSON.stringify(stockMap));

    const usedSet = getUsedCodes();
    if (usedSet.has(receiptCode)) {
        receiptCode = createUniqueCode(usedSet);
    } else {
        usedSet.add(receiptCode);
    }
    saveReceiptCode(receiptCode);

    const history = readArray("bagmade_transactions");
    const today = todayDateID();

    const added = checkoutItems.map((item, idx) => {
        const code = idx === 0 ? receiptCode : createUniqueCode(usedSet);
        saveReceiptCode(code);
        return {
            id: "trx_" + Date.now() + "_" + idx,
            productId: item.id,
            date: today,
            code: code,
            name: item.name,
            variant: item.variant || "Merah Muda",
            qty: item.qty,
            price: item.price,
            note: item.note || "",
            image: resolveOrderImage(item),
            method: "QRIS",
            status: "Proses"
        };
    });

    localStorage.setItem("bagmade_transactions", JSON.stringify([...added, ...history]));

    const source = localStorage.getItem("bagmade_checkout_source") || "cart";
    if (source === "cart") {
        const boughtIds = checkoutItems.map(i => i.id);
        const remaining = readArray("bagmade_cart").filter(c => !boughtIds.includes(c.id));
        localStorage.setItem("bagmade_cart", JSON.stringify(remaining));
    }

    localStorage.removeItem("bagmade_checkout_items");
    syncUser();
    updateCartBadge();

    document.getElementById("receiptOrderId").textContent = `#${receiptCode}`;
    document.getElementById("receiptMethod").textContent = "QRIS";
    document.getElementById("receiptTotal").textContent = formatRp(totalTagihan);

    document.getElementById("mtViewQris").style.display = "none";
    document.getElementById("mtViewSuccess").style.display = "flex";
}

document.addEventListener("DOMContentLoaded", () => {
    loadUserHeader();
    updateCartBadge();
    renderAddress();
    checkoutItems = readArray("bagmade_checkout_items");
    renderOrders();

    window.addEventListener("pageshow", loadUserHeader);
    window.addEventListener("storage", e => {
        if (e.key === "bagmade_active_user") loadUserHeader();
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

    addressFields.forEach(([inputId, errId, check]) => {
        document.getElementById(inputId).addEventListener("input", function () {
            document.getElementById(errId).textContent = check(this.value, true);
        });
    });

    const addressModal = document.getElementById("addressModal");
    document.getElementById("btnOpenAddressModal").addEventListener("click", () => {
        const saved = readObject("bagmade_shipping_address") || {};
        const active = readObject("bagmade_active_user");
        const rawPhone = active && active.phone ? String(active.phone).replace(/[^0-9]/g, "") : "";
        const fallbackPhone = /^(08|62)/.test(rawPhone) ? rawPhone : "";

        document.getElementById("addrLabel").value = saved.labelAlamat || "";
        document.getElementById("addrRecipient").value = saved.recipientName || "";
        document.getElementById("addrPhone").value = saved.phone || fallbackPhone;
        document.getElementById("addrStreet").value = saved.streetAddress || saved.fullAddress || "";
        document.getElementById("addrSubDistrict").value = saved.subDistrict || saved.region || "";
        document.getElementById("addrCityPostal").value = saved.cityProvincePostal || "";
        addressFields.forEach(([, errId]) => {
            document.getElementById(errId).textContent = "";
        });

        addressModal.classList.add("show");
        setScrollLock(true);
    });

    document.getElementById("btnCancelAddress").addEventListener("click", () => {
        addressModal.classList.remove("show");
        setScrollLock(false);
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
        renderAddress();
        addressModal.classList.remove("show");
        setScrollLock(false);
        showToast("Alamat pengiriman diperbarui!");
    });

    document.getElementById("btnPayNow").addEventListener("click", openQrisModal);

    document.getElementById("btnCloseMidtrans").addEventListener("click", () => {
        stopTimer();
        document.getElementById("midtransModal").classList.remove("show");
        setScrollLock(false);
    });

    document.getElementById("btnToggleMtDetails").addEventListener("click", () => {
        const box = document.getElementById("mtOrderDetails");
        const arrow = document.getElementById("mtDetailArrow");
        const open = box.style.display === "block";
        box.style.display = open ? "none" : "block";
        arrow.classList.toggle("open", !open);
    });

    document.getElementById("btnToggleHowToPay").addEventListener("click", () => {
        const steps = document.getElementById("mtHowSteps");
        steps.style.display = steps.style.display === "block" ? "none" : "block";
    });

    document.getElementById("mtQrisImg").addEventListener("click", () => {
        paymentDetected = true;
        localStorage.setItem("bagmade_payment_received", "true");
    });

    document.getElementById("btnConfirmPaid").addEventListener("click", () => {
        if (!paymentDetected || localStorage.getItem("bagmade_payment_received") !== "true") return;
        finishPayment();
    });

    document.getElementById("btnGoHistory").addEventListener("click", () => {
        window.location.href = "Riwayat.html";
    });

    document.getElementById("btnGoHome").addEventListener("click", () => {
        window.location.href = "Beranda.html";
    });
});