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

function showToast(message) {
    const box = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = "toast-msg toast-warn";
    el.innerHTML = `<span>!</span><span>${message}</span>`;
    box.appendChild(el);
    setTimeout(() => el.remove(), 2200);
}

function openLoginModal(e) {
    if (e) e.preventDefault();
    document.getElementById("loginModal").classList.add("show");
    document.body.style.overflow = "hidden";
}

function closeLoginModal() {
    document.getElementById("loginModal").classList.remove("show");
    document.body.style.overflow = "";
}

function handleGuestAction(e, id) {
    const item = products.find(p => p.id === id);
    if (item && getStock(item) <= 0) {
        if (e) e.preventDefault();
        showToast("Stok barang telah habis!");
        return;
    }
    openLoginModal(e);
}

function goToDetail(id) {
    const item = products.find(p => p.id === id);
    if (!item) return;
    localStorage.setItem("bagmade_selected_product", JSON.stringify({ ...item, stock: getStock(item) }));
    window.location.href = "Katalog.html";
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
                <button type="button" class="btn-v-buy" onclick="event.stopPropagation(); handleGuestAction(event, '${item.id}')">Beli Sekarang</button>
                <button type="button" class="btn-v-cart" onclick="event.stopPropagation(); handleGuestAction(event, '${item.id}')" title="Tambah ke Keranjang">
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

document.addEventListener("DOMContentLoaded", () => {
    renderCatalog();

    window.addEventListener("pageshow", renderCatalog);
    window.addEventListener("storage", e => {
        if (e.key === "bagmade_stock_map") renderCatalog();
    });

    const modal = document.getElementById("loginModal");
    document.getElementById("navCart").addEventListener("click", openLoginModal);
    document.getElementById("btnLater").addEventListener("click", closeLoginModal);
    modal.addEventListener("click", e => {
        if (e.target === modal) closeLoginModal();
    });
    document.getElementById("btnGoLogin").addEventListener("click", () => {
        document.body.style.overflow = "";
        window.location.href = "Login.html";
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