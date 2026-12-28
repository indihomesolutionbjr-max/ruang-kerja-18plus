/**
 * Ruang Kerja 18+ — Modul Data Demo (demo.js)
 * Menyediakan 15 data contoh realistis (Banjarnegara, Purbalingga, Wonosobo)
 * yang mengisi seluruh tab: Prospek Gantung, Siap Input Digipos, Radar WO
 * (Belum Visit H+0..H+3+ & 5 kategori Kendala), Arsip Cancel AO,
 * Kawal Bill 1–6 (Branch), Gaji/Downline, dan Daftar Pengajuan CTB.
 *
 * Aman: Data demo ditandai `isDemo: true` sehingga penghapusan data demo
 * tidak akan mengganggu atau menghapus data asli pengguna.
 */

(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    orders: 'rk18_orders_v2',
    odps: 'rk18_odps_v2'
  };

  /**
   * Format Date menjadi YYYY-MM-DD (sesuai <input type="date">)
   */
  function toISODate(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /**
   * Geser tanggal relatif dari hari ini (negatif = hari lalu)
   */
  function daysAgo(days) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - days);
    return toISODate(d);
  }

  /**
   * Geser bulan relatif dari hari ini (untuk simulasi Bill 1–6 & Lulus >6 bulan)
   */
  function monthsAgo(months, dayOverride) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setMonth(d.getMonth() - months);
    if (typeof dayOverride === 'number') {
      const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      d.setDate(Math.min(dayOverride, maxDay));
    }
    return toISODate(d);
  }

  /**
   * Ambil periode YYYY-MM bulan berjalan (untuk pengumpulan CTB tutup akhir bulan)
   */
  function currentYearMonth() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  /**
   * 6 titik ODP sampel untuk menguji fitur pencari ODP terdekat dari koordinat
   * (akan ikut terhapus saat klik "Hapus Data Demo", tidak menghapus ODP hasil Import KML/CSV)
   */
  function buildDemoOdps() {
    return [
      {
        id: 'demo-odp-1',
        isDemo: true,
        name: 'ODP-BNJ-FA/012',
        sto: 'BNJ',
        area: 'Banjarnegara',
        lat: -7.3972,
        lng: 109.6968,
        note: 'Depan pertigaan Kutabanjarnegara'
      },
      {
        id: 'demo-odp-2',
        isDemo: true,
        name: 'ODP-MJA-FB/007',
        sto: 'MJA',
        area: 'Banjarnegara',
        lat: -7.4561,
        lng: 109.5142,
        note: 'Dekat Pasar Mandiraja'
      },
      {
        id: 'demo-odp-3',
        isDemo: true,
        name: 'ODP-PBG-FA/021',
        sto: 'PBG',
        area: 'Purbalingga',
        lat: -7.3886,
        lng: 109.3635,
        note: 'Jalur utama Kalimanah'
      },
      {
        id: 'demo-odp-4',
        isDemo: true,
        name: 'ODP-BKT-FC/009',
        sto: 'BKT',
        area: 'Purbalingga',
        lat: -7.4342,
        lng: 109.4238,
        note: 'Utara pertigaan Bukateja'
      },
      {
        id: 'demo-odp-5',
        isDemo: true,
        name: 'ODP-WSB-FA/018',
        sto: 'WSB',
        area: 'Wonosobo',
        lat: -7.3634,
        lng: 109.9006,
        note: 'Arah Selomerto - Wonosobo'
      },
      {
        id: 'demo-odp-6',
        isDemo: true,
        name: 'ODP-KRT-FD/004',
        sto: 'KRT',
        area: 'Wonosobo',
        lat: -7.3879,
        lng: 109.9471,
        note: 'Sekitar Pasar Kertek'
      }
    ];
  }

  /**
   * 15 Data WO Contoh Realistis (5 Banjarnegara, 5 Purbalingga, 5 Wonosobo)
   * Komposisi:
   * - 1 Prospek Gantung
   * - 1 Siap Input Digipos (Closing)
   * - 3 Radar WO Belum Visit (H+0, H+1, H+3)
   * - 5 Radar WO Kendala Lapangan (Estafet, Tanam Tiang, ODP Butuh Pasif, Workfall, Mentok)
   * - 1 Arsip Cancel AO / Moban Cancel
   * - 4 Sudah PS / Kawal Bill 1–6 (2 Zona Rawan B1–B2 + CTB, 1 Kawal Insentif B3–B6, 1 Lulus >6 bln)
   *   Termasuk 2 Order Downline (1 Belum Dibayar, 1 Sudah Dibayar)
   */
  function buildDemoOrders() {
    const ctbMonthNow = currentYearMonth();

    return [
      // 1. PROSPEK GANTUNG (Banjarnegara) — Tidak masuk Radar WO & tidak masuk KPI
      {
        id: 'demo-01',
        isDemo: true,
        stage: 'prospek',
        orderDate: daysAgo(1),
        psDate: '',
        nama: 'Bpk. Slamet Riyadi',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Desa Mandiraja Kulon RT 02/03, Kec. Mandiraja, Banjarnegara',
        area: 'Banjarnegara',
        sto: 'MJA',
        mapsLink: '',
        lat: '-7.4565',
        lng: '109.5146',
        odp: 'ODP-MJA-FB/007',
        paket: 'IndiHome 1P Extra Speed 50 Mbps',
        harga: 262800,
        aoi: '',
        kendalaType: '',
        kendalaNote: '',
        teknisiName: '',
        cancelReason: '',
        cancelStatus: '',
        billStatus: '',
        isDownline: false,
        downlineName: '',
        commissionSales: 0,
        commissionDownline: 0,
        downlinePaid: false,
        isCtb: false,
        ctbPeriod: '',
        ctbStatus: '',
        ctbNote: '',
        catatan: 'Baru tanya promo Extra Speed & biaya pasang. Minta waktu diskusi dengan istri malam ini.'
      },

      // 2. SIAP INPUT DIGIPOS / CLOSING (Purbalingga) — Langsung deal tanpa lewat Prospek
      {
        id: 'demo-02',
        isDemo: true,
        stage: 'siap_digipos',
        orderDate: daysAgo(0),
        psDate: '',
        nama: 'Ibu Ratna Dewi',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Jl. Raya Bukateja No. 18, Kec. Bukateja, Purbalingga',
        area: 'Purbalingga',
        sto: 'BKT',
        mapsLink: '',
        lat: '-7.4345',
        lng: '109.4241',
        odp: 'ODP-BKT-FC/009',
        paket: 'Telkomsel One Dynamic 50 Mbps (30 GB)',
        harga: 315000,
        aoi: '',
        kendalaType: '',
        kendalaNote: '',
        teknisiName: '',
        cancelReason: '',
        cancelStatus: '',
        billStatus: '',
        isDownline: false,
        downlineName: '',
        commissionSales: 185000,
        commissionDownline: 0,
        downlinePaid: false,
        isCtb: false,
        ctbPeriod: '',
        ctbStatus: '',
        ctbNote: '',
        catatan: 'Langsung deal via WA, KTP dan share lokasi sudah masuk. Siap salin ke Digipos.'
      },

      // 3. RADAR WO — BELUM VISIT H+0 (Banjarnegara)
      {
        id: 'demo-03',
        isDemo: true,
        stage: 'belum_visit',
        orderDate: daysAgo(0),
        psDate: '',
        nama: 'Bpk. Hendro Wijaya',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Perum Kutabanjarnegara Blok C-4, Kec. Banjarnegara',
        area: 'Banjarnegara',
        sto: 'BNJ',
        mapsLink: '',
        lat: '-7.3975',
        lng: '109.6964',
        odp: 'ODP-BNJ-FA/012',
        paket: 'IndiHome Double Speed 75 Mbps',
        harga: 274000,
        aoi: 'AOI-26120001',
        kendalaType: '',
        kendalaNote: 'Input Digipos pagi ini, menunggu penjadwalan visit teknisi area BNJ.',
        teknisiName: 'Teknisi Area BNJ',
        cancelReason: '',
        cancelStatus: '',
        billStatus: '',
        isDownline: false,
        downlineName: '',
        commissionSales: 165000,
        commissionDownline: 0,
        downlinePaid: false,
        isCtb: false,
        ctbPeriod: '',
        ctbStatus: '',
        ctbNote: '',
        catatan: 'Rumah selalu ada orang mulai pukul 09.00 WIB.'
      },

      // 4. RADAR WO — BELUM VISIT H+1 (Wonosobo)
      {
        id: 'demo-04',
        isDemo: true,
        stage: 'belum_visit',
        orderDate: daysAgo(1),
        psDate: '',
        nama: 'Sdr. Bagus Pratama',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Desa Sumberwulan RT 03/01, Kec. Selomerto, Wonosobo',
        area: 'Wonosobo',
        sto: 'WSB',
        mapsLink: '',
        lat: '-7.3639',
        lng: '109.9012',
        odp: 'ODP-WSB-FA/018',
        paket: 'IndiHome 1P Extra Speed 50 Mbps',
        harga: 274000,
        aoi: 'AOI-26120002',
        kendalaType: '',
        kendalaNote: 'Sudah H+1 belum ada kabar kunjungan teknisi. Pelanggan menanyakan estimasi jam pasang.',
        teknisiName: 'Teknisi Area WSB',
        cancelReason: '',
        cancelStatus: '',
        billStatus: '',
        isDownline: false,
        downlineName: '',
        commissionSales: 150000,
        commissionDownline: 0,
        downlinePaid: false,
        isCtb: false,
        ctbPeriod: '',
        ctbStatus: '',
        ctbNote: '',
        catatan: 'Prioritas follow up di Grup Offline hari ini.'
      },

      // 5. RADAR WO — BELUM VISIT H+3+ (Purbalingga)
      {
        id: 'demo-05',
        isDemo: true,
        stage: 'belum_visit',
        orderDate: daysAgo(3),
        psDate: '',
        nama: 'Ibu Siti Nurjanah',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Desa Kalimanah Wetan RT 01/04, Kec. Kalimanah, Purbalingga',
        area: 'Purbalingga',
        sto: 'PBG',
        mapsLink: '',
        lat: '-7.3889',
        lng: '109.3641',
        odp: 'ODP-PBG-FA/021',
        paket: 'IndiHome Double Speed 100 Mbps',
        harga: 307000,
        aoi: 'AOI-26120003',
        kendalaType: '',
        kendalaNote: 'Aging sudah H+3 belum visit. Risiko pelanggan batal jika hari ini tidak terpasang.',
        teknisiName: 'Teknisi Area PBG',
        cancelReason: '',
        cancelStatus: '',
        billStatus: '',
        isDownline: false,
        downlineName: '',
        commissionSales: 195000,
        commissionDownline: 0,
        downlinePaid: false,
        isCtb: false,
        ctbPeriod: '',
        ctbStatus: '',
        ctbNote: '',
        catatan: 'Wajib angkat saat Briefing Zoom Pagi & japri teknisi.'
      },

      // 6. RADAR WO — KENDALA: ESTAFET (Banjarnegara)
      {
        id: 'demo-06',
        isDemo: true,
        stage: 'kendala',
        orderDate: daysAgo(2),
        psDate: '',
        nama: 'Bpk. Agus Santoso',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Desa Sigaluh RT 04/02, Kec. Sigaluh, Banjarnegara',
        area: 'Banjarnegara',
        sto: 'BNJ',
        mapsLink: '',
        lat: '-7.4012',
        lng: '109.7380',
        odp: 'ODP-BNJ-FA/012',
        paket: 'IndiHome 1P Extra Speed 50 Mbps',
        harga: 262800,
        aoi: 'AOI-26120004',
        kendalaType: 'Estafet',
        kendalaNote: 'Penarikan kabel harus melewati 2 atap rumah tetangga; pemilik rumah depan baru pulang kerja sore pukul 16.00.',
        teknisiName: 'Teknisi Area BNJ',
        cancelReason: '',
        cancelStatus: '',
        billStatus: '',
        isDownline: false,
        downlineName: '',
        commissionSales: 150000,
        commissionDownline: 0,
        downlinePaid: false,
        isCtb: false,
        ctbPeriod: '',
        ctbStatus: '',
        ctbNote: '',
        catatan: 'Sudah koordinasi dengan pelanggan untuk bantu izin tetangga.'
      },

      // 7. RADAR WO — KENDALA: TANAM TIANG (Wonosobo)
      {
        id: 'demo-07',
        isDemo: true,
        stage: 'kendala',
        orderDate: daysAgo(4),
        psDate: '',
        nama: 'Ibu Wahyuni Lestari',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Desa Krasak RT 02/05, Kec. Mojotengah, Wonosobo',
        area: 'Wonosobo',
        sto: 'WSB',
        mapsLink: '',
        lat: '-7.3382',
        lng: '109.9034',
        odp: 'ODP-WSB-FA/018',
        paket: 'Telkomsel One Dynamic 50 Mbps (15 GB)',
        harga: 318000,
        aoi: 'AOI-26120005',
        kendalaType: 'Tanam Tiang',
        kendalaNote: 'Jarak tarik 185m menyeberang jalan desa, butuh 1 tiang baru (belum ada jadwal tanam & pengeringan cor).',
        teknisiName: 'Tim Tiang WSB',
        cancelReason: '',
        cancelStatus: '',
        billStatus: '',
        isDownline: false,
        downlineName: '',
        commissionSales: 185000,
        commissionDownline: 0,
        downlinePaid: false,
        isCtb: false,
        ctbPeriod: '',
        ctbStatus: '',
        ctbNote: '',
        catatan: 'Follow up di Grup Tanam Tiang dan eskalasi ke TL Teknis.'
      },

      // 8. RADAR WO — KENDALA: ODP BUTUH PASIF (Purbalingga)
      {
        id: 'demo-08',
        isDemo: true,
        stage: 'kendala',
        orderDate: daysAgo(3),
        psDate: '',
        nama: 'Bpk. Tegar Kurniawan',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Desa Bobotsari RT 05/02, Kec. Bobotsari, Purbalingga',
        area: 'Purbalingga',
        sto: 'PBG',
        mapsLink: '',
        lat: '-7.3145',
        lng: '109.3762',
        odp: 'ODP-PBG-FA/021',
        paket: 'IndiHome Double Speed 75 Mbps',
        harga: 274000,
        aoi: 'AOI-26120006',
        kendalaType: 'ODP Butuh Pasif',
        kendalaNote: 'Port ODP terdekat penuh (8/8 terpakai). Teknisi mengajukan penambahan pasif splitter ke TL Teknis.',
        teknisiName: 'Teknisi Area PBG',
        cancelReason: '',
        cancelStatus: '',
        billStatus: '',
        isDownline: false,
        downlineName: '',
        commissionSales: 165000,
        commissionDownline: 0,
        downlinePaid: false,
        isCtb: false,
        ctbPeriod: '',
        ctbStatus: '',
        ctbNote: '',
        catatan: 'Pantau ketersediaan kuota ODP saat Zoom Pagi.'
      },

      // 9. RADAR WO — KENDALA: WORKFALL (Banjarnegara)
      {
        id: 'demo-09',
        isDemo: true,
        stage: 'kendala',
        orderDate: daysAgo(2),
        psDate: '',
        nama: 'Sdr. Dimas Saputra',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Desa Merden RT 03/04, Kec. Purwanegara, Banjarnegara',
        area: 'Banjarnegara',
        sto: 'MJA',
        mapsLink: '',
        lat: '-7.4418',
        lng: '109.5674',
        odp: 'ODP-MJA-FB/007',
        paket: 'EZnet 20 Mbps',
        harga: 175000,
        aoi: 'AOI-26120007',
        kendalaType: 'Workfall',
        kendalaNote: 'Order nyangkut status workfall akibat koordinat titik rumah bergeser di sistem. Butuh push/validasi ulang.',
        teknisiName: 'Teknisi Area MJA',
        cancelReason: '',
        cancelStatus: '',
        billStatus: '',
        isDownline: false,
        downlineName: '',
        commissionSales: 90000,
        commissionDownline: 0,
        downlinePaid: false,
        isCtb: false,
        ctbPeriod: '',
        ctbStatus: '',
        ctbNote: '',
        catatan: 'Koordinasi dengan TL Sales & TL Teknis untuk cek tiket AOI.'
      },

      // 10. RADAR WO — KENDALA: MENTOK (Wonosobo)
      {
        id: 'demo-10',
        isDemo: true,
        stage: 'kendala',
        orderDate: daysAgo(5),
        psDate: '',
        nama: 'Bpk. Nurul Huda',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Desa Sendangsari RT 01/03, Kec. Garung, Wonosobo',
        area: 'Wonosobo',
        sto: 'WSB',
        mapsLink: '',
        lat: '-7.3025',
        lng: '109.9218',
        odp: 'ODP-WSB-FA/018',
        paket: 'IndiHome 1P Extra Speed 50 Mbps',
        harga: 274000,
        aoi: 'AOI-26120008',
        kendalaType: 'Mentok',
        kendalaNote: 'Jarak ke ODP terdekat lebih dari 300m dan terhalang jalur tegangan menengah. Pertimbangkan alih ke Orbit EZnet Wireless.',
        teknisiName: 'Teknisi Area WSB',
        cancelReason: '',
        cancelStatus: '',
        billStatus: '',
        isDownline: false,
        downlineName: '',
        commissionSales: 150000,
        commissionDownline: 0,
        downlinePaid: false,
        isCtb: false,
        ctbPeriod: '',
        ctbStatus: '',
        ctbNote: '',
        catatan: 'Jika tetap mentok, tawarkan Orbit Wireless atau proses Moban Cancel.'
      },

      // 11. ARSIP CANCEL AO / MOBAN CANCEL (Purbalingga) — Khusus Mbak Meylin & Mbak Eka
      {
        id: 'demo-11',
        isDemo: true,
        stage: 'cancel_ao',
        orderDate: daysAgo(6),
        psDate: '',
        nama: 'Sdr. Rendi Firmansyah',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Desa Padamara RT 02/01, Kec. Padamara, Purbalingga',
        area: 'Purbalingga',
        sto: 'PBG',
        mapsLink: '',
        lat: '-7.3764',
        lng: '109.3359',
        odp: 'ODP-PBG-FA/021',
        paket: 'IndiHome 2P Internet + TV 50 Mbps',
        harga: 345000,
        aoi: 'AOI-26120009',
        kendalaType: '',
        kendalaNote: '',
        teknisiName: '',
        cancelReason: 'Pelanggan batal pasang karena mendadak pindah tugas kerja ke luar kota.',
        cancelStatus: 'Diajukan',
        billStatus: '',
        isDownline: false,
        downlineName: '',
        commissionSales: 0,
        commissionDownline: 0,
        downlinePaid: false,
        isCtb: false,
        ctbPeriod: '',
        ctbStatus: '',
        ctbNote: '',
        catatan: 'Sudah ajukan Moban Cancel, pantau penyelesaian lewat Mbak Meylin / Mbak Eka.'
      },

      // 12. SUDAH PS — KAWAL BILL 1 (ZONA RAWAN B1–B2) + ORDER DOWNLINE (BELUM DIBAYAR) + PENGAJUAN CTB (Banjarnegara)
      {
        id: 'demo-12',
        isDemo: true,
        stage: 'ps',
        orderDate: daysAgo(12),
        psDate: daysAgo(10),
        nama: 'Ibu Tri Wahyuningsih',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Desa Bawang RT 02/02, Kec. Bawang, Banjarnegara',
        area: 'Banjarnegara',
        sto: 'BNJ',
        mapsLink: '',
        lat: '-7.3941',
        lng: '109.6345',
        odp: 'ODP-BNJ-FA/012',
        paket: 'Telkomsel One Dynamic 50 Mbps (30 GB)',
        harga: 315000,
        aoi: 'AOI-26120010',
        kendalaType: '',
        kendalaNote: '',
        teknisiName: 'Teknisi Area BNJ',
        cancelReason: '',
        cancelStatus: '',
        billStatus: 'Menunggu Bill 1',
        isDownline: true,
        downlineName: 'Mitra Rudi (Bawang)',
        commissionSales: 185000,
        commissionDownline: 75000,
        downlinePaid: false,
        isCtb: true,
        ctbPeriod: ctbMonthNow,
        ctbStatus: 'Terkumpul',
        ctbNote: 'PS aktif normal, kumpulkan untuk pengiriman ke Mbak Rin tanggal 6 bulan depan.',
        catatan: 'Order masuk dari mitra downline. Ingatkan bayar Bill 1 tepat waktu & minta ulasan Google Bisnis.'
      },

      // 13. SUDAH PS — KAWAL BILL 2 (ZONA RAWAN B1–B2) + PENGAJUAN CTB (Wonosobo)
      {
        id: 'demo-13',
        isDemo: true,
        stage: 'ps',
        orderDate: monthsAgo(1, 14),
        psDate: monthsAgo(1, 16),
        nama: 'Bpk. Eko Purwanto',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Desa Kertek RT 04/01, Kec. Kertek, Wonosobo',
        area: 'Wonosobo',
        sto: 'KRT',
        mapsLink: '',
        lat: '-7.3881',
        lng: '109.9468',
        odp: 'ODP-KRT-FD/004',
        paket: 'IndiHome Double Speed 100 Mbps',
        harga: 318000,
        aoi: 'AOI-26110011',
        kendalaType: '',
        kendalaNote: '',
        teknisiName: 'Teknisi Area KRT',
        cancelReason: '',
        cancelStatus: '',
        billStatus: 'Lancar',
        isDownline: false,
        downlineName: '',
        commissionSales: 195000,
        commissionDownline: 0,
        downlinePaid: false,
        isCtb: true,
        ctbPeriod: ctbMonthNow,
        ctbStatus: 'Siap Kirim Tgl 6',
        ctbNote: 'Bill 1 sudah lunas via VA, masuk daftar kirim CTB ke Mbak Rin tgl 6.',
        catatan: 'Zona rawan B2 — kirim pengingat ramah 3 hari sebelum jatuh tempo.'
      },

      // 14. SUDAH PS — KAWAL BILL 4 (KAWAL INSENTIF B3–B6) + ORDER DOWNLINE (SUDAH DIBAYAR) (Purbalingga)
      {
        id: 'demo-14',
        isDemo: true,
        stage: 'ps',
        orderDate: monthsAgo(3, 9),
        psDate: monthsAgo(3, 11),
        nama: 'Ibu Endang Susilowati',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Kel. Purbalingga Lor RT 01/02, Kec. Purbalingga',
        area: 'Purbalingga',
        sto: 'PBG',
        mapsLink: '',
        lat: '-7.3852',
        lng: '109.3669',
        odp: 'ODP-PBG-FA/021',
        paket: 'IndiHome Double Speed 75 Mbps',
        harga: 274000,
        aoi: 'AOI-26090012',
        kendalaType: '',
        kendalaNote: '',
        teknisiName: 'Teknisi Area PBG',
        cancelReason: '',
        cancelStatus: '',
        billStatus: 'Lancar',
        isDownline: true,
        downlineName: 'Mitra Andi (PBG)',
        commissionSales: 165000,
        commissionDownline: 65000,
        downlinePaid: true,
        isCtb: false,
        ctbPeriod: '',
        ctbStatus: 'Sudah Dikirim',
        ctbNote: 'CTB sudah beres periode sebelumnya.',
        catatan: 'Pembayaran lancar B1–B3, komisi downline sudah ditransfer.'
      },

      // 15. SUDAH PS — LULUS >6 BULAN (Banjarnegara)
      {
        id: 'demo-15',
        isDemo: true,
        stage: 'ps',
        orderDate: monthsAgo(7, 5),
        psDate: monthsAgo(7, 7),
        nama: 'Bpk. Bambang Sutrisno',
        hp: '',
        nik: '',
        email: '',
        alamat: 'Kel. Semarang RT 03/02, Kec. Banjarnegara',
        area: 'Banjarnegara',
        sto: 'BNJ',
        mapsLink: '',
        lat: '-7.3928',
        lng: '109.6915',
        odp: 'ODP-BNJ-FA/012',
        paket: 'IndiHome Double Speed 150 Mbps',
        harga: 340500,
        aoi: 'AOI-26050013',
        kendalaType: '',
        kendalaNote: '',
        teknisiName: 'Teknisi Area BNJ',
        cancelReason: '',
        cancelStatus: '',
        billStatus: 'Lancar',
        isDownline: false,
        downlineName: '',
        commissionSales: 225000,
        commissionDownline: 0,
        downlinePaid: false,
        isCtb: false,
        ctbPeriod: '',
        ctbStatus: 'Sudah Dikirim',
        ctbNote: '',
        catatan: 'Lulus kawal 6 bulan dengan pembayaran rutin lancar. Berpotensi jadi sumber referensi tetangga.'
      }
    ];
  }

  function readArray(key) {
    try {
      const raw = global.localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.warn('[RK18_DEMO] Gagal membaca localStorage:', key, err);
      return [];
    }
  }

  function writeArray(key, arr) {
    try {
      global.localStorage.setItem(key, JSON.stringify(arr));
      return true;
    } catch (err) {
      console.error('[RK18_DEMO] Gagal menyimpan localStorage:', key, err);
      return false;
    }
  }

  function isDemoItem(item) {
    if (!item || typeof item !== 'object') return false;
    return item.isDemo === true || (typeof item.id === 'string' && item.id.indexOf('demo-') === 0);
  }

  function hasDemoData() {
    const orders = readArray(STORAGE_KEYS.orders);
    const odps = readArray(STORAGE_KEYS.odps);
    return orders.some(isDemoItem) || odps.some(isDemoItem);
  }

  function loadDemoData() {
    const existingOrders = readArray(STORAGE_KEYS.orders).filter(function (o) {
      return !isDemoItem(o);
    });
    const existingOdps = readArray(STORAGE_KEYS.odps).filter(function (o) {
      return !isDemoItem(o);
    });

    const demoOrders = buildDemoOrders();
    const demoOdps = buildDemoOdps();

    const mergedOrders = demoOrders.concat(existingOrders);
    const mergedOdps = existingOdps.concat(demoOdps);

    writeArray(STORAGE_KEYS.orders, mergedOrders);
    writeArray(STORAGE_KEYS.odps, mergedOdps);

    if (global.RK18_APP && typeof global.RK18_APP.refreshAll === 'function') {
      global.RK18_APP.refreshAll('15 Data Demo + 6 titik ODP sampel berhasil dimuat.');
    }

    return {
      addedOrders: demoOrders.length,
      addedOdps: demoOdps.length,
      totalOrders: mergedOrders.length,
      totalOdps: mergedOdps.length
    };
  }

  function clearDemoData() {
    const allOrders = readArray(STORAGE_KEYS.orders);
    const allOdps = readArray(STORAGE_KEYS.odps);

    const keptOrders = allOrders.filter(function (o) {
      return !isDemoItem(o);
    });
    const keptOdps = allOdps.filter(function (o) {
      return !isDemoItem(o);
    });

    const removedOrders = allOrders.length - keptOrders.length;
    const removedOdps = allOdps.length - keptOdps.length;

    writeArray(STORAGE_KEYS.orders, keptOrders);
    writeArray(STORAGE_KEYS.odps, keptOdps);

    if (global.RK18_APP && typeof global.RK18_APP.refreshAll === 'function') {
      const msg = removedOrders > 0 || removedOdps > 0
        ? `Data demo dihapus (${removedOrders} WO & ${removedOdps} ODP sampel). Data asli tetap aman.`
        : 'Tidak ada data demo yang perlu dihapus.';
      global.RK18_APP.refreshAll(msg);
    }

    return {
      removedOrders: removedOrders,
      removedOdps: removedOdps,
      remainingOrders: keptOrders.length,
      remainingOdps: keptOdps.length
    };
  }

  global.RK18_DEMO = {
    STORAGE_KEYS: STORAGE_KEYS,
    buildDemoOrders: buildDemoOrders,
    buildDemoOdps: buildDemoOdps,
    hasDemoData: hasDemoData,
    loadDemoData: loadDemoData,
    clearDemoData: clearDemoData
  };
})(window);
