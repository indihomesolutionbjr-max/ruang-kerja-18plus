/**
 * Ruang Kerja 18+ — Modul Data Demo (demo.js) v2
 * Menyediakan 15 data contoh realistis (Banjarnegara, Purbalingga, Wonosobo)
 * yang mengisi seluruh tab: Prospek, Order (Tambah Inputan), Radar WO
 * (Belum Visit H+0..H+3+ & 5 kategori Kendala), Arsip Cancel AO,
 * Kawal Bill 1–2, Gaji/Downline, dan Daftar Pengajuan CTB.
 */

(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    orders: 'rk18_orders_v2',
    odps: 'rk18_odps_v2'
  };

  function toISODate(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function daysAgo(days) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - days);
    return toISODate(d);
  }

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

  function currentYearMonth() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  function buildDemoOdps() {
    return [
      { id: 'demo-odp-1', isDemo: true, name: 'ODP-BNJ-FA/012', sto: 'BNJ', area: 'Banjarnegara', lat: -7.3972, lng: 109.6968, note: 'Depan pertigaan Kutabanjarnegara' },
      { id: 'demo-odp-2', isDemo: true, name: 'ODP-MJA-FB/007', sto: 'MJA', area: 'Banjarnegara', lat: -7.4561, lng: 109.5142, note: 'Dekat Pasar Mandiraja' },
      { id: 'demo-odp-3', isDemo: true, name: 'ODP-KLW-FA/005', sto: 'KLW', area: 'Banjarnegara', lat: -7.4285, lng: 109.5890, note: 'Area Klampok' },
      { id: 'demo-odp-4', isDemo: true, name: 'ODP-PBG-FA/021', sto: 'PBG', area: 'Purbalingga', lat: -7.3886, lng: 109.3635, note: 'Jalur utama Kalimanah' },
      { id: 'demo-odp-5', isDemo: true, name: 'ODP-BKT-FC/009', sto: 'BKT', area: 'Purbalingga', lat: -7.4342, lng: 109.4238, note: 'Utara pertigaan Bukateja' },
      { id: 'demo-odp-6', isDemo: true, name: 'ODP-WSB-FA/018', sto: 'WSB', area: 'Wonosobo', lat: -7.3634, lng: 109.9006, note: 'Arah Selomerto - Wonosobo' },
      { id: 'demo-odp-7', isDemo: true, name: 'ODP-KRT-FD/004', sto: 'KRT', area: 'Wonosobo', lat: -7.3879, lng: 109.9471, note: 'Sekitar Pasar Kertek' }
    ];
  }

  function buildDemoOrders() {
    const ctbMonthNow = currentYearMonth();

    return [
      {
        id: 'demo-01', isDemo: true, stage: 'prospek', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(1), psDate: '', nama: 'Bpk. Slamet Riyadi', hp: '', nik: '', email: '',
        alamat: '', area: 'Banjarnegara', sto: 'MJA', mapsLink: '', lat: '-7.4565', lng: '109.5146',
        odp: 'ODP-MJA-FB/007', odpDistance: 52, paket: 'IndiHome 1P Extra Speed 50 Mbps', harga: 262800,
        aoi: '', kendalaType: '', kendalaNote: '', tiangCount: 0, teknisiName: '',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 0, commissionDownline: 0, downlinePaid: false,
        isCtb: true, ctbPeriod: ctbMonthNow, ctbStatus: 'Terkumpul', ctbNote: 'Pengajuan CTB awal',
        catatan: 'Baru tanya promo Extra Speed. Minta waktu diskusi malam ini.'
      },
      {
        id: 'demo-02', isDemo: true, stage: 'siap_digipos', orderType: 'CULOK', oldInternetId: '121456789012',
        orderDate: daysAgo(0), psDate: '', nama: 'Ibu Ratna Dewi', hp: '', nik: '', email: 'ratna.dewi@contoh.id',
        alamat: 'Jl. Raya Bukateja No. 18, Kec. Bukateja, Purbalingga', area: 'Purbalingga', sto: 'BKT',
        mapsLink: 'https://maps.google.com/?q=-7.4345,109.4241', lat: '-7.4345', lng: '109.4241',
        odp: 'ODP-BKT-FC/009', odpDistance: 44, paket: 'Telkomsel One Dynamic 50 Mbps (30 GB)', harga: 315000,
        aoi: 'AOI-26129901', kendalaType: '', kendalaNote: '', tiangCount: 0, teknisiName: '',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 185000, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '',
        catatan: 'Culok dari layanan lama, siap proses input.'
      },
      {
        id: 'demo-03', isDemo: true, stage: 'belum_visit', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(0), psDate: '', nama: 'Bpk. Hendro Wijaya', hp: '', nik: '', email: 'hendro.w@contoh.id',
        alamat: 'Perum Kutabanjarnegara Blok C-4, Kec. Banjarnegara', area: 'Banjarnegara', sto: 'BNJ',
        mapsLink: 'https://maps.google.com/?q=-7.3975,109.6964', lat: '-7.3975', lng: '109.6964',
        odp: 'ODP-BNJ-FA/012', odpDistance: 68, paket: 'IndiHome Double Speed 75 Mbps', harga: 274000,
        aoi: 'AOI-26120001', kendalaType: '', kendalaNote: 'Menunggu penjadwalan visit teknisi area BNJ.', tiangCount: 0, teknisiName: 'Teknisi Area BNJ',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 165000, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-04', isDemo: true, stage: 'belum_visit', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(1), psDate: '', nama: 'Sdr. Bagus Pratama', hp: '', nik: '', email: 'bagus.p@contoh.id',
        alamat: 'Desa Sumberwulan RT 03/01, Kec. Selomerto, Wonosobo', area: 'Wonosobo', sto: 'WSB',
        mapsLink: 'https://maps.google.com/?q=-7.3639,109.9012', lat: '-7.3639', lng: '109.9012',
        odp: 'ODP-WSB-FA/018', odpDistance: 95, paket: 'IndiHome 1P Extra Speed 50 Mbps', harga: 274000,
        aoi: 'AOI-26120002', kendalaType: '', kendalaNote: 'H+1 belum ada kabar kunjungan teknisi.', tiangCount: 0, teknisiName: 'Teknisi Area WSB',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 150000, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-05', isDemo: true, stage: 'belum_visit', orderType: 'CULOK', oldInternetId: '122334455667',
        orderDate: daysAgo(3), psDate: '', nama: 'Ibu Siti Nurjanah', hp: '', nik: '', email: 'siti.n@contoh.id',
        alamat: 'Desa Kalimanah Wetan RT 01/04, Kec. Kalimanah, Purbalingga', area: 'Purbalingga', sto: 'PBG',
        mapsLink: 'https://maps.google.com/?q=-7.3889,109.3641', lat: '-7.3889', lng: '109.3641',
        odp: 'ODP-PBG-FA/021', odpDistance: 112, paket: 'IndiHome Double Speed 100 Mbps', harga: 307000,
        aoi: 'AOI-26120003', kendalaType: '', kendalaNote: 'Aging H+3 belum visit.', tiangCount: 0, teknisiName: 'Teknisi Area PBG',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 195000, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-06', isDemo: true, stage: 'kendala', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(2), psDate: '', nama: 'Bpk. Agus Santoso', hp: '', nik: '', email: '',
        alamat: 'Desa Sigaluh RT 04/02, Kec. Sigaluh, Banjarnegara', area: 'Banjarnegara', sto: 'BNJ',
        mapsLink: '', lat: '-7.4012', lng: '109.7380', odp: 'ODP-BNJ-FA/012', odpDistance: 140,
        paket: 'IndiHome 1P Extra Speed 50 Mbps', harga: 262800, aoi: 'AOI-26120004',
        kendalaType: 'Estafet', kendalaNote: 'Melewati 2 atap rumah tetangga.', tiangCount: 0, teknisiName: 'Teknisi Area BNJ',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 150000, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-07', isDemo: true, stage: 'kendala', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(4), psDate: '', nama: 'Ibu Wahyuni Lestari', hp: '', nik: '', email: '',
        alamat: 'Desa Krasak RT 02/05, Kec. Mojotengah, Wonosobo', area: 'Wonosobo', sto: 'WSB',
        mapsLink: '', lat: '-7.3382', lng: '109.9034', odp: 'ODP-WSB-FA/018', odpDistance: 185,
        paket: 'Telkomsel One Dynamic 50 Mbps (15 GB)', harga: 318000, aoi: 'AOI-26120005',
        kendalaType: 'Tanam Tiang', kendalaNote: 'Menyeberang jalan desa, belum ada jadwal tanam tiang.', tiangCount: 1, teknisiName: 'Tim Tiang WSB',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 185000, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-08', isDemo: true, stage: 'kendala', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(3), psDate: '', nama: 'Bpk. Tegar Kurniawan', hp: '', nik: '', email: '',
        alamat: 'Desa Bobotsari RT 05/02, Kec. Bobotsari, Purbalingga', area: 'Purbalingga', sto: 'PBG',
        mapsLink: '', lat: '-7.3145', lng: '109.3762', odp: 'ODP-PBG-FA/021', odpDistance: 160,
        paket: 'IndiHome Double Speed 75 Mbps', harga: 274000, aoi: 'AOI-26120006',
        kendalaType: 'ODP Butuh Pasif', kendalaNote: 'Port ODP penuh, pengajuan pasif splitter.', tiangCount: 0, teknisiName: 'Teknisi Area PBG',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 165000, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-09', isDemo: true, stage: 'kendala', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(2), psDate: '', nama: 'Sdr. Dimas Saputra', hp: '', nik: '', email: '',
        alamat: 'Desa Merden RT 03/04, Kec. Purwanegara, Banjarnegara', area: 'Banjarnegara', sto: 'MJA',
        mapsLink: '', lat: '-7.4418', lng: '109.5674', odp: 'ODP-MJA-FB/007', odpDistance: 88,
        paket: 'EZnet 20 Mbps', harga: 175000, aoi: 'AOI-26120007',
        kendalaType: 'Workfall', kendalaNote: 'Status workfall akibat titik bergeser.', tiangCount: 0, teknisiName: 'Teknisi Area MJA',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 90000, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-10', isDemo: true, stage: 'kendala', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(5), psDate: '', nama: 'Bpk. Nurul Huda', hp: '', nik: '', email: '',
        alamat: 'Desa Sendangsari RT 01/03, Kec. Garung, Wonosobo', area: 'Wonosobo', sto: 'WSB',
        mapsLink: '', lat: '-7.3025', lng: '109.9218', odp: 'ODP-WSB-FA/018', odpDistance: 295,
        paket: 'IndiHome 1P Extra Speed 50 Mbps', harga: 274000, aoi: 'AOI-26120008',
        kendalaType: 'Mentok', kendalaNote: 'Jarak >250m & terhalang jalur tegangan menengah.', tiangCount: 0, teknisiName: 'Teknisi Area WSB',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 150000, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-11', isDemo: true, stage: 'cancel_ao', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(6), psDate: '', nama: 'Sdr. Rendi Firmansyah', hp: '', nik: '', email: '',
        alamat: 'Desa Padamara RT 02/01, Kec. Padamara, Purbalingga', area: 'Purbalingga', sto: 'PBG',
        mapsLink: '', lat: '-7.3764', lng: '109.3359', odp: 'ODP-PBG-FA/021', odpDistance: 120,
        paket: 'IndiHome 2P Internet + TV 50 Mbps', harga: 345000, aoi: 'AOI-26120009',
        kendalaType: '', kendalaNote: '', tiangCount: 0, teknisiName: '',
        cancelReason: 'Pelanggan pindah tugas kerja.', cancelStatus: 'Diajukan', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 0, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-12', isDemo: true, stage: 'ps', orderType: 'CULOK', oldInternetId: '129988776655',
        orderDate: daysAgo(12), psDate: daysAgo(10), nama: 'Ibu Tri Wahyuningsih', hp: '', nik: '', email: '',
        alamat: 'Desa Bawang RT 02/02, Kec. Bawang, Banjarnegara', area: 'Banjarnegara', sto: 'BNJ',
        mapsLink: '', lat: '-7.3941', lng: '109.6345', odp: 'ODP-BNJ-FA/012', odpDistance: 75,
        paket: 'Telkomsel One Dynamic 50 Mbps (30 GB)', harga: 315000, aoi: 'AOI-26120010',
        kendalaType: '', kendalaNote: '', tiangCount: 0, teknisiName: 'Teknisi Area BNJ',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: 'Menunggu Bill 1',
        isDownline: true, downlineName: 'Mitra Rudi (Bawang)', commissionSales: 185000, commissionDownline: 75000, downlinePaid: false,
        isCtb: true, ctbPeriod: ctbMonthNow, ctbStatus: 'Terkumpul', ctbNote: 'Kirim ke Mbak Rin tgl 6.', catatan: ''
      },
      {
        id: 'demo-13', isDemo: true, stage: 'ps', orderType: 'PSB', oldInternetId: '',
        orderDate: monthsAgo(1, 14), psDate: monthsAgo(1, 16), nama: 'Bpk. Eko Purwanto', hp: '', nik: '', email: '',
        alamat: 'Desa Kertek RT 04/01, Kec. Kertek, Wonosobo', area: 'Wonosobo', sto: 'KRT',
        mapsLink: '', lat: '-7.3881', lng: '109.9468', odp: 'ODP-KRT-FD/004', odpDistance: 60,
        paket: 'IndiHome Double Speed 100 Mbps', harga: 318000, aoi: 'AOI-26110011',
        kendalaType: '', kendalaNote: '', tiangCount: 0, teknisiName: 'Teknisi Area KRT',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: 'Lancar',
        isDownline: false, downlineName: '', commissionSales: 195000, commissionDownline: 0, downlinePaid: false,
        isCtb: true, ctbPeriod: ctbMonthNow, ctbStatus: 'Siap Kirim Tgl 6', ctbNote: 'Bill 1 lunas.', catatan: ''
      },
      {
        id: 'demo-14', isDemo: true, stage: 'ps', orderType: 'PSB', oldInternetId: '',
        orderDate: monthsAgo(3, 9), psDate: monthsAgo(3, 11), nama: 'Ibu Endang Susilowati', hp: '', nik: '', email: '',
        alamat: 'Kel. Purbalingga Lor RT 01/02, Kec. Purbalingga', area: 'Purbalingga', sto: 'PBG',
        mapsLink: '', lat: '-7.3852', lng: '109.3669', odp: 'ODP-PBG-FA/021', odpDistance: 80,
        paket: 'IndiHome Double Speed 75 Mbps', harga: 274000, aoi: 'AOI-26090012',
        kendalaType: '', kendalaNote: '', tiangCount: 0, teknisiName: 'Teknisi Area PBG',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: 'Lancar',
        isDownline: true, downlineName: 'Mitra Andi (PBG)', commissionSales: 165000, commissionDownline: 65000, downlinePaid: true,
        isCtb: false, ctbPeriod: '', ctbStatus: 'Sudah Dikirim', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-15', isDemo: true, stage: 'ps', orderType: 'PSB', oldInternetId: '',
        orderDate: monthsAgo(7, 5), psDate: monthsAgo(7, 7), nama: 'Bpk. Bambang Sutrisno', hp: '', nik: '', email: '',
        alamat: 'Kel. Semarang RT 03/02, Kec. Banjarnegara', area: 'Banjarnegara', sto: 'BNJ',
        mapsLink: '', lat: '-7.3928', lng: '109.6915', odp: 'ODP-BNJ-FA/012', odpDistance: 49,
        paket: 'IndiHome Double Speed 150 Mbps', harga: 340500, aoi: 'AOI-26050013',
        kendalaType: '', kendalaNote: '', tiangCount: 0, teknisiName: 'Teknisi Area BNJ',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: 'Lancar',
        isDownline: false, downlineName: '', commissionSales: 225000, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: 'Sudah Dikirim', ctbNote: '', catatan: ''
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
      return [];
    }
  }

  function writeArray(key, arr) {
    try {
      global.localStorage.setItem(key, JSON.stringify(arr));
      return true;
    } catch (err) {
      return false;
    }
  }

  function isDemoItem(item) {
    if (!item || typeof item !== 'object') return false;
    return item.isDemo === true || (typeof item.id === 'string' && item.id.indexOf('demo-') === 0);
  }

  function hasDemoData() {
    return readArray(STORAGE_KEYS.orders).some(isDemoItem) || readArray(STORAGE_KEYS.odps).some(isDemoItem);
  }

  function loadDemoData() {
    const existingOrders = readArray(STORAGE_KEYS.orders).filter((o) => !isDemoItem(o));
    const existingOdps = readArray(STORAGE_KEYS.odps).filter((o) => !isDemoItem(o));
    const demoOrders = buildDemoOrders();
    const demoOdps = buildDemoOdps();
    writeArray(STORAGE_KEYS.orders, demoOrders.concat(existingOrders));
    writeArray(STORAGE_KEYS.odps, demoOdps.concat(existingOdps));
    if (global.RK18_APP && typeof global.RK18_APP.refreshAll === 'function') {
      global.RK18_APP.refreshAll('15 Data Demo + 7 ODP sampel berhasil dimuat.');
    }
  }

  function clearDemoData() {
    const allOrders = readArray(STORAGE_KEYS.orders);
    const allOdps = readArray(STORAGE_KEYS.odps);
    const keptOrders = allOrders.filter((o) => !isDemoItem(o));
    const keptOdps = allOdps.filter((o) => !isDemoItem(o));
    writeArray(STORAGE_KEYS.orders, keptOrders);
    writeArray(STORAGE_KEYS.odps, keptOdps);
    if (global.RK18_APP && typeof global.RK18_APP.refreshAll === 'function') {
      global.RK18_APP.refreshAll(`Data demo dihapus (${allOrders.length - keptOrders.length} WO & ${allOdps.length - keptOdps.length} ODP). Data asli aman.`);
    }
  }

  global.RK18_DEMO = {
    STORAGE_KEYS,
    buildDemoOrders,
    buildDemoOdps,
    hasDemoData,
    loadDemoData,
    clearDemoData
  };
})(window);
