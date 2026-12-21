
// =========================================
// SISAHUB - SISTEM KEAMANAN AKUN
// =========================================

const daftarPerangkat = document.querySelectorAll(
    ".farel-device-item"
);

const tombolKeluar = document.querySelectorAll(
    ".farel-device-logout"
);

const tombolKeluarSemua = document.getElementById(
    "keluarSemuaPerangkat"
);

// =========================================
// KELUARKAN SATU PERANGKAT
// =========================================

tombolKeluar.forEach(tombol => {
    tombol.addEventListener("click", () => {

        const namaPerangkat = tombol.dataset.device;

        const konfirmasi = confirm(
            `Apakah kamu yakin ingin mengeluarkan perangkat ${namaPerangkat}?`
        );

        if (!konfirmasi) return;

        const itemPerangkat = tombol.closest(
            ".farel-device-item"
        );

        itemPerangkat.remove();

        periksaDaftarPerangkat();

        alert(
            `Perangkat ${namaPerangkat} berhasil dikeluarkan.`
        );
    });
});

// =========================================
// KELUARKAN SEMUA PERANGKAT LAIN
// =========================================

if (tombolKeluarSemua) {

    tombolKeluarSemua.addEventListener("click", () => {

        const konfirmasi = confirm(
            "Apakah kamu yakin ingin mengeluarkan semua perangkat lain dari akun SisaHUB?"
        );

        if (!konfirmasi) return;

        const semuaPerangkat = document.querySelectorAll(
            ".farel-device-item"
        );

        semuaPerangkat.forEach(perangkat => {

            // Jangan keluarkan perangkat yang sedang digunakan
            if (!perangkat.querySelector(".farel-device-active")) {
                perangkat.remove();
            }

        });

        periksaDaftarPerangkat();

        alert(
            "Semua perangkat lain berhasil dikeluarkan."
        );
    });

}

// =========================================
// PERIKSA DAFTAR PERANGKAT
// =========================================

function periksaDaftarPerangkat() {

    const perangkatLain = document.querySelectorAll(
        ".farel-device-logout"
    );

    if (tombolKeluarSemua) {
        tombolKeluarSemua.disabled =
            perangkatLain.length === 0;
    }

}
