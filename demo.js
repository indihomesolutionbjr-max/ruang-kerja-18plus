/**
 * Ruang Kerja 18+ — 15 Data Demo Lengkap (demo.js) v7.0 FINAL
 * Mencakup semua skenario:
 * - Paket BJR/PBG (termasuk 30 Mbps & 50 Mbps Booster 150 Mbps) & Paket Wonosobo.
 * - Prospek, Siap Input, Belum Visit (BJR & Wonosobo Push Only).
 * - Kendala: Tanam Tiang BJR, P2P BJR, ODP Butuh Pasif BJR, Tanam Tiang PBG (Cek Kolaborasi), & Mentok.
 * - Cancel AO (Aktif BJR & Cancel Done PBG -> RE saja).
 * - Sudah PS (Belum Bayar QRIS/VA & Sudah Bayar Ulasan) + Downline.
 * - CTB 2 Folder terpisah (Folder 1 Banjarnegara vs Folder 2 Purbalingga & Wonosobo — No. Internet saja).
 * - Sampel Laporan Sore + Lokasi TMW/CFD untuk tes Rekap KPI ke Martian (@martianeks).
 */

(function (global) {
  'use strict';

  const ORDER_KEY = 'rk18_orders_v2';
  const REPORT_KEY = 'rk18_reports_v2';
  const BRIEF_KEY = 'rk18_briefing_dates_v1';

  function daysAgoISO(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function buildDemoOrders() {
    return [
      // 1-2. Prospek (BJR paket 30 Mbps & Wonosobo Promo 171)
      {
        id: 'demo-1', isDemo: true, stage: 'prospek', orderType: 'PSB', orderDate: daysAgoISO(0),
        nama: 'Budi Santoso', hp: '081234560001', area: 'Banjarnegara',
        paket: 'One Dynamic 30 Mbps + 30GB', speed: '30 Mbps', harga: 246150, commissionSales: 164798,
        odp: 'ODP-BJR-FA/01', odpDistance: 85, odpAv: 4, catatan: 'Tunggu konfirmasi istri sore ini.'
      },
      {
        id: 'demo-2', isDemo: true, stage: 'prospek', orderType: 'PSB', orderDate: daysAgoISO(1),
        nama: 'Siti Rahayu', hp: '081234560002', area: 'Wonosobo',
        paket: 'One Dynamic Promo 20 Mbps + 30GB', speed: '20 Mbps', harga: 171950, commissionSales: 68136,
        odp: 'ODP-WOS-FA/04', odpDistance: 120, odpAv: 3, catatan: 'Minta dikirim brosur Wonosobo lagi.'
      },

      // 3-4. Siap Input / Order (BJR 50 Mbps Booster 150 Mbps & CULOK CTB BJR)
      {
        id: 'demo-3', isDemo: true, stage: 'siap_digipos', orderType: 'PSB', orderDate: daysAgoISO(0),
        nama: 'Agus Setiawan', hp: '081234560003', email: 'agus.setiawan@gmail.com', area: 'Banjarnegara',
        paket: 'One Dynamic 50 Mbps + 30GB (Booster 150 Mbps)', speed: '50 Mbps', harga: 296100, commissionSales: 199290,
        alamat: 'Desa Purwareja Klampok RT 02/03, Banjarnegara', lat: '-7.470120', lng: '109.439810',
        odp: 'ODP-KLP-FA/07', odpDistance: 95, odpAv: 5
      },
      {
        id: 'demo-4', isDemo: true, stage: 'siap_digipos', orderType: 'CULOK', oldInternetId: '121455667788', isCtb: true, ctbStatus: 'Terkumpul', orderDate: daysAgoISO(0),
        nama: 'Hendra Wijaya', hp: '081234560004', email: 'hendra.w@gmail.com', area: 'Banjarnegara',
        paket: 'Internet 75 Mbps (Booster 200 Mbps)', speed: '75 Mbps', harga: 273900, commissionSales: 183960,
        alamat: 'Kel. Krandegan RT 04/01, Banjarnegara', lat: '-7.397110', lng: '109.696220',
        odp: 'ODP-BJR-FC/12', odpDistance: 60, odpAv: 2
      },

      // 5-6. Belum Visit (BJR H+1 & Wonosobo H+3 Push Only)
      {
        id: 'demo-5', isDemo: true, stage: 'belum_visit', orderType: 'PSB', orderDate: daysAgoISO(1),
        nama: 'Dewi Lestari', hp: '081234560005', email: 'dewi.lestari@gmail.com', area: 'Banjarnegara',
        aoi: 'AOI-882101', paket: 'One Dynamic 20 Mbps + 30GB', speed: '20 Mbps', harga: 229500, commissionSales: 153300,
        alamat: 'Desa Mandiraja Kulon RT 01/02, Banjarnegara', odp: 'ODP-MDR-FA/03', odpDistance: 110, odpAv: 4
      },
      {
        id: 'demo-6', isDemo: true, stage: 'belum_visit', orderType: 'PSB', orderDate: daysAgoISO(3),
        nama: 'Rian Pratama', hp: '081234560006', email: 'rian.p@gmail.com', area: 'Wonosobo',
        aoi: 'AOI-882102', paket: 'Internet 100 Mbps (Booster 200 Mbps)', speed: '100 Mbps', harga: 318300, commissionSales: 206955,
        alamat: 'Kel. Jaraksari RT 03/04, Wonosobo', odp: 'ODP-WOS-FB/09', odpDistance: 140, odpAv: 3
      },

      // 7-11. Kendala Lapangan (Tanam Tiang BJR, P2P BJR, Pasif BJR, Tanam Tiang PBG + CTB PBG, Mentok PBG)
      {
        id: 'demo-7', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(2),
        nama: 'Slamet Riyadi', hp: '081234560007', email: 'slamet.r@gmail.com', area: 'Banjarnegara',
        aoi: 'AOI-882103', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, commissionSales: 176295,
        alamat: 'Desa Tapen RT 02/01, Wanadadi, Banjarnegara', odp: 'ODP-WND-FA/05', odpDistance: 210,
        kendalaType: 'Tanam Tiang', tiangCount: 2, izinStatus: 'Sudah Clear', tiangPlanted: false, kendalaDone: false,
        kendalaNote: 'Izin pemilik lahan sudah clear saat survei teknisi, butuh 2 tiang.'
      },
      {
        id: 'demo-8', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(2),
        nama: 'Wahyudi', hp: '081234560008', email: 'wahyudi@gmail.com', area: 'Banjarnegara',
        aoi: 'AOI-882104', paket: 'One Dynamic 50 Mbps + 50GB (Booster 150 Mbps)', speed: '50 Mbps', harga: 307200, commissionSales: 206955,
        alamat: 'Desa Gumiwang RT 05/02, Purwanegara', odp: 'ODP-PWN-FA/02', odpDistance: 185,
        kendalaType: 'P2P', izinStatus: 'Belum Clear', kendalaDone: false,
        kendalaNote: 'Solusi P2P lewat rumah tetangga depan, masih menunggu izin pemilik rumah.'
      },
      {
        id: 'demo-9', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(1),
        nama: 'Nurul Hidayah', hp: '081234560009', email: 'nurul.h@gmail.com', area: 'Banjarnegara',
        aoi: 'AOI-882105', paket: 'One Dynamic 75 Mbps + 30GB (Booster 200 Mbps)', speed: '75 Mbps', harga: 318300, commissionSales: 214620,
        alamat: 'Desa Parakancanggah RT 01/05, Banjarnegara', odp: 'ODP-BJR-FD/08', odpDistance: 75, odpAv: 0,
        kendalaType: 'ODP Butuh Pasif', kendalaDone: false,
        kendalaNote: 'Port ODP penuh, teknisi sudah cek ODP aman bisa ditambah pasif.'
      },
      {
        id: 'demo-10', isDemo: true, stage: 'kendala', orderType: 'CULOK', oldInternetId: '121433221100', isCtb: true, ctbStatus: 'Terkumpul', orderDate: daysAgoISO(2),
        nama: 'Arif Hidayat', hp: '081234560010', email: 'arif.h@gmail.com', area: 'Purbalingga',
        aoi: 'AOI-882106', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, commissionSales: 176295,
        alamat: 'Desa Bukateja RT 04/02, Purbalingga', odp: 'ODP-PBG-FB/09', odpDistance: 220,
        kendalaType: 'Tanam Tiang', tiangCount: 1, izinStatus: 'Sudah Clear', tiangPlanted: false, kendalaDone: false,
        kendalaNote: 'Butuh 1 tiang area Purbalingga — cek progres di Grup Kolaborasi & push ke Mas Abbas.'
      },
      {
        id: 'demo-11', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(1),
        nama: 'Taufik Hidayat', hp: '081234560011', email: 'taufik.h@gmail.com', area: 'Purbalingga',
        aoi: 'AOI-882107', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, commissionSales: 176295,
        alamat: 'Desa Kemangkon RT 04/03, Purbalingga', odp: 'ODP-BBT-FE/01', odpDistance: 360,
        kendalaType: 'Mentok', mentokDate: daysAgoISO(0), kendalaDone: false,
        kendalaNote: 'Jarak tarikan lebih dari 350 meter dan belum ada tiang maupun ODP di jalur rumah.'
      },

      // 12-13. Cancel AO (1 aktif BJR butuh Workfall, 1 Cancel Done PBG -> RE saja)
      {
        id: 'demo-12', isDemo: true, stage: 'cancel_ao', orderType: 'PSB', orderDate: daysAgoISO(4),
        nama: 'Fajar Nugroho', hp: '081234560012', area: 'Banjarnegara',
        aoi: 'AOI-882108', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, commissionSales: 176295,
        cancelReason: 'Salah pilih paket di input awal, akan buat WO baru.', workfallDone: false, cancelDone: false
      },
      {
        id: 'demo-13', isDemo: true, stage: 'cancel_ao', orderType: 'PSB', orderDate: daysAgoISO(5),
        nama: 'Eko Prasetyo', hp: '081234560013', area: 'Purbalingga',
        aoi: 'AOI-882109', paket: 'One Dynamic Promo 20 Mbps + 30GB', speed: '20 Mbps', harga: 171950, commissionSales: 68136,
        cancelReason: 'Sudah cancel via Mbak Meylin & ganti WO baru.', workfallDone: true, cancelDone: true
      },

      // 14-15. Sudah PS (BJR belum bayar + Downline + CTB BJR, dan Wonosobo sudah bayar + CTB Wonosobo)
      {
        id: 'demo-14', isDemo: true, stage: 'ps', orderType: 'CULOK', oldInternetId: '121499887766', isCtb: true, ctbStatus: 'Terkumpul', orderDate: daysAgoISO(2), psDate: daysAgoISO(0), psPaid: false,
        nama: 'Yuni Kartika', hp: '081234560014', area: 'Banjarnegara',
        aoi: 'AOI-882110', paket: 'One Dynamic 100 Mbps + 30GB (Booster 300 Mbps)', speed: '100 Mbps', harga: 351600, commissionSales: 237615,
        odp: 'ODP-BJR-FA/09',
        isDownline: true, downlineName: 'Mas Dani', commissionDownline: 75000, downlinePaid: false
      },
      {
        id: 'demo-15', isDemo: true, stage: 'ps', orderType: 'CULOK', oldInternetId: '121477665544', isCtb: true, ctbStatus: 'Terkumpul', orderDate: daysAgoISO(6), psDate: daysAgoISO(3), psPaid: true,
        nama: 'Dian Purnama', hp: '081234560015', area: 'Wonosobo',
        aoi: 'AOI-882111', paket: 'One Dynamic 100 Mbps + 30GB (Booster 200 Mbps)', speed: '100 Mbps', harga: 362700, commissionSales: 237615,
        odp: 'ODP-WOS-FA/02',
        isDownline: true, downlineName: 'Mbak Rina', commissionDownline: 75000, downlinePaid: true
      }
    ];
  }

  function buildDemoReports() {
    return [
      {
        id: 'demo-rep-1', isDemo: true, date: daysAgoISO(0),
        djpOdp: 12, prospekHomepass: 45, brosur: 35, dealOt: 2, dealLuar: 1, deal: 3,
        isTmwCfd: true, tmwLocation: 'Alun-Alun Banjarnegara',
        text: 'LAPORAN KEGIATAN & DEAL (Demo)\nAktivitas Khusus: TMW / CFD — Lokasi: Alun-Alun Banjarnegara\nDJP ODP: 12 | Prospek Homepass: 45'
      },
      {
        id: 'demo-rep-2', isDemo: true, date: daysAgoISO(3),
        djpOdp: 15, prospekHomepass: 60, brosur: 40, dealOt: 1, dealLuar: 1, deal: 2,
        isTmwCfd: true, tmwLocation: 'CFD Alun-Alun Wonosobo',
        text: 'LAPORAN KEGIATAN & DEAL (Demo)\nAktivitas Khusus: TMW / CFD — Lokasi: CFD Alun-Alun Wonosobo\nDJP ODP: 15 | Prospek Homepass: 60'
      }
    ];
  }

  function readArr(key) {
    try { const r = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(r) ? r : []; } catch (_) { return []; }
  }

  function hasDemoData() {
    return readArr(ORDER_KEY).some((o) => o && o.isDemo);
  }

  function loadDemoData() {
    const cleanOrders = readArr(ORDER_KEY).filter((o) => !o || !o.isDemo);
    localStorage.setItem(ORDER_KEY, JSON.stringify([...buildDemoOrders(), ...cleanOrders]));

    const cleanReports = readArr(REPORT_KEY).filter((r) => !r || !r.isDemo);
    localStorage.setItem(REPORT_KEY, JSON.stringify([...buildDemoReports(), ...cleanReports]));

    const briefs = new Set(readArr(BRIEF_KEY));
    [0, 1, 2, 3, 4].forEach((n) => briefs.add(daysAgoISO(n)));
    localStorage.setItem(BRIEF_KEY, JSON.stringify(Array.from(briefs).sort()));

    if (global.RK18_APP && global.RK18_APP.refreshAll) {
      global.RK18_APP.refreshAll('15 Data Demo + sampel KPI & TMW/CFD berhasil dimuat.');
    }
  }

  function clearDemoData() {
    const cleanOrders = readArr(ORDER_KEY).filter((o) => !o || !o.isDemo);
    localStorage.setItem(ORDER_KEY, JSON.stringify(cleanOrders));

    const cleanReports = readArr(REPORT_KEY).filter((r) => !r || !r.isDemo);
    localStorage.setItem(REPORT_KEY, JSON.stringify(cleanReports));

    if (global.RK18_APP && global.RK18_APP.refreshAll) {
      global.RK18_APP.refreshAll('Semua Data Demo dihapus.');
    }
  }

  global.RK18_DEMO = { hasDemoData, loadDemoData, clearDemoData };
})(window);
