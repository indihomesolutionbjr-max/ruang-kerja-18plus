/**
 * Ruang Kerja 18+ — 30 Data Demo Lengkap (demo.js) v8.1 FINAL
 * Sebaran lengkap 30 WO lintas Banjarnegara, Purbalingga & Wonosobo:
 * - 3 Prospek (BJR, PBG, WSB)
 * - 3 Order / Siap Input (PSB, CULOK/CTB, Downline)
 * - 5 Belum Visit (H+0 tampil Grup Offline & Laporan Input; H+1 s/d H+3+ bersih tanpa keduanya)
 * - 11 Kendala Lapangan (Semua 6 kategori terisi: Estafet, Tanam Tiang Belum & Sudah Ditanam, P2P, ODP Butuh Pasif, Workfall, Mentok)
 * - 3 Arsip Cancel AO (Aktif BJR butuh Workfall, Aktif WSB langsung Cancel, Cancel Done PBG -> RE saja)
 * - 5 Sudah PS (3 PS bulan ini, 1 PS bulan lalu = Bill 1 Prorata, 1 PS 2 bulan lalu = Bill 2 Full; lengkap Downline, Teknisi & CTB 2 Folder)
 * - 2 Riwayat Laporan Sore (termasuk kemarin untuk Zoom Pagi, multi-lokasi GPS + TMW/CFD untuk Rekap KPI Martian)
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

  // Helper tanggal lintas bulan kalender agar Bill 1 (Prorata) & Bill 2 (Full) selalu akurat
  function monthsAgoISO(monthsBack, dayOfMonth) {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth() - monthsBack, dayOfMonth || 12);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function buildDemoOrders() {
    return [
      // ===== 1-3. PROSPEK (3) =====
      {
        id: 'demo-1', isDemo: true, stage: 'prospek', orderType: 'PSB', orderDate: daysAgoISO(0),
        nama: 'Budi Santoso', hp: '081234560001', area: 'Banjarnegara',
        paket: 'One Dynamic 30 Mbps + 30GB', speed: '30 Mbps', harga: 246150, installFee: 99000, commissionSales: 164798,
        odp: 'ODP-BJR-FA/01', odpDistance: 85, odpAv: 4, catatan: 'Tunggu konfirmasi istri sore ini.'
      },
      {
        id: 'demo-2', isDemo: true, stage: 'prospek', orderType: 'PSB', orderDate: daysAgoISO(1),
        nama: 'Siti Rahayu', hp: '081234560002', area: 'Wonosobo',
        paket: 'One Dynamic Promo 20 Mbps + 30GB', speed: '20 Mbps', harga: 171950, installFee: 99000, commissionSales: 68136,
        odp: 'ODP-WOS-FA/04', odpDistance: 120, odpAv: 3, catatan: 'Minta dikirim brosur Wonosobo lagi.'
      },
      {
        id: 'demo-3', isDemo: true, stage: 'prospek', orderType: 'PSB', orderDate: daysAgoISO(1),
        nama: 'Rudi Hartono', hp: '081234560003', area: 'Purbalingga',
        paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, installFee: 55500, commissionSales: 176295,
        odp: 'ODP-PBG-FA/06', odpDistance: 110, odpAv: 5, catatan: 'Rencana pasang awal pekan depan.'
      },

      // ===== 4-6. ORDER / SIAP INPUT (3) =====
      {
        id: 'demo-4', isDemo: true, stage: 'siap_digipos', orderType: 'PSB', orderDate: daysAgoISO(0),
        nama: 'Agus Setiawan', hp: '081234560004', email: 'agus.setiawan@gmail.com', area: 'Banjarnegara',
        paket: 'One Dynamic 50 Mbps + 30GB (Booster 150 Mbps)', speed: '50 Mbps', harga: 296100, installFee: 55500, commissionSales: 199290,
        alamat: 'Desa Purwareja Klampok RT 02/03, Banjarnegara', lat: '-7.470120', lng: '109.439810',
        odp: 'ODP-KLP-FA/07', odpDistance: 95, odpAv: 5,
        isDownline: true, downlineName: 'Mas Dani', downlinePhone: '085299110001', commissionDownline: 65000, downlinePaid: false
      },
      {
        id: 'demo-5', isDemo: true, stage: 'siap_digipos', orderType: 'CULOK', oldInternetId: '121455667788', isCtb: true, ctbStatus: 'Terkumpul', orderDate: daysAgoISO(0),
        nama: 'Hendra Wijaya', hp: '081234560005', email: 'hendra.w@gmail.com', area: 'Banjarnegara',
        paket: 'Internet 75 Mbps (Booster 200 Mbps)', speed: '75 Mbps', harga: 273900, installFee: 55500, commissionSales: 183960,
        alamat: 'Kel. Krandegan RT 04/01, Banjarnegara', lat: '-7.397110', lng: '109.696220',
        odp: 'ODP-BJR-FC/12', odpDistance: 60, odpAv: 2
      },
      {
        id: 'demo-6', isDemo: true, stage: 'siap_digipos', orderType: 'PSB', orderDate: daysAgoISO(0),
        nama: 'Lina Marlina', hp: '081234560006', email: 'lina.m@gmail.com', area: 'Wonosobo',
        paket: 'Internet 20 Mbps (EZnet)', speed: '20 Mbps', harga: 207300, installFee: 99000, commissionSales: 91214,
        alamat: 'Desa Krasak RT 01/02, Mojotengah, Wonosobo', lat: '-7.334510', lng: '109.902110',
        odp: 'ODP-WOS-FA/09', odpDistance: 80, odpAv: 4
      },

      // ===== 7-11. BELUM VISIT (5: H+0 tampil Grup Offline & Laporan Input; H+1+ bersih) =====
      {
        id: 'demo-7', isDemo: true, stage: 'belum_visit', orderType: 'PSB', orderDate: daysAgoISO(0),
        nama: 'Dewi Lestari', hp: '081234560007', email: 'dewi.lestari@gmail.com', area: 'Banjarnegara',
        aoi: 'AOI-882101', paket: 'One Dynamic 20 Mbps + 30GB', speed: '20 Mbps', harga: 229500, installFee: 99000, commissionSales: 153300,
        alamat: 'Desa Mandiraja Kulon RT 01/02, Banjarnegara', lat: '-7.466100', lng: '109.512200',
        odp: 'ODP-MDR-FA/03', odpDistance: 110, odpAv: 4
      },
      {
        id: 'demo-8', isDemo: true, stage: 'belum_visit', orderType: 'CULOK', oldInternetId: '121455001122', isCtb: true, ctbStatus: 'Terkumpul', orderDate: daysAgoISO(2),
        nama: 'Bambang Pamungkas', hp: '081234560008', email: 'bambang.p@gmail.com', area: 'Banjarnegara',
        aoi: 'AOI-882102', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, installFee: 55500, commissionSales: 176295,
        alamat: 'Desa Bawang RT 03/01, Banjarnegara', lat: '-7.402100', lng: '109.644500',
        odp: 'ODP-BWG-FA/05', odpDistance: 90, odpAv: 3
      },
      {
        id: 'demo-9', isDemo: true, stage: 'belum_visit', orderType: 'PSB', orderDate: daysAgoISO(3),
        nama: 'Sri Wahyuni', hp: '081234560009', email: 'sri.wahyuni@gmail.com', area: 'Banjarnegara',
        aoi: 'AOI-882103', paket: 'One Dynamic 50 Mbps + 50GB (Booster 150 Mbps)', speed: '50 Mbps', harga: 307200, installFee: 55500, commissionSales: 206955,
        alamat: 'Desa Sigaluh RT 02/04, Banjarnegara', lat: '-7.392400', lng: '109.752100',
        odp: 'ODP-BJR-FE/02', odpDistance: 130, odpAv: 4,
        isDownline: true, downlineName: 'Mbak Sari', downlinePhone: '085299110002', commissionDownline: 65000, downlinePaid: false
      },
      {
        id: 'demo-10', isDemo: true, stage: 'belum_visit', orderType: 'PSB', orderDate: daysAgoISO(0),
        nama: 'Andi Saputra', hp: '081234560010', email: 'andi.s@gmail.com', area: 'Purbalingga',
        aoi: 'AOI-882104', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, installFee: 55500, commissionSales: 176295,
        alamat: 'Desa Kalimanah Wetan RT 01/03, Purbalingga', odp: 'ODP-PBG-FC/04', odpDistance: 105, odpAv: 3
      },
      {
        id: 'demo-11', isDemo: true, stage: 'belum_visit', orderType: 'PSB', orderDate: daysAgoISO(3),
        nama: 'Rian Pratama', hp: '081234560011', email: 'rian.p@gmail.com', area: 'Wonosobo',
        aoi: 'AOI-882105', paket: 'Internet 100 Mbps (Booster 200 Mbps)', speed: '100 Mbps', harga: 318300, installFee: 55500, commissionSales: 206955,
        alamat: 'Kel. Jaraksari RT 03/04, Wonosobo', odp: 'ODP-WOS-FB/09', odpDistance: 140, odpAv: 3
      },

      // ===== 12-22. KENDALA LAPANGAN — SEMUA 6 KATEGORI TERISI (11) =====
      // Estafet (2)
      {
        id: 'demo-12', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(2),
        nama: 'Joko Susilo', hp: '081234560012', email: 'joko.s@gmail.com', area: 'Banjarnegara',
        aoi: 'AOI-882106', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, installFee: 55500, commissionSales: 176295,
        alamat: 'Desa Pucang RT 04/02, Bawang, Banjarnegara', odp: 'ODP-BWG-FB/08', odpDistance: 165,
        kendalaType: 'Estafet', kendalaNote: 'Butuh tarikan estafet lewat 2 rumah, pelanggan siap bantu koordinasi tetangga.'
      },
      {
        id: 'demo-13', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(2),
        nama: 'Heri Kurniawan', hp: '081234560013', email: 'heri.k@gmail.com', area: 'Purbalingga',
        aoi: 'AOI-882107', paket: 'One Dynamic 20 Mbps + 30GB', speed: '20 Mbps', harga: 229500, installFee: 99000, commissionSales: 153300,
        alamat: 'Desa Padamara RT 02/05, Purbalingga', odp: 'ODP-PBG-FD/03', odpDistance: 175,
        kendalaType: 'Estafet', kendalaNote: 'Perlu estafet tiang listrik jalur gang sempit.'
      },

      // Tanam Tiang (3: BJR Belum Ditanam, BJR Sudah Ditanam, PBG Belum Ditanam + CTB PBG)
      {
        id: 'demo-14', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(2),
        nama: 'Slamet Riyadi', hp: '081234560014', email: 'slamet.r@gmail.com', area: 'Banjarnegara',
        aoi: 'AOI-882108', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, installFee: 55500, commissionSales: 176295,
        alamat: 'Desa Tapen RT 02/01, Wanadadi, Banjarnegara', odp: 'ODP-WND-FA/05', odpDistance: 210,
        kendalaType: 'Tanam Tiang', tiangCount: 2, izinStatus: 'Sudah Clear', tiangPlanted: false,
        kendalaNote: 'Izin pemilik lahan sudah clear saat survei teknisi, butuh 2 tiang.'
      },
      {
        id: 'demo-15', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(4),
        nama: 'Ahmad Fauzi', hp: '081234560015', email: 'ahmad.f@gmail.com', area: 'Banjarnegara',
        aoi: 'AOI-882109', paket: 'Internet 75 Mbps (Booster 200 Mbps)', speed: '75 Mbps', harga: 273900, installFee: 55500, commissionSales: 183960,
        alamat: 'Desa Klampok RT 05/04, Banjarnegara', odp: 'ODP-KLP-FB/02', odpDistance: 195,
        kendalaType: 'Tanam Tiang', tiangCount: 1, izinStatus: 'Sudah Clear', tiangPlanted: true,
        kendalaNote: '1 tiang sudah ditanam kemarin sore, tinggal FU teknisi lanjut PSB.'
      },
      {
        id: 'demo-16', isDemo: true, stage: 'kendala', orderType: 'CULOK', oldInternetId: '121433221100', isCtb: true, ctbStatus: 'Terkumpul', orderDate: daysAgoISO(2),
        nama: 'Arif Hidayat', hp: '081234560016', email: 'arif.h@gmail.com', area: 'Purbalingga',
        aoi: 'AOI-882110', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, installFee: 55500, commissionSales: 176295,
        alamat: 'Desa Bukateja RT 04/02, Purbalingga', odp: 'ODP-PBG-FB/09', odpDistance: 220,
        kendalaType: 'Tanam Tiang', tiangCount: 1, izinStatus: 'Sudah Clear', tiangPlanted: false,
        kendalaNote: 'Butuh 1 tiang area Purbalingga — cek progres di Grup Kolaborasi & push Mas Abbas.'
      },

      // P2P (2: BJR Belum Clear, WSB Sudah Clear)
      {
        id: 'demo-17', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(2),
        nama: 'Wahyudi', hp: '081234560017', email: 'wahyudi@gmail.com', area: 'Banjarnegara',
        aoi: 'AOI-882111', paket: 'One Dynamic 50 Mbps + 50GB (Booster 150 Mbps)', speed: '50 Mbps', harga: 307200, installFee: 55500, commissionSales: 206955,
        alamat: 'Desa Gumiwang RT 05/02, Purwanegara, Banjarnegara', odp: 'ODP-PWN-FA/02', odpDistance: 185,
        kendalaType: 'P2P', izinStatus: 'Belum Clear',
        kendalaNote: 'Solusi P2P lewat rumah tetangga depan, masih menunggu izin pemilik rumah.'
      },
      {
        id: 'demo-18', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(1),
        nama: 'Teguh Santosa', hp: '081234560018', email: 'teguh.s@gmail.com', area: 'Wonosobo',
        aoi: 'AOI-882112', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 273900, installFee: 55500, commissionSales: 176295,
        alamat: 'Desa Selomerto RT 01/03, Wonosobo', odp: 'ODP-WOS-FC/07', odpDistance: 190,
        kendalaType: 'P2P', izinStatus: 'Sudah Clear',
        kendalaNote: 'Izin P2P sudah aman, tinggal dorong jadwal teknisi Wonosobo.'
      },

      // ODP Butuh Pasif (2: BJR & PBG)
      {
        id: 'demo-19', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(1),
        nama: 'Nurul Hidayah', hp: '081234560019', email: 'nurul.h@gmail.com', area: 'Banjarnegara',
        aoi: 'AOI-882113', paket: 'One Dynamic 75 Mbps + 30GB (Booster 200 Mbps)', speed: '75 Mbps', harga: 318300, installFee: 55500, commissionSales: 214620,
        alamat: 'Desa Parakancanggah RT 01/05, Banjarnegara', odp: 'ODP-BJR-FD/08', odpDistance: 75, odpAv: 0,
        kendalaType: 'ODP Butuh Pasif',
        kendalaNote: 'Port ODP penuh, teknisi sudah cek ODP aman bisa ditambah pasif.'
      },
      {
        id: 'demo-20', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(2),
        nama: 'Rina Kusuma', hp: '081234560020', email: 'rina.k@gmail.com', area: 'Purbalingga',
        aoi: 'AOI-882114', paket: 'Internet 100 Mbps (Booster 300 Mbps)', speed: '100 Mbps', harga: 307200, installFee: 55500, commissionSales: 206955,
        alamat: 'Desa Bobotsari RT 03/02, Purbalingga', odp: 'ODP-BBT-FA/11', odpDistance: 65, odpAv: 0,
        kendalaType: 'ODP Butuh Pasif',
        kendalaNote: 'ODP penuh, sudah diajukan penambahan pasif via TL Purbalingga.'
      },

      // Workfall (1: BJR)
      {
        id: 'demo-21', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(2),
        nama: 'Dedi Mulyadi', hp: '081234560021', email: 'dedi.m@gmail.com', area: 'Banjarnegara',
        aoi: 'AOI-882115', paket: 'One Dynamic 30 Mbps + 30GB', speed: '30 Mbps', harga: 246150, installFee: 99000, commissionSales: 164798,
        alamat: 'Desa Kutabanjarnegara RT 02/06, Banjarnegara', odp: 'ODP-BJR-FA/15', odpDistance: 95,
        kendalaType: 'Workfall',
        kendalaNote: 'Kendala sistem di aplikasi teknisi, perlu bantu cek/workfall Mas Farid.'
      },

      // Mentok (1: PBG)
      {
        id: 'demo-22', isDemo: true, stage: 'kendala', orderType: 'PSB', orderDate: daysAgoISO(1),
        nama: 'Taufik Hidayat', hp: '081234560022', email: 'taufik.h@gmail.com', area: 'Purbalingga',
        aoi: 'AOI-882116', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, installFee: 55500, commissionSales: 176295,
        alamat: 'Desa Kemangkon RT 04/03, Purbalingga', odp: 'ODP-BBT-FE/01', odpDistance: 360,
        kendalaType: 'Mentok', mentokDate: daysAgoISO(0),
        kendalaNote: 'Jarak tarikan lebih dari 350 meter dan belum ada tiang maupun ODP di jalur rumah.'
      },

      // ===== 23-25. ARSIP CANCEL AO (3) =====
      {
        id: 'demo-23', isDemo: true, stage: 'cancel_ao', orderType: 'PSB', orderDate: daysAgoISO(4),
        nama: 'Fajar Nugroho', hp: '081234560023', area: 'Banjarnegara',
        aoi: 'AOI-882117', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, installFee: 55500, commissionSales: 176295,
        cancelReason: 'Pelanggan batal karena izin P2P tetangga tidak dapat.', workfallDone: false, cancelDone: false
      },
      {
        id: 'demo-24', isDemo: true, stage: 'cancel_ao', orderType: 'PSB', orderDate: daysAgoISO(3),
        nama: 'Bayu Aji', hp: '081234560024', area: 'Wonosobo',
        aoi: 'AOI-882118', paket: 'One Dynamic Promo 20 Mbps + 30GB', speed: '20 Mbps', harga: 171950, installFee: 99000, commissionSales: 68136,
        cancelReason: 'Pelanggan minta batal karena kelamaan tanam tiang.', workfallDone: true, cancelDone: false
      },
      {
        id: 'demo-25', isDemo: true, stage: 'cancel_ao', orderType: 'PSB', orderDate: daysAgoISO(5),
        nama: 'Eko Prasetyo', hp: '081234560025', area: 'Purbalingga',
        aoi: 'AOI-882119', paket: 'One Dynamic Promo 20 Mbps + 30GB', speed: '20 Mbps', harga: 171950, installFee: 99000, commissionSales: 68136,
        cancelReason: 'Sudah cancel via Mbak Meylin & ganti WO baru.', workfallDone: true, cancelDone: true
      },

      // ===== 26-30. SUDAH PS (3 PS bulan ini + 1 Bill 1 Prorata + 1 Bill 2 Full) =====
      {
        id: 'demo-26', isDemo: true, stage: 'ps', orderType: 'CULOK', oldInternetId: '121499887766', isCtb: true, ctbStatus: 'Terkumpul',
        orderDate: daysAgoISO(2), psDate: daysAgoISO(0), psPaid: false,
        nama: 'Yuni Kartika', hp: '081234560026', area: 'Banjarnegara',
        aoi: 'AOI-882120', paket: 'One Dynamic 100 Mbps + 30GB (Booster 300 Mbps)', speed: '100 Mbps', harga: 351600, installFee: 55500, commissionSales: 237615,
        odp: 'ODP-BJR-FA/09', teknisiName: 'Mas Agus Teknisi', teknisiFeePaid: false,
        isDownline: true, downlineName: 'Mas Dani', downlinePhone: '085299110001', commissionDownline: 75000, downlinePaid: false
      },
      {
        id: 'demo-27', isDemo: true, stage: 'ps', orderType: 'PSB',
        orderDate: daysAgoISO(4), psDate: daysAgoISO(1), psPaid: true,
        nama: 'Suryo Wibowo', hp: '081234560027', area: 'Banjarnegara',
        aoi: 'AOI-882121', paket: 'Internet 75 Mbps (Booster 200 Mbps)', speed: '75 Mbps', harga: 273900, installFee: 55500, commissionSales: 183960,
        odp: 'ODP-BJR-FB/04', teknisiName: 'Mas Wawan', teknisiFeePaid: true
      },
      {
        id: 'demo-28', isDemo: true, stage: 'ps', orderType: 'CULOK', oldInternetId: '121466554433', isCtb: true, ctbStatus: 'Terkumpul',
        orderDate: daysAgoISO(6), psDate: daysAgoISO(2), psPaid: true,
        nama: 'Nadia Putri', hp: '081234560028', area: 'Purbalingga',
        aoi: 'AOI-882122', paket: 'One Dynamic 50 Mbps + 30GB (Booster 150 Mbps)', speed: '50 Mbps', harga: 296100, installFee: 55500, commissionSales: 199290,
        odp: 'ODP-PBG-FA/08', teknisiName: 'Mas Eko PBG', teknisiFeePaid: true,
        isDownline: true, downlineName: 'Mbak Rina', downlinePhone: '085299110003', commissionDownline: 65000, downlinePaid: true
      },
      // PS Bulan Lalu -> Masuk Kawal Bill 1 (Prorata)
      {
        id: 'demo-29', isDemo: true, stage: 'ps', orderType: 'CULOK', oldInternetId: '121477665544', isCtb: true, ctbStatus: 'Terkumpul',
        orderDate: monthsAgoISO(1, 10), psDate: monthsAgoISO(1, 12), psPaid: true,
        nama: 'Dian Purnama', hp: '081234560029', area: 'Wonosobo',
        aoi: 'AOI-882123', paket: 'One Dynamic 100 Mbps + 30GB (Booster 200 Mbps)', speed: '100 Mbps', harga: 362700, installFee: 55500, commissionSales: 237615,
        odp: 'ODP-WOS-FA/02', teknisiName: 'Mas Ilham WSB', teknisiFeePaid: false
      },
      // PS 2 Bulan Lalu -> Masuk Kawal Bill 2 (Full)
      {
        id: 'demo-30', isDemo: true, stage: 'ps', orderType: 'PSB',
        orderDate: monthsAgoISO(2, 14), psDate: monthsAgoISO(2, 16), psPaid: true,
        nama: 'Haryanto', hp: '081234560030', area: 'Banjarnegara',
        aoi: 'AOI-882124', paket: 'Internet 50 Mbps (Booster 75 Mbps)', speed: '50 Mbps', harga: 262800, installFee: 55500, commissionSales: 176295,
        odp: 'ODP-MDR-FB/06', teknisiName: 'Mas Agus Teknisi', teknisiFeePaid: true,
        isDownline: true, downlineName: 'Mas Bagus', downlinePhone: '085299110004', commissionDownline: 50000, downlinePaid: false
      }
    ];
  }

  function buildDemoReports() {
    return [
      {
        id: 'demo-rep-1', isDemo: true, date: daysAgoISO(1), kegiatan: 'OT',
        djpOdp: 14, prospekHomepass: 38, dealOt: 2, dealLuar: 1, dealTmw: 1, deal: 4,
        locations: [
          { name: 'Bantarwaru, Madukara, Banjarnegara', hp: 22, maps: 'https://maps.google.com/?q=-7.383264,109.714879' },
          { name: 'Kutabanjarnegara, Banjarnegara, Banjarnegara', hp: 16, maps: 'https://maps.google.com/?q=-7.397110,109.696220' }
        ],
        isTmwCfd: true, tmwType: 'TMW', tmwWaktu: 'Pagi',
        tmwLocation: 'Senam Ibu-Ibu Desa Bantarwaru',
        tmwMaps: 'https://maps.google.com/?q=-7.383264,109.714879',
        text: 'LAPORAN KEGIATAN & DEAL (Demo)\nKegiatan Utama: OT\nDJP ODP: 14 | Prospek Homepass: 38\nWilayah: Bantarwaru, Madukara, Banjarnegara (22 HP) & Kutabanjarnegara (16 HP)\nAktivitas Khusus: TMW (Pagi) — Senam Ibu-Ibu Desa Bantarwaru (Deal: 1)\nTotal Deal Hari Ini: 4'
      },
      {
        id: 'demo-rep-2', isDemo: true, date: daysAgoISO(3), kegiatan: 'D2D',
        djpOdp: 16, prospekHomepass: 52, dealOt: 1, dealLuar: 1, dealTmw: 2, deal: 4,
        locations: [
          { name: 'Jaraksari, Wonosobo, Wonosobo', hp: 30, maps: 'https://maps.google.com/?q=-7.362110,109.901220' },
          { name: 'Krasak, Mojotengah, Wonosobo', hp: 22, maps: 'https://maps.google.com/?q=-7.334510,109.902110' }
        ],
        isTmwCfd: true, tmwType: 'CFD', tmwWaktu: 'Pagi',
        tmwLocation: 'CFD Alun-Alun Wonosobo',
        tmwMaps: 'https://maps.google.com/?q=-7.361200,109.900100',
        text: 'LAPORAN KEGIATAN & DEAL (Demo)\nKegiatan Utama: D2D\nDJP ODP: 16 | Prospek Homepass: 52\nAktivitas Khusus: CFD (Pagi) — CFD Alun-Alun Wonosobo (Deal: 2)\nTotal Deal Hari Ini: 4'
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
    [0, 1, 2, 3, 4, 5].forEach((n) => briefs.add(daysAgoISO(n)));
    localStorage.setItem(BRIEF_KEY, JSON.stringify(Array.from(briefs).sort()));

    if (global.RK18_APP && global.RK18_APP.refreshAll) {
      global.RK18_APP.refreshAll('30 Data Demo lengkap (semua status, 6 kendala, Bill 1 Prorata & Bill 2 Full) berhasil dimuat.');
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
