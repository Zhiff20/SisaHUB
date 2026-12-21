
/* =========================================
   SISAHUB SELLER CENTER
   HALAMAN PERLU DIPROSES
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // KONFIGURASI DAN PENYIMPANAN
    // =====================================

    const ORDER_KEY = "sisahubOrders";

    let activeFilter = "all";
    let selectedOrderId = null;

    const getOrders = () => {
        try {
            const data = JSON.parse(localStorage.getItem(ORDER_KEY));
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Gagal membaca data pesanan:", error);
            return [];
        }
    };

    const saveOrders = (orders) => {
        localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
    };

    // =====================================
    // ELEMENT HTML
    // =====================================

    const totalIncomingOrders = document.getElementById("totalIncomingOrders");
    const waitingOrders = document.getElementById("waitingOrders");
    const packingOrders = document.getElementById("packingOrders");

    const allOrderCount = document.getElementById("allOrderCount");
    const waitingTabCount = document.getElementById("waitingTabCount");
    const packingTabCount = document.getElementById("packingTabCount");

    const sidebarOrderCount = document.getElementById("sidebarOrderCount");

    const orderTableBody = document.getElementById("orderTableBody");
    const emptyOrderState = document.getElementById("emptyOrderState");

    const searchOrder = document.getElementById("searchOrder");
    const sortOrder = document.getElementById("sortOrder");

    const orderDetailModal = document.getElementById("orderDetailModal");
    const orderDetailContent = document.getElementById("orderDetailContent");

    const closeOrderDetail = document.getElementById("closeOrderDetail");
    const closeOrderDetailBottom = document.getElementById("closeOrderDetailBottom");
    const processOrderButton = document.getElementById("processOrderButton");

    // =====================================
    // HELPER
    // =====================================

    function getOrderId(order) {
        return order.id ?? order.orderId ?? order.invoice ?? "";
    }

    function getBuyerName(order) {
        return order.buyerName ??
            order.customerName ??
            order.namaPembeli ??
            order.customer?.name ??
            order.buyer?.name ??
            "Pembeli";
    }

    function getOrderDate(order) {
        return order.date ??
            order.createdAt ??
            order.orderDate ??
            order.tanggal ??
            "";
    }

    function getOrderStatus(order) {
        const status = String(
            order.status ?? order.orderStatus ?? "waiting"
        ).toLowerCase();

        if (
            ["packing", "perlu dikemas", "dikemas", "processing", "diproses"]
                .includes(status)
        ) {
            return "packing";
        }

        if (
            ["waiting", "pending", "menunggu konfirmasi", "baru"]
                .includes(status)
        ) {
            return "waiting";
        }

        return status;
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
        if (Array.isArray(product.images) && product.images.length) {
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

    function getTotal(order) {
        if (order.total !== undefined) return Number(order.total) || 0;
        if (order.totalPrice !== undefined) return Number(order.totalPrice) || 0;
        if (order.totalPayment !== undefined) return Number(order.totalPayment) || 0;
        if (order.totalPembayaran !== undefined) return Number(order.totalPembayaran) || 0;

        return getOrderItems(order).reduce((total, product) => {
            const price = Number(product.price ?? product.harga ?? 0);
            return total + price * getProductQuantity(product);
        }, 0);
    }

    function formatRupiah(amount) {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
        }).format(amount || 0);
    }

    function formatDate(dateValue) {
        if (!dateValue) return "-";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) return String(dateValue);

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
    // STATISTIK PESANAN
    // =====================================

    function updateStatistics() {
        const orders = getOrders();

        const incoming = orders.filter(order =>
            ["waiting", "packing"].includes(getOrderStatus(order))
        );

        const waiting = incoming.filter(order =>
            getOrderStatus(order) === "waiting"
        );

        const packing = incoming.filter(order =>
            getOrderStatus(order) === "packing"
        );

        totalIncomingOrders.textContent = incoming.length;
        waitingOrders.textContent = waiting.length;
        packingOrders.textContent = packing.length;

        allOrderCount.textContent = incoming.length;
        waitingTabCount.textContent = waiting.length;
        packingTabCount.textContent = packing.length;

        sidebarOrderCount.textContent = incoming.length;
    }

    // =====================================
    // STATUS PESANAN
    // =====================================

    function getStatusHTML(status) {
        if (status === "waiting") {
            return `
                <span class="farel-order-status waiting">
                    Menunggu Konfirmasi
                </span>
            `;
        }

        if (status === "packing") {
            return `
                <span class="farel-order-status packing">
                    Perlu Dikemas
                </span>
            `;
        }

        return `
            <span class="farel-order-status">
                ${escapeHTML(status)}
            </span>
        `;
    }

    // =====================================
    // MENAMPILKAN PESANAN
    // =====================================

    function renderOrders() {
        let orders = getOrders();

        // Halaman ini hanya menampilkan pesanan
        // yang masih perlu diproses.
        orders = orders.filter(order =>
            ["waiting", "packing"].includes(getOrderStatus(order))
        );

        // FILTER STATUS
        if (activeFilter !== "all") {
            orders = orders.filter(order =>
                getOrderStatus(order) === activeFilter
            );
        }

        // PENCARIAN
        const keyword = searchOrder.value.trim().toLowerCase();

        if (keyword) {
            orders = orders.filter(order => {
                const id = String(getOrderId(order)).toLowerCase();
                const buyer = getBuyerName(order).toLowerCase();

                return id.includes(keyword) || buyer.includes(keyword);
            });
        }

        // PENGURUTAN
        orders.sort((a, b) => {
            const dateA = new Date(getOrderDate(a)).getTime() || 0;
            const dateB = new Date(getOrderDate(b)).getTime() || 0;

            return sortOrder.value === "oldest"
                ? dateA - dateB
                : dateB - dateA;
        });

        orderTableBody.innerHTML = "";

        if (orders.length === 0) {
            emptyOrderState.hidden = false;

            if (keyword) {
                emptyOrderState.querySelector("h3").textContent =
                    "Pesanan tidak ditemukan";

                emptyOrderState.querySelector("p").textContent =
                    "Coba gunakan nomor pesanan atau nama pembeli yang berbeda.";
            } else {
                emptyOrderState.querySelector("h3").textContent =
                    "Belum Ada Pesanan";

                emptyOrderState.querySelector("p").textContent =
                    "Pesanan yang masuk dan membutuhkan proses akan muncul di sini.";
            }

            return;
        }

        emptyOrderState.hidden = true;

        orders.forEach(order => {
            const id = getOrderId(order);
            const items = getOrderItems(order);
            const firstProduct = items[0] || {};

            const productName = getProductName(firstProduct);
            const productImage = getProductImage(firstProduct);
            const quantity = items.reduce((sum, item) => {
                return sum + getProductQuantity(item);
            }, 0);

            const status = getOrderStatus(order);

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>
                    <span class="farel-order-id">
                        ${escapeHTML(id || "-")}
                    </span>
                    <span class="farel-order-buyer">
                        ${escapeHTML(getBuyerName(order))}
                    </span>
                </td>

                <td>
                    <div class="farel-order-product">
                        ${
                            productImage
                                ? `<img src="${escapeHTML(productImage)}"
                                    alt="${escapeHTML(productName)}"
                                    onerror="this.style.display='none'">`
                                : `<img src=""
                                    alt=""
                                    style="display:none">`
                        }

                        <div class="farel-order-product-info">
                            <strong>${escapeHTML(productName)}</strong>
                            <small>
                                ${items.length > 1
                                    ? `${items.length} jenis produk`
                                    : `${quantity} item`}
                            </small>
                        </div>
                    </div>
                </td>

                <td>
                    <span class="farel-order-price">
                        ${formatRupiah(getTotal(order))}
                    </span>
                </td>

                <td>
                    <span class="farel-order-date">
                        ${escapeHTML(formatDate(getOrderDate(order)))}
                    </span>
                </td>

                <td>
                    ${getStatusHTML(status)}
                </td>

                <td>
                    <div class="farel-order-actions">
                        <button
                            type="button"
                            class="farel-order-detail-button"
                            data-action="detail"
                            data-id="${escapeHTML(id)}">
                            Detail
                        </button>

                        ${
                            status === "waiting"
                                ? `<button
                                    type="button"
                                    class="farel-order-process-button"
                                    data-action="process"
                                    data-id="${escapeHTML(id)}">
                                    Proses
                                </button>`
                                : ""
                        }
                    </div>
                </td>
            `;

            orderTableBody.appendChild(row);
        });
    }

    // =====================================
    // DETAIL PESANAN
    // =====================================

    function openOrderDetail(orderId) {
        const order = getOrders().find(item =>
            String(getOrderId(item)) === String(orderId)
        );

        if (!order) {
            alert("Pesanan tidak ditemukan.");
            return;
        }

        selectedOrderId = orderId;

        const items = getOrderItems(order);
        const status = getOrderStatus(order);

        let productsHTML = "";

        if (items.length > 0) {
            productsHTML = items.map(product => {
                const image = getProductImage(product);
                const name = getProductName(product);
                const quantity = getProductQuantity(product);
                const price = Number(product.price ?? product.harga ?? 0);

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
                                ? `<img src="${escapeHTML(image)}"
                                    alt="${escapeHTML(name)}"
                                    style="width:55px;height:55px;object-fit:cover;border-radius:9px;"
                                    onerror="this.style.display='none'">`
                                : ""
                        }

                        <div style="flex:1;">
                            <strong>${escapeHTML(name)}</strong>
                            <p style="margin:5px 0 0;color:#89958e;font-size:12px;">
                                ${quantity} item
                            </p>
                        </div>

                        <strong>${formatRupiah(price * quantity)}</strong>
                    </div>
                `;
            }).join("");
        } else {
            productsHTML = "<p>Informasi produk tidak tersedia.</p>";
        }

        orderDetailContent.innerHTML = `
            <div style="padding:15px 0;">
                <p style="color:#89958e;font-size:12px;margin:0 0 6px;">
                    Nomor Pesanan
                </p>

                <strong>${escapeHTML(getOrderId(order))}</strong>
            </div>

            <div style="padding:12px 0;border-top:1px solid #e8eee9;">
                <h4 style="margin:0 0 12px;">Informasi Pembeli</h4>

                <p style="margin:6px 0;">
                    <strong>Nama:</strong>
                    ${escapeHTML(getBuyerName(order))}
                </p>

                <p style="margin:6px 0;">
                    <strong>Tanggal:</strong>
                    ${escapeHTML(formatDate(getOrderDate(order)))}
                </p>

                <p style="margin:6px 0;">
                    <strong>Status:</strong>
                    ${getStatusHTML(status)}
                </p>

                <p style="margin:6px 0;">
                    <strong>Alamat:</strong>
                    ${escapeHTML(
                        order.address ??
                        order.shippingAddress ??
                        order.alamat ??
                        "-"
                    )}
                </p>
            </div>

            <div style="padding:15px 0;border-top:1px solid #e8eee9;">
                <h4 style="margin:0 0 10px;">Produk Dipesan</h4>
                ${productsHTML}
            </div>

            <div style="
                display:flex;
                justify-content:space-between;
                align-items:center;
                padding-top:15px;
            ">
                <strong>Total Pembayaran</strong>
                <strong style="color:#176b45;font-size:17px;">
                    ${formatRupiah(getTotal(order))}
                </strong>
            </div>
        `;

        processOrderButton.style.display =
            status === "waiting" ? "inline-block" : "none";

        orderDetailModal.classList.add("show");
    }

    // =====================================
    // PROSES PESANAN
    // =====================================

    function processOrder(orderId) {
        const orders = getOrders();

        const orderIndex = orders.findIndex(order =>
            String(getOrderId(order)) === String(orderId)
        );

        if (orderIndex === -1) {
            alert("Pesanan tidak ditemukan.");
            return;
        }

        const order = orders[orderIndex];

        if (getOrderStatus(order) !== "waiting") {
            alert("Pesanan ini sudah diproses.");
            return;
        }

        const confirmation = confirm(
            "Apakah kamu yakin ingin mengonfirmasi pesanan ini?"
        );

        if (!confirmation) return;

        // Ubah status pesanan.
        // Gunakan properti status yang sama jika sudah tersedia.
        order.status = "packing";

        saveOrders(orders);

        alert("Pesanan berhasil dikonfirmasi dan masuk ke tahap pengemasan.");

        orderDetailModal.classList.remove("show");

        updateStatistics();
        renderOrders();
    }

    // =====================================
    // EVENT TAB FILTER
    // =====================================

    document.querySelectorAll(".farel-order-tabs button").forEach(button => {

        button.addEventListener("click", () => {

            document.querySelectorAll(".farel-order-tabs button")
                .forEach(tab => tab.classList.remove("active"));

            button.classList.add("active");

            activeFilter = button.dataset.filter;

            renderOrders();

        });

    });

    // =====================================
    // EVENT PENCARIAN DAN SORTING
    // =====================================

    searchOrder.addEventListener("input", renderOrders);
    sortOrder.addEventListener("change", renderOrders);

    // =====================================
    // EVENT TOMBOL DETAIL DAN PROSES
    // =====================================

    orderTableBody.addEventListener("click", event => {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const action = button.dataset.action;
        const orderId = button.dataset.id;

        if (action === "detail") {
            openOrderDetail(orderId);
        }

        if (action === "process") {
            processOrder(orderId);
        }

    });

    // =====================================
    // EVENT MODAL
    // =====================================

    closeOrderDetail.addEventListener("click", () => {
        orderDetailModal.classList.remove("show");
    });

    closeOrderDetailBottom.addEventListener("click", () => {
        orderDetailModal.classList.remove("show");
    });

    processOrderButton.addEventListener("click", () => {
        if (selectedOrderId !== null) {
            processOrder(selectedOrderId);
        }
    });

    orderDetailModal.addEventListener("click", event => {
        if (event.target === orderDetailModal) {
            orderDetailModal.classList.remove("show");
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            orderDetailModal.classList.remove("show");
        }
    });

    // =====================================
    // INISIALISASI
    // =====================================

    updateStatistics();
    renderOrders();

});
