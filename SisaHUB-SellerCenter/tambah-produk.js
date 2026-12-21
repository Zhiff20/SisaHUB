
document.addEventListener("DOMContentLoaded", function () {
    const productForm = document.getElementById("farelProductForm");
    const imageInput = document.getElementById("productImages");
    const imagePreview = document.getElementById("farelImagePreview");

    if (!productForm || !imageInput || !imagePreview) {
        console.error("Elemen form tambah produk tidak ditemukan.");
        return;
    }

    let selectedImages = [];

    // FORMAT RUPIAH
    function formatRupiah(number) {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
        }).format(number);
    }

    // PREVIEW FOTO PRODUK
    imageInput.addEventListener("change", function () {
        const files = Array.from(this.files);

        if (files.length > 5) {
            alert("Maksimal upload 5 foto produk.");
            this.value = "";
            selectedImages = [];
            imagePreview.innerHTML = "";
            return;
        }

        const validFiles = files.filter(file => {
            return ["image/jpeg", "image/png", "image/webp"].includes(file.type);
        });

        if (validFiles.length !== files.length) {
            alert("Format foto harus JPG, PNG, atau WEBP.");
        }

        selectedImages = validFiles;
        imagePreview.innerHTML = "";

        selectedImages.forEach(file => {
            const reader = new FileReader();

            reader.onload = function (event) {
                const img = document.createElement("img");
                img.src = event.target.result;
                img.alt = file.name;
                imagePreview.appendChild(img);
            };

            reader.readAsDataURL(file);
        });
    });

    // AMBIL DATA PRODUK YANG SUDAH TERSIMPAN
    function getProducts() {
        return JSON.parse(localStorage.getItem("sisahubProducts")) || [];
    }

    // SIMPAN PRODUK
    productForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("productName").value.trim();
        const category = document.getElementById("productCategory").value;
        const condition = document.getElementById("productCondition").value;
        const description = document.getElementById("productDescription").value.trim();
        const price = Number(document.getElementById("productPrice").value);
        const unit = document.getElementById("productUnit").value;
        const stock = Number(document.getElementById("productStock").value);
        const weight = Number(document.getElementById("productWeight").value);

        // VALIDASI
        if (!name || !category || !condition || !description || !unit) {
            alert("Mohon lengkapi semua data produk.");
            return;
        }

        if (!Number.isFinite(price) || price <= 0) {
            alert("Harga produk harus lebih dari 0.");
            return;
        }

        if (!Number.isInteger(stock) || stock < 0) {
            alert("Stok harus berupa angka bulat dan tidak boleh negatif.");
            return;
        }

        if (!Number.isFinite(weight) || weight < 0) {
            alert("Berat produk tidak boleh negatif.");
            return;
        }

        // KONVERSI FOTO MENJADI DATA URL
        const imageData = await Promise.all(
            selectedImages.map(file => {
                return new Promise((resolve, reject) => {
                    const reader = new FileReader();

                    reader.onload = () => resolve(reader.result);
                    reader.onerror = () => reject(reader.error);

                    reader.readAsDataURL(file);
                });
            })
        );

        // BUAT DATA PRODUK
        const product = {
            id: "PRD-" + Date.now(),
            name: name,
            category: category,
            condition: condition,
            description: description,
            price: price,
            priceFormatted: formatRupiah(price),
            unit: unit,
            stock: stock,
            weight: weight,
            images: imageData,
            createdAt: new Date().toISOString()
        };

        // SIMPAN KE LOCAL STORAGE
        const products = getProducts();
        products.push(product);

        try {
            localStorage.setItem("sisahubProducts", JSON.stringify(products));

            alert("Produk berhasil ditambahkan!");

            productForm.reset();
            selectedImages = [];
            imagePreview.innerHTML = "";

        } catch (error) {
            console.error("Gagal menyimpan produk:", error);
            alert("Penyimpanan gagal. Ukuran foto mungkin terlalu besar.");
        }
    });
});
