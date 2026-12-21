
/* =========================================
   SISAHUB SELLER CENTER
   HALAMAN DALAM PENGIRIMAN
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

    const totalShippingOrders =
        document.getElementById("totalShippingOrders");

    const onTheWayOrders =
        document.getElementById("onTheWayOrders");

    const waitingReceivedOrders =
        document.getElementById("waitingReceivedOrders");

    const allShippingCount =
        document.getElementById("allShippingCount");

    const transitCount =
        document.getElementById("transitCount");

    const receivedCount =
        document.getElementById("receivedCount");

    const shippingTableBody =
        document.getElementById("shippingTableBody");

    const emptyShippingState =
        document.getElementById("emptyShippingState");

    const searchShipping =
        document.getElementById("searchShipping");

    const sortShipping =
        document.getElementById("sortShipping");

    const shippingDetailModal =
        document.getElementById("shippingDetailModal");

    const shippingDetailContent =
        document.getElementById("shippingDetailContent");

    const closeShippingDetail =
        document.getElementById("closeShippingDetail");

    const closeShippingDetailBottom =
        document.getElementById("closeShippingDetailBottom");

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

    function getShippingDate(order) {
        return order.shippingDate ??
            order.shippedAt ??
            order.tanggalKirim ??
            order.createdAt ??
            order.date ??
            "";
    }

    function getCourier(order) {
        return order.courier ??
            order.courierName ??
            order.shippingCourier ??
            order.namaKurir ??
            order.shipping?.courier ??
            "-";
    }

    function getTrackingNumber(order) {
        return order.trackingNumber ??
            order.resi ??
            order.noResi ??
            order.trackingCode ??
            order.shipping?.trackingNumber ??
            "-";
    }

    function getAddress(order) {
        return order.address ??
            order.shippingAddress ??
            order.alamat ??
            order.shipping?.address ??
            "-";
    }

    // =====================================
    // NORMALISASI STATUS
    // =====================================

    function getShippingStatus(order) {

        const rawStatus = String(
            order.status ??
            order.orderStatus ??
            order.shippingStatus ??
            ""
        ).toLowerCase().trim();

        const status = rawStatus.replace(/[\s-]+/g, "_");

        const transitStatuses = [
            "shipped",
            "shipping",
            "in_transit",
            "on_the_way",
            "dalam_pengiriman",
            "dalam_perjalanan",
            "dikirim",
            "sedang_dikirim"
        ];

        const receivedStatuses = [
            "awaiting_receipt",
            "waiting_received",
            "waiting_for_receipt",
            "menunggu_diterima",
            "menunggu_penerimaan",
            "menunggu_konfirmasi_penerimaan"
        ];

        if (transitStatuses.includes(status)) {
            return "transit";
        }

        if (receivedStatuses.includes(status)) {
            return "received";
        }

        return null;
    }

    function getShippingOrders() {
        return getOrders().filter(order =>
            getShippingStatus(order) !== null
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

        if (status === "transit") {
            return `
                <span class="farel-shipping-status transit">
                    Dalam Perjalanan
                </span>
            `;
        }

        return `
            <span class="farel-shipping-status received">
                Menunggu Diterima
            </span>
        `;
    }

    // =====================================
    // UPDATE STATISTIK
    // =====================================

    function updateStatistics() {

        const orders = getShippingOrders();

        const transit = orders.filter(order =>
            getShippingStatus(order) === "transit"
        );

        const received = orders.filter(order =>
            getShippingStatus(order) === "received"
        );

        totalShippingOrders.textContent = orders.length;
        onTheWayOrders.textContent = transit.length;
        waitingReceivedOrders.textContent = received.length;

        allShippingCount.textContent = orders.length;
        transitCount.textContent = transit.length;
        receivedCount.textContent = received.length;
    }

    // =====================================
    // MENAMPILKAN DAFTAR PENGIRIMAN
    // =====================================

    function renderShipping() {

        let orders = getShippingOrders();

        // FILTER TAB
        if (activeFilter !== "all") {
            orders = orders.filter(order =>
                getShippingStatus(order) === activeFilter
            );
        }

        // PENCARIAN
        const keyword = searchShipping.value
            .trim()
            .toLowerCase();

        if (keyword) {
            orders = orders.filter(order => {

                const id = String(getOrderId(order)).toLowerCase();

                const buyer = getBuyerName(order).toLowerCase();

                const tracking = String(
                    getTrackingNumber(order)
                ).toLowerCase();

                return id.includes(keyword) ||
                    buyer.includes(keyword) ||
                    tracking.includes(keyword);
            });
        }

        // PENGURUTAN
        orders.sort((a, b) => {

            const dateA =
                new Date(getShippingDate(a)).getTime() || 0;

            const dateB =
                new Date(getShippingDate(b)).getTime() || 0;

            return sortShipping.value === "oldest"
                ? dateA - dateB
                : dateB - dateA;
        });

        shippingTableBody.innerHTML = "";

        // EMPTY STATE
        if (orders.length === 0) {

            emptyShippingState.hidden = false;

            const title =
                emptyShippingState.querySelector("h3");

            const description =
                emptyShippingState.querySelector("p");

            if (keyword) {
                title.textContent = "Pengiriman Tidak Ditemukan";

                description.textContent =
                    "Coba cari menggunakan nomor pesanan, nama pembeli, atau nomor resi.";
            } else {
                title.textContent = "Belum Ada Pengiriman";

                description.textContent =
                    "Pesanan yang sudah dikirim akan muncul di halaman ini.";
            }

            return;
        }

        emptyShippingState.hidden = true;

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

            const status = getShippingStatus(order);

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>
                    <span class="farel-shipping-order-id">
                        ${escapeHTML(id || "-")}
                    </span>

                    <span class="farel-shipping-buyer">
                        ${escapeHTML(getBuyerName(order))}
                    </span>
                </td>

                <td>
                    <div class="farel-shipping-product">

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

                        <div class="farel-shipping-product-info">
                            <strong>
                                ${escapeHTML(productName)}
                            </strong>

                            <small>
                                ${items.length > 1
                                    ? `${items.length} jenis produk`
                                    : `${quantity} item`}
                            </small>
                        </div>

                    </div>
                </td>

                <td>
                    <span class="farel-shipping-courier">
                        ${escapeHTML(getCourier(order))}
                    </span>
                </td>

                <td>
                    <span class="farel-shipping-tracking">
                        ${escapeHTML(getTrackingNumber(order))}
                    </span>
                </td>

                <td>
                    <span class="farel-shipping-date">
                        ${escapeHTML(formatDate(getShippingDate(order)))}
                    </span>
                </td>

                <td>
                    ${getStatusHTML(status)}
                </td>

                <td>
                    <button
                        type="button"
                        class="farel-shipping-detail-button"
                        data-id="${escapeHTML(id)}"
                    >
                        Detail
                    </button>
                </td>
            `;

            shippingTableBody.appendChild(row);

        });
    }

    // =====================================
    // DETAIL PENGIRIMAN
    // =====================================

    function openShippingDetail(orderId) {

        const order = getOrders().find(item =>
            String(getOrderId(item)) === String(orderId)
        );

        if (!order) {
            alert("Pesanan tidak ditemukan.");
            return;
        }

        const items = getOrderItems(order);
        const status = getShippingStatus(order);

        let productsHTML = "";

        if (items.length > 0) {

            productsHTML = items.map(product => {

                const image = getProductImage(product);
                const name = getProductName(product);
                const quantity = getProductQuantity(product);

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
                            </p>
                        </div>

                    </div>
                `;

            }).join("");

        } else {
            productsHTML =
                "<p>Informasi produk tidak tersedia.</p>";
        }

        shippingDetailContent.innerHTML = `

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
                    Informasi Pengiriman
                </h4>

                <p>
                    <strong>Kurir:</strong>
                    ${escapeHTML(getCourier(order))}
                </p>

                <p>
                    <strong>Nomor Resi:</strong>
                    ${escapeHTML(getTrackingNumber(order))}
                </p>

                <p>
                    <strong>Tanggal Kirim:</strong>
                    ${escapeHTML(formatDate(getShippingDate(order)))}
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

        shippingDetailModal.classList.add("show");
    }

    // =====================================
    // EVENT TAB FILTER
    // =====================================

    document.querySelectorAll(
        ".farel-shipping-tabs button"
    ).forEach(button => {

        button.addEventListener("click", () => {

            document.querySelectorAll(
                ".farel-shipping-tabs button"
            ).forEach(tab => {
                tab.classList.remove("active");
            });

            button.classList.add("active");

            activeFilter = button.dataset.filter;

            renderShipping();

        });

    });

    // =====================================
    // EVENT PENCARIAN DAN SORTING
    // =====================================

    searchShipping.addEventListener(
        "input",
        renderShipping
    );

    sortShipping.addEventListener(
        "change",
        renderShipping
    );

    // =====================================
    // EVENT DETAIL
    // =====================================

    shippingTableBody.addEventListener("click", event => {

        const button = event.target.closest(
            ".farel-shipping-detail-button"
        );

        if (!button) return;

        openShippingDetail(button.dataset.id);

    });

    // =====================================
    // EVENT MODAL
    // =====================================

    closeShippingDetail.addEventListener("click", () => {
        shippingDetailModal.classList.remove("show");
    });

    closeShippingDetailBottom.addEventListener("click", () => {
        shippingDetailModal.classList.remove("show");
    });

    shippingDetailModal.addEventListener("click", event => {

        if (event.target === shippingDetailModal) {
            shippingDetailModal.classList.remove("show");
        }

    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            shippingDetailModal.classList.remove("show");
        }

    });

    // =====================================
    // INISIALISASI
    // =====================================

    updateStatistics();
    renderShipping();

});
