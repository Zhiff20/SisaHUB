
// =====================================
// PENYIMPANAN DATA PRODUK SISAHUB
// =====================================

const STORAGE_KEY = "sisahubProducts";
/* =====================================================
   SISAHUB SELLER CENTER
   DAFTAR PRODUK
   Fitur: Tampil, Cari, Filter, Edit, Hapus
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // ================================================
    // 1. KONFIGURASI PENYIMPANAN
    // ================================================

    const STORAGE_KEY = "sisahubProducts";

    let products = getProducts();

    function getProducts() {
        try {
            const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Gagal membaca data produk:", error);
            return [];
        }
    }

    function saveProducts() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
            return true;
        } catch (error) {
            alert("Penyimpanan penuh. Coba kurangi ukuran foto produk.");
            console.error(error);
            return false;
        }
    }

    // ================================================
    // 2. MENGAMBIL ELEMENT HTML
    // ================================================

    const tableBody = document.getElementById("productTableBody");
    const emptyState = document.getElementById("emptyProductState");

    const totalProducts = document.getElementById("totalProducts");
    const availableProducts = document.getElementById("availableProducts");
    const emptyProducts = document.getElementById("emptyProducts");

    const searchInput = document.getElementById("searchProduct");
    const categoryFilter = document.getElementById("filterCategory");
    const stockFilter = document.getElementById("filterStock");

    const editModal = document.getElementById("editProductModal");
    const editForm = document.getElementById("editProductForm");

    // ================================================
    // 3. FORMAT RUPIAH
    // ================================================

    function formatRupiah(value) {
        return "Rp " + Number(value || 0).toLocaleString("id-ID");
    }

    // ================================================
    // 4. MENCEGAH HTML INJECTION
    // ================================================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];
        });
    }

    // ================================================
    // 5. MEMPERBARUI RINGKASAN PRODUK
    // ================================================

    function updateStatistics() {

        const total = products.length;

        const available = products.filter(function (product) {
            return Number(product.stock) > 0;
        }).length;

        const empty = products.filter(function (product) {
            return Number(product.stock) <= 0;
        }).length;

        totalProducts.textContent = total;
        availableProducts.textContent = available;
        emptyProducts.textContent = empty;
    }

    // ================================================
    // 6. MENAMPILKAN PRODUK
    // ================================================

    function renderProducts() {

        const keyword = searchInput.value.trim().toLowerCase();
        const selectedCategory = categoryFilter.value;
        const selectedStock = stockFilter.value;

        const filteredProducts = products.filter(function (product) {

            const nameMatch = String(product.name || "")
                .toLowerCase()
                .includes(keyword);

            const categoryMatch =
                !selectedCategory ||
                product.category === selectedCategory;

            const stock = Number(product.stock || 0);

            const stockMatch =
                !selectedStock ||
                (selectedStock === "available" && stock > 0) ||
                (selectedStock === "empty" && stock <= 0);

            return nameMatch && categoryMatch && stockMatch;
        });

        updateStatistics();

        if (filteredProducts.length === 0) {

            tableBody.innerHTML = "";

            emptyState.style.display = "flex";

            const title = emptyState.querySelector("h3");
            const description = emptyState.querySelector("p");

            if (products.length === 0) {
                title.textContent = "Belum Ada Produk";
                description.textContent =
                    "Produk yang kamu tambahkan akan muncul di halaman ini.";
            } else {
                title.textContent = "Produk Tidak Ditemukan";
                description.textContent =
                    "Coba gunakan kata kunci atau filter yang berbeda.";
            }

            return;
        }

        emptyState.style.display = "none";

        tableBody.innerHTML = filteredProducts.map(function (product) {

            const stock = Number(product.stock || 0);

            const statusClass = stock > 0
                ? "farel-status-available"
                : "farel-status-empty";

            const statusText = stock > 0
                ? "Tersedia"
                : "Stok Habis";

            const image = product.images &&
                product.images.length > 0
                ? product.images[0]
                : "";

            const imageHTML = image
                ? `<img src="${escapeHTML(image)}"
                    alt="${escapeHTML(product.name)}"
                    class="farel-product-thumbnail">`
                : `<div class="farel-product-thumbnail"></div>`;

            return `
                <tr>
                    <td>
                        <div class="farel-product-info">
                            ${imageHTML}
                            <div>
                                <span class="farel-product-name">
                                    ${escapeHTML(product.name)}
                                </span>
                                <span class="farel-product-code">
                                    ${escapeHTML(product.code || "-")}
                                </span>
                            </div>
                        </div>
                    </td>

                    <td>${escapeHTML(product.category)}</td>

                    <td>
                        <span class="farel-product-price">
                            ${formatRupiah(product.price)}
                        </span>
                        <br>
                        <small>/ ${escapeHTML(product.unit || "pcs")}</small>
                    </td>

                    <td>
                        <span class="farel-product-stock">
                            ${stock.toLocaleString("id-ID")}
                            ${escapeHTML(product.unit || "pcs")}
                        </span>
                    </td>

                    <td>${escapeHTML(product.condition)}</td>

                    <td>
                        <span class="farel-status ${statusClass}">
                            ${statusText}
                        </span>
                    </td>

                    <td>
                        <div class="farel-product-actions">

                            <button
                                type="button"
                                class="farel-edit-button"
                                data-action="edit"
                                data-id="${escapeHTML(product.id)}">
                                Edit
                            </button>

                            <button
                                type="button"
                                class="farel-delete-button"
                                data-action="delete"
                                data-id="${escapeHTML(product.id)}">
                                Hapus
                            </button>

                        </div>
                    </td>
                </tr>
            `;

        }).join("");
    }

    // ================================================
    // 7. PENCARIAN DAN FILTER
    // ================================================

    searchInput.addEventListener("input", renderProducts);

    categoryFilter.addEventListener("change", renderProducts);

    stockFilter.addEventListener("change", renderProducts);

    // ================================================
    // 8. MEMBUKA MODAL EDIT
    // ================================================

    function openEditModal(productId) {

        const product = products.find(function (item) {
            return String(item.id) === String(productId);
        });

        if (!product) return;

        document.getElementById("editProductId").value = product.id;
        document.getElementById("editProductName").value = product.name || "";
        document.getElementById("editProductCategory").value = product.category || "";
        document.getElementById("editProductCondition").value = product.condition || "";
        document.getElementById("editProductDescription").value = product.description || "";
        document.getElementById("editProductPrice").value = product.price || 0;
        document.getElementById("editProductUnit").value = product.unit || "kg";
        document.getElementById("editProductStock").value = product.stock ?? 0;
        document.getElementById("editProductWeight").value = product.weight || "";

        editModal.classList.add("is-open");
    }

    function closeEditModal() {
        editModal.classList.remove("is-open");
    }

    document.getElementById("closeEditModal")
        .addEventListener("click", closeEditModal);

    document.getElementById("cancelEditButton")
        .addEventListener("click", closeEditModal);

    editModal.addEventListener("click", function (event) {
        if (event.target === editModal) {
            closeEditModal();
        }
    });

    // ================================================
    // 9. MENYIMPAN PERUBAHAN PRODUK
    // ================================================

    editForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const productId = document.getElementById("editProductId").value;

        const index = products.findIndex(function (product) {
            return String(product.id) === String(productId);
        });

        if (index === -1) {
            alert("Produk tidak ditemukan.");
            return;
        }

        const updatedProduct = {
            ...products[index],

            name: document.getElementById("editProductName").value.trim(),

            category: document.getElementById("editProductCategory").value,

            condition: document.getElementById("editProductCondition").value,

            description: document.getElementById("editProductDescription").value.trim(),

            price: Number(document.getElementById("editProductPrice").value),

            unit: document.getElementById("editProductUnit").value,

            stock: Number(document.getElementById("editProductStock").value),

            weight: Number(document.getElementById("editProductWeight").value || 0),

            updatedAt: new Date().toISOString()
        };

        if (!updatedProduct.name || updatedProduct.price <= 0) {
            alert("Periksa kembali nama dan harga produk.");
            return;
        }

        const oldProduct = products[index];

        products[index] = updatedProduct;

        if (!saveProducts()) {
            products[index] = oldProduct;
            return;
        }

        closeEditModal();
        renderProducts();

        alert("Produk berhasil diperbarui!");
    });

    // ================================================
    // 10. HAPUS PRODUK
    // ================================================

    function deleteProduct(productId) {

        const product = products.find(function (item) {
            return String(item.id) === String(productId);
        });

        if (!product) return;

        const confirmation = confirm(
            `Apakah kamu yakin ingin menghapus produk "${product.name}"?`
        );

        if (!confirmation) return;

        const oldProducts = [...products];

        products = products.filter(function (item) {
            return String(item.id) !== String(productId);
        });

        if (!saveProducts()) {
            products = oldProducts;
            return;
        }

        renderProducts();

        alert("Produk berhasil dihapus.");
    }

    // ================================================
    // 11. EVENT TOMBOL EDIT DAN HAPUS
    // ================================================

    tableBody.addEventListener("click", function (event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const productId = button.dataset.id;
        const action = button.dataset.action;

        if (action === "edit") {
            openEditModal(productId);
        }

        if (action === "delete") {
            deleteProduct(productId);
        }

    });

    // ================================================
    // 12. TAMPILKAN DATA SAAT HALAMAN DIBUKA
    // ================================================

    renderProducts();

});
