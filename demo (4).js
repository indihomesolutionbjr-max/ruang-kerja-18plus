/**
 * Ruang Kerja 18+ — Modul Data Demo Lengkap (demo.js) v4
 * 15 data contoh LENGKAP (WA pelanggan, email, alamat, link Maps, AOI, paket & Fee Sales asli,
 * ODP asli BJR/KLP/WOS dengan AVAI & PENUH) agar seluruh tombol bisa langsung dites penuh.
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
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function buildDemoOdps() {
    // Titik ODP asli dari file KML Wo-Ban (termasuk beberapa ODP berdekatan <=250m & 1 PENUH)
    return [
      { id: 'demo-odp-1', isDemo: true, name: 'ODP-BJR-FAW/032', sto: 'BJR', lat: -7.374053, lng: 109.608023, av: 5, used: 3, total: 8, kec: 'Wanadadi', kel: 'Karangjambe' },
      { id: 'demo-odp-2', isDemo: true, name: 'ODP-BJR-FAW/007', sto: 'BJR', lat: -7.374244, lng: 109.608739, av: 8, used: 0, total: 8, kec: 'Wanadadi', kel: 'Karangjambe' },
      { id: 'demo-odp-3', isDemo: true, name: 'ODP-BJR-FAW/006', sto: 'BJR', lat: -7.374115, lng: 109.605887, av: 0, used: 8, total: 8, kec: 'Wanadadi', kel: 'Karangjambe' },
      { id: 'demo-odp-4', isDemo: true, name: 'ODP-KLP-FA/211', sto: 'KLP', lat: -7.444751, lng: 109.527560, av: 8, used: 0, total: 8, kec: 'Mandiraja', kel: 'Mandiraja Wetan' },
      { id: 'demo-odp-5', isDemo: true, name: 'ODP-KLP-FA/212', sto: 'KLP', lat: -7.445385, lng: 109.526486, av: 6, used: 2, total: 8, kec: 'Mandiraja', kel: 'Mandiraja Wetan' },
      { id: 'demo-odp-6', isDemo: true, name: 'ODP-KLP-FA/210', sto: 'KLP', lat: -7.443907, lng: 109.528712, av: 0, used: 8, total: 8, kec: 'Mandiraja', kel: 'Mandiraja Wetan' },
      { id: 'demo-odp-7', isDemo: true, name: 'mODP-WOS-FT/017', sto: 'WOS', lat: -7.422750, lng: 109.889005, av: 8, used: 0, total: 8, kec: 'Selomerto', kel: 'Krasak' },
      { id: 'demo-odp-8', isDemo: true, name: 'mODP-WOS-FT/018', sto: 'WOS', lat: -7.422290, lng: 109.889288, av: 7, used: 1, total: 8, kec: 'Selomerto', kel: 'Krasak' },
      { id: 'demo-odp-9', isDemo: true, name: 'ODP-BBT-FJ/129', sto: 'BJR', lat: -7.299107, lng: 109.370037, av: 8, used: 0, total: 8, kec: 'Bobotsari', kel: 'Bobotsari' },
      { id: 'demo-odp-10', isDemo: true, name: 'ODP-BJR-FAP/040', sto: 'BJR', lat: -7.406332, lng: 109.708396, av: 7, used: 1, total: 8, kec: 'Banjarnegara', kel: 'Ampelsari' }
    ];
  }

  function buildDemoOrders() {
    const ctbMonthNow = currentYearMonth();

    return [
      {
        id: 'demo-01', isDemo: true, stage: 'prospek', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(1), psDate: '', nama: 'Bpk. Slamet Riyadi', hp: '081234567801', nik: '', email: '',
        alamat: '', area: 'Banjarnegara', sto: 'BJR',
        mapsLink: 'https://maps.google.com/?q=-7.374150,109.608300', lat: '-7.374150', lng: '109.608300',
        odp: 'ODP-BJR-FAW/032', odpDistance: 68, odpAv: 5,
        paket: 'Extra Speed - 75 Mbps Internet', speed: '50 Mbps', harga: 262800,
        aoi: '', kendalaType: '', kendalaNote: '', tiangCount: 0, teknisiName: '',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 176295, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '',
        catatan: 'Tertarik Extra Speed 50 Mbps, minta follow up sore ini.'
      },
      {
        id: 'demo-02', isDemo: true, stage: 'siap_digipos', orderType: 'CULOK', oldInternetId: '121456789012',
        orderDate: daysAgo(0), psDate: '', nama: 'Ibu Ratna Dewi', hp: '081234567802', nik: '3304015204880001', email: 'ratna.dewi@contoh.id',
        alamat: 'Desa Mandiraja Wetan RT 02/03, Kec. Mandiraja, Banjarnegara', area: 'Banjarnegara', sto: 'KLP',
        mapsLink: 'https://maps.google.com/?q=-7.444900,109.527100', lat: '-7.444900', lng: '109.527100',
        odp: 'ODP-KLP-FA/211', odpDistance: 72, odpAv: 8,
        paket: 'Double Speed - Telkomsel One Dynamic 200 Mbps + 30GB', speed: '75 Mbps', harga: 318300,
        aoi: 'AOI-26129901', kendalaType: '', kendalaNote: '', tiangCount: 0, teknisiName: '',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 214620, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '',
        catatan: 'Culok layanan lama, data lengkap siap input Digipos.'
      },
      {
        id: 'demo-03', isDemo: true, stage: 'belum_visit', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(0), psDate: '', nama: 'Bpk. Hendro Wijaya', hp: '081234567803', nik: '3304061108850002', email: 'hendro.wijaya@contoh.id',
        alamat: 'Kel. Ampelsari RT 04/01, Kec. Banjarnegara, Banjarnegara', area: 'Banjarnegara', sto: 'BJR',
        mapsLink: 'https://maps.google.com/?q=-7.406500,109.708200', lat: '-7.406500', lng: '109.708200',
        odp: 'ODP-BJR-FAP/040', odpDistance: 64, odpAv: 7,
        paket: 'Double Speed - 200 Mbps Internet', speed: '75 Mbps', harga: 273900,
        aoi: 'AOI-26120001', kendalaType: '', kendalaNote: 'Menunggu penjadwalan visit teknisi BJR.', tiangCount: 0, teknisiName: 'Tim Teknisi BJR',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 183960, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-04', isDemo: true, stage: 'belum_visit', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(1), psDate: '', nama: 'Sdr. Bagus Pratama', hp: '081234567804', nik: '3307091505920003', email: 'bagus.pratama@contoh.id',
        alamat: 'Desa Krasak RT 03/01, Kec. Selomerto, Wonosobo', area: 'Wonosobo', sto: 'WOS',
        mapsLink: 'https://maps.google.com/?q=-7.422600,109.889150', lat: '-7.422600', lng: '109.889150',
        odp: 'mODP-WOS-FT/017', odpDistance: 58, odpAv: 8,
        paket: 'Extra Speed - 75 Mbps Internet', speed: '50 Mbps', harga: 262800,
        aoi: 'AOI-26120002', kendalaType: '', kendalaNote: 'H+1 belum ada kabar kunjungan teknisi.', tiangCount: 0, teknisiName: 'Tim Teknisi WOS',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 176295, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-05', isDemo: true, stage: 'belum_visit', orderType: 'CULOK', oldInternetId: '122334455667',
        orderDate: daysAgo(3), psDate: '', nama: 'Ibu Siti Nurjanah', hp: '081234567805', nik: '3303064509870004', email: 'siti.nurjanah@contoh.id',
        alamat: 'Desa Bobotsari RT 01/04, Kec. Bobotsari, Purbalingga', area: 'Purbalingga', sto: 'BJR',
        mapsLink: 'https://maps.google.com/?q=-7.299300,109.370200', lat: '-7.299300', lng: '109.370200',
        odp: 'ODP-BBT-FJ/129', odpDistance: 95, odpAv: 8,
        paket: 'Double Speed - 300 Mbps Internet', speed: '100 Mbps', harga: 307200,
        aoi: 'AOI-26120003', kendalaType: '', kendalaNote: 'Aging H+3 belum visit, perlu kawal Grup Offline.', tiangCount: 0, teknisiName: 'Tim Teknisi PBG',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 206955, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-06', isDemo: true, stage: 'kendala', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(2), psDate: '', nama: 'Bpk. Agus Santoso', hp: '081234567806', nik: '3304051203800001', email: 'agus.santoso@contoh.id',
        alamat: 'Desa Karangjambe RT 04/02, Kec. Wanadadi, Banjarnegara', area: 'Banjarnegara', sto: 'BJR',
        mapsLink: 'https://maps.google.com/?q=-7.374300,109.608500', lat: '-7.374300', lng: '109.608500',
        odp: 'ODP-BJR-FAW/007', odpDistance: 135, odpAv: 8,
        paket: 'Extra Speed - 75 Mbps Internet', speed: '50 Mbps', harga: 262800, aoi: 'AOI-26120004',
        kendalaType: 'Estafet', kendalaNote: 'Melewati 2 atap rumah tetangga, butuh izin estafet.', tiangCount: 0, teknisiName: 'Tim Teknisi BJR',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 176295, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-07', isDemo: true, stage: 'kendala', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(4), psDate: '', nama: 'Ibu Wahyuni Lestari', hp: '081234567807', nik: '3307105502840002', email: 'wahyuni.l@contoh.id',
        alamat: 'Desa Krasak RT 02/05, Kec. Selomerto, Wonosobo', area: 'Wonosobo', sto: 'WOS',
        mapsLink: 'https://maps.google.com/?q=-7.422400,109.889500', lat: '-7.422400', lng: '109.889500',
        odp: 'mODP-WOS-FT/018', odpDistance: 185, odpAv: 7,
        paket: 'Extra Speed - One Dynamic 75Mbps 15 GB', speed: '50 Mbps', harga: 307200, aoi: 'AOI-26120005',
        kendalaType: 'Tanam Tiang', kendalaNote: 'Menyeberang jalan desa, belum ada jadwal tanam tiang.', tiangCount: 2, teknisiName: 'Tim Tiang WOS',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 206955, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-08', isDemo: true, stage: 'kendala', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(3), psDate: '', nama: 'Bpk. Tegar Kurniawan', hp: '081234567808', nik: '3304041809890005', email: 'tegar.k@contoh.id',
        alamat: 'Desa Karangjambe RT 05/02, Kec. Wanadadi, Banjarnegara', area: 'Banjarnegara', sto: 'BJR',
        mapsLink: 'https://maps.google.com/?q=-7.374120,109.605900', lat: '-7.374120', lng: '109.605900',
        odp: 'ODP-BJR-FAW/006', odpDistance: 110, odpAv: 0,
        paket: 'Double Speed - 200 Mbps Internet', speed: '75 Mbps', harga: 273900, aoi: 'AOI-26120006',
        kendalaType: 'ODP Butuh Pasif', kendalaNote: 'Port ODP penuh (AVAI 0), pengajuan pasif splitter.', tiangCount: 0, teknisiName: 'Tim Teknisi BJR',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 183960, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-09', isDemo: true, stage: 'kendala', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(2), psDate: '', nama: 'Sdr. Dimas Saputra', hp: '081234567809', nik: '3304032107960003', email: 'dimas.saputra@contoh.id',
        alamat: 'Desa Mandiraja Wetan RT 03/04, Kec. Mandiraja, Banjarnegara', area: 'Banjarnegara', sto: 'KLP',
        mapsLink: 'https://maps.google.com/?q=-7.445400,109.526500', lat: '-7.445400', lng: '109.526500',
        odp: 'ODP-KLP-FA/212', odpDistance: 88, odpAv: 6,
        paket: 'EZnet 20 Mbps', speed: '20 Mbps', harga: 196200, aoi: 'AOI-26120007',
        kendalaType: 'Workfall', kendalaNote: 'Status workfall akibat titik bergeser, koordinasi Mas Farid.', tiangCount: 0, teknisiName: 'Tim Teknisi KLP',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 91214, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-10', isDemo: true, stage: 'kendala', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(5), psDate: '', nama: 'Bpk. Nurul Huda', hp: '081234567810', nik: '3307110404790006', email: 'nurul.huda@contoh.id',
        alamat: 'Desa Krasak RT 01/03, Kec. Selomerto, Wonosobo', area: 'Wonosobo', sto: 'WOS',
        mapsLink: 'https://maps.google.com/?q=-7.424800,109.891500', lat: '-7.424800', lng: '109.891500',
        odp: 'mODP-WOS-FT/017', odpDistance: 295, odpAv: 8,
        paket: 'Extra Speed - 75 Mbps Internet', speed: '50 Mbps', harga: 262800, aoi: 'AOI-26120008',
        kendalaType: 'Mentok', kendalaNote: 'Jarak jalan >250m & terhalang jaringan tegangan menengah.', tiangCount: 0, teknisiName: 'Tim Teknisi WOS',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 176295, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-11', isDemo: true, stage: 'cancel_ao', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(6), psDate: '', nama: 'Sdr. Rendi Firmansyah', hp: '081234567811', nik: '3303051908940001', email: 'rendi.f@contoh.id',
        alamat: 'Desa Bobotsari RT 02/01, Kec. Bobotsari, Purbalingga', area: 'Purbalingga', sto: 'BJR',
        mapsLink: 'https://maps.google.com/?q=-7.299150,109.370100', lat: '-7.299150', lng: '109.370100',
        odp: 'ODP-BBT-FJ/129', odpDistance: 120, odpAv: 8,
        paket: 'Double Speed - 200 Mbps Internet + MAXStream TV', speed: '75 Mbps', harga: 434850, aoi: 'AOI-26120009',
        kendalaType: '', kendalaNote: '', tiangCount: 0, teknisiName: '',
        cancelReason: 'Pelanggan pindah tugas kerja mendadak.', cancelStatus: 'Diajukan', workfallDone: false, billStatus: '',
        isDownline: false, downlineName: '', commissionSales: 0, commissionDownline: 0, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-12', isDemo: true, stage: 'ps', orderType: 'CULOK', oldInternetId: '129988776655',
        orderDate: daysAgo(12), psDate: daysAgo(10), nama: 'Ibu Tri Wahyuningsih', hp: '081234567812', nik: '3304065103860002', email: 'tri.wahyu@contoh.id',
        alamat: 'Kel. Ampelsari RT 02/02, Kec. Banjarnegara, Banjarnegara', area: 'Banjarnegara', sto: 'BJR',
        mapsLink: 'https://maps.google.com/?q=-7.406350,109.708450', lat: '-7.406350', lng: '109.708450',
        odp: 'ODP-BJR-FAP/040', odpDistance: 75, odpAv: 7,
        paket: 'Extra Speed - One Dynamic 75Mbps 30 GB', speed: '50 Mbps', harga: 334950, aoi: 'AOI-26120010',
        kendalaType: '', kendalaNote: '', tiangCount: 0, teknisiName: 'Tim Teknisi BJR',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: 'Menunggu Bill 1',
        isDownline: true, downlineName: 'Mitra Rudi (Bawang)', commissionSales: 226118, commissionDownline: 50000, downlinePaid: false,
        isCtb: true, ctbPeriod: ctbMonthNow, ctbStatus: 'Terkumpul', ctbNote: 'Kirim ke Rin tgl 6.', catatan: ''
      },
      {
        id: 'demo-13', isDemo: true, stage: 'ps', orderType: 'CULOK', oldInternetId: '125544332211',
        orderDate: monthsAgo(1, 14), psDate: monthsAgo(1, 16), nama: 'Bpk. Eko Purwanto', hp: '081234567813', nik: '3307090707820004', email: 'eko.purwanto@contoh.id',
        alamat: 'Desa Krasak RT 04/01, Kec. Selomerto, Wonosobo', area: 'Wonosobo', sto: 'WOS',
        mapsLink: 'https://maps.google.com/?q=-7.422700,109.889100', lat: '-7.422700', lng: '109.889100',
        odp: 'mODP-WOS-FT/017', odpDistance: 60, odpAv: 8,
        paket: 'Double Speed - 300 Mbps Internet', speed: '100 Mbps', harga: 307200, aoi: 'AOI-26110011',
        kendalaType: '', kendalaNote: '', tiangCount: 0, teknisiName: 'Tim Teknisi WOS',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: 'Lancar',
        isDownline: false, downlineName: '', commissionSales: 206955, commissionDownline: 0, downlinePaid: false,
        isCtb: true, ctbPeriod: ctbMonthNow, ctbStatus: 'Siap Kirim Tgl 6', ctbNote: 'Bill 1 lunas.', catatan: ''
      },
      {
        id: 'demo-14', isDemo: true, stage: 'ps', orderType: 'PSB', oldInternetId: '',
        orderDate: monthsAgo(1, 9), psDate: monthsAgo(1, 11), nama: 'Ibu Endang Susilowati', hp: '081234567814', nik: '3303064906830001', email: 'endang.s@contoh.id',
        alamat: 'Desa Bobotsari RT 01/02, Kec. Bobotsari, Purbalingga', area: 'Purbalingga', sto: 'BJR',
        mapsLink: 'https://maps.google.com/?q=-7.299200,109.370100', lat: '-7.299200', lng: '109.370100',
        odp: 'ODP-BBT-FJ/129', odpDistance: 80, odpAv: 8,
        paket: 'Double Speed - 500 Mbps Internet', speed: '150 Mbps', harga: 340500, aoi: 'AOI-26110012',
        kendalaType: '', kendalaNote: '', tiangCount: 0, teknisiName: 'Tim Teknisi PBG',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: 'Lancar',
        isDownline: true, downlineName: 'Mitra Andi (PBG)', commissionSales: 229950, commissionDownline: 75000, downlinePaid: true,
        isCtb: false, ctbPeriod: '', ctbStatus: 'Sudah Dikirim', ctbNote: '', catatan: ''
      },
      {
        id: 'demo-15', isDemo: true, stage: 'ps', orderType: 'PSB', oldInternetId: '',
        orderDate: daysAgo(5), psDate: daysAgo(3), nama: 'Bpk. Bambang Sutrisno', hp: '081234567815', nik: '3304060202750003', email: 'bambang.s@contoh.id',
        alamat: 'Desa Mandiraja Wetan RT 03/02, Kec. Mandiraja, Banjarnegara', area: 'Banjarnegara', sto: 'KLP',
        mapsLink: 'https://maps.google.com/?q=-7.444800,109.527400', lat: '-7.444800', lng: '109.527400',
        odp: 'ODP-KLP-FA/211', odpDistance: 49, odpAv: 8,
        paket: 'Double Speed - Telkomsel One Dynamic 500 Mbps + 30GB', speed: '150 Mbps', harga: 384900, aoi: 'AOI-26120013',
        kendalaType: '', kendalaNote: '', tiangCount: 0, teknisiName: 'Tim Teknisi KLP',
        cancelReason: '', cancelStatus: '', workfallDone: false, billStatus: 'Menunggu Bill 1',
        isDownline: true, downlineName: 'Mitra Fajar (Mandiraja)', commissionSales: 260610, commissionDownline: 65000, downlinePaid: false,
        isCtb: false, ctbPeriod: '', ctbStatus: '', ctbNote: '', catatan: ''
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
      global.RK18_APP.refreshAll('15 Data Demo lengkap + 10 ODP sampel berhasil dimuat.');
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
