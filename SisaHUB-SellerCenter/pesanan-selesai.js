
/* =========================================
   SISAHUB SELLER CENTER
   HALAMAN PESANAN SELESAI
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // KONFIGURASI
    // =====================================

    const ORDER_KEY = "sisahubOrders";

    let activeFilter = "all";

    // =====================================
    // ELEMENT HTML
    // =====================================

    const totalCompletedOrders =
        document.getElementById("totalCompletedOrders");

    const waitingReviewOrders =
        document.getElementById("waitingReviewOrders");

    const successfulOrders =
        document.getElementById("successfulOrders");

    const allCompletedCount =
        document.getElementById("allCompletedCount");

    const reviewCount =
        document.getElementById("reviewCount");

    const doneCount =
        document.getElementById("doneCount");

    const completedTableBody =
        document.getElementById("completedTableBody");

    const emptyCompletedState =
        document.getElementById("emptyCompletedState");

    const completedTableWrapper =
        document.querySelector(".farel-completed-table-wrapper");

    const searchCompleted =
        document.getElementById("searchCompleted");

    const sortCompleted =
        document.getElementById("sortCompleted");

    const completedDetailModal =
        document.getElementById("completedDetailModal");

    const completedDetailContent =
        document.getElementById("completedDetailContent");

    const closeCompletedDetail =
        document.getElementById("closeCompletedDetail");

    const closeCompletedDetailBottom =
        document.getElementById("closeCompletedDetailBottom");

    // =====================================
    // MEMBACA DATA PESANAN
    // =====================================

    function getOrders() {
        try {
            const data = JSON.parse(
                localStorage.getItem(ORDER_KEY)
            );

            return Array.isArray(data) ? data : [];

        } catch (error) {
            console.error("Gagal membaca data pesanan:", error);
            return [];
        }
    }

    // =====================================
    // HELPER DATA
    // =====================================

    function getOrderId(order) {
        return order.id ??
            order.orderId ??
            order.invoice ??
            "";
    }

    function getBuyerName(order) {
        return order.buyerName ??
            order.customerName ??
            order.namaPembeli ??
            order.customer?.name ??
            order.buyer?.name ??
            "Pembeli";
    }

    function getOrderItems(order) {
        if (Array.isArray(order.items)) return order.items;
        if (Array.isArray(order.products)) return order.products;
        if (Array.isArray(order.produk)) return order.produk;
        if (order.product) return [order.product];

        return [];
    }

    function getProductName(product) {
        return product.name ??
            product.productName ??
            product.nama ??
            "Produk";
    }

    function getProductImage(product) {
        if (
            Array.isArray(product.images) &&
            product.images.length > 0
        ) {
            return product.images[0];
        }

        return product.image ??
            product.imageUrl ??
            product.imageURL ??
            "";
    }

    function getProductQuantity(product) {
        return Number(
            product.quantity ??
            product.qty ??
            product.jumlah ??
            1
        );
    }

    function getCompletedDate(order) {
        return order.completedAt ??
            order.completionDate ??
            order.completedDate ??
            order.tanggalSelesai ??
            order.finishedAt ??
            order.updatedAt ??
            order.createdAt ??
            order.date ??
            "";
    }

    function getAddress(order) {
        return order.address ??
            order.shippingAddress ??
            order.alamat ??
            order.shipping?.address ??
            "-";
    }

    function getPaymentMethod(order) {
        return order.paymentMethod ??
            order.paymentType ??
            order.metodePembayaran ??
            order.payment?.method ??
            "-";
    }

    function getTotalPrice(order) {
        const directTotal =
            order.totalAmount ??
            order.totalPrice ??
            order.grandTotal ??
            order.total ??
            order.amount ??
            order.totalPembayaran ??
            order.payment?.total;

        if (directTotal !== undefined && directTotal !== null) {
            return Number(
                String(directTotal).replace(/[^\d.-]/g, "")
            ) || 0;
        }

        const items = getOrderItems(order);

        return items.reduce((total, item) => {
            const price = Number(
                item.price ??
                item.harga ??
                item.unitPrice ??
                0
            );

            const quantity = getProductQuantity(item);

            return total + (price * quantity);
        }, 0);
    }

    // =====================================
    // NORMALISASI STATUS PESANAN
    // =====================================

    function getCompletedStatus(order) {

        const rawStatus = String(
            order.status ??
            order.orderStatus ??
            order.shippingStatus ??
            ""
        ).toLowerCase().trim();

        const status = rawStatus.replace(/[\s-]+/g, "_");

        // Pesanan menunggu ulasan
        const reviewStatuses = [
            "awaiting_review",
            "waiting_review",
            "pending_review",
            "waiting_for_review",
            "menunggu_ulasan",
            "menunggu_review",
            "belum_diulas",
            "completed_pending_review"
        ];

        // Pesanan sudah selesai
        const doneStatuses = [
            "completed",
            "complete",
            "finished",
            "done",
            "success",
            "successful",
            "selesai",
            "pesanan_selesai",
            "berhasil",
            "delivered",
            "received",
            "diterima",
            "sudah_diterima",
            "order_completed"
        ];

        if (reviewStatuses.includes(status)) {
            return "review";
        }

        if (doneStatuses.includes(status)) {
            return "done";
        }

        return null;
    }

    function getCompletedOrders() {
        return getOrders().filter(order =>
            getCompletedStatus(order) !== null
        );
    }

    // =====================================
    // FORMAT TANGGAL DAN TEKS
    // =====================================

    function formatDate(value) {
        if (!value) return "-";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return String(value);
        }

        return date.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function formatCurrency(value) {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
        }).format(value);
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    // =====================================
    // LABEL STATUS
    // =====================================

    function getStatusHTML(status) {

        if (status === "review") {
            return `
                <span class="farel-completed-status review">
                    Menunggu Ulasan
                </span>
            `;
        }

        return `
            <span class="farel-completed-status done">
                Selesai
            </span>
        `;
    }

    // =====================================
    // UPDATE STATISTIK
    // =====================================

    function updateStatistics() {

        const orders = getCompletedOrders();

        const reviewOrders = orders.filter(order =>
            getCompletedStatus(order) === "review"
        );

        const doneOrders = orders.filter(order =>
            getCompletedStatus(order) === "done"
        );

        totalCompletedOrders.textContent = orders.length;
        waitingReviewOrders.textContent = reviewOrders.length;
        successfulOrders.textContent = doneOrders.length;

        allCompletedCount.textContent = orders.length;
        reviewCount.textContent = reviewOrders.length;
        doneCount.textContent = doneOrders.length;
    }

    // =====================================
    // MENAMPILKAN DAFTAR PESANAN
    // =====================================

    function renderCompleted() {

        let orders = getCompletedOrders();

        // FILTER TAB
        if (activeFilter !== "all") {
            orders = orders.filter(order =>
                getCompletedStatus(order) === activeFilter
            );
        }

        // PENCARIAN
        const keyword = searchCompleted.value
            .trim()
            .toLowerCase();

        if (keyword) {
            orders = orders.filter(order => {

                const id = String(
                    getOrderId(order)
                ).toLowerCase();

                const buyer = String(
                    getBuyerName(order)
                ).toLowerCase();

                const products = getOrderItems(order)
                    .map(item => getProductName(item))
                    .join(" ")
                    .toLowerCase();

                return id.includes(keyword) ||
                    buyer.includes(keyword) ||
                    products.includes(keyword);
            });
        }

        // PENGURUTAN
        orders.sort((a, b) => {

            const dateA =
                new Date(getCompletedDate(a)).getTime() || 0;

            const dateB =
                new Date(getCompletedDate(b)).getTime() || 0;

            return sortCompleted.value === "oldest"
                ? dateA - dateB
                : dateB - dateA;
        });

        completedTableBody.innerHTML = "";

        // EMPTY STATE
        if (orders.length === 0) {

            emptyCompletedState.style.display = "flex";
            completedTableWrapper.style.display = "none";

            const title =
                emptyCompletedState.querySelector("h3");

            const description =
                emptyCompletedState.querySelector("p");

            if (keyword) {
                title.textContent = "Pesanan Tidak Ditemukan";

                description.textContent =
                    "Coba cari menggunakan nomor pesanan, nama pembeli, atau nama produk.";
            } else if (activeFilter === "review") {
                title.textContent = "Tidak Ada Pesanan Menunggu Ulasan";

                description.textContent =
                    "Pesanan yang menunggu ulasan pembeli akan muncul di sini.";
            } else if (activeFilter === "done") {
                title.textContent = "Belum Ada Pesanan Berhasil";

                description.textContent =
                    "Pesanan yang sudah selesai akan muncul di sini.";
            } else {
                title.textContent = "Belum Ada Pesanan Selesai";

                description.textContent =
                    "Pesanan yang telah berhasil diselesaikan akan muncul di halaman ini.";
            }

            return;
        }

        emptyCompletedState.style.display = "none";
        completedTableWrapper.style.display = "block";

        // RENDER TABEL
        orders.forEach(order => {

            const id = getOrderId(order);
            const items = getOrderItems(order);

            const firstProduct = items[0] || {};

            const productName =
                getProductName(firstProduct);

            const productImage =
                getProductImage(firstProduct);

            const quantity = items.reduce(
                (total, item) =>
                    total + getProductQuantity(item),
                0
            );

            const status = getCompletedStatus(order);

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>
                    <span class="farel-completed-order-id">
                        ${escapeHTML(id || "-")}
                    </span>
                </td>

                <td>
                    <div class="farel-completed-product">

                        ${
                            productImage
                                ? `
                                    <img
                                        src="${escapeHTML(productImage)}"
                                        alt="${escapeHTML(productName)}"
                                        onerror="this.style.display='none'"
                                    >
                                `
                                : ""
                        }

                        <div>
                            <strong>
                                ${escapeHTML(productName)}
                            </strong>

                            <small>
                                ${
                                    items.length > 1
                                        ? `${items.length} jenis produk`
                                        : `${quantity} item`
                                }
                            </small>
                        </div>

                    </div>
                </td>

                <td>
                    <span class="farel-completed-buyer">
                        ${escapeHTML(getBuyerName(order))}
                    </span>
                </td>

                <td>
                    <strong class="farel-completed-price">
                        ${escapeHTML(formatCurrency(getTotalPrice(order)))}
                    </strong>
                </td>

                <td>
                    <span class="farel-completed-date">
                        ${escapeHTML(formatDate(getCompletedDate(order)))}
                    </span>
                </td>

                <td>
                    ${getStatusHTML(status)}
                </td>

                <td>
                    <button
                        type="button"
                        class="farel-completed-action"
                        data-id="${escapeHTML(id)}"
                    >
                        Detail
                    </button>
                </td>
            `;

            completedTableBody.appendChild(row);

        });
    }

    // =====================================
    // DETAIL PESANAN
    // =====================================

    function openCompletedDetail(orderId) {

        const order = getOrders().find(item =>
            String(getOrderId(item)) === String(orderId)
        );

        if (!order) {
            alert("Pesanan tidak ditemukan.");
            return;
        }

        const items = getOrderItems(order);
        const status = getCompletedStatus(order);

        let productsHTML = "";

        if (items.length > 0) {

            productsHTML = items.map(product => {

                const image = getProductImage(product);
                const name = getProductName(product);
                const quantity = getProductQuantity(product);

                const price = Number(
                    product.price ??
                    product.harga ??
                    product.unitPrice ??
                    0
                );

                return `
                    <div style="
                        display:flex;
                        align-items:center;
                        gap:12px;
                        padding:12px 0;
                        border-bottom:1px solid #e8eee9;
                    ">

                        ${
                            image
                                ? `
                                    <img
                                        src="${escapeHTML(image)}"
                                        alt="${escapeHTML(name)}"
                                        style="
                                            width:55px;
                                            height:55px;
                                            object-fit:cover;
                                            border-radius:9px;
                                        "
                                        onerror="this.style.display='none'"
                                    >
                                `
                                : ""
                        }

                        <div>
                            <strong>${escapeHTML(name)}</strong>

                            <p style="
                                margin:5px 0 0;
                                color:#89958e;
                                font-size:12px;
                            ">
                                ${quantity} item
                                ${
                                    price > 0
                                        ? ` · ${escapeHTML(formatCurrency(price))}`
                                        : ""
                                }
                            </p>
                        </div>

                    </div>
                `;

            }).join("");

        } else {
            productsHTML =
                "<p>Informasi produk tidak tersedia.</p>";
        }

        completedDetailContent.innerHTML = `

            <div style="padding:15px 0;">

                <p style="
                    color:#89958e;
                    font-size:12px;
                    margin:0 0 6px;
                ">
                    Nomor Pesanan
                </p>

                <strong>
                    ${escapeHTML(getOrderId(order))}
                </strong>

            </div>

            <div style="
                padding:15px 0;
                border-top:1px solid #e8eee9;
            ">

                <h4 style="margin:0 0 12px;">
                    Informasi Pembeli
                </h4>

                <p>
                    <strong>Nama:</strong>
                    ${escapeHTML(getBuyerName(order))}
                </p>

                <p>
                    <strong>Alamat:</strong>
                    ${escapeHTML(getAddress(order))}
                </p>

            </div>

            <div style="
                padding:15px 0;
                border-top:1px solid #e8eee9;
            ">

                <h4 style="margin:0 0 12px;">
                    Informasi Pesanan
                </h4>

                <p>
                    <strong>Tanggal Selesai:</strong>
                    ${escapeHTML(formatDate(getCompletedDate(order)))}
                </p>

                <p>
                    <strong>Metode Pembayaran:</strong>
                    ${escapeHTML(getPaymentMethod(order))}
                </p>

                <p>
                    <strong>Total Pembayaran:</strong>
                    ${escapeHTML(formatCurrency(getTotalPrice(order)))}
                </p>

                <p>
                    <strong>Status:</strong>
                    ${getStatusHTML(status)}
                </p>

            </div>

            <div style="
                padding:15px 0;
                border-top:1px solid #e8eee9;
            ">

                <h4 style="margin:0 0 10px;">
                    Produk Dipesan
                </h4>

                ${productsHTML}

            </div>

        `;

        completedDetailModal.classList.add("show");
    }

    // =====================================
    // EVENT TAB FILTER
    // =====================================

    document.querySelectorAll(
        ".farel-completed-tabs button"
    ).forEach(button => {

        button.addEventListener("click", () => {

            document.querySelectorAll(
                ".farel-completed-tabs button"
            ).forEach(tab => {
                tab.classList.remove("active");
            });

            button.classList.add("active");

            activeFilter = button.dataset.filter;

            renderCompleted();

        });

    });

    // =====================================
    // EVENT PENCARIAN DAN SORTING
    // =====================================

    searchCompleted.addEventListener(
        "input",
        renderCompleted
    );

    sortCompleted.addEventListener(
        "change",
        renderCompleted
    );

    // =====================================
    // EVENT DETAIL
    // =====================================

    completedTableBody.addEventListener("click", event => {

        const button = event.target.closest(
            ".farel-completed-action"
        );

        if (!button) return;

        openCompletedDetail(button.dataset.id);

    });

    // =====================================
    // EVENT MODAL
    // =====================================

    function closeModal() {
        completedDetailModal.classList.remove("show");
    }

    closeCompletedDetail.addEventListener("click", closeModal);

    closeCompletedDetailBottom.addEventListener("click", closeModal);

    completedDetailModal.addEventListener("click", event => {

        if (event.target === completedDetailModal) {
            closeModal();
        }

    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeModal();
        }

    });

    // =====================================
    // INISIALISASI
    // =====================================

    updateStatistics();
    renderCompleted();

    // Perbarui tampilan jika data berubah dari tab lain
    window.addEventListener("storage", event => {

        if (event.key === ORDER_KEY) {
            updateStatistics();
            renderCompleted();
        }

    });

});
