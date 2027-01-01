Untuk Jepret-Kuy, saya menyarankan pembagian pekerjaan berdasarkan **Backend & Database Developer (Developer 1)** dan **Frontend & UI/UX Developer (Developer 2)**.

Keduanya dapat bekerja secara paralel, tetapi harus menggunakan kontrak API dan struktur data yang disepakati bersama. Tujuannya agar tidak terjadi kondisi Developer 1 mengubah struktur database sementara Developer 2 membuat frontend dengan asumsi data yang berbeda.

Berikut roadmap TODO pengembangan Jepret-Kuy untuk dua developer.

# **Jepret-Kuy — Development TODO Roadmap**

# **2 Developers**

Developer 1

**Backend Engineer**

Database · API · Business Logic · Google Drive · Security

Developer 2

**Frontend Engineer**

UI/UX · Admin Dashboard · Client Interface · State Management

**Target akhir:** Sistem booking sampai distribusi foto final dapat digunakan secara end-to-end.

## **1. Tahap persiapan — Project Foundation**

Kedua developer mengerjakan bagian ini bersama sebelum membagi pekerjaan.

| No. | TODO | PIC |
| --- | --- | --- |
| 1 | Memastikan struktur folder final | Both |
| 2 | Memastikan schema Prisma final | Dev 1 |
| 3 | Menentukan standar penamaan API | Both |
| 4 | Menentukan format response API | Both |
| 5 | Menentukan status setiap proses bisnis | Both |
| 6 | Menyiapkan branch Git masing-masing | Both |
| 7 | Menyiapkan environment development | Both |
| 8 | Menentukan kontrak request dan response frontend-backend | Both |

Standar response API yang disepakati:

```
{
  success: boolean;
  message: string;
  data?: unknown;
  error?: string;
}
```

Branch Git yang disarankan:

```
main
├── develop
├── feature/backend
└── feature/frontend
```

# **2. Pembagian tugas Developer 1 — Backend Engineer**

Fokus utama: memastikan seluruh proses bisnis, database, integrasi, dan keamanan berjalan dengan benar.

## **A. Database & Prisma**

Developer 1

Fondasi

- [ ]  Finalisasi schema Prisma.
- [ ]  Memastikan seluruh relasi antar-model benar.
- [ ]  Membuat migration database.
- [ ]  Membuat Prisma Client.
- [ ]  Membuat seed data untuk development.
- [ ]  Membuat validasi input menggunakan Zod.
- [ ]  Membuat service dan repository untuk masing-masing entitas.
- [ ]  Memastikan foreign key dan unique constraint berjalan.

Entitas yang dikelola:

- Booking
- Inquiry
- Transaction
- Job
- Gallery
- GalleryPhoto
- PhotoSelection
- SelectedPhoto
- Album

## **B. Booking API**

- [x]  Membuat API pengajuan booking.
- [x]  Membuat API mengambil seluruh booking.
- [x]  Membuat API detail booking.
- [ ]  Membuat API update booking.
- [x]  Membuat API perubahan status booking.
- [x]  Membuat API pembatalan booking melalui perubahan status.
- [x]  Membuat API upload bukti pembayaran.
- [x]  Membuat API verifikasi bukti pembayaran.
- [x]  Membuat API pencatatan DP.
- [x]  Membuat API pencatatan pelunasan.
- [x]  Membuat generator pesan WhatsApp.
- [x]  Memastikan booking tersimpan sebelum redirect WhatsApp.

## **C. Calendar & Job Management API**

- [x]  Membuat API membuat Job dari Booking.
- [x]  Membuat API mengambil jadwal pekerjaan.
- [x]  Membuat API mengambil pekerjaan berdasarkan tanggal.
- [x]  Membuat API mengambil pekerjaan berdasarkan bulan.
- [x]  Membuat API mengubah jadwal pekerjaan.
- [x]  Membuat API mengubah status pekerjaan.
- [x]  Membuat validasi bentrok jadwal.
- [x]  Membuat API detail pekerjaan.
- [x]  Membuat API pembatalan pekerjaan melalui perubahan status.

Perhatian: sistem perlu membedakan tanggal acara client dengan tanggal dan waktu pekerjaan fotografer yang sudah disepakati.

## **D. Google Drive Integration**

Developer 1

Critical Feature

- [x]  Memisahkan logic scraping dari route ke helper server `src/lib/drivePhotoScraper.ts`.
- [x]  Membuat helper scraper dan parser Drive.
- [x]  Mendefinisikan type foto Drive pada helper scraper.
- [ ]  Membuat `driveClient.ts`.
- [x]  Mengimplementasikan ekstraksi Folder ID.
- [x]  Mengimplementasikan ekstraksi File ID.
- [x]  Mengimplementasikan validasi file gambar.
- [x]  Mengimplementasikan pengambilan nama file.
- [x]  Mengimplementasikan thumbnail URL.
- [x]  Mengimplementasikan full image URL.
- [x]  Mengimplementasikan Drive View URL.
- [x]  Membuat API sinkronisasi folder Drive.
- [x]  Menyimpan metadata foto ke GalleryPhoto.
- [x]  Mencegah duplikasi foto ketika sinkronisasi ulang.
- [x]  Menangani folder kosong dan folder tidak dapat diakses.
- [x]  Menangani kegagalan Google Drive.

**Catatan teknis:** Pertahankan scraper yang sudah dibuat sebagai adapter awal. Pisahkan interface sumber foto dari implementasinya agar nantinya dapat diganti dengan Google Drive API resmi tanpa mengubah fitur galeri.

## **E. Gallery & Photo Selection API**

- [x]  Membuat API membuat galeri original.
- [x]  Membuat API mengambil daftar foto original.
- [x]  Membuat API mempublikasikan galeri.
- [x]  Membuat API akses galeri menggunakan token.
- [x]  Membuat API menyimpan pilihan foto client.
- [x]  Membuat API submit pilihan foto.
- [x]  Membuat API mengambil pilihan foto client.
- [x]  Membuat API mengubah status pemilihan.
- [x]  Membuat validasi jumlah pilihan (minimal satu; batas maksimum menunggu aturan paket).
- [x]  Membuat validasi kepemilikan foto terhadap galeri.
- [x]  Mencegah perubahan pilihan setelah disubmit tanpa persetujuan atau pembukaan ulang oleh admin.

## **F. Editing & Final Gallery API**

- [x]  Membuat API mengambil antrean editing.
- [x]  Membuat API mengambil detail editing.
- [x]  Membuat API mengubah status editing.
- [x]  Membuat API membuat galeri final.
- [x]  Membuat API sinkronisasi folder final Google Drive.
- [x]  Membuat API memublikasikan galeri final.
- [x]  Membuat API akses hasil editing untuk client.
- [x]  Membuat API mengubah status pekerjaan menjadi delivered/completed.

## **G. Inquiry & Pricelist**

- [x]  Memastikan API inquiry berjalan.
- [x]  Memastikan inquiry tercatat di database.
- [x]  Membuat pengelolaan status inquiry (label bebas, maksimal 40 karakter).
- [x]  Membuat generator unlockToken.
- [ ]  Membuat masa berlaku token.
- [x]  Membuat mekanisme pencabutan token.
- [x]  Memastikan validasi token dilakukan di server.
- [x]  Memastikan link pricelist privat tidak dapat dibuka tanpa token valid.


# **3. Pembagian tugas Developer 2 — Frontend Engineer**

Fokus utama: membangun pengalaman pengguna client dan dashboard Admin FG.

## **A. Design System & Layout**

Developer 2

- [ ]  Membuat konsistensi design system.
- [ ]  Membuat komponen Button.
- [ ]  Membuat komponen Input.
- [ ]  Membuat komponen Select.
- [ ]  Membuat komponen Modal.
- [ ]  Membuat komponen Table.
- [ ]  Membuat komponen Status Badge.
- [ ]  Membuat komponen Loading Skeleton.
- [ ]  Membuat komponen Empty State.
- [ ]  Membuat komponen Error State.
- [ ]  Memastikan responsive desktop, tablet, dan mobile.

Komponen harus dapat digunakan ulang di seluruh fitur.

## **B. Client Booking Interface**

- [ ]  Menyempurnakan halaman booking.
- [ ]  Membuat pilihan jenis layanan fotografi.
- [ ]  Membuat formulir data client.
- [ ]  Membuat input tanggal acara.
- [ ]  Membuat input detail project.
- [ ]  Membuat preview ringkasan booking.
- [ ]  Membuat modal konfirmasi booking.
- [ ]  Membuat tampilan informasi DP.
- [ ]  Membuat tombol konfirmasi WhatsApp.
- [ ]  Menghubungkan formulir ke Booking API.
- [ ]  Membuat feedback berhasil dan gagal.

## **C. Client Inquiry & Pricelist**

- [ ]  Menyempurnakan halaman inquiry.
- [ ]  Membuat formulir konsultasi.
- [ ]  Membuat pilihan jenis layanan.
- [ ]  Membuat preview pesan WhatsApp.
- [ ]  Menghubungkan formulir ke Inquiry API.
- [ ]  Membuat halaman pricelist.
- [ ]  Membuat halaman pricelist privat berbasis unlockToken.
- [ ]  Membuat tampilan token invalid/expired.
- [ ]  Memastikan tampilan mobile-friendly.

## **D. Admin Dashboard**

- [ ]  Membuat dashboard ringkasan.
- [ ]  Membuat kartu total booking.
- [ ]  Membuat kartu booking pending.
- [ ]  Membuat kartu pekerjaan mendatang.
- [ ]  Membuat kartu pekerjaan berlangsung.
- [ ]  Membuat kartu inquiry baru.
- [ ]  Membuat ringkasan transaksi.
- [ ]  Membuat tabel booking terbaru.
- [ ]  Membuat daftar pekerjaan terbaru.
- [ ]  Membuat navigasi sidebar.
- [ ]  Mengintegrasikan dashboard dengan API.

## **E. Booking Management Interface**

- [ ]  Membuat halaman daftar booking.
- [ ]  Membuat tabel booking.
- [ ]  Membuat fitur pencarian.
- [ ]  Membuat filter jenis layanan.
- [ ]  Membuat filter status.
- [ ]  Membuat halaman detail booking.
- [ ]  Membuat tampilan bukti pembayaran.
- [ ]  Membuat tombol verifikasi DP.
- [ ]  Membuat tombol konfirmasi booking.
- [ ]  Membuat tombol pembatalan.
- [ ]  Membuat riwayat transaksi booking.

## **F. Photography Calendar Interface**

Fitur baru

- [ ]  Membuat tampilan kalender bulanan.
- [ ]  Membuat tampilan kalender mingguan.
- [ ]  Membuat tampilan kalender harian.
- [ ]  Membuat indikator pekerjaan pada kalender.
- [ ]  Membuat warna berdasarkan status pekerjaan.
- [ ]  Membuat modal detail pekerjaan.
- [ ]  Membuat navigasi bulan sebelumnya/berikutnya.
- [ ]  Membuat filter berdasarkan jenis layanan.
- [ ]  Membuat tombol tambah pekerjaan.
- [ ]  Membuat form penjadwalan.
- [ ]  Membuat form perubahan jadwal.
- [ ]  Menghubungkan kalender ke Calendar API.

## **G. Job Management Interface**

- [ ]  Membuat daftar seluruh Job.
- [ ]  Membuat detail pekerjaan.
- [ ]  Menampilkan informasi client.
- [ ]  Menampilkan tanggal dan lokasi pemotretan.
- [ ]  Menampilkan status pekerjaan.
- [ ]  Membuat tombol update status.
- [ ]  Membuat navigasi ke galeri original.
- [ ]  Membuat navigasi ke proses editing.
- [ ]  Menampilkan riwayat pekerjaan.

## **H. Original Gallery & Photo Selection**

Fitur baru

- [ ]  Membuat halaman galeri foto client.
- [ ]  Membuat layout galeri kolase/grid.
- [ ]  Membuat komponen Photo Card.
- [ ]  Membuat fitur preview foto.
- [ ]  Membuat Lightbox.
- [ ]  Membuat fitur zoom.
- [ ]  Membuat checkbox pemilihan foto.
- [ ]  Membuat indikator jumlah foto terpilih.
- [ ]  Membuat filter foto.
- [ ]  Membuat fitur select/deselect.
- [ ]  Membuat tombol submit pilihan.
- [ ]  Membuat modal konfirmasi submit.
- [ ]  Membuat halaman konfirmasi pilihan berhasil.

## **I. Editing Management Interface**

- [ ]  Membuat halaman antrean editing.
- [ ]  Membuat tabel pekerjaan editing.
- [ ]  Membuat halaman detail editing.
- [ ]  Menampilkan foto pilihan client.
- [ ]  Menampilkan jumlah foto yang harus diedit.
- [ ]  Membuat status editing.
- [ ]  Membuat input folder Google Drive hasil editing.
- [ ]  Membuat tombol sinkronisasi foto final.
- [ ]  Membuat tombol publish galeri final.

## **J. Final Gallery Interface**

- [ ]  Membuat halaman galeri final client.
- [ ]  Membuat tampilan seluruh hasil editing.
- [ ]  Membuat Lightbox hasil akhir.
- [ ]  Membuat tombol download foto.
- [ ]  Membuat tombol buka di Google Drive.
- [ ]  Membuat tampilan pekerjaan selesai.
- [ ]  Membuat halaman link galeri invalid/expired.

# **4. Pembagian milestone kerja**

Agar kedua developer tidak saling menunggu, berikut urutan pengerjaan yang saya rekomendasikan.

## **Development milestones**

1. **Milestone 1 — Foundation**
    
    Both developers
    
    Schema, migration, design system, API contract, dan struktur service.
    
    Output: fondasi aplikasi siap dikembangkan.
    
2. **Milestone 2 — Booking & Administration**
    
    Dev 1: API
    
    Dev 2: UI
    
    Booking, transaksi DP, inquiry, dan dashboard admin.
    
    Output: client dapat booking dan admin dapat mengelolanya.
    
3. **Milestone 3 — Calendar & Job**
    
    Dev 1: API
    
    Dev 2: UI
    
    Penjadwalan dan pengelolaan pekerjaan.
    
    Output: seluruh pekerjaan dapat dipantau melalui kalender.
    
4. **Milestone 4 — Original Gallery**
    
    Dev 1: Drive integration
    
    Dev 2: Gallery UI
    
    Sinkronisasi Google Drive dan tampilan kolase foto.
    
    Output: client dapat melihat foto original.
    
5. **Milestone 5 — Photo Selection**
    
    Dev 1: Selection API
    
    Dev 2: Selection UI
    
    Pemilihan dan submit foto.
    
    Output: admin dapat menerima daftar foto pilihan client.
    
6. **Milestone 6 — Editing & Final Gallery**
    
    Dev 1: Final Gallery API
    
    Dev 2: Editing & Gallery UI
    
    Pengelolaan editing dan distribusi hasil akhir.
    
    Output: client dapat menerima hasil foto final.
    
7. **Milestone 7 — Testing & Deployment**
    
    Both developers
    
    Integrasi keseluruhan, security testing, bug fixing, dan deployment.
    
    Output: sistem siap digunakan.
    

## **5. Matriks dependensi pekerjaan**

Bagian ini penting supaya pekerjaan paralel benar-benar bisa berjalan.

| Pekerjaan | Dev 1 | Dev 2 |
| --- | --- | --- |
| Schema Prisma | Utama | Menunggu kontrak |
| Design System | Review | Utama |
| Booking API/UI | API | UI |
| Calendar API/UI | API | UI |
| Job API/UI | API | UI |
| Drive Integration | Utama | Mock data UI |
| Original Gallery | API | UI |
| Photo Selection | API | UI |
| Editing Management | API | UI |
| Final Gallery | API | UI |
| Integration Testing | Bersama | Bersama |

**Aturan kerja:** Developer 2 tidak harus menunggu API selesai untuk mulai membuat UI. Gunakan mock data yang mengikuti kontrak API. Setelah API selesai, ganti mock data dengan integrasi sebenarnya.

## **6. Definition of Done (DoD)**

Sebuah fitur baru dianggap selesai apabila:

- [ ]  UI sudah selesai dan responsive.
- [ ]  API sudah terintegrasi.
- [ ]  Data tersimpan dengan benar di database.
- [x]  Loading, error, dan empty state tersedia.
- [ ]  Validasi frontend dan backend berjalan.
- [ ]  Hak akses sudah diperiksa.
- [ ]  Tidak ada error kritis.
- [ ]  Sudah diuji oleh kedua developer.

## **7. Interactive task tracker**

Berikut checklist ringkas yang bisa digunakan untuk memantau progres pengerjaan kedua developer. Checklist ini bersifat lokal pada tampilan percakapan.

**Jepret-Kuy Development Tracker**

29% complete

8 dari 28 task selesai

20 tersisa

**1. Foundation**

- [ ]  

Finalisasi Prisma

Both

- [ ]  

API Contract

Both

- [ ]  

Design System

Dev 2

- [ ]  

Git & Environment

Both

**2. Booking & Administration**

- [ ]  

Booking API

Dev 1

- [ ]  

Booking Interface

Dev 2

- [ ]  

Inquiry & Pricelist API

Dev 1

- [ ]  

Inquiry & Pricelist UI

Dev 2

- [ ]  

Dashboard Admin

Dev 2

- [x]  

Transaction API

Dev 1

**3. Calendar & Job**

- [x]  

Job API

Dev 1

- [x]  

Calendar API

Dev 1

- [ ]  

Calendar Interface

Dev 2

- [ ]  

Job Management UI

Dev 2

**4. Gallery & Selection**

- [x]  

Google Drive Integration

Dev 1

- [x]  

Gallery Synchronization API

Dev 1

- [ ]  

Original Gallery UI

Dev 2

- [x]  

Photo Selection API

Dev 1

- [ ]  

Photo Selection UI

Dev 2

**5. Editing & Delivery**

- [x]  

Editing API

Dev 1

- [ ]  

Editing Dashboard

Dev 2

- [x]  

Final Gallery API

Dev 1

- [ ]  

Final Gallery UI

Dev 2

**6. Testing & Deployment**

- [ ]  

Backend Testing

Dev 1

- [ ]  

Frontend Testing

Dev 2

- [ ]  

End-to-End Testing

Both

- [ ]  

Security Audit

Both

- [ ]  

Production Deployment

Both

Reset checklist

**Rekomendasi pembagian final:** Developer 1 bertanggung jawab terhadap kebenaran data dan proses bisnis. Developer 2 bertanggung jawab terhadap pengalaman pengguna dan interaksi aplikasi. Keduanya wajib melakukan integrasi pada setiap milestone, bukan baru menggabungkan pekerjaan ketika seluruh fitur selesai.

Urutan prioritas paling penting adalah Booking → Job & Calendar → Original Gallery → Photo Selection → Editing → Final Gallery. Ini merupakan jalur utama yang menentukan apakah Jepret-Kuy benar-benar dapat menjalankan operasional bisnis fotografi dari awal hingga akhir.