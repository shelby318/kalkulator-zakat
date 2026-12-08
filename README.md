# Kalkulator Zakat

Kalkulator zakat berbasis web dan Telegram Mini App untuk menghitung:

- zakat penghasilan;
- zakat tabungan;
- zakat emas;
- zakat perdagangan.

Nisab yang dipakai setara **85 gram emas** dan kadar zakat **2,5%**.
Harga emas dapat diubah pengguna. Data awal adalah contoh fiktif dan seluruh
perhitungan diproses di perangkat pengguna.

## Rust dan WebAssembly

Inti perhitungan ditulis dalam Rust di `src/lib.rs`, diuji dengan unit test,
lalu dikompilasi ke `wasm32-unknown-unknown`. Hasil `zakat_core.wasm` juga
dikodekan sebagai Base64 di `zakat-wasm.js` agar situs statis tetap mudah
dipublikasikan dan dapat dibuka sebagai Telegram Mini App.

## Membangun ulang

Prasyarat: Rust stable dan target `wasm32-unknown-unknown`.

```bash
rustup target add wasm32-unknown-unknown
./build.sh
```

## Catatan

Alat ini adalah alat bantu hitung sederhana, bukan fatwa. Pengguna tetap perlu
memperhatikan syarat haul, jenis harta, utang, dan ketentuan zakat yang diikuti.
