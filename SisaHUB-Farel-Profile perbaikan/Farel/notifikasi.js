
// =========================================
// SISAHUB - PENGATURAN NOTIFIKASI
// =========================================

const semuaToggle = document.querySelectorAll(
    ".farel-toggle input[data-notifikasi]"
);

const KEY_NOTIFIKASI = "pengaturanNotifikasiSisaHUB";

// Ambil pengaturan yang tersimpan
let pengaturan = JSON.parse(
    localStorage.getItem(KEY_NOTIFIKASI) || "{}"
);

// Terapkan pengaturan ke setiap toggle
semuaToggle.forEach(toggle => {
    const nama = toggle.dataset.notifikasi;

    // Jika belum pernah disimpan, gunakan status default HTML
    if (typeof pengaturan[nama] === "boolean") {
        toggle.checked = pengaturan[nama];
    } else {
        pengaturan[nama] = toggle.checked;
    }

    // Simpan otomatis ketika toggle berubah
    toggle.addEventListener("change", () => {
        pengaturan[nama] = toggle.checked;

        localStorage.setItem(
            KEY_NOTIFIKASI,
            JSON.stringify(pengaturan)
        );
    });
});

// =========================================
// TUTUP BANNER INFORMASI
// =========================================

const banner = document.getElementById("bannerInformasi");
const tombolTutup = document.getElementById("tutupBanner");

if (tombolTutup && banner) {
    tombolTutup.addEventListener("click", () => {
        banner.style.display = "none";
    });
}
