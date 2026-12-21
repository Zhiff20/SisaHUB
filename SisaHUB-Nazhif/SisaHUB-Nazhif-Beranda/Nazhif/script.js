/* SisaHUB - interaksi halaman */
document.addEventListener("DOMContentLoaded", () => {
    const rupiah = angka => "Rp " + Math.round(angka).toLocaleString("id-ID");
    const clean = teks => (teks || "").toLowerCase().trim();
    const CART_KEY = "sisahubCart";

    // Bersihkan data contoh dari versi sebelumnya satu kali agar keranjang benar-benar mulai kosong.
    if (!localStorage.getItem("sisahubCartInitializedV2")) {
        localStorage.removeItem(CART_KEY);
        localStorage.setItem("sisahubCartInitializedV2", "yes");
    }

    const getCart = () => {
        try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); }
        catch { return []; }
    };
    const saveCart = data => localStorage.setItem(CART_KEY, JSON.stringify(data));

    // Badge jumlah barang pada ikon keranjang di seluruh halaman.
    const updateCartBadge = () => {
        const jumlah = getCart().reduce((sum, item) => sum + Number(item.qty || 0), 0);
        document.querySelectorAll('.header-icons a[href$="keranjang.html"]').forEach(link => {
            let badge = link.querySelector(".cart-count");
            if (!badge) {
                badge = document.createElement("span");
                badge.className = "cart-count";
                link.appendChild(badge);
            }
            badge.textContent = jumlah > 99 ? "99+" : jumlah;
            badge.hidden = jumlah === 0;
            link.setAttribute("aria-label", `Keranjang, ${jumlah} barang`);
        });
    };

    // Pencarian produk.
    document.querySelectorAll(".search-box input").forEach(input => {
        input.addEventListener("input", () => {
            const kata = clean(input.value);
            document.querySelectorAll(".product-card").forEach(card => {
                card.hidden = !clean(card.innerText).includes(kata);
            });
        });
        input.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                event.preventDefault();
                document.querySelector(".grid")?.scrollIntoView({ behavior: "smooth" });
            }
        });
    });

    document.querySelectorAll(".chips a").forEach(chip => {
        chip.addEventListener("click", event => {
            event.preventDefault();
            const input = document.querySelector(".search-box input");
            if (input) {
                input.value = chip.textContent.trim();
                input.dispatchEvent(new Event("input", { bubbles: true }));
                document.querySelector(".grid")?.scrollIntoView({ behavior: "smooth" });
            }
        });
    });

    // Tambahkan produk yang dipilih dari beranda atau marketplace.
    document.querySelectorAll(".product-card .btn").forEach(tombol => {
        tombol.addEventListener("click", event => {
            event.preventDefault();
            const card = tombol.closest(".product-card");
            if (!card) return;
            const nama = card.querySelector("h3")?.textContent.trim() || "Produk";
            const priceText = card.querySelector(".price")?.textContent || "";
            const harga = Number(priceText.replace(/[^\d]/g, ""));
            const unit = priceText.replace(/^[\s\S]*?\/\s*/, "").trim();
            const meta = card.querySelector(".meta")?.textContent.trim() || "Penjual SisaHUB";
            const gambar = card.querySelector("img")?.getAttribute("src") || "../assets/logo.png";
            const daftar = getCart();
            const item = daftar.find(x => x.nama === nama);
            if (item) item.qty += 1;
            else daftar.push({ nama, harga, unit, meta, gambar, qty: 1 });
            saveCart(daftar);
            updateCartBadge();
            tombol.textContent = "✓ Ditambahkan";
            setTimeout(() => tombol.textContent = "+ Keranjang", 1200);
        });
    });

    // Filter marketplace.
    const market = document.querySelector(".market");
    if (market) {
        const form = market.querySelector("form");
        const cards = [...market.querySelectorAll(".product-card")];
        const kategoriInputs = [...form.querySelectorAll("h4:nth-of-type(1) ~ label input")].slice(0, 8);
        const lokasiInputs = [...form.querySelectorAll("h4:nth-of-type(2) ~ label input")].slice(0, 5);
        const angkaInputs = [...form.querySelectorAll('input[type="number"]')];
        const urut = form.querySelector("select");
        const apply = form.querySelector('button[type="button"]');
        const terapkan = () => {
            const kategoriAktif = kategoriInputs.filter(x => x.checked).map(x => clean(x.parentElement.textContent));
            const lokasiAktif = lokasiInputs.filter(x => x.checked).map(x => clean(x.parentElement.textContent));
            const min = Number(angkaInputs[0]?.value || 0);
            const max = Number(angkaInputs[1]?.value || Infinity);
            cards.forEach(card => {
                const teks = clean(card.innerText);
                const harga = Number((card.querySelector(".price")?.textContent || "").replace(/[^\d]/g, ""));
                const nama = clean(card.querySelector("h3")?.textContent);
                const cocokKategori = !kategoriAktif.length || kategoriAktif.some(k =>
                    (k.includes("kain") && /kain|tekstil/.test(nama)) ||
                    (k.includes("kayu") && /kayu|papan/.test(nama)) ||
                    (k.includes("logam") && /logam|besi|plat/.test(nama)) ||
                    (k.includes("plastik") && /plastik|kemasan/.test(nama)) ||
                    (k.includes("kertas") && /kardus|kertas/.test(nama)) ||
                    (k.includes("kaleng") && /kaleng|aksesor/.test(nama)) ||
                    (k.includes("bangunan") && /bangunan/.test(nama)) || k.includes("lainnya"));
                const cocokLokasi = !lokasiAktif.length || lokasiAktif.some(l => teks.includes(l.replace("kota ", "").replace("kab. ", "")));
                card.dataset.harga = harga;
                card.hidden = !(cocokKategori && cocokLokasi && harga >= min && harga <= max);
            });
            const visible = cards.filter(c => !c.hidden);
            if (urut?.value === "Harga terendah") visible.sort((a,b) => Number(a.dataset.harga)-Number(b.dataset.harga));
            if (urut?.value === "Harga tertinggi") visible.sort((a,b) => Number(b.dataset.harga)-Number(a.dataset.harga));
            visible.forEach(card => market.querySelector(".grid").appendChild(card));
        };
        apply?.addEventListener("click", terapkan);
        urut?.addEventListener("change", terapkan);
        form?.addEventListener("reset", () => setTimeout(() => cards.forEach(c => c.hidden = false), 0));
    }

    // Render keranjang dari produk yang benar-benar ditambahkan pengguna.
    const cartPage = document.querySelector(".cartpage");
    if (cartPage) {
        const itemsWrap = document.querySelector("#cart-items");
        const itemsHeading = cartPage.querySelector("section .section-title");
        const selectAll = cartPage.querySelector(".bar input[type=checkbox]");
        const deleteSelected = cartPage.querySelector(".bar button");
        const summary = document.querySelector("#summary-items");
        const payButton = cartPage.querySelector("#bayar");
        let selected = new Set();

        const renderCart = () => {
            const daftar = getCart();
            if (itemsHeading) itemsHeading.textContent = `Keranjang (${daftar.length} barang)`;
            if (selectAll) selectAll.checked = daftar.length > 0 && daftar.every((_, i) => selected.has(i));

            if (!daftar.length) {
                itemsWrap.innerHTML = `<div class="cart-empty">
                    <img src="../assets/cart.svg" alt="Keranjang"></a>
                    <h3>Keranjang masih kosong</h3>
                    <p>Yuk, temukan material sisa produksi yang kamu butuhkan.</p>
                    <a href="marketplace.html" class="btn">Mulai Belanja</a>
                </div>`;
            } else {
                itemsWrap.innerHTML = daftar.map((item, i) => `
                    <article class="card item" data-index="${i}">
                        <input type="checkbox" aria-label="Pilih ${item.nama}" ${selected.has(i) ? "checked" : ""}>
                        <img src="${item.gambar}" alt="${item.nama}">
                        <div class="detail">
                            <h3>${item.nama}</h3>
                            <p>${item.meta || "Penjual SisaHUB"}</p>
                            <b>${rupiah(item.harga)}${item.unit ? " / " + item.unit : ""}</b>
                            <div class="qty">
                                <button type="button" data-action="minus">−</button>
                                <span>${item.qty}</span>
                                <button type="button" data-action="plus">+</button>
                                <button type="button" data-action="remove">Hapus</button>
                            </div>
                        </div>
                    </article>`).join("");
            }

            const terpilih = daftar.filter((_, i) => selected.has(i));
            const total = terpilih.reduce((sum, item) => sum + item.harga * item.qty, 0);
            if (summary) {
                summary.innerHTML = "";
                if (!terpilih.length) {
                    const empty = document.createElement("p");
                    empty.className = "summary-empty";
                    empty.textContent = "Belum ada produk yang dipilih.";
                    summary.appendChild(empty);
                } else {
                    terpilih.forEach(item => {
                        const line = document.createElement("div");
                        line.className = "line";
                        const name = document.createElement("span");
                        name.textContent = `${item.nama} ×${item.qty}`;
                        const price = document.createElement("span");
                        price.textContent = rupiah(item.harga * item.qty);
                        line.append(name, price);
                        summary.appendChild(line);
                    });
                }
                const totalLine = document.createElement("div");
                totalLine.className = "line total";
                const label = document.createElement("span");
                label.textContent = `Total (${terpilih.length} barang)`;
                const value = document.createElement("span");
                value.textContent = rupiah(total);
                totalLine.append(label, value);
                summary.appendChild(totalLine);
            }
            if (payButton) payButton.dataset.total = total;
            updateCartBadge();
        };

        selectAll?.addEventListener("change", () => {
            selected = new Set(selectAll.checked ? getCart().map((_, i) => i) : []);
            renderCart();
        });
        deleteSelected?.addEventListener("click", () => {
            const daftar = getCart().filter((_, i) => !selected.has(i));
            saveCart(daftar);
            selected = new Set();
            renderCart();
        });
        itemsWrap?.addEventListener("change", event => {
            if (!event.target.matches('input[type="checkbox"]')) return;
            const index = Number(event.target.closest(".item")?.dataset.index);
            if (event.target.checked) selected.add(index);
            else selected.delete(index);
            renderCart();
        });
        itemsWrap?.addEventListener("click", event => {
            const button = event.target.closest("button[data-action]");
            if (!button) return;
            const index = Number(button.closest(".item").dataset.index);
            const daftar = getCart();
            if (!daftar[index]) return;
            if (button.dataset.action === "plus") daftar[index].qty += 1;
            if (button.dataset.action === "minus") daftar[index].qty = Math.max(1, daftar[index].qty - 1);
            if (button.dataset.action === "remove") {
                daftar.splice(index, 1);
                selected = new Set();
            }
            saveCart(daftar);
            renderCart();
        });

        payButton?.addEventListener("click", event => {
            const daftar = getCart();
            if (!daftar.length || !daftar.some((_, i) => selected.has(i))) {
                event.preventDefault();
                alert("Pilih minimal satu barang untuk melanjutkan.");
                return;
            }
            const nama = cartPage.querySelector('input[aria-label="Nama penerima"]')?.value.trim();
            const telepon = cartPage.querySelector('input[aria-label="Nomor telepon"]')?.value.trim();
            if (!nama || !telepon) {
                event.preventDefault();
                alert("Lengkapi nama dan nomor telepon penerima terlebih dahulu.");
                return;
            }
            const metode = cartPage.querySelector('input[name="bayar"]:checked')?.value || "-";
            alert(`Pesanan siap diproses.\nMetode pembayaran: ${metode}\nTotal: ${rupiah(Number(payButton.dataset.total || 0))}`);
        });
        // Awal halaman: semua item dari daftar tersimpan otomatis terpilih.
        selected = new Set(getCart().map((_, i) => i));
        renderCart();
    } else {
        updateCartBadge();
    }

    document.querySelectorAll('a.btn.orange, a.see-all').forEach(link => {
        if (link.getAttribute("href") === "#") link.href = "#";
    });
});
