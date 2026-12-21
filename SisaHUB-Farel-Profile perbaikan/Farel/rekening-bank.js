// =========================================
// SISAHUB - SISTEM REKENING BANK
// =========================================

// Folder penyimpanan logo bank
const folderLogo = "../../SisaHUB-Farel-Profile perbaikan/assets/";

// Daftar bank yang tersedia
const daftarBank = [
    { nama: "BANK CENTRAL ASIA", singkatan: "BCA", logo: "bca.png" },
    { nama: "BANK MANDIRI", singkatan: "MANDIRI", logo: "mandiri.jpg" },
    { nama: "BANK RAKYAT INDONESIA", singkatan: "BRI", logo: "bri.webp" },
    { nama: "BANK NEGARA INDONESIA", singkatan: "BNI", logo: "bni.webp" },
    { nama: "BANK SYARIAH INDONESIA", singkatan: "BSI", logo: "bsi.webp" }
];
// Elemen HTML
const tombolTambah = document.getElementById("tambahRekening");
const modal = document.getElementById("modalRekening");
const tombolTutup = document.getElementById("tutupModal");

const inputBank = document.getElementById("pilihBank");
const dropdownBank = document.getElementById("dropdownBank");
const inputCariBank = document.getElementById("cariBank");
const opsiBank = document.getElementById("opsiBank");

const formRekening = document.getElementById("formRekening");
const inputNomor = document.getElementById("nomorRekening");
const tombolCek = document.getElementById("cekNamaPemilik");

const hasilPemilik = document.getElementById("hasilPemilik");
const namaPemilik = document.getElementById("namaPemilik");

const tombolSimpan = document.getElementById("simpanRekening");
const daftarRekeningHTML = document.getElementById("daftarRekening");

// Data rekening awal
const rekeningAwal = [
    {
        id: 1,
        namaBank: "PT. BANK CENTRAL ASIA",
        singkatan: "BCA",
        nomorRekening: "7788",
        namaPemilik: "FAREL EFENDI",
        logo: "bca.png"
    }
];

// Ambil data dari localStorage
let rekeningTersimpan = JSON.parse(
    localStorage.getItem("rekeningSisaHUB")
);

// Jika belum pernah ada data, gunakan rekening BCA contoh
if (!Array.isArray(rekeningTersimpan)) {
    rekeningTersimpan = rekeningAwal;
    simpanKeLocalStorage();
}

// Bank yang sedang dipilih
let bankTerpilih = null;
let pemilikTerverifikasi = false;


// =========================================
// SIMPAN DATA
// =========================================

function simpanKeLocalStorage() {
    localStorage.setItem(
        "rekeningSisaHUB",
        JSON.stringify(rekeningTersimpan)
    );
}


// =========================================
// TAMPILKAN DAFTAR BANK
// =========================================

function tampilkanPilihanBank(keyword = "") {
    const hasil = daftarBank.filter(bank =>
        bank.nama.toLowerCase().includes(keyword.toLowerCase()) ||
        bank.singkatan.toLowerCase().includes(keyword.toLowerCase())
    );

    opsiBank.innerHTML = "";

    if (hasil.length === 0) {
        opsiBank.innerHTML = `
            <div class="farel-bank-empty">
                Bank tidak ditemukan.
            </div>
        `;
        return;
    }

    hasil.forEach(bank => {
        const pilihan = document.createElement("div");

        pilihan.className = "farel-bank-option";
        pilihan.textContent = bank.nama;

        pilihan.addEventListener("click", () => {
            pilihBank(bank);
        });

        opsiBank.appendChild(pilihan);
    });
}


// =========================================
// PILIH BANK
// =========================================

function pilihBank(bank) {
    bankTerpilih = bank;

    inputBank.value = bank.nama;
    dropdownBank.classList.remove("active");

    formRekening.hidden = false;

    // Reset form setiap mengganti bank
    inputNomor.value = "";
    hasilPemilik.hidden = true;
    namaPemilik.textContent = "";

    pemilikTerverifikasi = false;

    tombolCek.disabled = true;
    tombolSimpan.disabled = true;
}


// =========================================
// BUKA MODAL
// =========================================

tombolTambah.addEventListener("click", () => {
    modal.classList.add("active");
});


// =========================================
// TUTUP MODAL
// =========================================

function tutupModal() {
    modal.classList.remove("active");
    resetForm();
}

tombolTutup.addEventListener("click", tutupModal);

modal.addEventListener("click", event => {
    if (event.target === modal) {
        tutupModal();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        tutupModal();
    }
});


// =========================================
// DROPDOWN BANK
// =========================================

inputBank.addEventListener("click", () => {
    dropdownBank.classList.toggle("active");

    if (dropdownBank.classList.contains("active")) {
        inputCariBank.value = "";
        tampilkanPilihanBank();
        inputCariBank.focus();
    }
});

inputCariBank.addEventListener("input", () => {
    tampilkanPilihanBank(inputCariBank.value);
});

// Klik di luar dropdown untuk menutup
document.addEventListener("click", event => {
    if (!event.target.closest(".farel-bank-select")) {
        dropdownBank.classList.remove("active");
    }
});


// =========================================
// INPUT NOMOR REKENING
// =========================================

inputNomor.addEventListener("input", () => {
    // Hanya menerima angka
    inputNomor.value = inputNomor.value.replace(/\D/g, "");

    // Reset hasil verifikasi jika nomor berubah
    pemilikTerverifikasi = false;
    hasilPemilik.hidden = true;
    namaPemilik.textContent = "";

    tombolCek.disabled = inputNomor.value.length < 8;
    tombolSimpan.disabled = true;
});


// =========================================
// CEK NAMA PEMILIK (SIMULASI)
// =========================================

tombolCek.addEventListener("click", () => {
    const nomor = inputNomor.value.trim();

    if (!bankTerpilih) {
        alert("Silakan pilih bank terlebih dahulu.");
        return;
    }

    if (nomor.length < 8) {
        alert("Nomor rekening minimal 8 angka.");
        return;
    }

    // Cegah nomor rekening yang sama pada bank yang sama
    const sudahAda = rekeningTersimpan.some(rekening =>
        rekening.singkatan === bankTerpilih.singkatan &&
        rekening.nomorRekening === nomor
    );

    if (sudahAda) {
        alert("Rekening tersebut sudah terdaftar.");
        return;
    }

    // SIMULASI pengecekan nama pemilik
    namaPemilik.textContent = "Orang Have";

    hasilPemilik.hidden = false;
    pemilikTerverifikasi = true;

    tombolSimpan.disabled = false;
});


// =========================================
// TAMBAH REKENING
// =========================================

tombolSimpan.addEventListener("click", () => {
    if (!bankTerpilih || !pemilikTerverifikasi) {
        return;
    }

    const nomor = inputNomor.value.trim();

    const rekeningBaru = {
        id: Date.now(),
        namaBank: bankTerpilih.nama,
        singkatan: bankTerpilih.singkatan,
        nomorRekening: nomor,
        namaPemilik: namaPemilik.textContent,
        logo: bankTerpilih.logo
    };

    rekeningTersimpan.push(rekeningBaru);

    simpanKeLocalStorage();
    tampilkanRekening();

    tutupModal();
});


// =========================================
// TAMPILKAN REKENING TERSIMPAN
// =========================================

function tampilkanRekening() {
    daftarRekeningHTML.innerHTML = "";

    rekeningTersimpan.forEach(rekening => {
        const nomor = rekening.nomorRekening;
        const nomorTampil = "••••••••" + nomor.slice(-4);

        const item = document.createElement("div");
        item.className = "farel-bank-item";

        const logo = document.createElement("div");
        logo.className = "farel-bank-logo";

        const gambar = document.createElement("img");
        gambar.src = folderLogo + rekening.logo;
        gambar.alt = "Logo " + rekening.singkatan;

        logo.appendChild(gambar);

        const info = document.createElement("div");
        info.className = "farel-bank-info";

        const namaBank = document.createElement("h3");
        namaBank.textContent = rekening.namaBank;

        const nomorBank = document.createElement("p");
        nomorBank.className = "farel-bank-number";
        nomorBank.textContent = nomorTampil;

        const pemilik = document.createElement("p");
        pemilik.className = "farel-bank-owner";
        pemilik.textContent = rekening.namaPemilik;

        info.append(namaBank, nomorBank, pemilik);

        const tombolHapus = document.createElement("button");
        tombolHapus.type = "button";
        tombolHapus.className = "farel-delete-bank";
        tombolHapus.textContent = "Hapus";

        tombolHapus.addEventListener("click", () => {
            hapusRekening(rekening.id);
        });

        item.append(logo, info, tombolHapus);
        daftarRekeningHTML.appendChild(item);

        // Jika file logo belum tersedia, tampilkan singkatan bank
        gambar.onerror = () => {
            gambar.remove();
            logo.textContent = rekening.singkatan;
            logo.style.color = "#176B45";
            logo.style.fontWeight = "700";
            logo.style.fontSize = "14px";
        };
    });
}


// =========================================
// HAPUS REKENING
// =========================================

function hapusRekening(id) {
    const konfirmasi = confirm(
        "Apakah kamu yakin ingin menghapus rekening ini?"
    );

    if (!konfirmasi) return;

    rekeningTersimpan = rekeningTersimpan.filter(
        rekening => rekening.id !== id
    );

    simpanKeLocalStorage();
    tampilkanRekening();
}


// =========================================
// RESET FORM
// =========================================

function resetForm() {
    bankTerpilih = null;
    pemilikTerverifikasi = false;

    inputBank.value = "";
    inputCariBank.value = "";
    inputNomor.value = "";

    formRekening.hidden = true;
    dropdownBank.classList.remove("active");

    hasilPemilik.hidden = true;
    namaPemilik.textContent = "";

    tombolCek.disabled = true;
    tombolSimpan.disabled = true;
}


// =========================================
// TAMPILKAN DATA SAAT HALAMAN DIBUKA
// =========================================

tampilkanRekening();
tampilkanPilihanBank();
resetForm();