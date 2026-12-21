
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // KONFIGURASI STORAGE
    // =====================================

    const CATEGORY_KEY = "sisahubCategories";
    const PRODUCT_KEY = "sisahubProducts";

    let categories = getCategories();

    // =====================================
    // ELEMENT HTML
    // =====================================

    const categoryTableBody = document.getElementById("categoryTableBody");
    const searchCategory = document.getElementById("searchCategory");

    const totalCategories = document.getElementById("totalCategories");
    const usedCategories = document.getElementById("usedCategories");
    const emptyCategories = document.getElementById("emptyCategories");

    const categoryModal = document.getElementById("categoryModal");
    const categoryForm = document.getElementById("categoryForm");

    const categoryModalTitle = document.getElementById("categoryModalTitle");
    const categoryId = document.getElementById("categoryId");
    const categoryName = document.getElementById("categoryName");
    const categoryDescription = document.getElementById("categoryDescription");

    const emptyCategoryState = document.getElementById("emptyCategoryState");

    // Modal lihat produk
    const viewProductsModal = document.getElementById("viewProductsModal");
    const viewProductsTitle = document.getElementById("viewProductsTitle");
    const viewProductsSubtitle = document.getElementById("viewProductsSubtitle");
    const viewProductsList = document.getElementById("viewProductsList");

    // =====================================
    // DATA KATEGORI AWAL
    // =====================================

    function getCategories() {

        const saved = localStorage.getItem(CATEGORY_KEY);

        if (saved !== null) {
            try {
                const parsed = JSON.parse(saved);
                return Array.isArray(parsed) ? parsed : [];
            } catch (error) {
                console.error("Data kategori tidak valid:", error);
                return [];
            }
        }

        const defaultCategories = [
            {
                id: 1,
                name: "Kertas dan Kardus",
                description: "Kertas bekas, kardus, dan limbah kertas."
            },
            {
                id: 2,
                name: "Plastik",
                description: "Botol plastik, kemasan, dan plastik bekas."
            },
            {
                id: 3,
                name: "Logam",
                description: "Aluminium, tembaga, dan berbagai logam."
            },
            {
                id: 4,
                name: "Besi dan Baja",
                description: "Besi tua, potongan baja, dan scrap besi."
            },
            {
                id: 5,
                name: "Elektronik Bekas",
                description: "Komponen elektronik dan perangkat bekas."
            },
            {
                id: 6,
                name: "Kaca",
                description: "Botol kaca, pecahan kaca, dan kaca bekas."
            },
            {
                id: 7,
                name: "Tekstil",
                description: "Kain perca dan sisa bahan tekstil."
            },
            {
                id: 8,
                name: "Lainnya",
                description: "Material bekas lainnya."
            }
        ];

        localStorage.setItem(
            CATEGORY_KEY,
            JSON.stringify(defaultCategories)
        );

        return defaultCategories;
    }

    // =====================================
    // SIMPAN DATA KATEGORI
    // =====================================

    function saveCategories() {
        localStorage.setItem(
            CATEGORY_KEY,
            JSON.stringify(categories)
        );
    }

    // =====================================
    // AMBIL DATA PRODUK
    // =====================================

    function getProducts() {

        try {
            const savedProducts = JSON.parse(
                localStorage.getItem(PRODUCT_KEY) || "[]"
            );

            return Array.isArray(savedProducts)
                ? savedProducts
                : [];

        } catch (error) {
            console.error("Data produk tidak valid:", error);
            return [];
        }
    }

    // =====================================
    // HITUNG PRODUK PER KATEGORI
    // =====================================

    function getCategoryProducts(categoryName) {

        const products = getProducts();

        return products.filter(product =>
            String(product.category || "").toLowerCase() ===
            String(categoryName).toLowerCase()
        );
    }

    function countProducts(categoryName) {
        return getCategoryProducts(categoryName).length;
    }

    // =====================================
    // RENDER TABEL KATEGORI
    // =====================================

    function renderCategories(keyword = "") {

        categoryTableBody.innerHTML = "";

        const filteredCategories = categories.filter(category =>
            category.name.toLowerCase().includes(keyword.toLowerCase())
        );

        emptyCategoryState.hidden =
            filteredCategories.length !== 0;

        filteredCategories.forEach(category => {

            const productCount = countProducts(category.name);

            const status = productCount > 0
                ? "Digunakan"
                : "Belum Digunakan";

            const statusClass = productCount > 0
                ? "used"
                : "empty";

            const row = document.createElement("tr");

            // Nama kategori
            const nameCell = document.createElement("td");
            nameCell.textContent = category.name;

            // Deskripsi
            const descriptionCell = document.createElement("td");
            descriptionCell.textContent = category.description || "-";

            // Jumlah produk
            const countCell = document.createElement("td");
            countCell.textContent = productCount + " Produk";

            // Status
            const statusCell = document.createElement("td");

            const statusBadge = document.createElement("span");
            statusBadge.className =
                "farel-category-status " + statusClass;

            statusBadge.textContent = status;

            statusCell.appendChild(statusBadge);

            // =====================================
            // TOMBOL AKSI
            // =====================================

            const actionCell = document.createElement("td");

            const actionWrapper = document.createElement("div");
            actionWrapper.className = "farel-category-actions";

            // Tombol Lihat
            const viewButton = document.createElement("button");

            viewButton.type = "button";
            viewButton.className = "farel-category-view";
            viewButton.textContent = "Lihat";

            viewButton.addEventListener("click", function () {
                viewCategoryProducts(category.name);
            });

            // Tombol Edit
            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.className = "farel-category-edit";
            editButton.textContent = "Edit";

            editButton.addEventListener("click", function () {
                editCategory(category.id);
            });

            // Tombol Hapus
            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.className = "farel-category-delete";
            deleteButton.textContent = "Hapus";

            deleteButton.addEventListener("click", function () {
                deleteCategory(category.id);
            });

            actionWrapper.appendChild(viewButton);
            actionWrapper.appendChild(editButton);
            actionWrapper.appendChild(deleteButton);

            actionCell.appendChild(actionWrapper);

            row.appendChild(nameCell);
            row.appendChild(descriptionCell);
            row.appendChild(countCell);
            row.appendChild(statusCell);
            row.appendChild(actionCell);

            categoryTableBody.appendChild(row);

        });

        updateStatistics();
    }

    // =====================================
    // UPDATE STATISTIK
    // =====================================

    function updateStatistics() {

        let used = 0;
        let empty = 0;

        categories.forEach(category => {

            const count = countProducts(category.name);

            if (count > 0) {
                used++;
            } else {
                empty++;
            }

        });

        totalCategories.textContent = categories.length;
        usedCategories.textContent = used;
        emptyCategories.textContent = empty;
    }

    // =====================================
    // LIHAT PRODUK DALAM KATEGORI
    // =====================================

    function viewCategoryProducts(categoryName) {

        if (!viewProductsModal || !viewProductsList) {
            alert("Modal lihat produk belum tersedia di kategori.html.");
            return;
        }

        const products = getCategoryProducts(categoryName);

        viewProductsTitle.textContent = categoryName;

        viewProductsSubtitle.textContent =
            products.length + " produk dalam kategori ini.";

        viewProductsList.innerHTML = "";

        if (products.length === 0) {

            const emptyMessage = document.createElement("div");
            emptyMessage.className = "farel-view-empty";

            const heading = document.createElement("h3");
            heading.textContent = "Belum Ada Produk";

            const description = document.createElement("p");
            description.textContent =
                "Belum ada produk dalam kategori ini.";

            emptyMessage.appendChild(heading);
            emptyMessage.appendChild(description);

            viewProductsList.appendChild(emptyMessage);

        } else {

            products.forEach(product => {

                const item = document.createElement("div");
                item.className = "farel-view-product-item";

                // FOTO PRODUK
                const image = document.createElement("img");
                image.className = "farel-view-product-image";
                image.alt = product.name || "Foto produk";

                // Mendukung beberapa format penyimpanan gambar
                const imageSource =
                    (Array.isArray(product.images) && product.images[0]) ||
                    product.image ||
                    product.imageUrl ||
                    product.imageURL ||
                    "";

                if (
                    typeof imageSource === "string" &&
                    imageSource.trim()
                ) {
                    image.src = imageSource;
                } else {
                    image.hidden = true;
                }

                image.addEventListener("error", function () {
                    this.hidden = true;
                });

                // INFORMASI PRODUK
                const information = document.createElement("div");
                information.className = "farel-view-product-info";

                const name = document.createElement("strong");
                name.textContent =
                    product.name || "Produk tanpa nama";

                const stock = document.createElement("small");
                stock.textContent =
                    "Stok: " +
                    (product.stock ?? 0) +
                    " " +
                    (product.unit || "");

                information.appendChild(name);
                information.appendChild(document.createElement("br"));
                information.appendChild(stock);

                // HARGA
                const price = document.createElement("span");
                price.className = "farel-view-product-price";

                price.textContent =
                    "Rp " +
                    Number(product.price || 0)
                    .toLocaleString("id-ID");

                item.appendChild(image);
                item.appendChild(information);
                item.appendChild(price);

                viewProductsList.appendChild(item);

            });

        }

        viewProductsModal.classList.add("show");
    }

    // =====================================
    // TUTUP MODAL LIHAT PRODUK
    // =====================================

    const closeViewProducts =
        document.getElementById("closeViewProducts");

    if (closeViewProducts && viewProductsModal) {

        closeViewProducts.addEventListener("click", function () {
            viewProductsModal.classList.remove("show");
        });

        viewProductsModal.addEventListener("click", function (event) {

            if (event.target === viewProductsModal) {
                viewProductsModal.classList.remove("show");
            }

        });
    }

    // =====================================
    // BUKA MODAL TAMBAH KATEGORI
    // =====================================

    document.getElementById("openCategoryModal")
        .addEventListener("click", function () {

            categoryForm.reset();
            categoryId.value = "";

            categoryModalTitle.textContent = "Tambah Kategori";

            categoryModal.classList.add("show");
            categoryName.focus();

        });

    // =====================================
    // TUTUP MODAL KATEGORI
    // =====================================

    function closeModal() {

        categoryModal.classList.remove("show");

        categoryForm.reset();
        categoryId.value = "";
    }

    document.getElementById("closeCategoryModal")
        .addEventListener("click", closeModal);

    document.getElementById("cancelCategoryButton")
        .addEventListener("click", closeModal);

    categoryModal.addEventListener("click", function (event) {

        if (event.target === categoryModal) {
            closeModal();
        }

    });

    // =====================================
    // TAMBAH / EDIT KATEGORI
    // =====================================

    categoryForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = categoryName.value.trim();
        const description = categoryDescription.value.trim();

        if (!name) {
            alert("Nama kategori wajib diisi!");
            return;
        }

        const currentId = categoryId.value;

        const duplicate = categories.some(category =>
            category.name.toLowerCase() === name.toLowerCase() &&
            String(category.id) !== currentId
        );

        if (duplicate) {
            alert("Kategori tersebut sudah tersedia!");
            return;
        }

        // EDIT KATEGORI
        if (currentId) {

            const index = categories.findIndex(category =>
                String(category.id) === currentId
            );

            if (index !== -1) {

                const oldName = categories[index].name;

                // Perbarui kategori produk yang menggunakan nama lama
                const products = getProducts();

                products.forEach(product => {

                    if (
                        String(product.category || "").toLowerCase() ===
                        oldName.toLowerCase()
                    ) {
                        product.category = name;
                    }

                });

                localStorage.setItem(
                    PRODUCT_KEY,
                    JSON.stringify(products)
                );

                categories[index].name = name;
                categories[index].description = description;
            }

        } else {

            // TAMBAH KATEGORI BARU
            categories.push({
                id: Date.now(),
                name: name,
                description: description
            });

        }

        saveCategories();

        renderCategories(searchCategory.value);

        closeModal();

        alert("Kategori berhasil disimpan!");

    });

    // =====================================
    // EDIT KATEGORI
    // =====================================

    function editCategory(id) {

        const category = categories.find(item =>
            String(item.id) === String(id)
        );

        if (!category) return;

        categoryId.value = category.id;
        categoryName.value = category.name;
        categoryDescription.value = category.description || "";

        categoryModalTitle.textContent = "Edit Kategori";

        categoryModal.classList.add("show");

        categoryName.focus();
    }

    // =====================================
    // HAPUS KATEGORI
    // =====================================

    function deleteCategory(id) {

        const category = categories.find(item =>
            String(item.id) === String(id)
        );

        if (!category) return;

        const productCount = countProducts(category.name);

        if (productCount > 0) {

            alert(
                "Kategori tidak dapat dihapus karena masih digunakan oleh " +
                productCount +
                " produk. Ubah kategori produk terlebih dahulu."
            );

            return;
        }

        const confirmation = confirm(
            'Apakah kamu yakin ingin menghapus kategori "' +
            category.name +
            '"?'
        );

        if (!confirmation) return;

        categories = categories.filter(item =>
            String(item.id) !== String(id)
        );

        saveCategories();

        renderCategories(searchCategory.value);

        alert("Kategori berhasil dihapus!");

    }

    // =====================================
    // PENCARIAN KATEGORI
    // =====================================

    searchCategory.addEventListener("input", function () {

        renderCategories(this.value);

    });

    // =====================================
    // TAMPILKAN DATA AWAL
    // =====================================

    renderCategories();

});
