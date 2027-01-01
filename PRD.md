# Product Requirements Document (PRD)

## Jepret-Kuy — Sistem Operasional Studio Fotografi

| Informasi | Keterangan |
| --- | --- |
| Nama produk | Jepret-Kuy |
| Pemilik/brand | Amora Studio |
| Jenis produk | Aplikasi web untuk operasional studio fotografi dan portal klien |
| Status dokumen | Draft kebutuhan produk |
| Audiens dokumen | Pemilik produk, developer, designer, dan tester |

## 1. Ringkasan Produk

Jepret-Kuy adalah aplikasi web untuk membantu Amora Studio mengelola perjalanan layanan fotografi dari calon klien bertanya tentang layanan sampai klien menerima foto final. Aplikasi menyediakan pengalaman bagi klien untuk mengirim inquiry, melihat pricelist, mengajukan booking, membayar DP, melihat galeri foto, dan memilih foto untuk diedit.

Di sisi internal, admin/fotografer menggunakan aplikasi untuk menindaklanjuti inquiry, mengelola booking dan transaksi, menyusun jadwal, memantau pekerjaan, mengelola galeri, dan mendistribusikan hasil akhir. Google Drive menjadi tempat penyimpanan file foto, sedangkan aplikasi menyimpan metadata dan tautan yang diperlukan untuk menampilkan foto.

Produk ini berfokus pada satu alur kerja yang tersambung:

**Inquiry → Pricelist → Booking → Pembayaran → Penjadwalan → Pemotretan → Galeri original → Seleksi foto → Editing → Galeri final → Penyelesaian pekerjaan**

Alur di atas adalah target produk. Sebagian kebutuhannya sudah tercermin di README dan schema Prisma, tetapi tidak semua fitur atau aturan bisnis dipastikan telah diimplementasikan.

## 2. Masalah yang Ingin Diselesaikan

- Informasi calon klien, booking, pembayaran, dan jadwal berisiko tersebar di berbagai percakapan atau catatan.
- Admin perlu cara yang konsisten untuk menindaklanjuti inquiry dan mengirim pricelist yang sesuai.
- Bukti pembayaran dan status verifikasinya perlu mudah dilacak bersama booking terkait.
- Jadwal acara klien dan jadwal kerja fotografer perlu dibedakan dan diperiksa agar tidak bentrok.
- Proses berbagi foto original, mengumpulkan pilihan klien, dan mengirim hasil final perlu lebih teratur.
- Klien perlu akses yang mudah dan privat terhadap pricelist serta galeri mereka.

## 3. Tujuan Produk

1. Menyimpan informasi inquiry, booking, pekerjaan, pembayaran, dan galeri secara terstruktur.
2. Memberi admin satu tempat untuk mengelola proses operasional studio.
3. Membuat alur booking dan pembayaran lebih jelas bagi klien.
4. Memungkinkan klien melihat galeri dan mengirim pilihan foto secara mandiri.
5. Mengurangi pekerjaan manual saat menyinkronkan metadata foto dari Google Drive.
6. Menjaga agar informasi klien dan tautan privat tidak dapat diakses oleh pihak yang tidak berwenang.

## 4. Bukan Tujuan Produk

Untuk ruang lingkup awal, aplikasi tidak dimaksudkan sebagai:

- Payment gateway yang memproses pembayaran secara otomatis.
- Pengganti WhatsApp untuk komunikasi langsung atau pengiriman lampiran.
- Sistem pengeditan foto di dalam browser.
- Penyimpanan utama untuk file foto resolusi penuh; file tetap berada di Google Drive.
- Sistem akuntansi lengkap, penggajian, inventaris, atau manajemen multi-cabang.
- Sistem dengan banyak tingkat peran staf sebelum kebutuhan akses dan persetujuannya ditentukan.

## 5. Pengguna dan Peran

### 5.1 Klien

Klien adalah calon atau pelanggan Amora Studio. Klien dapat:

- Mengirim inquiry.
- Melihat pricelist melalui tautan yang valid.
- Mengajukan booking dan mengirim bukti DP.
- Mengakses galeri yang dibagikan kepadanya.
- Memilih dan mengirim foto untuk proses editing.
- Melihat dan mengunduh foto final atau membuka folder Google Drive.

Klien tidak perlu membuat akun untuk alur yang menggunakan tautan privat bertoken, kecuali keputusan produk berikutnya menetapkan autentikasi akun.

### 5.2 Admin/Fotografer

Admin/fotografer adalah pengguna internal yang masuk melalui halaman admin. Pengguna ini dapat:

- Meninjau inquiry dan mengelola akses pricelist.
- Mengelola booking, pembayaran, dan bukti pembayaran.
- Mengatur jadwal dan status pekerjaan.
- Mengelola galeri original/final dan proses seleksi.
- Memantau antrean editing dan penyelesaian pekerjaan.

Roadmap saat ini menyebut satu kelompok pengguna internal. Pemisahan hak akses admin, fotografer, dan editor belum ditentukan.

## 6. Ruang Lingkup Fitur

### 6.1 Halaman Publik dan Inquiry

- Menyediakan formulir inquiry berisi nama, nomor telepon, jenis layanan, tanggal acara, dan detail kebutuhan.
- Menyimpan inquiry agar dapat ditindaklanjuti admin.
- Menyediakan status inquiry untuk membantu admin mengelola tindak lanjut.
- Menyediakan preview atau generator pesan WhatsApp untuk memudahkan komunikasi.

### 6.2 Pricelist Privat

- Admin dapat membuka akses pricelist yang cocok dengan kategori layanan inquiry.
- Sistem menghasilkan tautan personal dengan token.
- Tautan hanya dapat digunakan ketika token valid dan belum kedaluwarsa.
- Token dapat dicabut oleh admin.
- Halaman menampilkan kondisi token tidak valid atau kedaluwarsa dengan instruksi yang jelas.
- Pricelist Canva dibuka sebagai tautan publik view di tab baru, bukan ditanam sebagai iframe.

### 6.3 Booking

- Klien memilih jenis layanan dan mengisi data kontak, tanggal acara, serta detail project.
- Form menampilkan ringkasan informasi booking sebelum dikirim.
- Klien mengisi nominal DP dan mengunggah bukti pembayaran sesuai alur booking saat ini.
- Sistem menyimpan booking sebelum mengarahkan atau menawarkan tindakan lanjutan ke WhatsApp.
- Sistem dapat menghasilkan invoice PDF di browser untuk diunduh klien.
- Setelah pengajuan, klien diberi tahu bahwa invoice dan bukti pembayaran perlu dilampirkan secara manual di WhatsApp; tautan WhatsApp hanya membawa teks.
- Admin dapat melihat daftar dan detail booking, memperbarui status, melihat bukti pembayaran, serta membatalkan booking.
- Admin dapat melihat riwayat transaksi terkait booking.

### 6.4 Pembayaran dan Transaksi

- Transaksi dapat merepresentasikan DP, pelunasan, refund, atau jenis pembayaran lain.
- Transaksi menyimpan nominal, status, deskripsi, metode, kode referensi, waktu transaksi, dan waktu verifikasi bila tersedia.
- Admin dapat memeriksa bukti pembayaran serta mencatat hasil verifikasi.
- Status verifikasi transaksi mencakup pending, verified, dan rejected.
- Sistem menampilkan ringkasan transaksi pada dashboard dan detail booking.
- Aplikasi mencatat status; pemrosesan uang tetap dilakukan di luar aplikasi selama belum ada integrasi payment gateway.

### 6.5 Dashboard Admin

Dashboard menampilkan ringkasan operasional yang membantu admin menentukan tindak lanjut, antara lain:

- Jumlah booking dan booking yang masih pending.
- Pekerjaan mendatang dan pekerjaan yang sedang berlangsung.
- Inquiry baru.
- Ringkasan transaksi.
- Booking dan pekerjaan terbaru.

Dashboard harus memiliki loading, error, dan empty state yang jelas.

### 6.6 Calendar dan Job Management

- Booking dapat menjadi dasar pembuatan Job.
- Data Job memuat jadwal pekerjaan, waktu selesai opsional, lokasi, catatan, dan status.
- Admin dapat melihat kalender bulanan, mingguan, dan harian.
- Kalender menampilkan pekerjaan dengan indikator visual berdasarkan status.
- Admin dapat membuka detail pekerjaan, membuat Job, mengubah jadwal, mengubah status, atau membatalkan pekerjaan.
- Jadwal perlu mendukung pencarian berdasarkan tanggal/bulan dan filter jenis layanan.
- Sistem memeriksa bentrok jadwal sebelum menyimpan atau memindahkan Job.
- Tanggal acara klien dan tanggal/waktu pekerjaan fotografer adalah konsep berbeda; keduanya tidak boleh diasumsikan selalu sama.

### 6.7 Google Drive dan Galeri Original

- Admin menghubungkan folder Google Drive dengan galeri.
- Sistem membaca folder dan file gambar, lalu mengambil metadata seperti nama file, file ID, thumbnail URL, full image URL, dan Drive View URL.
- Metadata foto disimpan pada galeri terkait.
- Sinkronisasi berulang tidak membuat foto duplikat.
- Sistem memberikan hasil atau pesan yang jelas untuk folder kosong, folder tidak dapat diakses, file bukan gambar, dan kegagalan sinkronisasi.
- Logic sumber foto dibuat terpisah dari fitur galeri agar implementasi scraper awal dapat diganti dengan Google Drive API resmi tanpa mengubah alur galeri.
- Admin dapat menyimpan galeri sebagai draft, memublikasikannya, atau mengarsipkannya.
- Klien mengakses galeri melalui tautan bertoken yang dibagikan.
- Tampilan galeri klien mendukung grid/kolase, preview foto, lightbox, zoom, dan filter.

### 6.8 Photo Selection

- Klien dapat memilih atau membatalkan pilihan foto dari galeri yang diizinkan.
- UI menampilkan jumlah foto yang terpilih.
- Klien mengonfirmasi sebelum mengirim pilihan.
- Sistem memvalidasi jumlah pilihan sesuai ketentuan layanan yang nantinya ditetapkan.
- Sistem memastikan semua foto pilihan benar-benar milik galeri yang sedang diakses.
- Setelah pilihan dikirim, pilihan tidak dapat diubah kecuali admin menyetujui atau membuka kembali proses seleksi.
- Klien mendapat konfirmasi bahwa pilihan berhasil dikirim.
- Admin dapat melihat pilihan klien dan memperbarui status seleksi.

### 6.9 Editing dan Galeri Final

- Admin dapat melihat antrean pekerjaan yang menunggu atau sedang diedit.
- Detail editing menampilkan informasi pekerjaan dan foto pilihan klien.
- Admin dapat memperbarui status editing.
- Admin memasukkan folder Google Drive hasil editing dan menyinkronkan metadata foto final.
- Admin memublikasikan galeri final setelah siap.
- Klien membuka galeri final melalui tautan privat.
- Klien dapat melihat foto final, menggunakan lightbox, mengunduh foto, atau membuka folder Drive.
- Admin dapat menandai pekerjaan sebagai delivered atau completed setelah hasil diserahkan.

### 6.10 Album

Schema saat ini menyediakan data dasar album berupa judul, tipe, dan tautan Drive. Roadmap menyebut album generation sebagai salah satu feature area, tetapi belum mendefinisikan alur pembuatan, desain, isi, persetujuan, pembayaran, atau pencetakan album.

Karena itu, cakupan awal album dibatasi pada penyimpanan dan pengelolaan informasi/link album. Alur produksi album perlu disepakati sebelum dikembangkan lebih jauh.

## 7. Alur Utama Produk

### 7.1 Inquiry hingga Pricelist

1. Calon klien membuka halaman inquiry dan mengisi informasi kebutuhan.
2. Sistem memvalidasi input dan menyimpan inquiry.
3. Admin melihat inquiry baru pada dashboard/daftar inquiry.
4. Admin memilih kategori pricelist yang sesuai dan membuat tautan privat.
5. Klien membuka tautan selama token masih valid.
6. Jika token tidak valid, kedaluwarsa, atau dicabut, halaman menolak akses dan memberikan pesan yang sesuai.

### 7.2 Booking hingga Pembayaran

1. Klien memilih layanan dan melengkapi data booking.
2. Sistem menampilkan ringkasan dan validasi sebelum pengiriman.
3. Klien mengisi nominal DP dan mengunggah bukti.
4. Sistem menyimpan booking dan bukti, lalu menyediakan invoice PDF untuk diunduh.
5. Sistem memberi instruksi untuk meneruskan invoice dan bukti secara manual melalui WhatsApp.
6. Admin memeriksa bukti dan mencatat transaksi.
7. Admin memverifikasi atau menolak pembayaran, lalu mengonfirmasi atau membatalkan booking sesuai hasil tindak lanjut.

### 7.3 Booking hingga Pekerjaan Terjadwal

1. Admin membuat Job berdasarkan booking yang disetujui.
2. Admin menentukan waktu pekerjaan, lokasi, dan catatan.
3. Sistem memeriksa konflik jadwal.
4. Job muncul di kalender dan daftar pekerjaan.
5. Admin memperbarui status saat pekerjaan bergerak dari terjadwal ke sesi pemotretan.

### 7.4 Pemotretan hingga Seleksi Foto

1. Setelah pemotretan, admin menambahkan atau menyinkronkan folder foto original dari Google Drive.
2. Sistem menyimpan metadata dan menghindari duplikasi ketika sinkronisasi diulang.
3. Admin memeriksa galeri dan memublikasikannya.
4. Klien membuka tautan privat, melihat foto, dan menandai pilihan.
5. Klien mengirim seleksi.
6. Admin meninjau seleksi dan meneruskannya ke tahap editing.

### 7.5 Editing hingga Pengiriman Hasil

1. Admin/editor melihat Job pada antrean editing.
2. Foto yang dipilih klien menjadi acuan pekerjaan editing.
3. Setelah editing, admin menyinkronkan folder hasil final.
4. Admin memeriksa dan memublikasikan galeri final.
5. Klien membuka, melihat, dan mengunduh foto final atau membuka folder Drive.
6. Admin memperbarui Job menjadi delivered/completed.

## 8. Status dan Maknanya

Status di bawah mengikuti nilai yang tersedia di schema saat ini. Urutan transisi final tetap perlu ditetapkan dalam aturan bisnis.

### Booking

- `PENDING`: booking baru tercatat dan menunggu tindak lanjut.
- `WAITING_DP`: menunggu pembayaran DP atau konfirmasi DP.
- `CONFIRMED`: booking disetujui.
- `IN_PROGRESS`: layanan atau pekerjaan terkait sedang berlangsung.
- `COMPLETED`: layanan selesai.
- `CANCELLED`: booking dibatalkan.

### Transaction

- Jenis: `DP`, `REMAINING_PAYMENT`, `REFUND`, `OTHER`.
- Status: `PENDING`, `VERIFIED`, `REJECTED`.

### Job

- `SCHEDULED`: pekerjaan sudah dijadwalkan.
- `SHOOTING`: sesi pemotretan berlangsung.
- `PHOTO_UPLOADED`: foto telah tersedia untuk proses berikutnya.
- `EDITING`: foto sedang diedit.
- `DELIVERED`: hasil telah diserahkan ke klien.
- `COMPLETED`: pekerjaan telah ditutup.
- `CANCELLED`: pekerjaan dibatalkan.

### Gallery

- Jenis galeri: `ORIGINAL` atau `FINAL`.
- Status galeri: `DRAFT`, `PUBLISHED`, atau `ARCHIVED`.

### Photo Selection

- `DRAFT`: klien masih menyusun pilihan.
- `SUBMITTED`: pilihan telah dikirim klien.
- `IN_REVIEW`: admin sedang meninjau pilihan.
- `COMPLETED`: proses seleksi selesai.

## 9. Kebutuhan Fungsional Lintas Fitur

- Semua formulir memvalidasi data di sisi klien dan server.
- Operasi yang gagal harus memberikan pesan yang dapat dipahami; data tidak boleh tampak berhasil tersimpan jika sebenarnya gagal.
- Daftar dan dashboard menyediakan loading, error, dan empty state.
- Perubahan status harus tercatat dengan konsisten dan memengaruhi tampilan di seluruh bagian yang relevan.
- Data uang menggunakan presisi desimal yang sesuai dan tidak dihitung sebagai floating-point biasa.
- Tanggal dan waktu ditampilkan konsisten berdasarkan zona waktu yang ditetapkan produk.
- Data terkait harus tetap konsisten saat booking, transaksi, Job, galeri, atau foto diubah/dihapus.

## 10. Hak Akses, Keamanan, dan Privasi

- Area admin wajib membutuhkan autentikasi; halaman admin dan endpoint terkait harus memeriksa sesi di server.
- Tautan privat menggunakan token yang sulit ditebak dan divalidasi di server.
- Token inquiry memiliki masa berlaku dan dapat dicabut.
- Endpoint klien hanya mengembalikan informasi yang diperlukan untuk galeri/pricelist yang tokennya valid.
- Klien tidak boleh dapat mengakses booking, transaksi, inquiry, atau galeri milik klien lain dengan menebak ID.
- Perubahan seleksi setelah submit hanya dilakukan melalui alur yang disetujui admin.
- Bukti pembayaran dan data pribadi hanya tersedia bagi pengguna yang berwenang.
- Error internal tidak membocorkan credential, konfigurasi, atau detail sensitif.
- Akses dan perilaku token galeri final perlu memiliki kebijakan masa berlaku yang jelas sebelum implementasi final.

## 11. Kebutuhan Nonfungsional

- **Responsif:** halaman klien dan admin dapat digunakan di desktop, tablet, dan mobile.
- **Keandalan:** kegagalan database atau Google Drive ditampilkan secara eksplisit dan tidak menyebabkan status sukses palsu.
- **Kinerja:** daftar besar, kalender, dan galeri menggunakan pemuatan data yang sesuai agar tetap responsif.
- **Aksesibilitas:** formulir, tombol, dialog, indikator status, dan navigasi dapat digunakan dengan keyboard dan memiliki label yang jelas.
- **Konsistensi:** komponen status dan aturan validasi memiliki perilaku yang sama antarhalaman.
- **Keterujian:** service, API, sinkronisasi, akses token, dan alur end-to-end memiliki pengujian yang relevan.
- **Kemudahan pemeliharaan:** integrasi penyedia foto dipisahkan dari logika bisnis galeri agar implementasi dapat diganti.

## 12. Integrasi Eksternal

### WhatsApp

- Membuat tautan `wa.me` dengan pesan yang sudah disusun.
- Menganggap WhatsApp sebagai kanal komunikasi, bukan penyimpanan bukti atau file.
- Menjelaskan kepada klien bahwa file perlu dilampirkan manual.

### Canva

- Membuka pricelist publik yang sesuai dengan kategori inquiry.
- Tidak mengandalkan iframe karena pembatasan embedding dari Canva.
- Tautan menuju Canva tetap berada di balik validasi tautan personal Jepret-Kuy.

### Google Drive

- Menyinkronkan metadata foto dari folder original dan final.
- Menyimpan referensi folder/file dan URL tampilan/thumbnail.
- Menangani folder tidak dapat diakses, kosong, atau gagal dibaca.
- Implementasi awal dapat menggunakan scraper sebagai adapter; penggunaan Google Drive API resmi dapat menjadi pengganti tanpa mengubah pengalaman galeri.

## 13. Kriteria Penerimaan Tingkat Produk

Produk dapat dianggap memenuhi alur utama apabila:

1. Klien dapat mengirim inquiry dan admin dapat melihat serta menindaklanjutinya.
2. Tautan pricelist privat hanya dapat dibuka selama token valid.
3. Klien dapat mengajukan booking, mengirim bukti DP, dan memperoleh invoice.
4. Admin dapat memeriksa bukti, mencatat hasil verifikasi transaksi, dan memperbarui status booking.
5. Booking yang disetujui dapat dikelola sebagai Job dan jadwal bentrok ditolak atau diperingatkan.
6. Foto dari folder Drive dapat disinkronkan tanpa menghasilkan duplikasi.
7. Klien yang memiliki tautan galeri valid dapat melihat galeri, mengirim pilihan, dan tidak dapat mengubahnya setelah submit tanpa alur pembukaan kembali.
8. Admin dapat mengelola editing, menyinkronkan galeri final, dan memublikasikan hasil.
9. Klien dapat melihat serta mengunduh hasil final tanpa dapat mengakses data klien lain.
10. Kegagalan API, database, atau Drive menampilkan kondisi gagal yang jelas.
11. Fitur inti bekerja pada tampilan mobile dan desktop.

## 14. Prioritas Pengembangan

Urutan implementasi yang disarankan:

1. Foundation: aturan status, validasi, kontrak API, autentikasi admin, dan kesiapan database.
2. Booking, inquiry, pricelist, dan pengelolaan pembayaran.
3. Dashboard admin, kalender, dan Job.
4. Integrasi Drive dan galeri original.
5. Photo selection.
6. Antrean editing dan galeri final.
7. Pengujian end-to-end, penguatan keamanan, dan deployment.
8. Pengembangan alur album setelah cakupannya disepakati.

## 15. Asumsi dan Keputusan yang Masih Terbuka

Hal-hal berikut belum cukup ditentukan oleh roadmap atau schema dan harus diputuskan sebelum implementasi terkait:

- Apakah inquiry dapat dikonversi menjadi booking, dan bagaimana hubungan datanya.
- Apakah booking baru selalu menunggu DP atau dapat dikonfirmasi dengan aturan lain.
- Besaran DP, tenggat pembayaran, aturan refund, dan kapan booking dianggap terkonfirmasi.
- Apakah bukti pembayaran wajib untuk semua jenis transaksi atau hanya DP.
- Aturan pembatalan dan konsekuensi terhadap Job serta transaksi.
- Cara menentukan durasi pekerjaan dan aturan bentrok jadwal (misalnya buffer waktu atau beberapa fotografer). Implementasi API saat ini menganggap jadwal tanpa `endAt` sebagai satu titik waktu; durasi default dan buffer masih perlu diputuskan.
- Batas jumlah foto yang boleh dipilih berdasarkan jenis layanan.
- Apakah klien boleh mengunduh foto original.
- Masa berlaku, pencabutan, dan regenerasi token galeri original/final.
- Apakah galeri memerlukan PIN, login, atau cukup token rahasia.
- Pengguna internal yang boleh memverifikasi pembayaran, mengubah jadwal, membuka kembali seleksi, dan memublikasikan galeri.
- Masa retensi bukti pembayaran, metadata, serta foto.
- Definisi lengkap fitur album: desain, proofing, persetujuan, biaya, pencetakan, dan status produksi.
- Metrik bisnis yang akan digunakan untuk menilai keberhasilan produk.

## 16. Referensi Produk

- Roadmap pengembangan: `apalah.md`
- Struktur model dan status data saat ini: `prisma/schema.prisma`
- Panduan operasional dan konfigurasi saat ini: `README.md`
