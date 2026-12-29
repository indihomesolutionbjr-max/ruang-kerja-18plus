/**
 * Ruang Kerja 18+ — 15 Data Demo Lengkap (demo.js) v6.0
 * Mencakup semua skenario: Prospek, Siap Input, Belum Visit (H+0 s/d H+3),
 * Kendala (Tanam Tiang, P2P, ODP Butuh Pasif, Workfall, Mentok),
 * Cancel AO (Aktif & Done), Sudah PS (Bayar QRIS/VA & Ulasan), Downline, CTB, serta sampel Laporan KPI.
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
      // 1-2. Prospek
      {
        id: 'demo-1', isDemo: true, stage: 'prospek', orderType: 'PSB', orderDate: daysAgoISO(0),
        nama: 'Budi Santoso', hp: '081234560001', area: 'Banjarnegara',
        paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, commissionSales: 176295,
        odp: 'ODP-BJR-FA/01', odpDistance: 85, odpAv: 4, catatan: 'Tunggu konfirmasi istri sore ini.'
      },
      {
        id: 'demo-2', isDemo: true, stage: 'prospek', orderType: 'PSB', orderDate: daysAgoISO(1),
        nama: 'Siti Rahayu', hp: '081234560002', area: 'Purbalingga',
        paket: 'One Dynamic Promo 20 Mbps + 30GB', speed: '20 Mbps', harga: 171950, commissionSales: 68136,
        odp: 'ODP-PBG-FB/04', odpDistance: 120, odpAv: 3, catatan: 'Minta dikirim brosur lagi.'
      },

      // 3-4. Siap Input (Order)
      {
        id: 'demo-3', isDemo: true, stage: 'siap_digipos', orderType: 'PSB', orderDate: daysAgoISO(0),
        nama: 'Agus Setiawan', hp: '081234560003', email: 'agus.setiawan@gmail.com', area: 'Banjarnegara',
        paket: 'One Dynamic 75 Mbps + 30GB (Booster 200 Mbps)', speed: '75 Mbps', harga: 318300, commissionSales: 214620,
        alamat: 'Desa Purwareja Klampok RT 02/03, Banjarnegara', lat: '-7.470120', lng: '109.439810',
        odp: 'ODP-KLP-FA/07', odpDistance: 95, odpAv: 5
      },
      {
        id: 'demo-4', isDemo: true, stage: 'siap_digipos', orderType: 'CULOK', oldInternetId: '121455667788', orderDate: daysAgoISO(0),
        nama: 'Hendra Wijaya', hp: '081234560004', email: 'hendra.w@gmail.com', area: 'Banjarnegara',
        paket: 'Internet 75 Mbps (Booster 200 Mbps)', speed: '75 Mbps', harga: 273900, commissionSales: 183960,
        alamat: 'Kel. Krandegan RT 04/01, Banjarnegara', lat: '-7.397110', lng: '109.696220',
        odp: 'ODP-BJR-FC/12', odpDistance: 60, odpAv: 2
      },

      // 5-6. Belum Visit (H+1 & H+3)
      {
        id: 'demo-5', isDemo: true, stage: 'belum_visit', orderType: 'PSB', orderDate: daysAgoISO(1),
        nama: 'Dewi Lestari', hp: '081234560005', email: 'dewi.lestari@gmail.com', area: 'Banjarnegara',
        aoi: 'AOI-882101', paket: 'One Dynamic 20 Mbps + 30GB', speed: '20 Mbps', harga: 229500, commissionSales: 153300,
        alamat: 'Desa Mandiraja Kulon RT 01/02, Banjarnegara', odp: 'ODP-MDR-FA/03', odpDistance: 110, odpAv: 4
      },
      {
        id: 'demo-6', isDemo: true, stage: 'belum_visit', orderType: 'PSB', orderDate: daysAgoISO(3),
        nama: 'Rian Pratama', hp: '081234560006', email: 'rian.p@gmail.com', area: 'Purbalingga',
        aoi: 'AOI-882102', paket: 'Internet 100 Mbps (Booster 300 Mbps)', speed: '100 Mbps', harga: 307200, commissionSales: 206955,
        alamat: 'Desa Bukateja RT 03/04, Purbalingga', odp: 'ODP-BKT-FB/09', odpDistance: 140, odpAv: 3
      },

      // 7-11. Kendala Lapangan (Tanam Tiang, P2P, ODP Butuh Pasif, Workfall, Mentok)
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
        aoi: 'AOI-882104', paket: 'One Dynamic 50 Mbps + 30GB (Booster 75 Mbps)', speed: '50 Mbps', harga: 334950, commissionSales: 226118,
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
        id: 'demo-10', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(1),
        nama: 'Taufik Hidayat', hp: '081234560010', email: 'taufik.h@gmail.com', area: 'Purbalingga',
        aoi: 'AOI-882106', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, commissionSales: 176295,
        alamat: 'Desa Kemangkon RT 04/03, Purbalingga', odp: 'ODP-PBG-FE/01', odpDistance: 360,
        kendalaType: 'Mentok', mentokDate: daysAgoISO(0), kendalaDone: false,
        kendalaNote: 'Jarak tarikan lebih dari 350 meter dan belum ada tiang maupun ODP di jalur rumah.'
      },

      // 11-12. Cancel AO (1 aktif, 1 sudah Done -> masuk RE saja)
      {
        id: 'demo-11', isDemo: true, stage: 'cancel_ao', orderType: 'PSB', orderDate: daysAgoISO(4),
        nama: 'Fajar Nugroho', hp: '081234560011', area: 'Banjarnegara',
        aoi: 'AOI-882107', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, commissionSales: 176295,
        cancelReason: 'Salah pilih paket di input awal, akan buat WO baru.', workfallDone: false, cancelDone: false
      },
      {
        id: 'demo-12', isDemo: true, stage: 'cancel_ao', orderType: 'PSB', orderDate: daysAgoISO(5),
        nama: 'Eko Prasetyo', hp: '081234560012', area: 'Banjarnegara',
        aoi: 'AOI-882108', paket: 'One Dynamic Promo 20 Mbps + 30GB', speed: '20 Mbps', harga: 171950, commissionSales: 68136,
        cancelReason: 'Sudah cancel & ganti WO baru.', workfallDone: true, cancelDone: true
      },

      // 13-15. Sudah PS (termasuk Downline & CTB)
      {
        id: 'demo-13', isDemo: true, stage: 'ps', orderType: 'PSB', orderDate: daysAgoISO(2), psDate: daysAgoISO(0), psPaid: false,
        nama: 'Yuni Kartika', hp: '081234560013', area: 'Banjarnegara',
        aoi: 'AOI-882109', paket: 'One Dynamic 100 Mbps + 30GB (Booster 300 Mbps)', speed: '100 Mbps', harga: 351600, commissionSales: 237615,
        isDownline: true, downlineName: 'Mas Dani', commissionDownline: 75000, downlinePaid: false
      },
      {
        id: 'demo-14', isDemo: true, stage: 'ps', orderType: 'CULOK', oldInternetId: '121499887766', orderDate: daysAgoISO(6), psDate: daysAgoISO(4), psPaid: true,
        nama: 'Heri Susanto', hp: '081234560014', area: 'Banjarnegara',
        aoi: 'AOI-882110', paket: 'Internet 150 Mbps (Booster 500 Mbps)', speed: '150 Mbps', harga: 340500, commissionSales: 229950,
        isCtb: true, ctbStatus: 'Terkumpul',
        isDownline: true, downlineName: 'Mbak Rina', commissionDownline: 75000, downlinePaid: true
      },
      {
        id: 'demo-15', isDemo: true, stage: 'ps', orderType: 'PSB', orderDate: daysAgoISO(10), psDate: daysAgoISO(8), psPaid: true,
        nama: 'Dian Purnama', hp: '081234560015', area: 'Purbalingga',
        aoi: 'AOI-882111', paket: 'One Dynamic 200 Mbps + 30GB (Booster 500 Mbps)', speed: '200 Mbps', harga: 412650, commissionSales: 307750
      }
    ];
  }

  function buildDemoReports() {
    return [
      {
        id: 'demo-rep-1', isDemo: true, date: daysAgoISO(0),
        djpOdp: 12, prospekHomepass: 45, brosur: 35, dealOt: 2, dealLuar: 1, deal: 3, isTmwCfd: true,
        text: 'LAPORAN KEGIATAN & DEAL (Demo)\nDJP ODP: 12 | Prospek Homepass: 45 | TMW/CFD'
      },
      {
        id: 'demo-rep-2', isDemo: true, date: daysAgoISO(2),
        djpOdp: 15, prospekHomepass: 60, brosur: 40, dealOt: 1, dealLuar: 1, deal: 2, isTmwCfd: false,
        text: 'LAPORAN KEGIATAN & DEAL (Demo)\nDJP ODP: 15 | Prospek Homepass: 60'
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
      global.RK18_APP.refreshAll('15 Data Demo + sampel KPI berhasil dimuat.');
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
