"use strict";

const $ = (id) => document.getElementById(id);
const ids = ["harga-emas", "penghasilan", "tabungan", "emas-gram", "kas", "stok", "piutang", "utang"];
let wasm = null;
let hasilTerakhir = null;

if (window.Telegram && window.Telegram.WebApp) {
  window.Telegram.WebApp.ready();
  window.Telegram.WebApp.expand();
}

function angka(id) {
  const nilai = Number.parseFloat($(id).value);
  return Number.isFinite(nilai) && nilai > 0 ? nilai : 0;
}

function rupiah(nilai) {
  return "Rp" + Math.round(nilai).toLocaleString("id-ID");
}

function aturStatus(id, wajib) {
  const el = $(id);
  el.textContent = wajib ? "Mencapai nisab" : "Belum mencapai nisab";
  el.className = "status " + (wajib ? "wajib" : "belum");
}

function teksHasil() {
  if (!hasilTerakhir) return "Kalkulator Zakat";
  const h = hasilTerakhir;
  return [
    "Hasil Kalkulator Zakat",
    "Harga emas contoh/isian: " + rupiah(h.hargaEmas) + "/gram",
    "Nisab tahunan: " + rupiah(h.nisabTahunan),
    "Nisab penghasilan bulanan: " + rupiah(h.nisabBulanan),
    "Zakat penghasilan per bulan: " + rupiah(h.penghasilan),
    "Zakat tabungan: " + rupiah(h.tabungan),
    "Zakat emas: " + rupiah(h.emas),
    "Zakat perdagangan: " + rupiah(h.perdagangan),
    "Total zakat penghasilan per bulan: " + rupiah(h.totalBulanan),
    "Total zakat harta per tahun: " + rupiah(h.totalTahunan),
    "Nisab 85 gram emas, kadar 2,5%."
  ].join("\n");
}

function perbaruiTautanBagikan() {
  const teks = teksHasil();
  $("bagikan-wa").href = "https://wa.me/?text=" + encodeURIComponent(teks);
  $("bagikan-telegram").href =
    "https://t.me/share/url?url=" + encodeURIComponent(window.location.href) +
    "&text=" + encodeURIComponent(teks);
}

function hitung() {
  if (!wasm) return;
  const hargaEmas = angka("harga-emas");
  const penghasilan = angka("penghasilan");
  const tabungan = angka("tabungan");
  const emasGram = angka("emas-gram");
  const kas = angka("kas");
  const stok = angka("stok");
  const piutang = angka("piutang");
  const utang = angka("utang");

  const nisabTahunan = wasm.nisab_tahunan(hargaEmas);
  const nisabBulanan = wasm.nisab_bulanan(hargaEmas);
  const hartaDagang = wasm.harta_perdagangan_bersih(kas, stok, piutang, utang);
  const zakatPenghasilan = wasm.zakat_penghasilan(penghasilan, hargaEmas);
  const zakatTabungan = wasm.zakat_tabungan(tabungan, hargaEmas);
  const zakatEmas = wasm.zakat_emas(emasGram, hargaEmas);
  const zakatPerdagangan = wasm.zakat_perdagangan(kas, stok, piutang, utang, hargaEmas);
  const totalBulanan = zakatPenghasilan;
  const totalTahunan = zakatTabungan + zakatEmas + zakatPerdagangan;

  $("nisab-tahunan").textContent = rupiah(nisabTahunan);
  $("nisab-bulanan").textContent = rupiah(nisabBulanan);
  $("harta-dagang").textContent = rupiah(hartaDagang);
  $("hasil-penghasilan").textContent = rupiah(zakatPenghasilan);
  $("hasil-tabungan").textContent = rupiah(zakatTabungan);
  $("hasil-emas").textContent = rupiah(zakatEmas);
  $("hasil-perdagangan").textContent = rupiah(zakatPerdagangan);
  $("total-bulanan").textContent = rupiah(totalBulanan);
  $("total-tahunan").textContent = rupiah(totalTahunan);

  aturStatus("status-penghasilan", zakatPenghasilan > 0);
  aturStatus("status-tabungan", zakatTabungan > 0);
  aturStatus("status-emas", zakatEmas > 0);
  aturStatus("status-perdagangan", zakatPerdagangan > 0);

  hasilTerakhir = {
    hargaEmas,
    nisabTahunan,
    nisabBulanan,
    penghasilan: zakatPenghasilan,
    tabungan: zakatTabungan,
    emas: zakatEmas,
    perdagangan: zakatPerdagangan,
    totalBulanan,
    totalTahunan
  };
  perbaruiTautanBagikan();
}

async function muatWasm() {
  try {
    if (!window.ZAKAT_WASM_BASE64) throw new Error("Modul WebAssembly tidak ditemukan");
    const biner = atob(window.ZAKAT_WASM_BASE64);
    const bytes = new Uint8Array(biner.length);
    for (let i = 0; i < biner.length; i++) bytes[i] = biner.charCodeAt(i);
    const hasil = await WebAssembly.instantiate(bytes, {});
    wasm = hasil.instance.exports;
    hitung();
  } catch (error) {
    $("total-bulanan").textContent = "Gagal memuat mesin hitung";
    $("total-tahunan").textContent = "—";
    $("pesan").textContent = "WebAssembly tidak dapat dijalankan di browser ini.";
    console.error(error);
  }
}

ids.forEach((id) => $(id).addEventListener("input", () => {
  $("contoh-badge").textContent = "Isian Anda — diproses di perangkat ini";
  hitung();
}));

$("kosongkan").addEventListener("click", () => {
  ids.forEach((id) => { $(id).value = id === "harga-emas" ? "1500000" : "0"; });
  $("contoh-badge").textContent = "Contoh dikosongkan — isi angka Anda";
  $("pesan").textContent = "Isian contoh sudah dikosongkan.";
  hitung();
});

$("salin").addEventListener("click", async () => {
  const teks = teksHasil();
  try {
    await navigator.clipboard.writeText(teks);
    $("pesan").textContent = "Hasil berhasil disalin.";
  } catch (_) {
    const area = document.createElement("textarea");
    area.value = teks;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    $("pesan").textContent = "Hasil berhasil disalin.";
  }
});

muatWasm();
