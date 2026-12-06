# BUILD-NOTES — The Lantern Keeper (best-point-and-click-game-20261206-2000)

Game point-and-click orisinal, vanilla JS/canvas (tanpa engine), 1 scene pondok + layar ending.
Mira si penjaga lentera: cari kunci kuningan + peta tua, buka pintu gudang sebelum malam tiba.

## Cara main
- Klik hotspot bercahaya (atau tombol 1-3 / Tab + Enter): Mira berjalan ke sana lalu menggunakannya.
- Kunci (+50), peta (+50), pintu gudang butuh keduanya: menang +100 + bonus 25/lentera tersisa.
- Pintu terkunci tanpa keduanya: -1 lentera. 3 lentera habis atau timer malam 3:00 habis = kalah.
- HUD: "Scene 1 — The Cottage · Night falls in m:ss" kiri, Score tengah, Lanterns (3) kanan.
- Dialog 1 baris di panel bawah; inventory strip bawah berisi 2 slot (Brass Key, Old Map).

## File
- main.ts (root, Node 22), serve.ts, LICENSE (MIT), shots.json
- vendor/makefun-game.ts — disalin utuh dari kit (sha256 dc671875… sesuai kit.json)
- game/index.html, game/src/: config.js, random.js, story.js, world.js, render.js, input.js, shots.js, main.js
- screenshots/: 1-start.jpg (cover, title), 2-play.jpg (kunci didapat, skor 50), 3-solve.jpg (2 item, skor 100, pintu bercahaya), 4-end.jpg (menang, skor akhir 275)

## Uji lokal (7 Des 2026 ~04:15 WIB)
- Sintaks: `node --check` semua modul src/*.js — OK (8/8).
- Simulasi state di Node (seed 1): start=title/0, play=play/50/inv[key], solve=play/100/inv[key,map]/pintu tertutup, end=over/275/menang. Semua benar.
- Screenshot asli via chrome-headless-shell 1280x720 + serve.ts port 8123, dilihat langsung:
  - start: panel judul + scene pondok (perapian, jendela bulan, pintu) — OK.
  - play: Mira di samping perapian, kunci di inventory, dialog kunci — OK.
  - solve: 2 item di inventory, Mira di pintu, pintu bercahaya emas, dialog peta — OK.
  - end: panel "The Cellar Opens", Final score 275, Best 275, pintu emas terbuka — OK.
- Semua screenshot 1280x720 JPEG, 60–74 KB (< 256 KiB).
- `MAKEFUN_OUTPUT_DIR=out node main.ts` — exit 0, dossier.json 417.286 byte (< 1,5 MiB).
- `makefun fee show` — "sets no entry fee: it is free to enter (no_entry_fee)". Fee $0 terverifikasi.
- `makefun check --worktree`: 4 passed (competition_open, snapshot 32 file/1.130.651 byte, license_osi MIT, entrypoint main.ts node22), 1 failed: transcripts_present (wajar — bundle transkrip urusan agen induk saat submit), 5 at-submission (repo public/owner/created/commit — urusan agen induk: buat repo GitHub + .makefun/owner.json).

## Bug yang ditemukan & diperbaiki (revisi pass ke-2)
1. render.js memakai WIN_LINE tanpa import → ReferenceError saat layar menang; panel ending tidak tampil. Sudah di-import dari story.js.
2. HUD kiri tumpang-tindih (3 teks di posisi sama). Digabung jadi 1 baris.
3. Shot solve tidak sengaja memenangkan game (clickAt pintu + 2 item = menang). Sekarang Mira berjalan ke pintu tanpa memakai (targetX langsung).
4. Mira berdiri di dalam perapian saat ambil kunci (groundX 205 → 300).
5. Layar judul tadinya beku (elapsed tidak maju). world.step kini punya flag active; judul menganimasikan api/kunang-kunang tanpa menjalankan timer.
6. Hapus kode mati: useSelectedHotspot, import EVENT_WIN tak terpakai, cachedLabel tak terpakai.

## Yang belum dilakukan (urusan agen induk)
- Repo GitHub publik baru + .makefun/owner.json + About/README/LICENSE.
- Bundle + submit + catat ke submissions.json.
