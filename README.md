# Animasi Montir — Montir Penolak Order Mahal

Animasi vertikal 51,0 detik, 10 shot, 131 kata, 30 FPS (1530 frame), 1080×1920 (9:16).

Cerita: montir menolak semua pelanggan yang bayar paling mahal, tapi antreannya
paling panjang. Koordinator pangkalan sampai marah. Ternyata montir itu tidak
pernah mengecek mesin dulu — yang dia cek pertama, remnya. Kalau remnya sehat
dia tolak, kalau remnya blong dia terima, walau yang punya tidak punya uang.
Soalnya motor yang remnya blong bisa membunuh orang di jalan.

> **Koreksi hitung kata:** naskah yang dipakai persis seperti yang ditulis
> (10 shot di `script.txt`) berjumlah **131 kata**, bukan 141 — hitung
> programatis: 13+15+16+10+15+6+13+16+13+14 = 131. Kalimat tidak diubah;
> pace akhirnya 2,57 kata/detik (rentang workflow 2,0–2,6).

## File

- `script.txt` — naskah 10 shot dengan penanda `[shot]`
- `timing.ts` — WORDS (131 kata, 0,2–50,66 dtk), SHOT_START, SHOT_REAL,
  END_REAL 51,0, dibuat programatis dari `script.txt`
- `src/Montir.tsx` — komposisi 2D murni (div/CSS, tanpa Three.js): 10 shot,
  kostum kit kampung (montir topi oranye + overall hijau lumut + kumis,
  koordinator kemeja biru, pelanggan baju biru + kacamata, Rudi topi kuning +
  rompi ungu), papan harga per shot, prop hero (motor baru, cakram rem,
  antrean motor), caption 1 kata per tampilan di ~70% tinggi frame
- `src/Root.tsx` — Composition `Montir`, 1530 frame, 30 FPS, 1080×1920
- `src/index.ts` — entry Remotion
- `package.json` + `package-lock.json` — Remotion 4.0.549, React 18.3.1
- `remotion.config.ts`, `tsconfig.json`, `.gitignore`
- `.github/workflows/render.yml` — render di GitHub Actions

## Gaya (ikut WORKFLOW_REFERENSI_19.md)

Gaya A (dissolve/long-take): shot 2,7–6,1 detik, push-in default di tiap shot,
kamera bergerak terus (scale 1,00 → 1,07 per shot), caption 1 kata putih tebal
outline hitam — kata aktif kuning, suara target −14 LUFS, warna hero biru
bengkel + oranye montir.

## Render lokal

```sh
npm install
npx remotion render Montir out/animasi-montir.mp4 --frames=0-1529
```

Tes cepat (30 frame pertama):

```sh
npm run render:test
```

## Render di GitHub Actions

Dorong repo ke GitHub; workflow `.github/workflows/render.yml` jalan otomatis
saat push ke `main` (juga bisa `workflow_dispatch`). Hasilnya artifact
`animasi-montir-mp4` berisi `animasi-montir.mp4` (1080×1920, 51 detik).
