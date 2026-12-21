
// =========================================
// SISAHUB - SISTEM MODE TAMPILAN
// =========================================

const KEY_TEMA = "temaSisaHUB";

// Ambil tema tersimpan, default Light Mode
function ambilTema() {
    return localStorage.getItem(KEY_TEMA) || "light";
}

// Terapkan tema ke seluruh halaman
function terapkanTema(tema) {
    document.documentElement.setAttribute("data-theme", tema);
    localStorage.setItem(KEY_TEMA, tema);

    // Perbarui status tombol pilihan tema
    document.querySelectorAll("[data-theme-option]").forEach(tombol => {
        const aktif = tombol.dataset.themeOption === tema;

        tombol.classList.toggle("active", aktif);
        tombol.setAttribute("aria-pressed", String(aktif));
    });
}

// Terapkan tema saat halaman dibuka
terapkanTema(ambilTema());

// Event pilihan Light dan Dark Mode
document.querySelectorAll("[data-theme-option]").forEach(tombol => {
    tombol.addEventListener("click", () => {
        const temaDipilih = tombol.dataset.themeOption;
        terapkanTema(temaDipilih);
    });
});
