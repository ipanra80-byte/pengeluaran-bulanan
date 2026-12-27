
const gaji = 5000000;

// Mengambil data yang pernah disimpan
let pengeluaran = JSON.parse(
    localStorage.getItem("dataPengeluaran") || "[]"
);

// Format rupiah
function rupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(angka);
}

// Menentukan bulan saat ini
const inputBulan = document.getElementById("bulan");
const inputTanggal = document.getElementById("tanggal");

const sekarang = new Date();

const tahun = sekarang.getFullYear();
const bulanSekarang = String(
    sekarang.getMonth() + 1
).padStart(2, "0");

inputBulan.value = `${tahun}-${bulanSekarang}`;
inputTanggal.value =
    `${tahun}-${bulanSekarang}-${String(sekarang.getDate()).padStart(2, "0")}`;

// Menambah pengeluaran
function tambahPengeluaran() {
    const nama = document.getElementById("nama").value.trim();
    const kategori = document.getElementById("kategori").value;
    const jumlah = Number(document.getElementById("jumlah").value);
    const tanggal = inputTanggal.value;

    if (
        nama === "" ||
        kategori === "" ||
        !Number.isFinite(jumlah) ||
        jumlah <= 0 ||
        tanggal === ""
    ) {
        alert("Mohon isi semua data dengan benar!");
        return;
    }

    pengeluaran.push({
        id: Date.now() + Math.random(),
        nama,
        kategori,
        jumlah,
        tanggal
    });

    simpanData();

    document.getElementById("nama").value = "";
    document.getElementById("kategori").value = "";
    document.getElementById("jumlah").value = "";

    tampilkanData();
}

// Menyimpan data otomatis
function simpanData() {
    localStorage.setItem(
        "dataPengeluaran",
        JSON.stringify(pengeluaran)
    );
}

// Menghapus pengeluaran
function hapusPengeluaran(id) {
    if (!confirm("Hapus pengeluaran ini?")) return;

    pengeluaran = pengeluaran.filter(
        item => item.id !== id
    );

    simpanData();
    tampilkanData();
}

// Menampilkan semua laporan
function tampilkanData() {
    const daftar = document.getElementById("daftar");
    const grafik = document.getElementById("grafik");

    daftar.innerHTML = "";
    grafik.innerHTML = "";

    const bulanDipilih = inputBulan.value;

    const dataBulan = pengeluaran.filter(item =>
        item.tanggal.startsWith(bulanDipilih)
    );

    let total = 0;
    const kategoriTotal = {};

    if (dataBulan.length === 0) {
        const kosong = document.createElement("p");
        kosong.className = "empty";
        kosong.textContent = "Belum ada pengeluaran pada bulan ini.";
        daftar.appendChild(kosong);
    }

    dataBulan.forEach(item => {
        total += item.jumlah;

        kategoriTotal[item.kategori] =
            (kategoriTotal[item.kategori] || 0) + item.jumlah;

        const li = document.createElement("li");

        const detail = document.createElement("div");
        detail.className = "detail";

        const nama = document.createElement("strong");
        nama.textContent = item.nama;

        const info = document.createElement("small");
        info.textContent =
            `${item.kategori} | ${item.tanggal} | ${rupiah(item.jumlah)}`;

        detail.append(nama, info);

        const tombol = document.createElement("button");
        tombol.textContent = "Hapus";
        tombol.className = "hapus";
        tombol.onclick = () => hapusPengeluaran(item.id);

        li.append(detail, tombol);
        daftar.appendChild(li);
    });

    const sisa = gaji - total;
    const persen = (total / gaji) * 100;

    document.getElementById("total").textContent =
        rupiah(total);

    document.getElementById("sisa").textContent =
        rupiah(sisa);

    document.getElementById("sisa").style.color =
        sisa < 0 ? "#e74c3c" : "#16a085";

    document.getElementById("bar").style.width =
        Math.min(persen, 100) + "%";

    document.getElementById("persen").textContent =
        persen.toFixed(1) + "% dari gaji digunakan";

    // Membuat grafik berdasarkan kategori
    const kategoriList = Object.entries(kategoriTotal);

    if (kategoriList.length === 0) {
        const kosong = document.createElement("p");
        kosong.className = "empty";
        kosong.textContent = "Belum ada data untuk grafik.";
        grafik.appendChild(kosong);
    }

    kategoriList.forEach(([nama, nilai]) => {
        const item = document.createElement("div");
        item.className = "chart-item";

        const label = document.createElement("div");
        label.className = "chart-label";

        const namaKategori = document.createElement("span");
        namaKategori.textContent = nama;

        const nilaiKategori = document.createElement("strong");
        nilaiKategori.textContent = rupiah(nilai);

        label.append(namaKategori, nilaiKategori);

        const track = document.createElement("div");
        track.className = "chart-track";

        const fill = document.createElement("div");
        fill.className = "chart-fill";

        fill.style.width =
            Math.min((nilai / (total || 1)) * 100, 100) + "%";

        track.appendChild(fill);
        item.append(label, track);
        grafik.appendChild(item);
    });
}

// Menjalankan website
tampilkanData();
