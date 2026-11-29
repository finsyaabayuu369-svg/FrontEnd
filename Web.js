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

function findProduct(id) {
    return allProducts.find(p => p.id === id);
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
    const item = findProduct(id);
    if (item && getStock(item) <= 0) {
        if (e) e.preventDefault();
        showToast("Stok barang telah habis!");
        return;
    }
    openLoginModal(e);
}

function syncHomeCards() {
    document.querySelectorAll("#mainContent .h-catalog-item[data-id]").forEach(card => {
        const prod = findProduct(card.dataset.id);
        if (!prod) return;
        const stock = getStock(prod);
        card.classList.toggle("out-of-stock", stock <= 0);
        const imgEl = card.querySelector(".h-card-img");
        if (imgEl) {
            imgEl.src = prod.image;
            imgEl.alt = prod.name;
        }
        const titleEl = card.querySelector(".h-card-title");
        if (titleEl) titleEl.textContent = prod.displayTitle;
        const priceEl = card.querySelector(".h-card-meta span");
        if (priceEl) priceEl.textContent = "Rp " + prod.price.toLocaleString("id-ID");
        const stockEl = card.querySelector(".card-stock-text");
        if (stockEl) stockEl.textContent = stock <= 0 ? "Stok Habis" : `Stok : ${stock}`;
    });
}

function openDetail(id) {
    const item = findProduct(id);
    if (!item) return;
    localStorage.setItem("bagmade_selected_product", JSON.stringify({ ...item, stock: getStock(item) }));
    window.location.href = "Katalog.html";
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
                        <button type="button" class="btn-h-buy" onclick="handleGuestAction(event, '${item.id}')">Beli Sekarang</button>
                        <button type="button" class="btn-h-cart" onclick="handleGuestAction(event, '${item.id}')" title="Tambah ke Keranjang">
                            <img src="keranjangp.png" alt="Keranjang">
                        </button>
                    </div>
                </div>
            `;
        }).join("");
    }

    syncHomeCards();

    window.addEventListener("pageshow", () => {
        syncHomeCards();
        if (searchInput.value.trim()) renderSearch();
    });
    window.addEventListener("storage", e => {
        if (e.key === "bagmade_stock_map") {
            syncHomeCards();
            if (searchInput.value.trim()) renderSearch();
        }
    });

    const track = document.getElementById("heroTrack");
    const dots = document.querySelectorAll(".hero-dot");
    const totalSlides = track.querySelectorAll(".hero-slide").length;
    let slideIndex = 0;
    let timer;

    function goSlide(n) {
        slideIndex = (n + totalSlides) % totalSlides;
        track.style.transform = `translateX(-${slideIndex * 100}%)`;
        dots.forEach((dot, i) => dot.classList.toggle("active", i === slideIndex));
    }

    function resetTimer() {
        clearInterval(timer);
        timer = setInterval(() => goSlide(slideIndex + 1), 7000);
    }

    document.getElementById("heroPrev").addEventListener("click", () => {
        goSlide(slideIndex - 1);
        resetTimer();
    });

    document.getElementById("heroNext").addEventListener("click", () => {
        goSlide(slideIndex + 1);
        resetTimer();
    });

    dots.forEach((dot, i) => {
        dot.addEventListener("click", () => {
            goSlide(i);
            resetTimer();
        });
    });

    resetTimer();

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

    document.getElementById("btnExplore").addEventListener("click", () => {
        const banner = document.querySelector(".hero-banner");
        const navHeight = document.querySelector(".navbar").offsetHeight;
        const targetY = banner.getBoundingClientRect().bottom + window.scrollY - navHeight;
        window.scrollTo({ top: targetY, behavior: "smooth" });
    });

    searchInput.addEventListener("input", renderSearch);
});