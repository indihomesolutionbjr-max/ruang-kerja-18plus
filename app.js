/**
 * Ruang Kerja 18+ — Logika Utama Aplikasi (app.js) v8.11 FINAL
 * - Target KPI PS diperbarui ke 35 PS/bulan.
 * - Tambahan kolom Pemasangan Rontek (Non-KPI) di Laporan Sore (draft, preview, riwayat & Zoom Pagi).
 * - Tampilan kartu ODP ringkas: Nama ODP, Jarak Udara & Jarak Rute (m), dan status AVAI.
 * - Pintasan atas: Web Mas Rudi & Google Bisnis (bisa diedit di Tab Atur).
 * - Default TL Sales WSB: Mas Muslim (@MuslimNurWidodo) + auto-migrasi dari data lama Mas Bayu.
 * - Pemisahan daftar paket per wilayah: Banjarnegara, Purbalingga (termasuk Promo 161.950), dan Wonosobo.
 */

(function (global) {
  'use strict';

  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyBEdqjq4iMjZLYpMe9sU9iHp0ZwziI3KHg",
    authDomain: "ruang-kerja-18plus.firebaseapp.com",
    projectId: "ruang-kerja-18plus",
    storageBucket: "ruang-kerja-18plus.firebasestorage.app",
    messagingSenderId: "791392413523",
    appId: "1:791392413523:web:02730fdb66928502c9e3a6",
    measurementId: "G-SDC7WGYZM1"
  };

  const DEFAULT_PIN = '080696';
  const ODP_CHUNK_SIZE = 1500;

  const KEYS = {
    orders: 'rk18_orders_v2',
    odps: 'rk18_odps_v2',
    settings: 'rk18_settings_v2',
    checklist: 'rk18_checklist_v2',
    reports: 'rk18_reports_v2',
    reportDraft: 'rk18_report_draft_v1',
    briefings: 'rk18_briefing_dates_v1',
    theme: 'rk18_theme_mode_v1',
    pinUnlocked: 'rk18_pin_unlocked_v1',
    odpVersion: 'rk18_odp_version_v1'
  };

  const OFFICIAL_LINKS = {
    digipos: 'https://play.google.com/store/apps/details?id=com.telkomsel.digipos.dsirevamp.fmc',
    newIndiana: 'https://indiana-web.com/login',
    finpay: 'https://tsel.id/bayartagihanindihome',
    webMasRudi: 'https://indihome-masrudi.netlify.app',
    googleBisnis: 'https://business.google.com',
    zoomPagi: 'https://telkomsel.zoom.us/j/6746850475',
    absenZoom: 'https://docs.google.com/forms/d/e/1FAIpQLSdZ16N41JH1aK8BEszKhOO0XYSMNGdd4tJHZsPSpnZzhindjQ/viewform'
  };

  const DEFAULT_GROUPS = {
    offline: 'tg://openmessage?chat_id=498557034&message_id=426043',
    tanamTiang: 'https://t.me/c/1518600678/12558',
    reportTg: 'https://t.me/c/3962041266/24/12328',
    laporanInputTg: 'https://t.me/c/3962041266/2/12252',
    kolaborasi: ''
  };

  const DEFAULT_CONTACTS = {
    teguh: '@TeguhTrioko',
    abbas: '@Oppung_naburju',
    bayu: '@MuslimNurWidodo',
    sulis: '@mblisss',
    zaki: '@ahmadzakky89',
    niam: '@ulin_niam',
    rin: '@yustikaah',
    farid: '@BANJARNEGARA_FARID',
    meylin: '@Meylinanan15',
    eka: '@ekafredhani',
    martian: '@martianeks'
  };

  const DEFAULT_CONTACT_NAMES = {
    teguh: 'Mas Teguh',
    abbas: 'Mas Abbas',
    bayu: 'Mas Muslim',
    sulis: 'Mbak Sulis',
    zaki: 'Mas Zaki',
    niam: "Mas Ni'am",
    rin: 'Rin',
    farid: 'Mas Farid',
    meylin: 'Mbak Meylin',
    eka: 'Mbak Eka',
    martian: 'Martian'
  };

  // Kamus cadangan Desa/Kelurahan -> Kecamatan (Banjarnegara, Purbalingga, Wonosobo)
  const KEC_FALLBACK = {
    // Banjarnegara
    'bantarwaru': 'Madukara',
    'madukara': 'Madukara',
    'kenteng': 'Madukara',
    'rejasa': 'Madukara',
    'kutayasa': 'Madukara',
    'pangebatan': 'Madukara',
    'blitar': 'Madukara',
    'kutabanjarnegara': 'Banjarnegara',
    'krandegan': 'Banjarnegara',
    'parakancanggah': 'Banjarnegara',
    'semampir': 'Banjarnegara',
    'wangon': 'Banjarnegara',
    'sokanandi': 'Banjarnegara',
    'argasoka': 'Banjarnegara',
    'karangtengah': 'Banjarnegara',
    'semarang': 'Banjarnegara',
    'ampelsari': 'Banjarnegara',
    'purwareja': 'Purwareja Klampok',
    'klampok': 'Purwareja Klampok',
    'purwareja klampok': 'Purwareja Klampok',
    'kalimandi': 'Purwareja Klampok',
    'mandiraja kulon': 'Mandiraja',
    'mandiraja wetan': 'Mandiraja',
    'purwasaba': 'Mandiraja',
    'simbang': 'Mandiraja',
    'bawang': 'Bawang',
    'pucang': 'Bawang',
    'mantrianom': 'Bawang',
    'blambangan': 'Bawang',
    'masaran': 'Bawang',
    'gemuruh': 'Bawang',
    'banding': 'Sigaluh',
    'sigaluh': 'Sigaluh',
    'gembongan': 'Sigaluh',
    'prigi': 'Sigaluh',
    'tapen': 'Wanadadi',
    'wanadadi': 'Wanadadi',
    'karangjambe': 'Wanadadi',
    'kasalib': 'Wanadadi',
    'gumiwang': 'Purwanegara',
    'purwanegara': 'Purwanegara',
    'merden': 'Purwanegara',
    'parakan': 'Purwanegara',
    'susukan': 'Susukan',
    'derik': 'Susukan',
    'rakit': 'Rakit',
    'adipasir': 'Rakit',
    'punggelan': 'Punggelan',
    'wanayasa': 'Wanayasa',
    'karangkobar': 'Karangkobar',
    'kalibening': 'Kalibening',
    'pejawaran': 'Pejawaran',
    'batur': 'Batur',
    'dieng kulon': 'Batur',
    'pandanarum': 'Pandanarum',
    // Purbalingga
    'purbalingga lor': 'Purbalingga',
    'purbalingga wetan': 'Purbalingga',
    'purbalingga kidul': 'Purbalingga',
    'purbalingga kulon': 'Purbalingga',
    'bancarkembar': 'Purbalingga',
    'kandanggampang': 'Purbalingga',
    'kalimanah wetan': 'Kalimanah',
    'kalimanah kulon': 'Kalimanah',
    'blater': 'Kalimanah',
    'selabaya': 'Kalimanah',
    'padamara': 'Padamara',
    'bojanegara': 'Padamara',
    'bukateja': 'Bukateja',
    'bajong': 'Bukateja',
    'kedungjati': 'Bukateja',
    'bobotsari': 'Bobotsari',
    'gandasuli': 'Bobotsari',
    'kemangkon': 'Kemangkon',
    'kutasari': 'Kutasari',
    'bojongsari': 'Bojongsari',
    'mrebet': 'Mrebet',
    'karanganyar': 'Karanganyar',
    'karangmoncol': 'Karangmoncol',
    'rembang': 'Rembang',
    'pengadegan': 'Pengadegan',
    'kejobong': 'Kejobong',
    'kaligondang': 'Kaligondang',
    // Wonosobo
    'jaraksari': 'Wonosobo',
    'wonosobo barat': 'Wonosobo',
    'wonosobo timur': 'Wonosobo',
    'kramatan': 'Wonosobo',
    'pagerkukuh': 'Wonosobo',
    'sambek': 'Wonosobo',
    'kejiwan': 'Wonosobo',
    'rojoimo': 'Wonosobo',
    'krasak': 'Mojotengah',
    'mojotengah': 'Mojotengah',
    'kalibeber': 'Mojotengah',
    'andongsili': 'Mojotengah',
    'selomerto': 'Selomerto',
    'kalierang': 'Selomerto',
    'kertek': 'Kertek',
    'bojasari': 'Kertek',
    'garung': 'Garung',
    'kejajar': 'Kejajar',
    'dieng': 'Kejajar',
    'leksono': 'Leksono',
    'sukoharjo': 'Sukoharjo',
    'watumalang': 'Watumalang',
    'kalikajar': 'Kalikajar',
    'sapuran': 'Sapuran',
    'kepil': 'Kepil',
    'kaliwiro': 'Kaliwiro',
    'wadaslintang': 'Wadaslintang'
  };

  const RAW_PACKAGES_BANJARNEGARA = [
    ["One Dynamic Promo 20 Mbps + 30GB", "20 Mbps", 171950, 99000, 68136, 30000],
    ["EZnet Promo 20 Mbps", "20 Mbps", 131950, 99000, 51563, 25000],
    ["Internet 20 Mbps (EZnet)", "20 Mbps", 196200, 99000, 86146, 30000],
    ["Internet 50 Mbps (Booster 75 Mbps)", "50 Mbps", 262800, 55500, 176295, 50000],
    ["Internet 75 Mbps (Booster 200 Mbps)", "75 Mbps", 273900, 55500, 183960, 50000],
    ["Internet 100 Mbps (Booster 300 Mbps)", "100 Mbps", 307200, 55500, 206955, 65000],
    ["Internet 150 Mbps (Booster 500 Mbps)", "150 Mbps", 340500, 55500, 229950, 75000],
    ["Internet 200 Mbps (Booster 500 Mbps)", "200 Mbps", 368250, 55500, 295103, 100000],
    ["Internet 300 Mbps (Booster 500 Mbps)", "300 Mbps", 534750, 55500, 498225, 125000],
    ["IndiHome 2P Internet + TV 75 Mbps (Booster 200 Mbps)", "75 Mbps", 434850, 0, 295103, 75000],
    ["One Dynamic 20 Mbps + 30GB", "20 Mbps", 229500, 99000, 153300, 40000],
    ["One Dynamic 30 Mbps + 30GB", "30 Mbps", 246150, 99000, 164798, 55000],
    ["One Dynamic 50 Mbps + 30GB (Booster 150 Mbps)", "50 Mbps", 296100, 55500, 199290, 65000],
    ["One Dynamic 50 Mbps + 50GB (Booster 150 Mbps)", "50 Mbps", 307200, 55500, 206955, 65000],
    ["One Dynamic 50 Mbps + 15GB (Booster 75 Mbps)", "50 Mbps", 307200, 99000, 206955, 50000],
    ["One Dynamic 50 Mbps + 30GB (Booster 75 Mbps)", "50 Mbps", 334950, 99000, 226118, 65000],
    ["One Dynamic 75 Mbps + 15GB (Booster 150 Mbps)", "75 Mbps", 323850, 55500, 218453, 65000],
    ["One Dynamic 75 Mbps + 30GB (Booster 150 Mbps)", "75 Mbps", 351600, 55500, 237615, 65000],
    ["One Dynamic 75 Mbps + 30GB (Booster 200 Mbps)", "75 Mbps", 318300, 55500, 214620, 65000],
    ["One Dynamic 75 Mbps + 50GB (Booster 200 Mbps)", "75 Mbps", 329400, 55500, 222285, 65000],
    ["One Dynamic 100 Mbps + 30GB (Booster 300 Mbps)", "100 Mbps", 351600, 55500, 237615, 75000],
    ["One Dynamic 100 Mbps + 50GB (Booster 300 Mbps)", "100 Mbps", 362700, 55500, 245280, 75000],
    ["One Dynamic 150 Mbps + 30GB (Booster 500 Mbps)", "150 Mbps", 384900, 55500, 260610, 75000],
    ["One Dynamic 150 Mbps + 50GB (Booster 500 Mbps)", "150 Mbps", 396000, 55500, 295103, 100000],
    ["One Dynamic 200 Mbps + 30GB (Booster 500 Mbps)", "200 Mbps", 412650, 55500, 307750, 100000],
    ["One Dynamic 200 Mbps + 50GB (Booster 500 Mbps)", "200 Mbps", 423750, 55500, 316181, 100000],
    ["One Dynamic 300 Mbps + 30GB (Booster 500 Mbps)", "300 Mbps", 579150, 55500, 513172, 125000],
    ["One Dynamic 300 Mbps + 50GB (Booster 500 Mbps)", "300 Mbps", 590250, 55500, 523136, 125000]
  ];

  const RAW_PACKAGES_PURBALINGGA = [
    ["One Dynamic Promo 20 Mbps + 30GB (Khusus PBG)", "20 Mbps", 161950, 99000, 63992, 30000],
    ...RAW_PACKAGES_BANJARNEGARA
  ];

  const RAW_PACKAGES_WONOSOBO = [
    ["One Dynamic Promo 20 Mbps + 30GB", "20 Mbps", 171950, 99000, 68136, 30000],
    ["Internet 20 Mbps (EZnet)", "20 Mbps", 207300, 99000, 91214, 30000],
    ["Internet 50 Mbps (Booster 75 Mbps)", "50 Mbps", 273900, 55500, 176295, 50000],
    ["Internet 75 Mbps (Booster 150 Mbps)", "75 Mbps", 285000, 55500, 183960, 50000],
    ["Internet 100 Mbps (Booster 200 Mbps)", "100 Mbps", 318300, 55500, 206955, 65000],
    ["Internet 150 Mbps (Booster 300 Mbps)", "150 Mbps", 351600, 55500, 229950, 75000],
    ["Internet 200 Mbps (Booster 500 Mbps)", "200 Mbps", 396000, 55500, 295103, 100000],
    ["Internet 300 Mbps (Booster 500 Mbps)", "300 Mbps", 562500, 55500, 498225, 125000],
    ["IndiHome 2P Internet + TV 75 Mbps (Booster 150 Mbps)", "75 Mbps", 445950, 0, 302768, 75000],
    ["One Dynamic 20 Mbps + 30GB", "20 Mbps", 240600, 99000, 153300, 40000],
    ["One Dynamic 50 Mbps + 15GB (Booster 75 Mbps)", "50 Mbps", 318300, 99000, 206955, 50000],
    ["One Dynamic 50 Mbps + 30GB (Booster 75 Mbps)", "50 Mbps", 346050, 99000, 226118, 65000],
    ["One Dynamic 75 Mbps + 30GB (Booster 150 Mbps)", "75 Mbps", 329400, 55500, 214620, 65000],
    ["One Dynamic 75 Mbps + 50GB (Booster 150 Mbps)", "75 Mbps", 340500, 55500, 222285, 65000],
    ["One Dynamic 100 Mbps + 30GB (Booster 200 Mbps)", "100 Mbps", 362700, 55500, 237615, 75000],
    ["One Dynamic 100 Mbps + 50GB (Booster 200 Mbps)", "100 Mbps", 373800, 55500, 245280, 75000],
    ["One Dynamic 150 Mbps + 30GB (Booster 300 Mbps)", "150 Mbps", 396000, 55500, 260610, 75000],
    ["One Dynamic 150 Mbps + 50GB (Booster 300 Mbps)", "150 Mbps", 407100, 55500, 295103, 100000],
    ["One Dynamic 200 Mbps + 30GB (Booster 500 Mbps)", "200 Mbps", 440400, 55500, 307750, 100000],
    ["One Dynamic 200 Mbps + 50GB (Booster 500 Mbps)", "200 Mbps", 451500, 55500, 316181, 100000],
    ["One Dynamic 300 Mbps + 30GB (Booster 500 Mbps)", "300 Mbps", 606900, 55500, 513172, 125000],
    ["One Dynamic 300 Mbps + 50GB (Booster 500 Mbps)", "300 Mbps", 618000, 55500, 523136, 125000]
  ];

  function mapPackages(rows) {
    return rows.map((r) => ({
      name: r[0], speed: r[1], monthlyPrice: r[2], installFee: r[3], feeSales: r[4], feeDownline: r[5]
    }));
  }

  const PACKAGES_BY_AREA = {
    banjarnegara: mapPackages(RAW_PACKAGES_BANJARNEGARA),
    purbalingga: mapPackages(RAW_PACKAGES_PURBALINGGA),
    bjrPbg: mapPackages(RAW_PACKAGES_BANJARNEGARA),
    wonosobo: mapPackages(RAW_PACKAGES_WONOSOBO)
  };

  function getPackagesForArea(area) {
    if (area === 'Wonosobo') return PACKAGES_BY_AREA.wonosobo;
    if (area === 'Purbalingga') return PACKAGES_BY_AREA.purbalingga;
    return PACKAGES_BY_AREA.banjarnegara;
  }

  function lookupPackageMeta(o) {
    const list = getPackagesForArea(o && o.area);
    const found = list.find((p) => p.name === (o && o.paket));
    const monthly = (o && Number(o.harga)) || (found ? found.monthlyPrice : 0);
    const install = (o && Number(o.installFee)) || (found ? found.installFee : 55500);
    const dlFee = (o && Number(o.commissionDownline)) || (found ? found.feeDownline : 0);
    return { monthly, install, dlFee };
  }

  const DAILY_CHECKLIST_ITEMS = [
    { id: 'zoom', label: 'Briefing & Absen Zoom' },
    { id: 'status_wa', label: 'Update Status WA' },
    { id: 'kawal_wo', label: 'Kawal WO Aktif' },
    { id: 'laporan_sore', label: 'Laporan Kegiatan & Deal' }
  ];

  function defaultSettings() {
    return {
      pin: DEFAULT_PIN,
      links: Object.assign({}, OFFICIAL_LINKS),
      groups: Object.assign({}, DEFAULT_GROUPS),
      contacts: Object.assign({}, DEFAULT_CONTACTS),
      contactNames: Object.assign({}, DEFAULT_CONTACT_NAMES)
    };
  }

  function mergeNonEmpty(defaults, saved) {
    const out = Object.assign({}, defaults);
    if (saved && typeof saved === 'object') {
      Object.keys(defaults).forEach((k) => {
        if (saved[k] !== undefined && saved[k] !== null && String(saved[k]).trim() !== '') {
          out[k] = saved[k];
        }
      });
    }
    return out;
  }

  const state = {
    orders: [],
    odps: [],
    settings: defaultSettings(),
    checklist: { date: '', items: {} },
    reports: [],
    reportDraft: null,
    briefingDates: [],
    modalOdpCandidates: [],
    themeMode: 'auto',
    cloudReady: false,
    applyingRemote: false,
    undoStack: [],
    clientId: 'dev-' + Math.random().toString(36).slice(2, 10)
  };

  let db = null;
  let syncPushTimer = null;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  function getContactName(key) {
    return (state.settings && state.settings.contactNames && state.settings.contactNames[key]) || DEFAULT_CONTACT_NAMES[key] || key;
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function currentYM() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function formatDateID(iso) {
    if (!iso) return '-';
    const p = iso.split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
  }

  function formatLongToday() {
    return new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  function formatYMName(ym) {
    if (!ym || !ym.includes('-')) return ym || '-';
    const [y, m] = ym.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  }

  function formatRupiah(n) {
    return 'Rp ' + (Number(n) || 0).toLocaleString('id-ID');
  }

  function calcDaysDiff(isoDate) {
    if (!isoDate) return 0;
    const p = isoDate.split('-').map(Number);
    if (p.length !== 3) return 0;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.max(0, Math.floor((today - new Date(p[0], p[1] - 1, p[2])) / 86400000));
  }

  function calcBillNumber(psIso) {
    if (!psIso) return 0;
    const p = psIso.split('-').map(Number);
    if (p.length !== 3) return 0;
    const now = new Date();
    return (now.getFullYear() - p[0]) * 12 + (now.getMonth() - (p[1] - 1));
  }

  function normalizePhone(raw) {
    const d = String(raw || '').replace(/\D+/g, '');
    if (!d) return '';
    if (d.startsWith('0')) return '62' + d.slice(1);
    if (d.startsWith('8')) return '62' + d;
    return d;
  }

  function openWhatsApp(phoneRaw, text) {
    const num = normalizePhone(phoneRaw);
    const enc = encodeURIComponent(text || '');
    window.open(num ? `https://wa.me/${num}?text=${enc}` : `https://wa.me/?text=${enc}`, '_blank', 'noopener');
  }

  function openTelegramLinkOnly(targetRaw, emptyMsg) {
    const target = String(targetRaw || '').trim();
    if (!target) { showToast(emptyMsg || 'Link grup belum diisi di Tab Atur.'); return; }
    if (/^tg:\/\//i.test(target)) { window.location.href = target; return; }
    if (/^https?:\/\//i.test(target)) { window.open(target, '_blank', 'noopener'); return; }
    window.open(`https://t.me/${target.replace(/^@/, '')}`, '_blank', 'noopener');
  }

  function sendTelegramWithCopy(targetRaw, text, label) {
    const target = String(targetRaw || '').trim();
    if (text) copyText(text, `Pesan disalin. Membuka Telegram ${label || ''}...`);
    if (target && /^tg:\/\//i.test(target)) { window.location.href = target; return; }
    if (target && /^https?:\/\//i.test(target)) { window.open(target, '_blank', 'noopener'); return; }
    const handle = target.replace(/^@/, '');
    if (handle) { window.open(`https://t.me/${handle}`, '_blank', 'noopener'); return; }
    window.open(`https://t.me/share/url?url=${encodeURIComponent(' ')}&text=${encodeURIComponent(text || '')}`, '_blank', 'noopener');
  }

  function updateUndoHeaderBtn() {
    const btn = $('#btn-header-undo');
    if (!btn) return;
    const cnt = state.undoStack.length;
    btn.classList.toggle('hidden', cnt === 0);
    btn.textContent = cnt > 1 ? `↩ Undo (${cnt})` : '↩ Undo';
  }

  function pushUndoSnapshot(actionLabel) {
    state.undoStack.push({ label: actionLabel || 'Perubahan terakhir', orders: JSON.stringify(state.orders) });
    if (state.undoStack.length > 15) state.undoStack.shift();
    updateUndoHeaderBtn();
  }

  function performUndo() {
    if (!state.undoStack.length) { showToast('Tidak ada aksi yang bisa di-Undo.'); return; }
    const snap = state.undoStack.pop();
    try {
      state.orders = JSON.parse(snap.orders);
      saveOrders(); renderAllViews(); updateUndoHeaderBtn();
      showToast(`↩ Dibatalkan: ${snap.label}`);
    } catch (_) { showToast('Gagal mengembalikan data.'); }
  }

  let toastTimer = null;
  function showToast(msg, allowUndo) {
    const el = $('#toast');
    if (!el) return;
    if (allowUndo && state.undoStack.length) {
      el.innerHTML = `<span>${escHtml(msg)}</span> <button type="button" id="toast-undo-btn" style="margin-left:10px; padding:4px 10px; border-radius:7px; border:none; background:#f59e0b; color:#1e293b; font-weight:800; cursor:pointer;">↩ Undo</button>`;
      el.style.pointerEvents = 'auto';
      const uBtn = $('#toast-undo-btn');
      if (uBtn) uBtn.addEventListener('click', () => performUndo());
    } else {
      el.textContent = msg; el.style.pointerEvents = 'none';
    }
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.classList.remove('show'); el.style.pointerEvents = 'none'; }, allowUndo ? 5500 : 2800);
  }

  function copyText(text, msg) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(msg || 'Tersalin.')).catch(() => fallbackCopy(text, msg));
    } else { fallbackCopy(text, msg); }
  }

  function fallbackCopy(text, msg) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); showToast(msg || 'Tersalin.'); } catch (_) {}
    document.body.removeChild(ta);
  }

  function readJSON(k, fb) { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (_) { return fb; } }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } }

  function resolveTheme(mode) {
    if (mode === 'light' || mode === 'dark') return mode;
    const hr = new Date().getHours();
    return (hr >= 6 && hr < 18) ? 'light' : 'dark';
  }

  function applyTheme(mode) {
    state.themeMode = mode || 'auto';
    localStorage.setItem(KEYS.theme, state.themeMode);
    const actual = resolveTheme(state.themeMode);
    document.documentElement.setAttribute('data-theme', actual);
    const btn = $('#btn-theme-toggle');
    if (btn) {
      if (state.themeMode === 'auto') btn.textContent = actual === 'dark' ? '🌗 Otomatis (Malam)' : '🌗 Otomatis (Siang)';
      else if (state.themeMode === 'light') btn.textContent = '☀️ Mode Siang';
      else btn.textContent = '🌙 Mode Malam';
    }
  }

  function cycleTheme() {
    const order = ['auto', 'light', 'dark'];
    const next = order[(order.indexOf(state.themeMode) + 1) % order.length];
    applyTheme(next);
    showToast(next === 'auto' ? 'Tema: Otomatis (ikuti jam siang/malam)' : (next === 'light' ? 'Tema: Mode Siang' : 'Tema: Mode Malam'));
  }

  function getActivePin() { return (state.settings && state.settings.pin && String(state.settings.pin).trim()) || DEFAULT_PIN; }
  function checkPinGate() {
    const unlocked = localStorage.getItem(KEYS.pinUnlocked) === 'yes';
    $('#pin-overlay').classList.toggle('hidden', unlocked);
    if (!unlocked) {
      $('#pin-input').value = ''; $('#pin-error').textContent = '';
      setTimeout(() => { if ($('#pin-input')) $('#pin-input').focus(); }, 100);
    }
  }

  function setSyncPill(text, isOffline) {
    const pill = $('#sync-status-pill'), detail = $('#cloud-sync-detail');
    if (pill) { pill.textContent = text; pill.classList.toggle('offline', Boolean(isOffline)); }
    if (detail) {
      detail.textContent = isOffline
        ? 'Mode offline / belum terhubung ke Cloud. Data tetap aman di perangkat dan akan sinkron saat online.'
        : 'Terhubung ke Firebase Cloud (ruang-kerja-18plus). Perubahan di Tab otomatis muncul di HP dan sebaliknya.';
    }
  }

  function scheduleCloudPush() {
    if (!db || !state.cloudReady || state.applyingRemote) return;
    setSyncPill('⏳ Menyimpan ke Cloud...', false);
    clearTimeout(syncPushTimer);
    syncPushTimer = setTimeout(() => pushMainToCloud(), 450);
  }

  async function pushMainToCloud() {
    if (!db) return;
    try {
      await db.collection('rk18_state').doc('main').set({
        orders: state.orders, settings: state.settings, checklist: state.checklist,
        reports: state.reports, reportDraft: state.reportDraft || null,
        briefingDates: state.briefingDates,
        updatedAt: Date.now(), updatedBy: state.clientId
      }, { merge: true });
      setSyncPill('☁️ Tersinkron', false);
    } catch (err) { console.error('Firebase push error:', err); setSyncPill('⚠️ Gagal Sync', true); }
  }

  async function pushOdpsToCloud(showSuccessToast) {
    if (!db) { if (showSuccessToast) showToast('ODP tersimpan lokal (Cloud belum terhubung).'); return; }
    setSyncPill('⏳ Upload ODP ke Cloud...', false);
    try {
      const compact = state.odps.map((o) => [
        o.name || '', o.sto || '', Number(o.lat) || 0, Number(o.lng) || 0,
        o.av === undefined ? null : o.av, o.kec || '', o.kel || ''
      ]);
      const chunkCount = Math.ceil(compact.length / ODP_CHUNK_SIZE);
      const version = Date.now();
      for (let i = 0; i < chunkCount; i++) {
        await db.collection('rk18_odp_chunks').doc(`chunk_${i}`).set({
          version, index: i, items: JSON.stringify(compact.slice(i * ODP_CHUNK_SIZE, (i + 1) * ODP_CHUNK_SIZE))
        });
      }
      await db.collection('rk18_state').doc('odp_meta').set({
        count: compact.length, chunks: chunkCount, version, updatedBy: state.clientId
      });
      localStorage.setItem(KEYS.odpVersion, String(version));
      setSyncPill('☁️ Tersinkron', false);
      if (showSuccessToast) showToast(`Berhasil simpan ${compact.length} ODP ke Cloud! HP otomatis ikut terupdate.`);
    } catch (err) {
      console.error('Firebase ODP push error:', err);
      setSyncPill('⚠️ Gagal Sync ODP', true);
      if (showSuccessToast) showToast('ODP tersimpan lokal, tapi gagal upload ke Cloud.');
    }
  }

  async function pullOdpsFromCloud(force) {
    if (!db) return;
    try {
      const metaSnap = await db.collection('rk18_state').doc('odp_meta').get();
      if (!metaSnap.exists) return;
      const meta = metaSnap.data() || {};
      const localVer = Number(localStorage.getItem(KEYS.odpVersion) || 0);
      if (!force && meta.version && meta.version === localVer && state.odps.length === (meta.count || 0)) return;
      if (!meta.chunks || meta.count === 0) {
        state.odps = []; writeJSON(KEYS.odps, []);
        localStorage.setItem(KEYS.odpVersion, String(meta.version || Date.now()));
        renderAturTab(); return;
      }
      setSyncPill('⏳ Memuat ODP Cloud...', false);
      const loaded = [];
      for (let i = 0; i < meta.chunks; i++) {
        const cSnap = await db.collection('rk18_odp_chunks').doc(`chunk_${i}`).get();
        if (!cSnap.exists) continue;
        JSON.parse((cSnap.data() || {}).items || '[]').forEach((r, idx) => loaded.push({
          id: `o-${i}-${idx}`, name: r[0], sto: r[1], lat: r[2], lng: r[3], av: r[4], kec: r[5] || '', kel: r[6] || ''
        }));
      }
      state.odps = loaded; writeJSON(KEYS.odps, loaded);
      localStorage.setItem(KEYS.odpVersion, String(meta.version || Date.now()));
      renderAturTab(); setSyncPill('☁️ Tersinkron', false);
    } catch (err) { console.error('Firebase ODP pull error:', err); }
  }

  function initFirebaseSync() {
    if (!global.firebase || !global.firebase.initializeApp) { setSyncPill('⚠️ Mode Lokal', true); return; }
    try {
      if (!global.firebase.apps.length) global.firebase.initializeApp(FIREBASE_CONFIG);
      db = global.firebase.firestore();
      state.cloudReady = true;

      db.collection('rk18_state').doc('main').onSnapshot((snap) => {
        if (!snap.exists) { pushMainToCloud(); return; }
        const data = snap.data() || {};
        if (data.updatedBy === state.clientId) { setSyncPill('☁️ Tersinkron', false); return; }
        state.applyingRemote = true;
        if (Array.isArray(data.orders)) writeJSON(KEYS.orders, data.orders);
        if (data.settings) writeJSON(KEYS.settings, data.settings);
        if (data.checklist) writeJSON(KEYS.checklist, data.checklist);
        if (Array.isArray(data.reports)) writeJSON(KEYS.reports, data.reports);
        if (data.reportDraft !== undefined) writeJSON(KEYS.reportDraft, data.reportDraft);
        if (Array.isArray(data.briefingDates)) writeJSON(KEYS.briefings, data.briefingDates);
        loadAllStorage(); renderAllViews(); applyReportDraftToForm();
        state.applyingRemote = false;
        setSyncPill('☁️ Tersinkron', false);
      }, () => setSyncPill('⚠️ Offline', true));

      db.collection('rk18_state').doc('odp_meta').onSnapshot((snap) => {
        if (!snap.exists) return;
        if ((snap.data() || {}).updatedBy === state.clientId) return;
        pullOdpsFromCloud(false);
      });
      pullOdpsFromCloud(false);
    } catch (err) { console.error('Firebase init error:', err); setSyncPill('⚠️ Mode Lokal', true); }
  }

  function loadAllStorage() {
    state.orders = readJSON(KEYS.orders, []);
    state.odps = readJSON(KEYS.odps, []);
    const s = readJSON(KEYS.settings, null);
    const def = defaultSettings();
    state.settings = s ? {
      pin: (s.pin && String(s.pin).trim()) ? String(s.pin).trim() : def.pin,
      links: mergeNonEmpty(def.links, s.links),
      groups: Object.assign({}, def.groups, s.groups || {}),
      contacts: mergeNonEmpty(def.contacts, s.contacts),
      contactNames: mergeNonEmpty(def.contactNames, s.contactNames)
    } : def;

    // Auto-migrasi TL Sales WSB: Mas Bayu -> Mas Muslim (@MuslimNurWidodo)
    if (String(state.settings.contacts.bayu || '').trim().toLowerCase() === '@bayu050396') {
      state.settings.contacts.bayu = '@MuslimNurWidodo';
    }
    if (String(state.settings.contactNames.bayu || '').trim().toLowerCase() === 'mas bayu') {
      state.settings.contactNames.bayu = 'Mas Muslim';
    }

    const today = todayISO();
    const chk = readJSON(KEYS.checklist, null);
    state.checklist = (!chk || chk.date !== today) ? { date: today, items: {} } : chk;
    state.reports = readJSON(KEYS.reports, []);
    state.reportDraft = readJSON(KEYS.reportDraft, null);
    state.briefingDates = readJSON(KEYS.briefings, []);
  }

  function saveOrders() { writeJSON(KEYS.orders, state.orders); scheduleCloudPush(); }
  function saveOdps() { if (!writeJSON(KEYS.odps, state.odps)) showToast('Penyimpanan lokal penuh.'); }
  function saveSettings() { writeJSON(KEYS.settings, state.settings); scheduleCloudPush(); }
  function saveChecklist() { writeJSON(KEYS.checklist, state.checklist); scheduleCloudPush(); }
  function saveReports() { writeJSON(KEYS.reports, state.reports); scheduleCloudPush(); }
  function saveBriefings() { writeJSON(KEYS.briefings, state.briefingDates); scheduleCloudPush(); }

  function syncBriefingDateToday(checked) {
    const today = todayISO();
    const set = new Set(state.briefingDates || []);
    if (checked) set.add(today); else set.delete(today);
    state.briefingDates = Array.from(set).sort();
    saveBriefings();
  }

  function isPastMonthMentok(o) {
    if (o.stage !== 'kendala' || o.kendalaType !== 'Mentok') return false;
    const refDate = o.mentokDate || o.orderDate || '';
    return refDate && !refDate.startsWith(currentYM());
  }

  function isActiveKendalaForZoom(o) {
    if (o.stage !== 'kendala') return false;
    if (o.kendalaType === 'Mentok') return false;
    if (o.kendalaType === 'Tanam Tiang' && o.tiangPlanted) return false;
    return true;
  }

  function isBanjarnegaraOrder(o) {
    return (o.area || 'Banjarnegara') === 'Banjarnegara';
  }

  function detectCtbRegion(o) {
    const odpUpper = String(o.odp || '').toUpperCase();
    if (odpUpper.includes('WOS') || o.area === 'Wonosobo') return 'Wonosobo';
    if (odpUpper.includes('PBG') || odpUpper.includes('BBT') || o.area === 'Purbalingga') return 'Purbalingga';
    return 'Banjarnegara';
  }

  function calculateMonthlyKPI(ym) {
    const briefingCount = (state.briefingDates || []).filter((d) => String(d).startsWith(ym)).length;
    const monthReports = (state.reports || []).filter((r) => (r.date || '').startsWith(ym));
    const djpOdp = monthReports.reduce((s, r) => s + (Number(r.djpOdp) || 0), 0);
    const prospekHp = monthReports.reduce((s, r) => s + (Number(r.prospekHomepass != null ? r.prospekHomepass : r.prospek) || 0), 0);
    const tmwReports = monthReports.filter((r) => Boolean(r.isTmwCfd));
    const tmwCfd = tmwReports.length;
    const tmwLocations = tmwReports.map((r) => ({
      date: r.date,
      type: r.tmwType || 'TMW/CFD',
      waktu: r.tmwWaktu || '',
      location: r.tmwLocation || '-'
    }));

    const reCount = state.orders.filter((o) =>
      o.stage !== 'prospek' && o.stage !== 'siap_digipos' && (o.orderDate || '').startsWith(ym)
    ).length;

    const psOrders = state.orders.filter((o) =>
      o.stage === 'ps' && (o.psDate || o.orderDate || '').startsWith(ym)
    );
    const psCount = psOrders.length;
    const salesFeePs = psOrders.reduce((s, o) => s + (Number(o.commissionSales) || 0), 0);

    const items = [
      { label: 'Briefing & Absensi', weight: 10, actual: briefingCount, target: 20, unit: 'x' },
      { label: 'DJP ODP', weight: 20, actual: djpOdp, target: 100, unit: ' ODP' },
      { label: 'Prospek Homepass', weight: 10, actual: prospekHp, target: 600, unit: '' },
      { label: 'RE (Inputan)', weight: 10, actual: reCount, target: 30, unit: ' WO' },
      { label: 'PS (Pasang Selesai)', weight: 30, actual: psCount, target: 35, unit: ' PS' },
      { label: 'Aktivitas TMW / CFD / Open Table', weight: 10, actual: tmwCfd, target: 2, unit: 'x' },
      { label: 'Sales Fee (Khusus PS)', weight: 10, actual: salesFeePs, target: 4500000, isMoney: true }
    ];

    let totalScore = 0;
    items.forEach((it) => {
      const ratio = it.target > 0 ? Math.min(1, it.actual / it.target) : 0;
      it.pct = Math.round(ratio * 100);
      it.score = Number((ratio * it.weight).toFixed(1));
      totalScore += it.score;
    });

    return {
      ym, items, totalScore: Number(totalScore.toFixed(1)),
      briefingCount, djpOdp, prospekHp, tmwCfd, tmwLocations, reCount, psCount, salesFeePs
    };
  }

  function buildMartianKpiMessage(ym) {
    const kpi = calculateMonthlyKPI(ym);
    const lines = [
      `REKAP KPI — ${formatYMName(ym).toUpperCase()}`,
      `Total Skor: ${kpi.totalScore}%`,
      ''
    ];
    kpi.items.forEach((it, i) => {
      const actStr = it.isMoney ? formatRupiah(it.actual) : `${it.actual}${it.unit}`;
      const tgtStr = it.isMoney ? formatRupiah(it.target) : `${it.target}${it.unit}`;
      lines.push(`${i + 1}. ${it.label}: ${actStr} / ${tgtStr} (${it.score}% / ${it.weight}%)`);
      if (it.label.startsWith('Aktivitas TMW') && kpi.tmwLocations.length) {
        kpi.tmwLocations.forEach((loc) => {
          const tag = [loc.type, loc.waktu].filter(Boolean).join(' ');
          lines.push(`   - ${formatDateID(loc.date)} [${tag}]: ${loc.location}`);
        });
      }
    });
    return lines.join('\n');
  }

  function extractCleanMapsLink(raw) {
    const m = String(raw || '').match(/https?:\/\/(?:www\.|maps\.)?(?:google\.[^\s/]+\/maps[^\s]*|maps\.app\.goo\.gl\/[^\s]+|goo\.gl\/maps\/[^\s]+)/i);
    return m ? m[0].replace(/[),.;]+$/, '') : String(raw || '').trim();
  }

  function extractCoordsFromString(text) {
    if (!text) return null;
    const str = decodeURIComponent(String(text));
    let m = str.match(/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/);
    if (m) return { lat: parseFloat(m[1]), lng: parseFloat(m[2]) };
    m = str.match(/@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/);
    if (m) return { lat: parseFloat(m[1]), lng: parseFloat(m[2]) };
    m = str.match(/[?&](?:q|ll|query|center)=(-?\d{1,2}\.\d+)[,\s]+(-?\d{1,3}\.\d+)/i);
    if (m) return { lat: parseFloat(m[1]), lng: parseFloat(m[2]) };
    m = str.match(/(-?\d{1,2}\.\d{3,})[,\s]+(-?\d{1,3}\.\d{3,})/);
    if (m) {
      const lat = parseFloat(m[1]), lng = parseFloat(m[2]);
      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) return { lat, lng };
    }
    return null;
  }

  function haversineMeters(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1), dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function inferStoFromName(name) {
    const m = String(name || '').toUpperCase().match(/ODP[-_\s]?([A-Z]{2,4})/);
    return m ? m[1] : '';
  }

  function parseAvFromText(raw) {
    const s = String(raw || '');
    if (!s) return null;
    const m = s.match(/(?:AVAI|AVAIL|AVAILABLE|AV|KOSONG|EMPTY|SISA)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i);
    if (m) return Math.round(parseFloat(m[1]));
    if (/\b(PENUH|FULL|HABIS)\b/i.test(s)) return 0;
    return null;
  }

  function formatAvBadge(av) {
    if (av === null || av === undefined || av === '') return '<span class="badge">AVAI: -</span>';
    const n = Number(av);
    if (!Number.isFinite(n)) return '<span class="badge">AVAI: -</span>';
    if (n <= 0) return '<span class="badge badge-red">PENUH (AVAI: 0)</span>';
    return `<span class="badge badge-green">AVAI: ${n}</span>`;
  }

  async function findNearbyOdpsByRoad(lat, lng, maxRoadMeters) {
    const limit = maxRoadMeters || 250;
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !state.odps.length) return { within: [], closestFallback: [] };

    const straightList = [];
    for (const o of state.odps) {
      const oLat = parseFloat(o.lat), oLng = parseFloat(o.lng);
      if (!Number.isFinite(oLat) || !Number.isFinite(oLng)) continue;
      straightList.push({ odp: o, lat: oLat, lng: oLng, straight: Math.round(haversineMeters(lat, lng, oLat, oLng)) });
    }
    straightList.sort((a, b) => a.straight - b.straight);

    const candidates = straightList.filter((x) => x.straight <= 420).slice(0, 15);
    if (!candidates.length && straightList.length) {
      return {
        within: [],
        closestFallback: straightList.slice(0, 3).map((c) => ({
          odp: c.odp, straight: c.straight, distance: Math.round(c.straight * 1.25), isRoadExact: false, within250: false
        }))
      };
    }

    let roadDistances = null;
    try {
      const coordsParam = [`${lng},${lat}`, ...candidates.map((c) => `${c.lng},${c.lat}`)].join(';');
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(`https://router.project-osrm.org/table/v1/foot/${coordsParam}?sources=0&annotations=distance`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        if (json && json.distances && Array.isArray(json.distances[0])) roadDistances = json.distances[0].slice(1);
      }
    } catch (_) { roadDistances = null; }

    const enriched = candidates.map((c, idx) => {
      const rd = roadDistances && Number.isFinite(roadDistances[idx]) ? Math.round(roadDistances[idx]) : null;
      const dist = rd !== null ? Math.max(rd, Math.round(c.straight)) : Math.round(c.straight * 1.2);
      return { odp: c.odp, straight: c.straight, distance: dist, isRoadExact: rd !== null, within250: dist <= limit };
    }).sort((a, b) => a.distance - b.distance);

    return { within: enriched.filter((x) => x.within250), closestFallback: enriched.slice(0, 3) };
  }

  async function resolveMapsCoordsOnly(rawInput, statusEl) {
    const cleanLink = extractCleanMapsLink(rawInput);
    if (!cleanLink) { if (statusEl) statusEl.textContent = 'Tempel link Google Maps atau koordinat terlebih dahulu.'; return null; }
    let coords = extractCoordsFromString(cleanLink);
    if (!coords && /^https?:\/\//i.test(cleanLink)) {
      if (statusEl) statusEl.textContent = 'Membaca link pendek Google Maps...';
      for (const ep of [`/api/resolve-maps?url=${encodeURIComponent(cleanLink)}`, `/.netlify/functions/resolve-maps?url=${encodeURIComponent(cleanLink)}`]) {
        if (coords) break;
        try {
          const res = await fetch(ep);
          if (!res.ok) continue;
          const text = await res.text();
          let data = null;
          try { data = JSON.parse(text); } catch (_) { data = { raw: text }; }
          if (data) {
            const dLat = parseFloat(data.lat != null ? data.lat : data.latitude);
            const dLng = parseFloat(data.lng != null ? data.lng : (data.lon != null ? data.lon : data.longitude));
            if (Number.isFinite(dLat) && Number.isFinite(dLng)) coords = { lat: dLat, lng: dLng };
            else coords = extractCoordsFromString(data.resolvedUrl || data.finalUrl || data.url || data.location || data.raw || '');
          }
        } catch (_) {}
      }
    }
    if (!coords) { if (statusEl) statusEl.textContent = 'Koordinat belum terbaca otomatis. Buka di Maps lalu salin koordinat.'; return null; }
    const latStr = coords.lat.toFixed(6), lngStr = coords.lng.toFixed(6);
    const finalLink = /^https?:\/\//i.test(cleanLink) ? cleanLink : `https://maps.google.com/?q=${latStr},${lngStr}`;
    return { lat: coords.lat, lng: coords.lng, latStr, lngStr, link: finalLink };
  }

  function cleanAdminLabel(s) {
    return String(s || '').replace(/^(?:Desa|Kelurahan|Kel\.|Kecamatan|Kec\.|Kabupaten|Kab\.)\s+/i, '').trim();
  }

  async function reverseGeocodeArea(lat, lng) {
    let desa = '', kec = '', kab = '';

    const [nomRes, bdcRes] = await Promise.allSettled([
      fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=id&zoom=18&addressdetails=1&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`, { headers: { Accept: 'application/json' } }).then((r) => (r.ok ? r.json() : null)),
      fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lng)}&localityLanguage=id`).then((r) => (r.ok ? r.json() : null))
    ]);

    if (nomRes.status === 'fulfilled' && nomRes.value) {
      const a = nomRes.value.address || {};
      desa = cleanAdminLabel(a.village || a.suburb || a.hamlet || a.neighbourhood || '');
      kec = cleanAdminLabel(a.municipality || a.city_district || a.subdistrict || a.district || a.town || '');
      kab = cleanAdminLabel(a.county || a.regency || a.city || '');
    }

    if (bdcRes.status === 'fulfilled' && bdcRes.value) {
      const bdc = bdcRes.value;
      const admins = ((bdc.localityInfo && bdc.localityInfo.administrative) || [])
        .slice()
        .sort((a, b) => (a.adminLevel || a.order || 0) - (b.adminLevel || b.order || 0));

      const belowProv = admins.filter((x) => {
        const nm = cleanAdminLabel(x.name);
        if (!nm) return false;
        if (/^(?:indonesia|jawa|java|jawa tengah|central java|daerah istimewa yogyakarta)$/i.test(nm)) return false;
        if (x.adminLevel && x.adminLevel <= 4) return false;
        return true;
      });

      let bdcKab = '', bdcKec = '', bdcDesa = '';
      belowProv.forEach((x) => {
        const rawName = String(x.name || '');
        const desc = String(x.description || '').toLowerCase();
        const nm = cleanAdminLabel(rawName);
        if (/^kabupaten\b|^kota\b/i.test(rawName) || desc.includes('regency') || desc.includes('kabupaten')) {
          if (!bdcKab) bdcKab = nm;
        } else if (/^kecamatan\b/i.test(rawName) || desc.includes('district of') || desc.includes('kecamatan') || desc.includes('subdistrict')) {
          if (!bdcKec) bdcKec = nm;
        } else if (/^desa\b|^kelurahan\b/i.test(rawName) || desc.includes('village') || desc.includes('desa') || desc.includes('kelurahan')) {
          if (!bdcDesa) bdcDesa = nm;
        }
      });

      if (!bdcKab && belowProv[0]) bdcKab = cleanAdminLabel(belowProv[0].name);
      if (!bdcKec && belowProv[1]) {
        const c = cleanAdminLabel(belowProv[1].name);
        if (c.toLowerCase() !== bdcKab.toLowerCase()) bdcKec = c;
      }
      if (!bdcDesa && bdc.locality) {
        const loc = cleanAdminLabel(bdc.locality);
        if (loc && loc.toLowerCase() !== bdcKec.toLowerCase() && loc.toLowerCase() !== bdcKab.toLowerCase()) bdcDesa = loc;
      }

      if (!kab) kab = bdcKab;
      if (!kec) kec = bdcKec;
      if (!desa) desa = bdcDesa;
    }

    // Lengkapi kecamatan dari kamus cadangan jika API tidak mengembalikannya
    const desaKey = desa.toLowerCase();
    if (!kec && desaKey && KEC_FALLBACK[desaKey]) {
      kec = KEC_FALLBACK[desaKey];
    }

    const parts = [];
    [desa, kec, kab].forEach((p) => {
      const clean = cleanAdminLabel(p);
      if (clean && !parts.some((x) => x.toLowerCase() === clean.toLowerCase())) parts.push(clean);
    });
    return parts.join(', ');
  }

  async function detectModalOdpsForCoords(lat, lng, latStr, lngStr, link) {
    const statusEl = $('#f-maps-status');
    $('#f-mapsLink').value = link;
    $('#f-lat').value = latStr;
    $('#f-lng').value = lngStr;
    $('#f-coordsDisplay').value = `${latStr},${lngStr}`;

    statusEl.textContent = 'Membaca alamat (Desa, Kecamatan, Kabupaten) & jarak ODP sekitar...';
    const [areaTxt, found] = await Promise.all([
      reverseGeocodeArea(lat, lng),
      findNearbyOdpsByRoad(lat, lng, 250)
    ]);

    if (areaTxt && $('#f-alamat')) {
      $('#f-alamat').value = areaTxt;
    }

    const addrNote = areaTxt ? `Alamat terisi: ${areaTxt}. ` : '';
    if (found.within.length) {
      state.modalOdpCandidates = found.within;
      const preferred = found.within.find((x) => x.odp.av === null || x.odp.av === undefined || x.odp.av === '' || Number(x.odp.av) > 0) || found.within[0];
      applySelectedOdpCandidate(preferred);
      $('#f-dist-warning').classList.add('hidden');
      statusEl.textContent = `${addrNote}Terdeteksi ${found.within.length} ODP dalam jarak jalan ≤ 250 m.`;
    } else {
      state.modalOdpCandidates = found.closestFallback;
      if (found.closestFallback.length) {
        applySelectedOdpCandidate(found.closestFallback[0]);
        statusEl.textContent = `${addrNote}Tidak ada ODP ≤ 250 m. Menampilkan ${found.closestFallback.length} ODP terdekat.`;
      } else {
        $('#f-odp-candidates').innerHTML = '';
        statusEl.textContent = `${addrNote}Koordinat ${latStr}, ${lngStr} terbaca. Import file KML/XML ODP di Tab Atur.`;
      }
      $('#f-dist-warning').classList.remove('hidden');
    }
  }

  function renderHeader() {
    $('#header-today').textContent = formatLongToday();
    $('#demo-indicator').classList.toggle('active', Boolean(global.RK18_DEMO && global.RK18_DEMO.hasDemoData()));
    $$('#top-shortcuts .shortcut-btn').forEach((btn) => {
      const k = btn.getAttribute('data-shortcut');
      btn.classList.toggle('empty', !(state.settings.links[k] || '').trim());
    });
    $('#badge-order').textContent = state.orders.filter((o) => o.stage === 'siap_digipos' || o.stage === 'prospek').length;
    $('#badge-radar').textContent = state.orders.filter((o) => o.stage === 'belum_visit' || (o.stage === 'kendala' && !isPastMonthMentok(o))).length;
    $('#badge-kawal').textContent = state.orders.filter((o) => o.stage === 'ps').length;
    updateUndoHeaderBtn();
  }

  function renderBeranda() {
    const ym = currentYM();
    const kpi = calculateMonthlyKPI(ym);
    const siap = state.orders.filter((o) => o.stage === 'siap_digipos');
    const prospek = state.orders.filter((o) => o.stage === 'prospek');
    const bv = state.orders.filter((o) => o.stage === 'belum_visit');
    const kdActive = state.orders.filter(isActiveKendalaForZoom);
    const psAll = state.orders.filter((o) => o.stage === 'ps');
    const ctbActive = state.orders.filter((o) => o.isCtb && o.ctbStatus !== 'Sudah Dikirim');
    const agingDanger = bv.filter((o) => calcDaysDiff(o.orderDate) >= 2).length;

    $('#kpi-siap').textContent = siap.length;
    $('#kpi-belum-visit').textContent = bv.length;
    $('#kpi-belum-visit-sub').textContent = agingDanger ? `${agingDanger} WO usia H+2 / H+3+` : 'Aman';
    $('#kpi-kendala').textContent = kdActive.length;
    $('#kpi-ps-month').textContent = kpi.psCount;
    $('#kpi-ps-total-sub').textContent = `Total PS: ${psAll.length}`;
    $('#kpi-home-score').textContent = `${kpi.totalScore}%`;
    $('#kpi-ctb-sub').textContent = `CTB Aktif: ${ctbActive.length}`;
    $('#home-prospek-note').textContent = prospek.length ? `${prospek.length} Prospek (tidak masuk KPI & Radar WO).` : 'Tidak ada Prospek aktif.';

    const alerts = [];
    if (agingDanger) alerts.push(`<div class="banner banner-red" style="margin-bottom:8px;">⚠️ <strong>${agingDanger} WO Belum Visit</strong> usia H+2+.</div>`);
    if (kdActive.length) alerts.push(`<div class="banner banner-amber" style="margin-bottom:8px;">🔧 <strong>${kdActive.length} WO Kendala Aktif</strong> perlu kawal/eskalasi.</div>`);
    $('#home-alerts').innerHTML = alerts.join('') || '<div class="banner banner-green" style="margin-bottom:8px;">✅ Tidak ada WO kritis.</div>';

    $('#checklist-date-info').textContent = `Tanggal: ${formatDateID(state.checklist.date)} (reset otomatis besok).`;
    let done = 0;
    $('#daily-checklist').innerHTML = DAILY_CHECKLIST_ITEMS.map((it) => {
      const checked = Boolean(state.checklist.items[it.id]);
      if (checked) done++;
      return `<label class="check-item ${checked ? 'done' : ''}"><input type="checkbox" data-chk-id="${it.id}" ${checked ? 'checked' : ''} /><span class="check-text">${escHtml(it.label)}</span></label>`;
    }).join('');
    $('#checklist-progress-badge').textContent = `${done}/${DAILY_CHECKLIST_ITEMS.length}`;
    $('#checklist-progress-bar').style.width = `${Math.round((done / DAILY_CHECKLIST_ITEMS.length) * 100)}%`;
  }

  function buildZoomScript() {
    const bv = state.orders.filter((o) => o.stage === 'belum_visit');
    const kd = state.orders.filter(isActiveKendalaForZoom);
    const lines = [`BRIEFING ZOOM PAGI — ${formatLongToday()}`, ''];

    const today = todayISO();
    const lastRep = (state.reports || []).find((r) => r.date && r.date < today) || (state.reports || [])[0];
    lines.push('LAPORAN KEGIATAN KEMARIN / TERAKHIR:');
    if (lastRep) {
      const rontekPart = Number(lastRep.rontek) > 0 ? ` | Rontek: ${lastRep.rontek}` : '';
      lines.push(`Tanggal: ${formatDateID(lastRep.date)} | Kegiatan: ${lastRep.kegiatan || 'OT / D2D'}`);
      lines.push(`DJP ODP: ${lastRep.djpOdp || 0} | Prospek Homepass: ${lastRep.prospekHomepass != null ? lastRep.prospekHomepass : (lastRep.prospek || 0)} | Total Deal: ${lastRep.deal || 0}${rontekPart}`);
      if (Array.isArray(lastRep.locations) && lastRep.locations.length) {
        const wilStr = lastRep.locations.map((l) => l.name ? `${l.name}${l.hp ? ` (${l.hp} HP)` : ''}` : '').filter(Boolean).join('; ');
        if (wilStr) lines.push(`Wilayah: ${wilStr}`);
      }
      if (lastRep.isTmwCfd) {
        const tag = [lastRep.tmwType || 'TMW/CFD', lastRep.tmwWaktu].filter(Boolean).join(' ');
        lines.push(`Aktivitas Khusus: ${tag} — ${lastRep.tmwLocation || '-'} (Deal: ${lastRep.dealTmw || 0})`);
      }
    } else {
      lines.push('(Belum ada riwayat Laporan Sore tersimpan)');
    }

    lines.push('', `STATUS WO — Belum Visit: ${bv.length} | Kendala Aktif: ${kd.length}`, '');
    if (bv.length) {
      lines.push('BELUM VISIT:');
      bv.forEach((o, i) => lines.push(`${i + 1}. [H+${calcDaysDiff(o.orderDate)}] ${o.nama} (${o.area}) | HP: ${o.hp || '-'} | AOI: ${o.aoi || '-'} | ODP: ${o.odp || '-'}`));
      lines.push('');
    }
    if (kd.length) {
      lines.push('KENDALA AKTIF:');
      kd.forEach((o, i) => {
        const izinTxt = (o.kendalaType === 'Tanam Tiang' || o.kendalaType === 'P2P') ? ` | Izin: ${o.izinStatus || 'Belum Clear'}` : '';
        lines.push(`${i + 1}. [${o.kendalaType || '-'} • H+${calcDaysDiff(o.orderDate)}] ${o.nama} (${o.area}) | HP: ${o.hp || '-'} | AOI: ${o.aoi || '-'}${izinTxt} | ${o.kendalaNote || '-'}`);
      });
    }
    if (!bv.length && !kd.length) lines.push('(Semua WO aman / sudah clear)');
    return lines.join('\n');
  }

  function renderZoomTab() {
    $('#zoom-link-preview').textContent = state.settings.links.zoomPagi || 'Belum diisi di Tab Atur';
    $('#absen-link-preview').textContent = state.settings.links.absenZoom || 'Belum diisi di Tab Atur';
    $('#zoom-script-output').value = buildZoomScript();

    const zoomContacts = [
      { key: 'sulis', role: 'SPV' },
      { key: 'teguh', role: 'TL Sales BJR' },
      { key: 'abbas', role: 'TL Sales PBG' },
      { key: 'bayu', role: 'TL Sales WSB' },
      { key: 'zaki', role: 'Organik' },
      { key: 'niam', role: 'Organik' }
    ];
    $('#zoom-quick-contacts').innerHTML = zoomContacts.map((c) => `
      <button type="button" class="btn btn-sm btn-tg" data-tg-zoom="${c.key}">✈️ ${escHtml(getContactName(c.key))} (${escHtml(c.role)})</button>
    `).join('');
  }

  function renderOrderTab() {
    const q = ($('#order-search').value || '').toLowerCase().trim();
    const area = $('#order-filter-area').value;
    const match = (o) => (!area || o.area === area) && (!q || `${o.nama} ${o.alamat} ${o.paket} ${o.odp}`.toLowerCase().includes(q));

    const siapAll = state.orders.filter((o) => o.stage === 'siap_digipos');
    const prospekAll = state.orders.filter((o) => o.stage === 'prospek');
    $('#count-siap').textContent = siapAll.length;
    $('#count-prospek').textContent = prospekAll.length;

    const siapList = siapAll.filter(match);
    $('#list-siap-digipos').innerHTML = siapList.length ? siapList.map((o) => `
      <article class="order-card info">
        <div class="order-top">
          <div><h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3><div class="text-muted">Tgl Input: <strong>${formatDateID(o.orderDate)}</strong> • ${escHtml(o.orderType || 'PSB')} • ${escHtml(o.area)}${o.isDownline ? ` • <span class="badge badge-purple">DL: ${escHtml(o.downlineName || '-')}</span>` : ''}</div></div>
          <span class="badge badge-blue">Siap Input</span>
        </div>
        <div class="order-meta">
          <div>📦 ${escHtml(o.paket || '-')} • <strong>${formatRupiah(o.harga)}/bln</strong></div>
          ${o.hp ? `<div>📞 ${escHtml(o.hp)}</div>` : ''}
          <div>📍 ${escHtml(o.alamat || '-')}</div>
          ${(o.lat && o.lng) ? `<div>📌 <strong>${escHtml(o.lat)},${escHtml(o.lng)}</strong></div>` : ''}
          <div>🛰️ ${escHtml(o.odp || '-')} ${o.odpDistance ? `(${o.odpDistance} m)` : ''} ${o.odp ? formatAvBadge(o.odpAv) : ''}</div>
        </div>
        <div class="order-actions">
          ${(o.lat && o.lng) ? `<button type="button" class="btn btn-xs btn-soft-blue" data-act="copy-coords" data-id="${o.id}">📋 Salin Koordinat</button>` : ''}
          <button type="button" class="btn btn-xs btn-wa" data-act="wa-pelanggan" data-id="${o.id}">💬 WA Pelanggan</button>
          <button type="button" class="btn btn-xs btn-soft-green" data-act="to-belum-visit" data-id="${o.id}">📡 Masuk Radar WO</button>
          <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
        </div>
      </article>
    `).join('') : '<div class="empty-state">Belum ada data di Order / Tambah Inputan.</div>';

    const prospekList = prospekAll.filter(match);
    $('#list-prospek').innerHTML = prospekList.length ? prospekList.map((o) => `
      <article class="order-card warn">
        <div class="order-top">
          <div><h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3><div class="text-muted">Tgl: <strong>${formatDateID(o.orderDate)}</strong> • ${escHtml(o.orderType || 'PSB')} • ${escHtml(o.area)}</div></div>
          <span class="badge badge-amber">Prospek</span>
        </div>
        <div class="order-meta">
          <div>📦 ${escHtml(o.paket || '-')} • <strong>${formatRupiah(o.harga)}/bln</strong></div>
          ${o.hp ? `<div>📞 ${escHtml(o.hp)}</div>` : ''}
          ${o.odp ? `<div>🛰️ ${escHtml(o.odp)} ${o.odpDistance ? `(${o.odpDistance} m)` : ''} ${formatAvBadge(o.odpAv)}</div>` : ''}
        </div>
        <div class="order-actions">
          <button type="button" class="btn btn-xs btn-wa" data-act="followup-prospek" data-id="${o.id}">💬 Follow Up WA</button>
          <button type="button" class="btn btn-xs btn-primary" data-act="promote-prospek" data-id="${o.id}">⚡ Pindah ke Order</button>
          <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
        </div>
      </article>
    `).join('') : '<div class="empty-state">Tidak ada Prospek.</div>';
  }

  function buildTeknisiMessage(o) {
    const type = (o.orderType || 'PSB').toUpperCase();
    const meta = lookupPackageMeta(o);
    const mapsUrl = o.mapsLink || (o.lat && o.lng ? `https://maps.google.com/?q=${o.lat},${o.lng}` : '-');
    const lines = [type];
    if (type === 'CULOK') lines.push(`ID Internet Lama: ${o.oldInternetId || '-'}`);
    lines.push(
      `AOI: ${o.aoi || '-'}`,
      `Tanggal Input: ${formatDateID(o.orderDate)}`,
      `Nama: ${o.nama}`,
      `No. HP: ${o.hp || '-'}`,
      `Email: ${o.email || '-'}`,
      `Alamat: ${o.alamat || '-'}`,
      `ODP Terdekat: ${o.odp || '-'} (Estimasi jarak jalan: ${o.odpDistance ? o.odpDistance + ' m' : '-'})`,
      `Paket: ${o.paket || '-'}`,
      `Harga: ${formatRupiah(meta.monthly)}/bln (net PPN) | Pasang Baru: ${formatRupiah(meta.install)}`,
      `Sharelok: ${mapsUrl}`
    );
    if (o.kendalaType === 'Tanam Tiang' && o.tiangPlanted) {
      lines.push('Keterangan: Tiang sudah ditanam, mohon bantu lanjut pemasangan PSB.');
    }
    return lines.join('\n');
  }

  function buildGrupOfflineMessage(o) {
    const meta = lookupPackageMeta(o);
    const mapsUrl = o.mapsLink || (o.lat && o.lng ? `https://maps.google.com/?q=${o.lat},${o.lng}` : '-');
    return [
      'Moban kawal WO:',
      `AOI: ${o.aoi || '-'}`,
      `Nama: ${o.nama}`,
      `No. HP: ${o.hp || '-'}`,
      `Alamat: ${o.alamat || '-'}`,
      `ODP: ${o.odp || '-'} (${o.odpDistance ? o.odpDistance + ' m' : '-'})`,
      `Paket: ${o.paket || '-'}`,
      `Harga: ${formatRupiah(meta.monthly)}/bln (net PPN) | Pasang Baru: ${formatRupiah(meta.install)}`,
      `Sharelok: ${mapsUrl}`
    ].join('\n');
  }

  function buildPushRegionalMessage(o, targetKey) {
    const targetName = getContactName(targetKey);
    const meta = lookupPackageMeta(o);
    const lines = [
      `Moban ${targetName}, mohon bantu push/kawal WO area ${o.area}:`,
      `AOI: ${o.aoi || '-'}`,
      `Nama: ${o.nama}`,
      `No. HP: ${o.hp || '-'}`,
      `Alamat: ${o.alamat || '-'}`,
      `ODP: ${o.odp || '-'}`,
      `Paket: ${o.paket || '-'} (${formatRupiah(meta.monthly)}/bln net PPN)`
    ];
    if (o.stage === 'kendala' && o.kendalaType) {
      lines.push(`Kendala: ${o.kendalaType}${o.kendalaType === 'Tanam Tiang' ? ` (${o.tiangCount || 1} tiang, Izin: ${o.izinStatus || 'Belum Clear'})` : ''}`);
      if (o.kendalaNote) lines.push(`Catatan: ${o.kendalaNote}`);
    }
    return lines.join('\n');
  }

  function buildLaporanInputMessage(list) {
    const lines = [`LAPORAN INPUT — ${formatLongToday()}`, ''];
    list.forEach((o, i) => {
      const meta = lookupPackageMeta(o);
      lines.push(
        `${i + 1}. ${o.nama} (${o.area})`,
        `   No. HP: ${o.hp || '-'} | AOI: ${o.aoi || '-'}`,
        `   Paket: ${o.paket || '-'} (${formatRupiah(meta.monthly)}/bln) | ODP: ${o.odp || '-'}`,
        `   Alamat: ${o.alamat || '-'}`
      );
    });
    return lines.join('\n');
  }

  function buildTanamTiangMessage(o) {
    return [
      'Mohon izin follow up tanam tiang:',
      `AOI: ${o.aoi || '-'}`,
      `Nama: ${o.nama}`,
      `No. HP: ${o.hp || '-'}`,
      `Alamat: ${o.alamat || '-'}`,
      `Butuh Tiang: ${o.tiangCount || 1} tiang`,
      `Status Izin: ${o.izinStatus || 'Belum Clear'}`,
      'Mohon segera dijadwalkan tanam tiang. Terima kasih.'
    ].join('\n');
  }

  function buildButuhPasifMessage(o) {
    const mapsUrl = o.mapsLink || (o.lat && o.lng ? `https://maps.google.com/?q=${o.lat},${o.lng}` : '-');
    return [
      `Moban ${getContactName('farid')}, izin pengajuan penambahan pasif:`,
      `AOI: ${o.aoi || '-'}`,
      `Nama: ${o.nama}`,
      `No. HP: ${o.hp || '-'}`,
      `Alamat: ${o.alamat || '-'}`,
      `ODP: ${o.odp || '-'}`,
      `Sharelok: ${mapsUrl}`,
      'Keterangan: ODP sudah dicek teknisi, ODP aman bisa ditambah pasif.',
      o.kendalaNote ? `Catatan tambahan: ${o.kendalaNote}` : 'Mohon bantuannya ya Mas Farid. Terima kasih.'
    ].join('\n');
  }

  function buildMentokWaMessage(o) {
    const alasan = o.kendalaNote ? o.kendalaNote : 'kendala jaringan di lapangan (jarak terlalu jauh / ODP penuh)';
    return `Halo ${o.nama}, mohon maaf sebelumnya terkait pengajuan pemasangan WiFi IndiHome/Telkomsel. Setelah dicek teknisi di lapangan, untuk saat ini belum bisa dilakukan pemasangan karena ${alasan}.\n\nKami mohon maaf atas ketidaknyamanannya. Nanti jika jaringan sudah tersedia dan memungkinkan untuk dipasang, kami akan segera mengabari kembali ya. Untuk estimasi waktunya saat ini memang belum bisa kami pastikan. Terima kasih atas pengertiannya.`;
  }

  function buildPsPayWaMessage(o) {
    return `Halo ${o.nama}, Alhamdulillah pemasangan WiFi sudah selesai dan aktif ya. Untuk pembayaran biaya pemasangannya, mau lewat QRIS atau Kode VA Bank? Biar segera saya kirimkan kode pembayarannya.`;
  }

  function buildPsThanksReviewWaMessage(o) {
    return `Terima kasih banyak ${o.nama} atas pembayarannya, semoga WiFi-nya lancar dan bermanfaat ya.\n\nBoleh minta tolong simpan nomor WA saya ini ya, nanti kalau ada kendala atau butuh bantuan bisa langsung hubungi saya. Jika berkenan, boleh juga bantu kasih ulasan bintang 5 di Google Maps "Pasang WiFi IndiHome - Mas Rudi". Dan kalau nanti ada saudara, teman, atau tetangga yang mau pasang WiFi, bisa kabari saya ya. Terima kasih!`;
  }

  function buildBillReminderWaMessage(o, billNum) {
    if (billNum === 1) {
      return `Halo ${o.nama}, izin mengingatkan untuk tagihan pertama (Bill 1 — dihitung prorata sesuai tanggal aktif pemasangan kemarin) sudah muncul mulai tanggal 4 ya. Mohon dibayarkan sebelum batas maksimal tanggal 20 agar WiFi tetap lancar tanpa isolir. Terima kasih!`;
    }
    return `Halo ${o.nama}, izin mengingatkan untuk tagihan WiFi bulan ini (Bill 2 — tagihan full ${formatRupiah(o.harga)}) sudah muncul mulai tanggal 4 ya. Mohon dibayarkan sebelum batas maksimal tanggal 20 agar WiFi tetap lancar. Terima kasih!`;
  }

  function buildDownlineWaMessage(o) {
    const dlName = (o.downlineName || '').trim() || 'Kak';
    const sapaan = dlName.toLowerCase().startsWith('kak ') ? dlName : `Kak ${dlName}`;
    if (o.downlinePaid) {
      return `Sudah saya transfer ya ${sapaan}, silakan dicek. Terima kasih banyak atas kepercayaan dan kerja samanya. Kalau nanti ada info lagi, jangan lupa langsung kabarin saya ya Kak!`;
    }
    const meta = lookupPackageMeta(o);
    return `Halo ${sapaan}, untuk pemasangan atas nama ${o.nama} sudah PS ya.\nPaket yang diambil: ${o.paket || '-'}\nKomisi/fee yang didapat: ${formatRupiah(meta.dlFee)}\nBoleh minta nomor rekeningnya ya Kak untuk pengiriman fee-nya. Terima kasih!`;
  }

  function buildTeknisiPsTelegramMessage(o) {
    if (o.teknisiFeePaid) {
      return `Jon, sudah saya transfer ya, silakan dicek. Makasih banyak kerja samanya. Kalau ada info lagi langsung kabarin aja ya Jon!`;
    }
    const meta = lookupPackageMeta(o);
    const feeTxt = o.commissionDownline ? formatRupiah(o.commissionDownline) : formatRupiah(meta.dlFee);
    return `Jon, atas nama ${o.nama} sudah PS ya.\nPaket yang diambil: ${o.paket || '-'}\nFee komisi yang kamu dapat: ${feeTxt}\nMinta nomor rekeningnya ya.`;
  }

  function renderPushButtonsForOutsideBjr(o) {
    const tlKey = o.area === 'Wonosobo' ? 'bayu' : 'abbas';
    const tlName = getContactName(tlKey);
    return `
      <button type="button" class="btn btn-xs btn-tg" data-act="push-wo" data-target="${tlKey}" data-id="${o.id}">✈️ Push ${escHtml(tlName)}</button>
      <button type="button" class="btn btn-xs btn-soft-blue" data-act="push-wo" data-target="sulis" data-id="${o.id}">✈️ ${escHtml(getContactName('sulis'))}</button>
      <button type="button" class="btn btn-xs btn-soft-blue" data-act="push-wo" data-target="niam" data-id="${o.id}">✈️ ${escHtml(getContactName('niam'))}</button>
      <button type="button" class="btn btn-xs btn-soft-blue" data-act="push-wo" data-target="zaki" data-id="${o.id}">✈️ ${escHtml(getContactName('zaki'))}</button>
    `;
  }

  function renderRadarTab() {
    const radarContacts = [
      { key: 'farid', role: 'TL Teknisi BJR', cls: 'btn-navy' },
      { key: 'sulis', role: 'SPV', cls: 'btn-soft-blue' },
      { key: 'teguh', role: 'TL Sales BJR', cls: 'btn-soft-blue' },
      { key: 'abbas', role: 'TL Sales PBG', cls: 'btn-soft-blue' },
      { key: 'bayu', role: 'TL Sales WSB', cls: 'btn-soft-blue' },
      { key: 'niam', role: 'Organik', cls: 'btn-soft-blue' },
      { key: 'zaki', role: 'Organik', cls: 'btn-soft-blue' }
    ];
    $('#radar-kendala-contacts').innerHTML = radarContacts.map((c) => `
      <button type="button" class="btn btn-xs ${c.cls}" data-tg-radar="${c.key}">✈️ ${escHtml(getContactName(c.key))} (${escHtml(c.role)})</button>
    `).join('');

    $('#radar-cancel-contacts').innerHTML = ['meylin', 'eka'].map((k) => `
      <button type="button" class="btn btn-xs btn-danger" data-tg-cancel="${k}">✈️ ${escHtml(getContactName(k))} (Admin Telkomsel)</button>
    `).join('');

    const q = ($('#radar-search').value || '').toLowerCase().trim();
    const area = $('#radar-filter-area').value;
    const kType = $('#radar-filter-kendala').value;
    const match = (o) => (!area || o.area === area) && (!q || `${o.nama} ${o.aoi} ${o.alamat} ${o.odp} ${o.kendalaType}`.toLowerCase().includes(q));

    const bvAll = state.orders.filter((o) => o.stage === 'belum_visit');
    const kdAll = state.orders.filter((o) => o.stage === 'kendala' && !isPastMonthMentok(o));
    const cnAll = state.orders.filter((o) => o.stage === 'cancel_ao');

    $('#count-belum-visit').textContent = bvAll.length;
    $('#count-kendala').textContent = kdAll.filter((o) => o.kendalaType !== 'Mentok').length;
    $('#count-cancel').textContent = cnAll.filter((o) => !o.cancelDone).length;

    const bvList = bvAll.filter(match).sort((a, b) => calcDaysDiff(b.orderDate) - calcDaysDiff(a.orderDate));
    $('#list-belum-visit').innerHTML = bvList.length ? bvList.map((o) => {
      const age = calcDaysDiff(o.orderDate);
      const isH0 = age === 0;
      const isBjr = isBanjarnegaraOrder(o);
      return `
        <article class="order-card ${age >= 3 ? 'urgent' : (age >= 1 ? 'warn' : 'info')}">
          <div class="order-top">
            <div><h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3><div class="text-muted">Input: <strong>${formatDateID(o.orderDate)}</strong> • AOI: <strong>${escHtml(o.aoi || '-')}</strong> • ${escHtml(o.area)} ${!isBjr ? '<span class="badge badge-purple">Push Only</span>' : ''}</div></div>
            <span class="badge ${age >= 3 ? 'badge-red' : (isH0 ? 'badge-blue' : 'badge-amber')}">H+${age}</span>
          </div>
          <div class="order-meta">
            <div>📦 ${escHtml(o.paket || '-')} • <strong>${formatRupiah(o.harga)}/bln</strong></div>
            ${o.hp ? `<div>📞 ${escHtml(o.hp)}</div>` : ''}
            <div>📍 ${escHtml(o.alamat || '-')}</div>
            <div>🛰️ ${escHtml(o.odp || '-')} ${o.odpDistance ? `(${o.odpDistance} m)` : ''}</div>
          </div>
          <div class="order-actions">
            ${isH0 && isBjr ? `<button type="button" class="btn btn-xs btn-tg" data-act="kawal-offline" data-id="${o.id}">✈️ Grup Offline</button>` : ''}
            ${isH0 ? `<button type="button" class="btn btn-xs btn-soft-blue" data-act="laporan-input-single" data-id="${o.id}">✈️ Laporan Input</button>` : ''}
            ${!isH0 ? `<button type="button" class="btn btn-xs btn-soft-purple" data-act="cek-kolaborasi" data-id="${o.id}">🔍 Cek Kolaborasi</button>` : ''}
            ${isBjr ? `<button type="button" class="btn btn-xs btn-navy" data-act="japri-teknisi-tg" data-id="${o.id}">✈️ Japri Teknisi</button>` : renderPushButtonsForOutsideBjr(o)}
            <button type="button" class="btn btn-xs btn-amber" data-act="to-kendala" data-id="${o.id}">⚠️ Kendala</button>
            <button type="button" class="btn btn-xs btn-danger" data-act="to-cancel" data-id="${o.id}">🚫 Cancel AO</button>
            <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
            <button type="button" class="btn btn-xs btn-soft-green" data-act="mark-ps" data-id="${o.id}">✅ Sudah PS</button>
          </div>
        </article>
      `;
    }).join('') : '<div class="empty-state">Tidak ada WO Belum Visit.</div>';

    const kdList = kdAll.filter((o) => match(o) && (!kType || o.kendalaType === kType));
    $('#list-kendala').innerHTML = kdList.length ? kdList.map((o) => {
      const isBjr = isBanjarnegaraOrder(o);
      const isMentok = o.kendalaType === 'Mentok';
      const isTiang = o.kendalaType === 'Tanam Tiang';
      const isPlanted = isTiang && Boolean(o.tiangPlanted);
      const isIzinType = isTiang || o.kendalaType === 'P2P';
      const cardClass = isMentok ? 'muted-card' : (isPlanted ? 'ok' : 'urgent');
      return `
        <article class="order-card ${cardClass}">
          <div class="order-top">
            <div><h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3><div class="text-muted">AOI: <strong>${escHtml(o.aoi || '-')}</strong> • ${escHtml(o.area)} ${!isBjr ? '<span class="badge badge-purple">Push Only</span>' : ''}</div></div>
            <div style="display:flex; gap:4px; flex-wrap:wrap; justify-content:flex-end;">
              <span class="badge ${isMentok ? '' : 'badge-red'}">${escHtml(o.kendalaType || 'Kendala')}</span>
              ${isMentok ? '<span class="badge">Tidak Didorong</span>' : ''}
              ${isTiang && !isPlanted ? '<span class="badge badge-amber">⏳ Tiang Belum Ditanam</span>' : ''}
              ${isPlanted ? '<span class="badge badge-green">✅ Tiang Sudah Ditanam (FU Lanjut PSB)</span>' : ''}
            </div>
          </div>
          <div class="order-meta">
            ${o.hp ? `<div>📞 ${escHtml(o.hp)}</div>` : ''}
            <div>📍 ${escHtml(o.alamat || '-')}</div>
            <div>🛰️ ${escHtml(o.odp || '-')} ${o.odpDistance ? `(${o.odpDistance} m)` : ''}</div>
            ${isTiang ? `<div>🗼 Butuh Tiang: <strong>${o.tiangCount || 1}</strong></div>` : ''}
            ${isIzinType ? `<div>📋 Status Izin: <strong>${escHtml(o.izinStatus || 'Belum Clear')}</strong></div>` : ''}
            ${o.kendalaNote ? `<div class="order-note">${escHtml(o.kendalaNote)}</div>` : ''}
          </div>
          <div class="order-actions">
            ${isMentok ? `<button type="button" class="btn btn-xs btn-wa" data-act="wa-mentok" data-id="${o.id}">💬 WA Info Mentok</button>` : ''}
            ${!isMentok ? `<button type="button" class="btn btn-xs btn-soft-purple" data-act="cek-kolaborasi" data-id="${o.id}">🔍 Cek Kolaborasi</button>` : ''}
            ${!isMentok && isBjr ? `
              <button type="button" class="btn btn-xs btn-navy" data-act="japri-teknisi-tg" data-id="${o.id}">✈️ Japri Teknisi</button>
              ${isTiang && !isPlanted ? `<button type="button" class="btn btn-xs btn-amber" data-act="tg-tiang" data-id="${o.id}">🗼 Grup Tiang</button>` : ''}
              ${o.kendalaType === 'ODP Butuh Pasif' ? `<button type="button" class="btn btn-xs btn-soft-purple" data-act="tg-pasif-farid" data-id="${o.id}">✈️ Pasif Mas Farid</button>` : ''}
            ` : ''}
            ${!isMentok && !isBjr ? renderPushButtonsForOutsideBjr(o) : ''}
            ${isTiang ? `<button type="button" class="btn btn-xs btn-soft-blue" data-act="toggle-tiang-planted" data-id="${o.id}">${isPlanted ? '↩ Belum Ditanam' : '🗼 Sudah Ditanam'}</button>` : ''}
            ${!isMentok ? `<button type="button" class="btn btn-xs btn-danger" data-act="to-cancel" data-id="${o.id}">🚫 Cancel AO</button>` : ''}
            <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
            ${!isMentok ? `<button type="button" class="btn btn-xs btn-soft-green" data-act="mark-ps" data-id="${o.id}">✅ Sudah PS</button>` : ''}
          </div>
        </article>
      `;
    }).join('') : '<div class="empty-state">Tidak ada WO Kendala aktif.</div>';

    const cnList = cnAll.filter(match);
    $('#list-cancel-ao').innerHTML = cnList.length ? cnList.map((o) => {
      const isBjr = isBanjarnegaraOrder(o);
      const needWorkfall = isBjr && !o.workfallDone;
      const isDone = Boolean(o.cancelDone);
      return `
        <article class="order-card ${isDone ? 'muted-card' : ''}">
          <div class="order-top">
            <div><h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3><div class="text-muted">Input: ${formatDateID(o.orderDate)} • AOI: <strong>${escHtml(o.aoi || '-')}</strong> • ${escHtml(o.area)}</div></div>
            <div style="display:flex; gap:4px; flex-wrap:wrap;">
              ${isDone ? '<span class="badge badge-green">✓ Cancel Done (RE saja)</span>' : (isBjr ? `<span class="badge">${o.workfallDone ? 'Sudah Workfall' : 'Cek Workfall'}</span>` : '<span class="badge badge-blue">Langsung Cancel AO</span>')}
            </div>
          </div>
          ${o.cancelReason ? `<div class="order-note">${escHtml(o.cancelReason)}</div>` : ''}
          <div class="order-actions">
            ${!isDone && needWorkfall ? `<button type="button" class="btn btn-xs btn-navy" data-act="workfall-farid" data-id="${o.id}">1. Workfall Mas Farid</button>` : ''}
            ${!isDone ? `<button type="button" class="btn btn-xs btn-danger" data-act="cancel-meylin" data-id="${o.id}">${isBjr ? '2. ' : ''}Cancel Mbak Meylin</button>` : ''}
            ${!isDone ? `<button type="button" class="btn btn-xs btn-danger" data-act="cancel-eka" data-id="${o.id}">${isBjr ? '2. ' : ''}Cancel Mbak Eka</button>` : ''}
            <button type="button" class="btn btn-xs ${isDone ? '' : 'btn-soft-green'}" data-act="toggle-cancel-done" data-id="${o.id}">${isDone ? '↩ Batal Done' : '☑️ Cancel Done'}</button>
            <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
          </div>
        </article>
      `;
    }).join('') : '<div class="empty-state">Arsip Cancel AO kosong.</div>';
  }

  function renderKawalTab() {
    const psAll = state.orders.filter((o) => o.stage === 'ps').sort((a, b) => (b.psDate || b.orderDate || '').localeCompare(a.psDate || a.orderDate || ''));
    const ctbAll = state.orders.filter((o) => o.isCtb || (o.orderType === 'CULOK' && o.oldInternetId));

    $('#count-sudah-ps').textContent = psAll.length;
    const psQ = ($('#ps-search').value || '').toLowerCase().trim();
    const psArea = $('#ps-filter-area').value;
    const psFiltered = psAll.filter((o) => (!psArea || o.area === psArea) && (!psQ || `${o.nama} ${o.paket} ${o.alamat}`.toLowerCase().includes(psQ)));

    $('#list-sudah-ps').innerHTML = psFiltered.length ? psFiltered.map((o) => `
      <article class="order-card ${o.psPaid ? 'ok' : 'info'}">
        <div class="order-top">
          <div><h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3><div class="text-muted">PS: <strong>${formatDateID(o.psDate || o.orderDate)}</strong> (Input: ${formatDateID(o.orderDate)}) • ${escHtml(o.area)}</div></div>
          <span class="badge ${o.psPaid ? 'badge-green' : 'badge-amber'}">${o.psPaid ? '✓ Sudah Bayar Pasang' : 'Belum Bayar Pasang'}</span>
        </div>
        <div class="order-meta">
          <div>📦 ${escHtml(o.paket || '-')} (${formatRupiah(o.harga)}/bln)</div>
          ${o.hp ? `<div>📞 ${escHtml(o.hp)}</div>` : ''}
        </div>
        <div class="order-actions">
          <button type="button" class="btn btn-xs btn-wa" data-act="wa-ps-pay" data-id="${o.id}">💳 1. WA QRIS / VA</button>
          <button type="button" class="btn btn-xs btn-soft-green" data-act="toggle-ps-paid" data-id="${o.id}">${o.psPaid ? '↩ Belum Bayar' : '✅ Sudah Bayar'}</button>
          <button type="button" class="btn btn-xs btn-soft-blue" data-act="wa-ps-thanks" data-id="${o.id}">⭐ 2. WA Ulasan</button>
          <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
        </div>
      </article>
    `).join('') : '<div class="empty-state">Belum ada data di folder Sudah PS.</div>';

    const area = $('#bill-filter-area').value;
    const bill12 = psAll.filter((o) => {
      const b = calcBillNumber(o.psDate || o.orderDate);
      return b === 1 || b === 2;
    });
    $('#bill-count-rawan').textContent = bill12.length;
    $('#bill-count-ps').textContent = psAll.length;
    $('#count-ps-all').textContent = bill12.length;
    $('#count-ctb-all').textContent = ctbAll.filter((o) => o.ctbStatus !== 'Sudah Dikirim').length;

    const shown = bill12.filter((o) => !area || o.area === area);
    $('#list-kawal-bill').innerHTML = shown.length ? shown.map((o) => {
      const b = calcBillNumber(o.psDate || o.orderDate);
      const billLabel = b === 1 ? 'Bill 1 (Prorata)' : 'Bill 2 (Full)';
      return `
        <article class="order-card urgent">
          <div class="order-top">
            <div><h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3><div class="text-muted">PS: ${formatDateID(o.psDate || o.orderDate)} • ${escHtml(o.area)}</div></div>
            <span class="badge ${b === 1 ? 'badge-amber' : 'badge-red'}">${billLabel}</span>
          </div>
          <div class="order-meta">
            <div>📦 ${escHtml(o.paket || '-')} (${formatRupiah(o.harga)}/bln)</div>
            <div class="text-muted">📅 Tagihan muncul mulai tgl 4 • Batas bayar maks. tgl 20</div>
          </div>
          <div class="order-actions">
            <button type="button" class="btn btn-xs btn-wa" data-act="remind-bill" data-id="${o.id}">💬 Ingatkan Bayar WA</button>
            <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
          </div>
        </article>
      `;
    }).join('') : '<div class="empty-state">Belum ada pelanggan di periode Bill 1–2 bulan ini (PS bulan ini baru bayar biaya pasang).</div>';

    const mp = $('#gaji-month-picker');
    if (!mp.value) mp.value = currentYM();
    const sel = mp.value;
    const kpi = calculateMonthlyKPI(sel);

    $('#kpi-total-score').textContent = `${kpi.totalScore}%`;
    $('#kpi-month-label').textContent = `Periode: ${formatYMName(sel)}`;
    $('#gaji-est-sales').textContent = formatRupiah(kpi.salesFeePs);
    $('#gaji-valid-count').textContent = kpi.reCount;
    $('#gaji-ps-count').textContent = kpi.psCount;
    $('#gaji-activity-summary').textContent = `${kpi.briefingCount} / ${kpi.tmwCfd}`;

    $('#kpi-breakdown-list').innerHTML = kpi.items.map((it) => {
      const actStr = it.isMoney ? formatRupiah(it.actual) : `${it.actual}${it.unit}`;
      const tgtStr = it.isMoney ? formatRupiah(it.target) : `${it.target}${it.unit}`;
      return `
        <div class="kpi-row-item">
          <div class="kpi-row-top">
            <div><strong>${escHtml(it.label)}</strong> <span class="text-muted">(Bobot ${it.weight}%)</span></div>
            <div><strong>${escHtml(actStr)}</strong> / ${escHtml(tgtStr)} • <span class="badge ${it.pct >= 100 ? 'badge-green' : 'badge-blue'}">+${it.score}%</span></div>
          </div>
          <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${it.pct}%;"></div></div>
        </div>
      `;
    }).join('');

    const tmwBox = $('#kpi-tmw-locations-box');
    if (kpi.tmwLocations.length) {
      tmwBox.classList.remove('hidden');
      tmwBox.innerHTML = `<strong>🎪 Lokasi TMW / CFD / Open Table Bulan ${escHtml(formatYMName(sel))}:</strong><br/>` +
        kpi.tmwLocations.map((l, i) => `${i + 1}. ${formatDateID(l.date)} [${escHtml([l.type, l.waktu].filter(Boolean).join(' '))}] — <strong>${escHtml(l.location)}</strong>`).join('<br/>');
    } else {
      tmwBox.classList.add('hidden');
    }

    const dl = state.orders.filter((o) => o.isDownline && o.stage !== 'prospek' && o.stage !== 'cancel_ao');
    const dlUnpaid = dl.filter((o) => !o.downlinePaid);
    const dlPaid = dl.filter((o) => o.downlinePaid);
    $('#gaji-dl-unpaid').textContent = formatRupiah(dlUnpaid.reduce((s, o) => s + (Number(o.commissionDownline) || 0), 0));
    $('#gaji-dl-unpaid-cnt').textContent = `${dlUnpaid.length} order`;
    $('#gaji-dl-paid').textContent = formatRupiah(dlPaid.reduce((s, o) => s + (Number(o.commissionDownline) || 0), 0));
    $('#gaji-dl-paid-cnt').textContent = `${dlPaid.length} order`;

    const dlFilter = $('#downline-filter-status').value;
    const dlShown = dl.filter((o) => dlFilter === 'unpaid' ? !o.downlinePaid : (dlFilter === 'paid' ? o.downlinePaid : true));
    $('#list-downline').innerHTML = dlShown.length ? dlShown.map((o) => `
      <article class="order-card ${o.downlinePaid ? 'ok' : 'warn'}">
        <div class="order-top">
          <div><h3 class="order-name">${escHtml(o.nama)}</h3><div class="text-muted">Downline: <strong>${escHtml(o.downlineName || '-')}</strong>${o.downlinePhone ? ` • ${escHtml(o.downlinePhone)}` : ''}</div></div>
          <span class="badge ${o.downlinePaid ? 'badge-green' : 'badge-amber'}">${o.downlinePaid ? 'Sudah Dibayar' : 'Belum Dibayar'}</span>
        </div>
        <div class="order-meta">
          <div>📦 ${escHtml(o.paket || '-')}</div>
          <div>💰 Fee Downline: <strong>${formatRupiah(o.commissionDownline)}</strong></div>
        </div>
        <div class="order-actions">
          <button type="button" class="btn btn-xs btn-wa" data-act="wa-downline" data-id="${o.id}">${o.downlinePaid ? '💬 WA Bukti TF & Terima Kasih' : '💬 WA Minta Rekening'}</button>
          <button type="button" class="btn btn-xs btn-soft-green" data-act="toggle-dl-paid" data-id="${o.id}">${o.downlinePaid ? '↩ Belum Dibayar' : '✅ Sudah Dibayar'}</button>
          <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
        </div>
      </article>
    `).join('') : '<div class="empty-state">Belum ada order downline.</div>';

    const tekFilter = ($('#teknisi-filter-status') && $('#teknisi-filter-status').value) || '';
    const tekShown = psAll.filter((o) => tekFilter === 'unpaid' ? !o.teknisiFeePaid : (tekFilter === 'paid' ? o.teknisiFeePaid : true));
    $('#list-teknisi-fee').innerHTML = tekShown.length ? tekShown.map((o) => `
      <article class="order-card ${o.teknisiFeePaid ? 'ok' : 'info'}">
        <div class="order-top">
          <div><h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3><div class="text-muted">Teknisi: <strong>${escHtml(o.teknisiName || 'Belum diisi')}</strong> • PS: ${formatDateID(o.psDate || o.orderDate)} • ${escHtml(o.area)}</div></div>
          <span class="badge ${o.teknisiFeePaid ? 'badge-green' : 'badge-amber'}">${o.teknisiFeePaid ? 'Sudah Dibayar' : 'Belum Dibayar'}</span>
        </div>
        <div class="order-meta">
          <div>📦 ${escHtml(o.paket || '-')}</div>
        </div>
        <div class="order-actions">
          <button type="button" class="btn btn-xs btn-tg" data-act="tg-teknisi-ps" data-id="${o.id}">${o.teknisiFeePaid ? '✈️ TG Bukti TF & Terima Kasih' : '✈️ TG Minta Rekening'}</button>
          <button type="button" class="btn btn-xs btn-soft-green" data-act="toggle-teknisi-paid" data-id="${o.id}">${o.teknisiFeePaid ? '↩ Belum Dibayar' : '✅ Sudah Dibayar'}</button>
          <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
        </div>
      </article>
    `).join('') : '<div class="empty-state">Belum ada data PS untuk fee teknisi.</div>';

    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const monthName = now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    const next6 = new Date(now.getFullYear(), now.getMonth() + 1, 6).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    $('#ctb-schedule-banner').innerHTML = `<strong>📅 Jadwal CTB:</strong> Tutup akhir bulan (<strong>${lastDay} ${escHtml(monthName)}</strong>), kirim CTB Banjarnegara ke <strong>Rin</strong> tanggal <strong>${escHtml(next6)}</strong>. Hanya mencantumkan <strong>Nomor Internet Lama</strong> (tanpa nama).`;

    const ctbBjr = ctbAll.filter((o) => detectCtbRegion(o) === 'Banjarnegara');
    const ctbLuar = ctbAll.filter((o) => detectCtbRegion(o) !== 'Banjarnegara');
    $('#count-ctb-bjr').textContent = ctbBjr.filter((o) => o.ctbStatus !== 'Sudah Dikirim').length;
    $('#count-ctb-luar').textContent = ctbLuar.filter((o) => o.ctbStatus !== 'Sudah Dikirim').length;

    const ctbBjrPending = ctbBjr.filter((o) => o.ctbStatus !== 'Sudah Dikirim');
    const bjrLines = [`Moban Rin, berikut daftar nomor internet pengajuan CTB bulan ${monthName}:`, ''];
    if (ctbBjrPending.length) {
      ctbBjrPending.forEach((o, i) => bjrLines.push(`${i + 1}. ${o.oldInternetId || '-'}`));
      bjrLines.push('', 'Mohon bantuannya untuk segera divisit lebih awal, terima kasih.');
    } else {
      bjrLines.push('(Belum ada nomor internet CTB Banjarnegara aktif)');
    }
    $('#ctb-preview-text').value = bjrLines.join('\n');

    $('#list-ctb-bjr').innerHTML = ctbBjr.length ? ctbBjr.map((o) => `
      <article class="order-card info">
        <div class="order-top">
          <div><h3 class="order-name">${escHtml(o.oldInternetId || '-')}</h3><div class="text-muted">Banjarnegara • ${escHtml(o.odp || '-')}</div></div>
          <span class="badge badge-purple">${escHtml(o.ctbStatus || 'Terkumpul')}</span>
        </div>
        <div class="order-actions">
          <button type="button" class="btn btn-xs btn-soft-green" data-act="mark-ctb-sent" data-id="${o.id}">${o.ctbStatus === 'Sudah Dikirim' ? '↩ Terkumpul' : '✅ Sudah Dikirim'}</button>
          <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
        </div>
      </article>
    `).join('') : '<div class="empty-state">Belum ada data CTB Banjarnegara.</div>';

    const ctbPbgPending = ctbLuar.filter((o) => detectCtbRegion(o) === 'Purbalingga' && o.ctbStatus !== 'Sudah Dikirim');
    const ctbWsbPending = ctbLuar.filter((o) => detectCtbRegion(o) === 'Wonosobo' && o.ctbStatus !== 'Sudah Dikirim');
    const luarLines = [];
    if (ctbPbgPending.length) {
      luarLines.push('CTB PURBALINGGA (No. Internet Lama):');
      ctbPbgPending.forEach((o, i) => luarLines.push(`${i + 1}. ${o.oldInternetId || '-'}`));
      luarLines.push('');
    }
    if (ctbWsbPending.length) {
      luarLines.push('CTB WONOSOBO (No. Internet Lama):');
      ctbWsbPending.forEach((o, i) => luarLines.push(`${i + 1}. ${o.oldInternetId || '-'}`));
    }
    $('#ctb-preview-luar').value = luarLines.length ? luarLines.join('\n') : '(Belum ada nomor internet CTB Purbalingga / Wonosobo aktif)';

    $('#list-ctb-luar').innerHTML = ctbLuar.length ? ctbLuar.map((o) => {
      const reg = detectCtbRegion(o);
      return `
        <article class="order-card info">
          <div class="order-top">
            <div><h3 class="order-name">${escHtml(o.oldInternetId || '-')}</h3><div class="text-muted"><strong>${escHtml(reg)}</strong> • ${escHtml(o.odp || '-')}</div></div>
            <span class="badge ${reg === 'Wonosobo' ? 'badge-purple' : 'badge-blue'}">${escHtml(o.ctbStatus || 'Terkumpul')}</span>
          </div>
          <div class="order-actions">
            <button type="button" class="btn btn-xs btn-soft-green" data-act="mark-ctb-sent" data-id="${o.id}">${o.ctbStatus === 'Sudah Dikirim' ? '↩ Terkumpul' : '✅ Sudah Dikirim'}</button>
            <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
          </div>
        </article>
      `;
    }).join('') : '<div class="empty-state">Belum ada data CTB Purbalingga / Wonosobo.</div>';
  }

  function renumberLocationCards() {
    $$('#lap-wilayah-list .loc-card').forEach((card, idx) => {
      const title = card.querySelector('.loc-card-title');
      if (title) title.textContent = `Lokasi ${idx + 1}`;
    });
  }

  function recalcHomepassFromLocations() {
    const cards = $$('#lap-wilayah-list .loc-card');
    let sum = 0, hasAny = false;
    cards.forEach((c) => {
      const v = Number((c.querySelector('.loc-hp') && c.querySelector('.loc-hp').value) || 0);
      if (v > 0) { sum += v; hasAny = true; }
    });
    if (hasAny) $('#lap-prospek').value = sum;
  }

  function addLocationCard(locData) {
    const wrap = $('#lap-wilayah-list');
    const d = locData || { name: '', hp: 0, maps: '' };
    const card = document.createElement('div');
    card.className = 'loc-card';
    card.innerHTML = `
      <div class="loc-card-head">
        <span class="loc-card-title">Lokasi</span>
        <div class="btn-row">
          <button type="button" class="btn btn-xs btn-navy btn-loc-gps">📍 Ambil GPS</button>
          <button type="button" class="btn btn-xs btn-soft-blue btn-loc-open">↗ Maps</button>
          <button type="button" class="btn btn-xs btn-danger btn-loc-del">&times;</button>
        </div>
      </div>
      <div class="loc-card-grid">
        <input type="text" class="loc-name" placeholder="Desa, Kecamatan, Kabupaten..." value="${escHtml(d.name || '')}" style="padding:8px 10px; border:1px solid var(--input-border); border-radius:8px; background:var(--input-bg); color:var(--text);" />
        <input type="number" class="loc-hp" min="0" placeholder="Homepass" title="Jumlah Homepass di lokasi ini" value="${Number(d.hp) || 0}" style="padding:8px 10px; border:1px solid var(--input-border); border-radius:8px; background:var(--input-bg); color:var(--text);" />
      </div>
      <input type="text" class="loc-maps" placeholder="Link Google Maps lokasi ini (otomatis dari GPS atau tempel manual)" value="${escHtml(d.maps || '')}" style="padding:7px 10px; border:1px solid var(--input-border); border-radius:8px; background:var(--input-bg); color:var(--text); font-size:12px;" />
      <div class="field-hint loc-status"></div>
    `;

    card.querySelector('.loc-name').addEventListener('input', () => { updateLaporanPreview(); saveReportDraft(); });
    card.querySelector('.loc-maps').addEventListener('input', () => { updateLaporanPreview(); saveReportDraft(); });
    card.querySelector('.loc-hp').addEventListener('input', () => { recalcHomepassFromLocations(); updateLaporanPreview(); saveReportDraft(); });

    card.querySelector('.btn-loc-gps').addEventListener('click', () => {
      const st = card.querySelector('.loc-status');
      if (!navigator.geolocation) { st.textContent = 'Browser tidak mendukung GPS.'; return; }
      st.textContent = 'Mengambil titik GPS...';
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude.toFixed(6), lng = pos.coords.longitude.toFixed(6);
        card.querySelector('.loc-maps').value = `https://maps.google.com/?q=${lat},${lng}`;
        st.textContent = `GPS terbaca (${lat}, ${lng}). Mencari Desa, Kecamatan, Kabupaten...`;
        const areaTxt = await reverseGeocodeArea(lat, lng);
        if (areaTxt) card.querySelector('.loc-name').value = areaTxt;
        st.textContent = areaTxt ? `Terisi otomatis: ${areaTxt}` : `GPS terbaca (${lat}, ${lng}).`;
        updateLaporanPreview(); saveReportDraft();
      }, () => { st.textContent = 'GPS gagal/ditolak. Tempel link Maps atau ketik wilayah manual.'; });
    });

    card.querySelector('.btn-loc-open').addEventListener('click', () => {
      const l = extractCleanMapsLink(card.querySelector('.loc-maps').value);
      if (l) window.open(l, '_blank', 'noopener'); else showToast('Belum ada link Maps di lokasi ini.');
    });

    card.querySelector('.btn-loc-del').addEventListener('click', () => {
      card.remove();
      if (!wrap.children.length) addLocationCard();
      renumberLocationCards(); recalcHomepassFromLocations(); updateLaporanPreview(); saveReportDraft();
    });

    wrap.appendChild(card);
    renumberLocationCards();
  }

  function addKompetitorRow(v1, v2) {
    const wrap = $('#lap-kompetitor-list');
    const row = document.createElement('div');
    row.className = 'dyn-row';
    row.innerHTML = `<input type="text" class="comp-name" placeholder="Nama Kompetitor (misal: Biznet)" value="${escHtml(v1 || '')}" />
       <input type="text" class="comp-price" placeholder="Harga / bulan (misal: 185rb)" value="${escHtml(v2 || '')}" style="max-width:170px;" />
       <button type="button" class="btn btn-xs btn-danger">&times;</button>`;
    row.querySelectorAll('input').forEach((inp) => inp.addEventListener('input', () => { updateLaporanPreview(); saveReportDraft(); }));
    row.querySelector('button').addEventListener('click', () => {
      row.remove();
      if (!wrap.children.length) addKompetitorRow('', '');
      updateLaporanPreview(); saveReportDraft();
    });
    wrap.appendChild(row);
  }

  function collectReportFormData() {
    const locations = $$('#lap-wilayah-list .loc-card').map((c) => ({
      name: (c.querySelector('.loc-name') && c.querySelector('.loc-name').value || '').trim(),
      hp: Number((c.querySelector('.loc-hp') && c.querySelector('.loc-hp').value) || 0),
      maps: extractCleanMapsLink((c.querySelector('.loc-maps') && c.querySelector('.loc-maps').value) || '')
    }));
    const competitors = $$('#lap-kompetitor-list .dyn-row').map((r) => ({
      name: (r.querySelector('.comp-name') && r.querySelector('.comp-name').value || '').trim(),
      price: (r.querySelector('.comp-price') && r.querySelector('.comp-price').value || '').trim()
    }));
    const isTmw = $('#lap-tmw-cfd').checked;
    const dealOt = Number($('#lap-deal-ot').value) || 0;
    const dealLuar = Number($('#lap-deal-luar').value) || 0;
    const dealTmw = isTmw ? (Number($('#lap-deal-tmw').value) || 0) : 0;
    const rontek = Number(($('#lap-rontek') && $('#lap-rontek').value) || 0);

    return {
      date: $('#lap-tanggal').value || todayISO(),
      kegiatan: $('#lap-kegiatan').value || 'OT',
      djpOdp: Number($('#lap-djp-odp').value) || 0,
      prospekHomepass: Number($('#lap-prospek').value) || 0,
      dealOt, dealLuar, dealTmw, rontek,
      deal: dealOt + dealLuar + dealTmw,
      locations,
      isTmwCfd: isTmw,
      tmwType: $('#lap-tmw-type').value || 'TMW',
      tmwWaktu: $('#lap-tmw-waktu').value || 'Pagi',
      tmwLocation: ($('#lap-tmw-lokasi').value || '').trim(),
      tmwMaps: extractCleanMapsLink($('#lap-tmw-maps').value || ''),
      competitors,
      catatan: ($('#lap-catatan').value || '').trim()
    };
  }

  function saveReportDraft() {
    if (state.applyingRemote) return;
    const data = collectReportFormData();
    state.reportDraft = data;
    writeJSON(KEYS.reportDraft, data);
    const pill = $('#lap-draft-status');
    if (pill) pill.textContent = `💾 Draft tersimpan (${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })})`;
    scheduleCloudPush();
  }

  function applyReportDraftToForm() {
    const d = state.reportDraft;
    $('#lap-wilayah-list').innerHTML = '';
    $('#lap-kompetitor-list').innerHTML = '';

    if (d && typeof d === 'object') {
      $('#lap-tanggal').value = d.date || todayISO();
      $('#lap-kegiatan').value = d.kegiatan || 'OT';
      $('#lap-djp-odp').value = Number(d.djpOdp) || 0;
      $('#lap-prospek').value = Number(d.prospekHomepass) || 0;
      $('#lap-deal-ot').value = Number(d.dealOt) || 0;
      $('#lap-deal-luar').value = Number(d.dealLuar) || 0;
      if ($('#lap-rontek')) $('#lap-rontek').value = Number(d.rontek) || 0;
      $('#lap-tmw-cfd').checked = Boolean(d.isTmwCfd);
      $('#lap-tmw-type').value = d.tmwType || 'TMW';
      $('#lap-tmw-waktu').value = d.tmwWaktu || 'Pagi';
      $('#lap-tmw-lokasi').value = d.tmwLocation || '';
      $('#lap-tmw-maps').value = d.tmwMaps || '';
      $('#lap-deal-tmw').value = Number(d.dealTmw) || 0;
      $('#lap-catatan').value = d.catatan || '';

      if (Array.isArray(d.locations) && d.locations.length) d.locations.forEach((loc) => addLocationCard(loc));
      else addLocationCard();

      if (Array.isArray(d.competitors) && d.competitors.length) d.competitors.forEach((c) => addKompetitorRow(c.name, c.price));
      else addKompetitorRow('', '');
    } else {
      $('#lap-tanggal').value = todayISO();
      $('#lap-kegiatan').value = 'OT';
      $('#lap-djp-odp').value = 0;
      $('#lap-prospek').value = 0;
      $('#lap-deal-ot').value = 0;
      $('#lap-deal-luar').value = 0;
      if ($('#lap-rontek')) $('#lap-rontek').value = 0;
      $('#lap-tmw-cfd').checked = false;
      $('#lap-tmw-type').value = 'TMW';
      $('#lap-tmw-waktu').value = 'Pagi';
      $('#lap-tmw-lokasi').value = '';
      $('#lap-tmw-maps').value = '';
      $('#lap-deal-tmw').value = 0;
      $('#lap-catatan').value = '';
      addLocationCard();
      addKompetitorRow('', '');
    }

    $('#wrap-tmw-section').classList.toggle('hidden', !$('#lap-tmw-cfd').checked);
    updateLaporanPreview();
  }

  function initLaporanForm() {
    applyReportDraftToForm();
    renderLaporanHistory();
  }

  function updateLaporanPreview() {
    const d = collectReportFormData();
    const isOnlyTmw = d.kegiatan === 'Khusus TMW / CFD / Open Table';
    const lines = [`LAPORAN KEGIATAN & DEAL`, `Tanggal: ${formatDateID(d.date)}`];

    if (!isOnlyTmw) {
      lines.push(`Kegiatan Utama: ${d.kegiatan}`);
      lines.push(`DJP ODP: ${d.djpOdp} | Prospek Homepass: ${d.prospekHomepass}`);
      lines.push(`Deal OT / D2D: ${d.dealOt} | Deal di luar OT / D2D: ${d.dealLuar}`);
      if (d.rontek > 0) lines.push(`Pemasangan Rontek: ${d.rontek}`);

      const validLocs = d.locations.filter((l) => l.name || l.maps || l.hp > 0);
      if (validLocs.length) {
        lines.push('', 'Wilayah Kunjungan:');
        validLocs.forEach((l, i) => {
          const hpPart = l.hp > 0 ? ` (${l.hp} Homepass)` : '';
          lines.push(`${i + 1}. ${l.name || 'Lokasi ' + (i + 1)}${hpPart}`);
          if (l.maps) lines.push(`   Lokasi: ${l.maps}`);
        });
      }
    }

    if (d.isTmwCfd) {
      lines.push(
        '',
        `Aktivitas Khusus: ${d.tmwType} (${d.tmwWaktu})`,
        `Lokasi Acara: ${d.tmwLocation || '-'}`,
        `Deal ${d.tmwType}: ${d.dealTmw}`
      );
      if (d.tmwMaps) lines.push(`Pin Lokasi: ${d.tmwMaps}`);
    }

    lines.push('', `Total Deal Hari Ini: ${d.deal}`);

    const comps = d.competitors.filter((c) => c.name || c.price).map((c) => c.price ? `${c.name || 'Kompetitor'}: ${c.price}/bulan` : c.name);
    if (comps.length) lines.push('', 'Info Kompetitor:', ...comps.map((c, i) => `${i + 1}. ${c}`));
    if (d.catatan) lines.push('', `Catatan: ${d.catatan}`);

    $('#lap-preview').value = lines.join('\n');
  }

  function renderLaporanHistory() {
    const el = $('#lap-history-list');
    if (!state.reports.length) { el.innerHTML = '<div class="text-muted">Belum ada riwayat.</div>'; return; }
    el.innerHTML = state.reports.slice(0, 8).map((r) => `
      <div class="order-note" style="margin-bottom:6px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <div><strong>${formatDateID(r.date)}</strong> • ${escHtml(r.kegiatan || 'OT')} • DJP ${r.djpOdp || 0} | HP ${r.prospekHomepass != null ? r.prospekHomepass : (r.prospek || 0)} | Deal ${r.deal || 0}${Number(r.rontek) > 0 ? ` | Rontek ${r.rontek}` : ''}${r.isTmwCfd ? ` • <span class="badge badge-purple">${escHtml(r.tmwType || 'TMW')}: ${escHtml(r.tmwLocation || '-')}</span>` : ''}</div>
        <button type="button" class="btn btn-xs btn-tg" data-resend-report="${r.id}">✈️ Kirim</button>
      </div>
    `).join('');
  }

  function renderAturTab() {
    const s = state.settings;
    $('#set-pin-code').value = getActivePin();
    $('#set-link-digipos').value = s.links.digipos || '';
    $('#set-link-newIndiana').value = s.links.newIndiana || '';
    $('#set-link-finpay').value = s.links.finpay || '';
    $('#set-link-zoomPagi').value = s.links.zoomPagi || '';
    $('#set-link-absenZoom').value = s.links.absenZoom || '';
    $('#set-link-webMasRudi').value = s.links.webMasRudi || '';
    $('#set-link-googleBisnis').value = s.links.googleBisnis || '';
    $('#set-report-tg').value = s.groups.reportTg || '';
    $('#set-laporan-input-tg').value = s.groups.laporanInputTg || '';
    $('#set-group-offline').value = s.groups.offline || '';
    $('#set-group-tiang').value = s.groups.tanamTiang || '';
    $('#set-group-kolaborasi').value = s.groups.kolaborasi || '';
    $('#c-abbas-name').value = getContactName('abbas');
    $('#c-bayu-name').value = getContactName('bayu');
    $('#c-niam-name').value = getContactName('niam');
    Object.keys(s.contacts).forEach((k) => { if ($(`#c-${k}`)) $(`#c-${k}`).value = s.contacts[k] || ''; });
    $('#odp-count-badge').textContent = `${state.odps.length} ODP`;
  }

  function collectAndSaveSettings() {
    const s = state.settings;
    const pinVal = ($('#set-pin-code').value || '').trim();
    if (pinVal.length >= 4) s.pin = pinVal;
    s.links.digipos = $('#set-link-digipos').value.trim();
    s.links.newIndiana = $('#set-link-newIndiana').value.trim();
    s.links.finpay = $('#set-link-finpay').value.trim();
    s.links.zoomPagi = $('#set-link-zoomPagi').value.trim();
    s.links.absenZoom = $('#set-link-absenZoom').value.trim();
    s.links.webMasRudi = $('#set-link-webMasRudi').value.trim();
    s.links.googleBisnis = $('#set-link-googleBisnis').value.trim();
    s.groups.reportTg = $('#set-report-tg').value.trim();
    s.groups.laporanInputTg = $('#set-laporan-input-tg').value.trim();
    s.groups.offline = $('#set-group-offline').value.trim();
    s.groups.tanamTiang = $('#set-group-tiang').value.trim();
    s.groups.kolaborasi = $('#set-group-kolaborasi').value.trim();
    s.contactNames = s.contactNames || Object.assign({}, DEFAULT_CONTACT_NAMES);
    s.contactNames.abbas = $('#c-abbas-name').value.trim() || DEFAULT_CONTACT_NAMES.abbas;
    s.contactNames.bayu = $('#c-bayu-name').value.trim() || DEFAULT_CONTACT_NAMES.bayu;
    s.contactNames.niam = $('#c-niam-name').value.trim() || DEFAULT_CONTACT_NAMES.niam;
    Object.keys(s.contacts).forEach((k) => { if ($(`#c-${k}`)) s.contacts[k] = $(`#c-${k}`).value.trim(); });
    saveSettings();
    refreshAll('Pengaturan tersimpan & disinkronkan ke Cloud.');
  }

  function getSelectedPackageObj() {
    const area = $('#f-area').value || 'Banjarnegara';
    const list = getPackagesForArea(area);
    const sel = $('#f-paketSelect');
    const opt = sel && sel.options[sel.selectedIndex];
    return opt ? list[Number(opt.getAttribute('data-idx'))] : null;
  }

  function populatePackageSelect(currentPaket) {
    const area = $('#f-area').value || 'Banjarnegara';
    const list = getPackagesForArea(area);
    const badge = $('#f-paket-area-badge');
    if (badge) {
      if (area === 'Wonosobo') badge.textContent = `Area Wonosobo (${list.length} Paket)`;
      else if (area === 'Purbalingga') badge.textContent = `Area Purbalingga (${list.length} Paket)`;
      else badge.textContent = `Area Banjarnegara (${list.length} Paket)`;
    }

    const sel = $('#f-paketSelect');
    sel.innerHTML = list.map((p, idx) => `<option value="${escHtml(p.name)}" data-idx="${idx}">${escHtml(p.name)} — ${formatRupiah(p.monthlyPrice)}/bln</option>`).join('');
    if (currentPaket) {
      const found = Array.from(sel.options).find((o) => o.value === currentPaket);
      if (found) sel.value = currentPaket;
    }
    updatePackageInfoHint();
  }

  function updatePackageInfoHint(syncDownline) {
    const p = getSelectedPackageObj();
    if (!p) return;
    $('#f-paket-price-info').textContent = `Speed dasar ${p.speed} • Total ${formatRupiah(p.monthlyPrice)}/bln • Pasang Baru ${formatRupiah(p.installFee)} • Fee Sales: ${formatRupiah(p.feeSales)} • Downline: ${formatRupiah(p.feeDownline)}`;
    if (syncDownline && $('#f-isDownline').checked) $('#f-commissionDownline').value = p.feeDownline;
  }

  function updateKendalaModalVisibility() {
    const kt = $('#f-kendalaType').value;
    const isIzin = kt === 'Tanam Tiang' || kt === 'P2P';
    $('#wrap-izin-status').classList.toggle('hidden', !isIzin);
    $('#wrap-tiang-count').classList.toggle('hidden', kt !== 'Tanam Tiang');
    $('#wrap-tiang-planted').classList.toggle('hidden', kt !== 'Tanam Tiang');
  }

  function renderModalOdpCandidates(list, selectedName) {
    const box = $('#f-odp-candidates');
    if (!list || !list.length) { box.innerHTML = ''; return; }
    box.innerHTML = list.map((item, idx) => {
      const o = item.odp;
      const isSel = o.name === selectedName;
      const isFull = o.av !== undefined && o.av !== null && o.av !== '' && Number(o.av) <= 0;
      const airText = Number.isFinite(item.straight) ? `Jarak Udara: ${item.straight} m • ` : '';
      const ruteLabel = item.isRoadExact ? 'Jarak Rute' : 'Est. Rute';
      return `
        <button type="button" class="odp-detected-item ${isSel ? 'selected' : ''} ${isFull ? 'full' : ''}" data-pick-odp="${idx}">
          <div class="odp-detected-left">
            <span class="odp-detected-name">${escHtml(o.name)} ${isSel ? '✓' : ''}</span>
            <span class="odp-detected-meta">${airText}${ruteLabel}: ${item.distance} m</span>
          </div>
          <div class="odp-detected-badges">
            ${formatAvBadge(o.av)}
          </div>
        </button>
      `;
    }).join('');
  }

  function applySelectedOdpCandidate(item) {
    if (!item) return;
    $('#f-sto').value = item.odp.sto || '';
    $('#f-odp').value = item.odp.name;
    $('#f-odpDistance').value = String(item.distance || 0);
    $('#f-odpAv').value = (item.odp.av !== undefined && item.odp.av !== null) ? String(item.odp.av) : '';
    renderModalOdpCandidates(state.modalOdpCandidates, item.odp.name);
  }

  function openOrderModal(orderObj, stage) {
    const isEdit = Boolean(orderObj && orderObj.id);
    const o = orderObj || { id: '', stage: stage || 'prospek', orderType: 'PSB', orderDate: todayISO(), area: 'Banjarnegara' };
    const st = o.stage || stage || 'prospek';

    state.modalOdpCandidates = [];
    $('#f-odp-candidates').innerHTML = '';

    $('#order-modal-title').textContent = isEdit ? `Edit: ${o.nama}` : (st === 'prospek' ? 'Tambah Prospek' : 'Tambah Inputan (Order)');
    $('#btn-delete-order').classList.toggle('hidden', !isEdit);

    $('#f-id').value = o.id || '';
    $('#f-stage').value = st;
    $('#f-orderDate').value = o.orderDate || todayISO();
    $('#f-orderType').value = o.orderType || 'PSB';
    $('#f-oldInternetId').value = o.oldInternetId || '';
    $('#f-isCtb').checked = Boolean(o.isCtb || (o.orderType === 'CULOK' && o.oldInternetId));
    $('#f-nama').value = o.nama || '';
    $('#f-hp').value = o.hp || '';
    $('#f-email').value = o.email || '';
    $('#f-area').value = o.area || 'Banjarnegara';
    populatePackageSelect(o.paket);
    $('#f-alamat').value = o.alamat || '';
    $('#f-mapsLink').value = o.mapsLink || '';
    $('#f-lat').value = o.lat || '';
    $('#f-lng').value = o.lng || '';
    $('#f-coordsDisplay').value = (o.lat && o.lng) ? `${o.lat},${o.lng}` : '';
    $('#f-sto').value = o.sto || '';
    $('#f-odp').value = o.odp || '';
    $('#f-odpDistance').value = o.odpDistance ? String(o.odpDistance) : '';
    $('#f-odpAv').value = (o.odpAv !== undefined && o.odpAv !== null) ? String(o.odpAv) : '';
    $('#f-aoi').value = o.aoi || '';
    $('#f-teknisiName').value = o.teknisiName || '';
    $('#f-tiangCount').value = o.tiangCount || 0;
    $('#f-kendalaType').value = o.kendalaType || '';
    $('#f-izinStatus').value = o.izinStatus || 'Belum Clear';
    $('#f-tiangPlanted').checked = Boolean(o.tiangPlanted);
    $('#f-psDate').value = o.psDate || '';
    $('#f-kendalaNote').value = o.kendalaNote || '';
    $('#f-cancelReason').value = o.cancelReason || '';
    $('#f-workfallDone').checked = Boolean(o.workfallDone);
    $('#f-cancelDone').checked = Boolean(o.cancelDone);
    $('#f-isDownline').checked = Boolean(o.isDownline);
    $('#f-downlineName').value = o.downlineName || '';
    $('#f-downlinePhone').value = o.downlinePhone || '';
    $('#f-commissionDownline').value = o.commissionDownline || 0;
    $('#f-catatan').value = o.catatan || '';

    const isProspek = st === 'prospek';
    const isOrder = st === 'siap_digipos';
    const isRadarOrPs = !isProspek && !isOrder;

    $('#wrap-email').classList.toggle('hidden', isProspek);
    $('#f-email').required = !isProspek;
    $('#wrap-alamat').classList.toggle('hidden', isProspek);
    $('#f-alamat').required = !isProspek;
    $('#wrap-aoi-order').classList.toggle('hidden', isProspek);

    $('#box-downline-fields').classList.toggle('hidden', isProspek);
    $('#wrap-downline-details').classList.toggle('hidden', !$('#f-isDownline').checked);

    $('#box-radar-fields').classList.toggle('hidden', !isRadarOrPs);
    $('#wrap-kendala-only').classList.toggle('hidden', st !== 'kendala');
    $('#wrap-cancel-only').classList.toggle('hidden', st !== 'cancel_ao');
    $('#wrap-ps-date').classList.toggle('hidden', st !== 'ps');
    updateKendalaModalVisibility();

    $('#wrap-old-internet-id').classList.toggle('hidden', $('#f-orderType').value !== 'CULOK');
    $('#f-dist-warning').classList.add('hidden');
    $('#f-maps-status').textContent = o.odp
      ? `ODP tersimpan: ${o.odp}${o.odpDistance ? ` (${o.odpDistance} m)` : ''}`
      : 'Otomatis mengisi Alamat (Desa, Kecamatan, Kabupaten) + mendeteksi ODP terdekat ≤ 250 m.';

    const qa = $('#modal-quick-actions');
    if (st === 'prospek') qa.innerHTML = `<button type="button" class="btn btn-sm btn-wa" id="m-wa-prospek">💬 Follow Up WA</button>`;
    else if (st === 'siap_digipos') qa.innerHTML = `<button type="button" class="btn btn-sm btn-wa" id="m-wa-pelanggan">💬 WA Pelanggan</button>`;
    else qa.innerHTML = '';

    $('#order-modal').classList.add('open');
  }

  function closeOrderModal() { $('#order-modal').classList.remove('open'); }

  function switchTab(tab) {
    $$('#main-nav .nav-tab').forEach((b) => b.classList.toggle('active', b.getAttribute('data-tab') === tab));
    $$('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tab}`));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function switchSubtab(group, sub) {
    $$(`[data-subtab-group="${group}"]`).forEach((b) => b.classList.toggle('active', b.getAttribute('data-subtab') === sub));
    $$(`[id^="subtab-${group}-"]`).forEach((p) => p.classList.toggle('active', p.id === `subtab-${group}-${sub}`));
    if (group === 'radar') $('#radar-filter-kendala').classList.toggle('hidden', sub !== 'kendala');
  }

  function renderAllViews() {
    renderHeader(); renderBeranda(); renderZoomTab(); renderOrderTab();
    renderRadarTab(); renderKawalTab(); renderAturTab();
    updateLaporanPreview(); renderLaporanHistory();
  }

  function refreshAll(msg, allowUndo) {
    loadAllStorage(); renderAllViews();
    if (msg) showToast(msg, Boolean(allowUndo));
  }

  function bindEvents() {
    $('#pin-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (($('#pin-input').value || '').trim() === getActivePin()) {
        localStorage.setItem(KEYS.pinUnlocked, 'yes');
        $('#pin-overlay').classList.add('hidden');
        showToast('PIN benar. Selamat bekerja, Mas Rudi!');
      } else {
        $('#pin-error').textContent = 'PIN salah. Coba lagi.';
        $('#pin-input').value = ''; $('#pin-input').focus();
      }
    });

    $('#btn-header-undo').addEventListener('click', performUndo);
    $('#btn-theme-toggle').addEventListener('click', cycleTheme);
    $('#sync-status-pill').addEventListener('click', async () => { await pushMainToCloud(); await pullOdpsFromCloud(true); showToast('Sinkronisasi Cloud selesai.'); });
    $('#btn-sync-now').addEventListener('click', async () => { await pushMainToCloud(); await pullOdpsFromCloud(true); showToast('Data & ODP selesai disinkronkan.'); });
    $('#btn-lock-app').addEventListener('click', () => { localStorage.removeItem(KEYS.pinUnlocked); checkPinGate(); });
    $('#btn-save-pin').addEventListener('click', () => {
      const p = ($('#set-pin-code').value || '').trim();
      if (p.length < 4) { showToast('PIN minimal 4 angka.'); return; }
      state.settings.pin = p; saveSettings(); showToast(`PIN baru (${p}) tersimpan ke Cloud.`);
    });

    document.addEventListener('click', (e) => {
      const sc = e.target.closest('[data-shortcut]');
      if (sc) {
        const url = (state.settings.links[sc.getAttribute('data-shortcut')] || '').trim();
        if (!url) { showToast('Link belum diisi di Tab Atur.'); switchTab('atur'); return; }
        window.open(url, '_blank', 'noopener'); return;
      }
      const jb = e.target.closest('[data-jump-tab]');
      if (jb) switchTab(jb.getAttribute('data-jump-tab'));
      const dlp = e.target.closest('[data-dl-preset]');
      if (dlp) {
        $('#f-isDownline').checked = true;
        $('#wrap-downline-details').classList.remove('hidden');
        $('#f-commissionDownline').value = dlp.getAttribute('data-dl-preset');
      }
    });

    $$('#main-nav .nav-tab').forEach((b) => b.addEventListener('click', () => switchTab(b.getAttribute('data-tab'))));
    $$('[data-subtab-group]').forEach((b) => b.addEventListener('click', () => switchSubtab(b.getAttribute('data-subtab-group'), b.getAttribute('data-subtab'))));

    $('#daily-checklist').addEventListener('change', (e) => {
      const id = e.target.getAttribute('data-chk-id');
      if (!id) return;
      state.checklist.items[id] = e.target.checked;
      saveChecklist();
      if (id === 'zoom') syncBriefingDateToday(e.target.checked);
      renderBeranda(); renderKawalTab();
    });

    ['#btn-load-demo', '#btn-load-demo-atur'].forEach((s) => $(s) && $(s).addEventListener('click', () => {
      if (global.RK18_DEMO) { pushUndoSnapshot('Muat 30 Data Demo'); global.RK18_DEMO.loadDemoData(); loadAllStorage(); scheduleCloudPush(); }
    }));
    ['#btn-clear-demo', '#btn-clear-demo-atur'].forEach((s) => $(s) && $(s).addEventListener('click', () => {
      if (global.RK18_DEMO) { pushUndoSnapshot('Hapus Data Demo'); global.RK18_DEMO.clearDemoData(); loadAllStorage(); scheduleCloudPush(); }
    }));

    $('#btn-quick-prospek').addEventListener('click', () => openOrderModal(null, 'prospek'));
    $('#btn-add-prospek').addEventListener('click', () => openOrderModal(null, 'prospek'));
    $('#btn-quick-inputan').addEventListener('click', () => openOrderModal(null, 'siap_digipos'));
    $('#btn-add-inputan').addEventListener('click', () => openOrderModal(null, 'siap_digipos'));

    $('#btn-step-zoom').addEventListener('click', () => window.open(state.settings.links.zoomPagi || OFFICIAL_LINKS.zoomPagi, '_blank', 'noopener'));
    $('#btn-step-absen').addEventListener('click', () => window.open(state.settings.links.absenZoom || OFFICIAL_LINKS.absenZoom, '_blank', 'noopener'));
    $('#btn-copy-zoom-link').addEventListener('click', () => copyText(state.settings.links.zoomPagi, 'Link Zoom disalin.'));
    $('#btn-copy-absen-link').addEventListener('click', () => copyText(state.settings.links.absenZoom, 'Link Absensi disalin.'));
    $('#btn-mark-zoom-done').addEventListener('click', () => {
      state.checklist.items.zoom = true; saveChecklist(); syncBriefingDateToday(true);
      renderBeranda(); renderKawalTab(); showToast('Checklist Zoom selesai (+1 KPI Briefing bulan ini).');
    });

    $('#zoom-quick-contacts').addEventListener('click', (e) => {
      const b = e.target.closest('[data-tg-zoom]');
      if (!b) return;
      const k = b.getAttribute('data-tg-zoom');
      const nama = getContactName(k);
      sendTelegramWithCopy(state.settings.contacts[k], `Moban ${nama},\n\n${$('#zoom-script-output').value}`, nama);
    });

    ['#order-search', '#order-filter-area'].forEach((s) => $(s).addEventListener('input', renderOrderTab));
    ['#radar-search', '#radar-filter-area', '#radar-filter-kendala'].forEach((s) => $(s).addEventListener('input', renderRadarTab));
    ['#ps-search', '#ps-filter-area'].forEach((s) => $(s).addEventListener('input', renderKawalTab));
    $('#bill-filter-area').addEventListener('change', renderKawalTab);
    $('#gaji-month-picker').addEventListener('change', renderKawalTab);
    $('#downline-filter-status').addEventListener('change', renderKawalTab);
    if ($('#teknisi-filter-status')) $('#teknisi-filter-status').addEventListener('change', renderKawalTab);

    $('#btn-send-kpi-martian').addEventListener('click', () => {
      const ym = $('#gaji-month-picker').value || currentYM();
      sendTelegramWithCopy(state.settings.contacts.martian, buildMartianKpiMessage(ym), 'Martian');
    });

    $('#btn-radar-grup-offline').addEventListener('click', () => {
      const bvH0Bjr = state.orders.filter((o) => o.stage === 'belum_visit' && isBanjarnegaraOrder(o) && calcDaysDiff(o.orderDate) === 0);
      if (!bvH0Bjr.length) { showToast('Tidak ada WO H+0 Banjarnegara untuk dikirim ke Grup Offline.'); return; }
      sendTelegramWithCopy(state.settings.groups.offline, bvH0Bjr.map((o) => buildGrupOfflineMessage(o)).join('\n\n---\n\n'), 'Grup Offline');
    });
    $('#btn-radar-laporan-input').addEventListener('click', () => {
      const bvH0 = state.orders.filter((o) => o.stage === 'belum_visit' && calcDaysDiff(o.orderDate) === 0);
      if (!bvH0.length) { showToast('Tidak ada WO H+0 untuk Laporan Input hari ini.'); return; }
      sendTelegramWithCopy(state.settings.groups.laporanInputTg, buildLaporanInputMessage(bvH0), 'Laporan Input');
    });
    $('#btn-radar-grup-tiang').addEventListener('click', () => {
      const tiang = state.orders.filter((o) => o.stage === 'kendala' && isBanjarnegaraOrder(o) && o.kendalaType === 'Tanam Tiang' && !o.tiangPlanted);
      const txt = tiang.length ? tiang.map((o) => buildTanamTiangMessage(o)).join('\n\n---\n\n') : 'Mohon izin follow up tanam tiang Banjarnegara.';
      sendTelegramWithCopy(state.settings.groups.tanamTiang, txt, 'Grup Tanam Tiang');
    });
    $('#btn-radar-grup-kolaborasi').addEventListener('click', () => {
      openTelegramLinkOnly(state.settings.groups.kolaborasi, 'Link Grup Kolaborasi belum diisi di Tab Atur.');
    });

    $('#radar-kendala-contacts').addEventListener('click', (e) => {
      const cr = e.target.closest('[data-tg-radar]');
      if (!cr) return;
      const k = cr.getAttribute('data-tg-radar');
      const nama = getContactName(k);
      sendTelegramWithCopy(state.settings.contacts[k], `Moban ${nama},\n\n${buildZoomScript()}`, nama);
    });
    $('#radar-cancel-contacts').addEventListener('click', (e) => {
      const b = e.target.closest('[data-tg-cancel]');
      if (!b) return;
      const k = b.getAttribute('data-tg-cancel');
      const nama = getContactName(k);
      sendTelegramWithCopy(state.settings.contacts[k], `Moban ${nama}, izin bantu cancel AO.`, nama);
    });

    $('#btn-send-ctb-rin').addEventListener('click', () => sendTelegramWithCopy(state.settings.contacts.rin, $('#ctb-preview-text').value, 'Rin'));
    $('#btn-copy-ctb-bjr').addEventListener('click', () => {
      const nums = state.orders.filter((o) => (o.isCtb || (o.orderType === 'CULOK' && o.oldInternetId)) && detectCtbRegion(o) === 'Banjarnegara' && o.ctbStatus !== 'Sudah Dikirim').map((o) => o.oldInternetId).filter(Boolean);
      if (!nums.length) { showToast('Belum ada No. Internet CTB Banjarnegara.'); return; }
      copyText(nums.join('\n'), `${nums.length} No. Internet CTB Banjarnegara disalin.`);
    });
    $('#btn-copy-ctb-pbg').addEventListener('click', () => {
      const nums = state.orders.filter((o) => (o.isCtb || (o.orderType === 'CULOK' && o.oldInternetId)) && detectCtbRegion(o) === 'Purbalingga' && o.ctbStatus !== 'Sudah Dikirim').map((o) => o.oldInternetId).filter(Boolean);
      if (!nums.length) { showToast('Belum ada No. Internet CTB Purbalingga.'); return; }
      copyText(nums.join('\n'), `${nums.length} No. Internet CTB Purbalingga disalin.`);
    });
    $('#btn-copy-ctb-wsb').addEventListener('click', () => {
      const nums = state.orders.filter((o) => (o.isCtb || (o.orderType === 'CULOK' && o.oldInternetId)) && detectCtbRegion(o) === 'Wonosobo' && o.ctbStatus !== 'Sudah Dikirim').map((o) => o.oldInternetId).filter(Boolean);
      if (!nums.length) { showToast('Belum ada No. Internet CTB Wonosobo.'); return; }
      copyText(nums.join('\n'), `${nums.length} No. Internet CTB Wonosobo disalin.`);
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.getAttribute('data-act');
      const o = state.orders.find((x) => x.id === btn.getAttribute('data-id'));
      if (!o) return;

      if (act === 'edit') openOrderModal(o);
      else if (act === 'copy-coords') {
        const cStr = (o.lat && o.lng) ? `${o.lat},${o.lng}` : '';
        if (cStr) copyText(cStr, `Koordinat disalin: ${cStr}`); else showToast('Koordinat belum tersedia.');
      }
      else if (act === 'followup-prospek') openWhatsApp(o.hp, `Halo ${o.nama}, izin follow up terkait paket ${o.paket || 'WiFi IndiHome/Telkomsel'}.`);
      else if (act === 'wa-pelanggan') openWhatsApp(o.hp, `Halo ${o.nama}, data sedang diproses input.`);
      else if (act === 'wa-mentok') openWhatsApp(o.hp, buildMentokWaMessage(o));
      else if (act === 'wa-ps-pay') openWhatsApp(o.hp, buildPsPayWaMessage(o));
      else if (act === 'wa-ps-thanks') openWhatsApp(o.hp, buildPsThanksReviewWaMessage(o));
      else if (act === 'wa-downline') openWhatsApp(o.downlinePhone || '', buildDownlineWaMessage(o));
      else if (act === 'tg-teknisi-ps') sendTelegramWithCopy('', buildTeknisiPsTelegramMessage(o), o.teknisiName || 'Pilih Teknisi');
      else if (act === 'toggle-teknisi-paid') {
        pushUndoSnapshot(`Status Fee Teknisi (${o.nama})`);
        o.teknisiFeePaid = !o.teknisiFeePaid; saveOrders();
        refreshAll(o.teknisiFeePaid ? 'Fee Teknisi ditandai Sudah Dibayar. Tombol TG siap kirim pesan bukti TF.' : 'Status fee teknisi dikembalikan.', true);
      }
      else if (act === 'push-wo') {
        const tk = btn.getAttribute('data-target');
        sendTelegramWithCopy(state.settings.contacts[tk], buildPushRegionalMessage(o, tk), getContactName(tk));
      }
      else if (act === 'cek-kolaborasi') {
        const grp = (state.settings.groups.kolaborasi || '').trim();
        const aoiStr = (o.aoi || '').trim();
        if (aoiStr) copyText(aoiStr, grp ? `AOI disalin: ${aoiStr}. Membuka Grup Kolaborasi...` : `AOI disalin: ${aoiStr}. Link Grup Kolaborasi belum diisi di Tab Atur.`);
        else if (!grp) { showToast('Nomor AOI & link Grup Kolaborasi belum diisi.'); return; }
        else showToast('Nomor AOI kosong. Membuka Grup Kolaborasi...');
        if (grp) openTelegramLinkOnly(grp);
      }
      else if (act === 'toggle-ps-paid') {
        pushUndoSnapshot(`Status Bayar PS (${o.nama})`);
        o.psPaid = !o.psPaid; saveOrders(); refreshAll(o.psPaid ? 'Ditandai Sudah Bayar Biaya Pasang.' : 'Status bayar dikembalikan.', true);
      }
      else if (act === 'promote-prospek') {
        pushUndoSnapshot(`Pindah ke Order (${o.nama})`);
        o.stage = 'siap_digipos'; o.orderDate = todayISO(); saveOrders();
        refreshAll('Dipindah ke Order.', true); switchSubtab('order', 'siap');
      }
      else if (act === 'to-belum-visit') {
        pushUndoSnapshot(`Masuk Radar WO (${o.nama})`);
        o.stage = 'belum_visit';
        o.orderDate = todayISO();
        saveOrders(); refreshAll('Masuk Radar WO sebagai H+0 (+1 RE).', true);
      }
      else if (act === 'to-kendala') {
        pushUndoSnapshot(`Tandai Kendala (${o.nama})`);
        o.stage = 'kendala'; saveOrders(); refreshAll('Ditandai Kendala.', true); openOrderModal(o);
      }
      else if (act === 'toggle-tiang-planted') {
        pushUndoSnapshot(`Tiang Ditanam (${o.nama})`);
        o.tiangPlanted = !o.tiangPlanted; saveOrders();
        refreshAll(o.tiangPlanted ? 'Tiang Sudah Ditanam → FU Lanjut PSB (keluar dari Zoom).' : 'Status tiang dikembalikan ke Belum Ditanam.', true);
      }
      else if (act === 'to-cancel') {
        pushUndoSnapshot(`Cancel AO (${o.nama})`);
        o.stage = 'cancel_ao'; saveOrders(); refreshAll('Masuk Arsip Cancel AO. Isi alasan batal jika perlu.', true);
        openOrderModal(o);
      }
      else if (act === 'toggle-cancel-done') {
        pushUndoSnapshot(`Cancel Done (${o.nama})`);
        o.cancelDone = !o.cancelDone; saveOrders();
        refreshAll(o.cancelDone ? 'Cancel Done — Masuk RE saja (tidak jadi PS).' : 'Status Cancel Done dibatalkan.', true);
      }
      else if (act === 'mark-ps') {
        pushUndoSnapshot(`Sudah PS (${o.nama})`);
        o.stage = 'ps'; o.psDate = o.psDate || todayISO(); saveOrders();
        refreshAll('Ditandai Sudah PS! Masuk folder Sudah PS & KPI bulan ini.', true);
      }
      else if (act === 'kawal-offline') sendTelegramWithCopy(state.settings.groups.offline, buildGrupOfflineMessage(o), 'Grup Offline');
      else if (act === 'laporan-input-single') sendTelegramWithCopy(state.settings.groups.laporanInputTg, buildLaporanInputMessage([o]), 'Laporan Input');
      else if (act === 'japri-teknisi-tg') sendTelegramWithCopy('', buildTeknisiMessage(o), 'Pilih Teknisi');
      else if (act === 'tg-tiang') sendTelegramWithCopy(state.settings.groups.tanamTiang, buildTanamTiangMessage(o), 'Grup Tanam Tiang');
      else if (act === 'tg-pasif-farid') sendTelegramWithCopy(state.settings.contacts.farid, buildButuhPasifMessage(o), getContactName('farid'));
      else if (act === 'workfall-farid') {
        pushUndoSnapshot(`Workfall (${o.nama})`);
        o.workfallDone = true; saveOrders(); renderRadarTab();
        sendTelegramWithCopy(state.settings.contacts.farid, `Moban ${getContactName('farid')}, mohon bantu workfall/down AOI ${o.aoi || '-'} a.n ${o.nama}.`, getContactName('farid'));
      } else if (act === 'cancel-meylin' || act === 'cancel-eka') {
        const k = act === 'cancel-meylin' ? 'meylin' : 'eka';
        const nama = getContactName(k);
        sendTelegramWithCopy(state.settings.contacts[k], `Moban ${nama}, bantu cancel:\nNama: ${o.nama}\nAOI: ${o.aoi || '-'}${o.workfallDone ? '\nKet: Sudah workfall' : ''}`, nama);
      } else if (act === 'remind-bill') {
        const bNum = calcBillNumber(o.psDate || o.orderDate);
        openWhatsApp(o.hp, buildBillReminderWaMessage(o, bNum));
      } else if (act === 'mark-ctb-sent') {
        pushUndoSnapshot(`Status CTB (${o.oldInternetId || o.nama})`);
        o.ctbStatus = o.ctbStatus === 'Sudah Dikirim' ? 'Terkumpul' : 'Sudah Dikirim'; saveOrders(); refreshAll('Status CTB diperbarui.', true);
      } else if (act === 'toggle-dl-paid') {
        pushUndoSnapshot(`Status Downline (${o.nama})`);
        o.downlinePaid = !o.downlinePaid; saveOrders();
        refreshAll(o.downlinePaid ? 'Komisi downline ditandai Sudah Dibayar. Tombol WA siap kirim pesan bukti TF.' : 'Status komisi downline dikembalikan.', true);
      }
    });

    $('#btn-close-modal').addEventListener('click', closeOrderModal);
    $('#btn-cancel-modal').addEventListener('click', closeOrderModal);
    $('#f-orderType').addEventListener('change', () => {
      const isCulok = $('#f-orderType').value === 'CULOK';
      $('#wrap-old-internet-id').classList.toggle('hidden', !isCulok);
      if (isCulok) $('#f-isCtb').checked = true;
    });
    $('#f-area').addEventListener('change', () => populatePackageSelect(''));
    $('#f-kendalaType').addEventListener('change', updateKendalaModalVisibility);
    $('#f-paketSelect').addEventListener('change', () => updatePackageInfoHint(true));
    $('#f-isDownline').addEventListener('change', () => {
      const on = $('#f-isDownline').checked;
      $('#wrap-downline-details').classList.toggle('hidden', !on);
      if (on && Number($('#f-commissionDownline').value) === 0) {
        const p = getSelectedPackageObj(); if (p) $('#f-commissionDownline').value = p.feeDownline;
      }
    });

    $('#modal-quick-actions').addEventListener('click', (e) => {
      if (e.target.id === 'm-wa-prospek') openWhatsApp($('#f-hp').value, `Halo ${$('#f-nama').value || ''}, izin follow up paket WiFi.`);
      if (e.target.id === 'm-wa-pelanggan') openWhatsApp($('#f-hp').value, `Halo ${$('#f-nama').value || ''}, data sedang diproses input.`);
    });

    $('#f-odp-candidates').addEventListener('click', (e) => {
      const b = e.target.closest('[data-pick-odp]');
      if (!b) return;
      const idx = Number(b.getAttribute('data-pick-odp'));
      if (state.modalOdpCandidates[idx]) applySelectedOdpCandidate(state.modalOdpCandidates[idx]);
    });

    $('#btn-copy-coords').addEventListener('click', () => {
      const val = ($('#f-coordsDisplay').value || '').trim();
      if (!val) { showToast('Belum ada koordinat. Klik ⚡ Baca atau 📍 Ambil Lokasi dulu.'); return; }
      copyText(val, `Koordinat disalin: ${val}`);
    });

    $('#btn-parse-maps').addEventListener('click', async () => {
      const res = await resolveMapsCoordsOnly($('#f-mapsLink').value, $('#f-maps-status'));
      if (!res) return;
      await detectModalOdpsForCoords(res.lat, res.lng, res.latStr, res.lngStr, res.link);
    });

    $('#btn-modal-gps').addEventListener('click', () => {
      const statusEl = $('#f-maps-status');
      if (!navigator.geolocation) { statusEl.textContent = 'Browser tidak mendukung GPS.'; return; }
      statusEl.textContent = 'Mengambil posisi GPS Anda...';
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude, lng = pos.coords.longitude;
        const latStr = lat.toFixed(6), lngStr = lng.toFixed(6);
        const link = `https://maps.google.com/?q=${latStr},${lngStr}`;
        await detectModalOdpsForCoords(lat, lng, latStr, lngStr, link);
      }, () => {
        statusEl.textContent = 'GPS gagal/ditolak. Pastikan izin lokasi aktif atau tempel link Maps.';
      });
    });

    $('#order-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('#f-id').value;
      const existing = id ? state.orders.find((o) => o.id === id) : null;
      pushUndoSnapshot(existing ? `Edit (${existing.nama})` : `Tambah (${$('#f-nama').value.trim()})`);
      const pkg = getSelectedPackageObj();
      const avRaw = $('#f-odpAv').value;
      const isDl = $('#f-isDownline').checked;
      let dlFee = Number($('#f-commissionDownline').value) || 0;
      if (isDl && dlFee === 0 && pkg) dlFee = pkg.feeDownline;
      const kType = $('#f-kendalaType').value;

      const rec = Object.assign({}, existing || {}, {
        id: id || `wo-${Date.now()}`,
        isDemo: existing ? Boolean(existing.isDemo) : false,
        stage: $('#f-stage').value,
        orderType: $('#f-orderType').value,
        oldInternetId: $('#f-oldInternetId').value.trim(),
        isCtb: $('#f-orderType').value === 'CULOK' && $('#f-isCtb').checked,
        orderDate: $('#f-orderDate').value || todayISO(),
        nama: $('#f-nama').value.trim(),
        hp: $('#f-hp').value.trim(),
        email: $('#f-email').value.trim(),
        area: $('#f-area').value,
        paket: pkg ? pkg.name : $('#f-paketSelect').value,
        speed: pkg ? pkg.speed : '',
        harga: pkg ? pkg.monthlyPrice : 0,
        installFee: pkg ? pkg.installFee : (existing ? existing.installFee : 55500),
        commissionSales: pkg ? pkg.feeSales : (existing ? existing.commissionSales : 0),
        alamat: $('#f-alamat').value.trim(),
        mapsLink: extractCleanMapsLink($('#f-mapsLink').value),
        lat: $('#f-lat').value.trim(), lng: $('#f-lng').value.trim(),
        sto: $('#f-sto').value.trim(), odp: $('#f-odp').value.trim(),
        odpDistance: parseInt($('#f-odpDistance').value, 10) || 0,
        odpAv: avRaw === '' ? null : Number(avRaw),
        aoi: $('#f-aoi').value.trim(), teknisiName: $('#f-teknisiName').value.trim(),
        tiangCount: Number($('#f-tiangCount').value) || 0,
        kendalaType: kType,
        izinStatus: $('#f-izinStatus').value || 'Belum Clear',
        tiangPlanted: $('#f-tiangPlanted').checked,
        mentokDate: kType === 'Mentok' ? ((existing && existing.mentokDate) || todayISO()) : '',
        psDate: $('#f-psDate').value,
        kendalaNote: $('#f-kendalaNote').value.trim(),
        cancelReason: $('#f-cancelReason').value.trim(),
        workfallDone: $('#f-workfallDone').checked,
        cancelDone: $('#f-cancelDone').checked,
        isDownline: isDl,
        downlineName: isDl ? $('#f-downlineName').value.trim() : '',
        downlinePhone: isDl ? $('#f-downlinePhone').value.trim() : '',
        commissionDownline: isDl ? dlFee : 0,
        catatan: $('#f-catatan').value.trim()
      });
      if (existing) state.orders[state.orders.findIndex((o) => o.id === id)] = rec;
      else state.orders.unshift(rec);
      saveOrders(); closeOrderModal(); refreshAll('Data tersimpan & disinkronkan.', true);
    });

    $('#btn-delete-order').addEventListener('click', () => {
      const id = $('#f-id').value;
      if (!id || !confirm('Hapus data ini?')) return;
      const target = state.orders.find((o) => o.id === id);
      pushUndoSnapshot(`Hapus (${target ? target.nama : 'Data'})`);
      state.orders = state.orders.filter((o) => o.id !== id);
      saveOrders(); closeOrderModal(); refreshAll('Data dihapus.', true);
    });

    ['#lap-tanggal', '#lap-kegiatan', '#lap-djp-odp', '#lap-prospek', '#lap-deal-ot', '#lap-deal-luar', '#lap-rontek', '#lap-tmw-type', '#lap-tmw-waktu', '#lap-tmw-lokasi', '#lap-tmw-maps', '#lap-deal-tmw', '#lap-catatan']
      .forEach((s) => $(s) && $(s).addEventListener('input', () => { updateLaporanPreview(); saveReportDraft(); }));

    $('#lap-kegiatan').addEventListener('change', () => {
      if ($('#lap-kegiatan').value === 'Khusus TMW / CFD / Open Table') {
        $('#lap-tmw-cfd').checked = true;
        $('#wrap-tmw-section').classList.remove('hidden');
      }
      updateLaporanPreview(); saveReportDraft();
    });

    $('#lap-tmw-cfd').addEventListener('change', () => {
      const on = $('#lap-tmw-cfd').checked;
      $('#wrap-tmw-section').classList.toggle('hidden', !on);
      if (on) setTimeout(() => $('#lap-tmw-lokasi').focus(), 50);
      updateLaporanPreview(); saveReportDraft();
    });

    $('#btn-add-wilayah').addEventListener('click', () => { addLocationCard(); updateLaporanPreview(); saveReportDraft(); });
    $('#btn-add-kompetitor').addEventListener('click', () => { addKompetitorRow('', ''); updateLaporanPreview(); saveReportDraft(); });

    $('#btn-lap-tmw-gps').addEventListener('click', () => {
      const st = $('#lap-tmw-gps-status');
      if (!navigator.geolocation) { st.textContent = 'Browser tidak mendukung GPS.'; return; }
      st.textContent = 'Mengambil GPS lokasi acara...';
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude.toFixed(6), lng = pos.coords.longitude.toFixed(6);
        $('#lap-tmw-maps').value = `https://maps.google.com/?q=${lat},${lng}`;
        st.textContent = `GPS acara terbaca (${lat}, ${lng}). Mencari Desa, Kecamatan, Kabupaten...`;
        const areaTxt = await reverseGeocodeArea(lat, lng);
        if (areaTxt) {
          if (!$('#lap-tmw-lokasi').value.trim()) $('#lap-tmw-lokasi').value = areaTxt;
          st.textContent = `Wilayah terbaca: ${areaTxt}`;
        } else {
          st.textContent = `GPS acara terbaca (${lat}, ${lng}).`;
        }
        updateLaporanPreview(); saveReportDraft();
      }, () => { st.textContent = 'GPS gagal/ditolak. Tempel link Maps manual.'; });
    });

    $('#btn-lap-tmw-parse').addEventListener('click', async () => {
      const res = await resolveMapsCoordsOnly($('#lap-tmw-maps').value, $('#lap-tmw-gps-status'));
      if (!res) return;
      $('#lap-tmw-maps').value = res.link;
      const areaTxt = await reverseGeocodeArea(res.latStr, res.lngStr);
      if (areaTxt && !$('#lap-tmw-lokasi').value.trim()) $('#lap-tmw-lokasi').value = areaTxt;
      $('#lap-tmw-gps-status').textContent = areaTxt ? `Wilayah terbaca: ${areaTxt}` : `Titik acara terbaca (${res.latStr}, ${res.lngStr}).`;
      updateLaporanPreview(); saveReportDraft();
    });

    $('#btn-lap-tmw-open').addEventListener('click', () => {
      const l = extractCleanMapsLink($('#lap-tmw-maps').value);
      if (l) window.open(l, '_blank', 'noopener'); else showToast('Belum ada link Maps TMW/CFD.');
    });

    function validateTmwBeforeSubmit() {
      if (!$('#lap-tmw-cfd').checked) return true;
      if (!$('#lap-tmw-lokasi').value.trim()) {
        showToast('Wajib isi Nama Lokasi / Acara TMW / CFD / Open Table dulu!');
        $('#lap-tmw-lokasi').focus(); return false;
      }
      if (!$('#lap-tmw-maps').value.trim()) {
        showToast('Wajib klik Ambil GPS / isi Pin Lokasi TMW / CFD / Open Table dulu!');
        $('#lap-tmw-maps').focus(); return false;
      }
      return true;
    }

    $('#btn-lap-tg-group').addEventListener('click', () => {
      if (!validateTmwBeforeSubmit()) return;
      sendTelegramWithCopy(state.settings.groups.reportTg, $('#lap-preview').value, 'Grup Laporan');
    });

    $('#btn-lap-save').addEventListener('click', () => {
      if (!validateTmwBeforeSubmit()) return;
      const d = collectReportFormData();
      state.reports.unshift(Object.assign({ id: `rep-${Date.now()}`, text: $('#lap-preview').value }, d));
      saveReports();
      state.reportDraft = null;
      localStorage.removeItem(KEYS.reportDraft);
      state.checklist.items.laporan_sore = true;
      saveChecklist();
      applyReportDraftToForm();
      renderBeranda(); renderZoomTab(); renderKawalTab(); renderLaporanHistory();
      showToast('Laporan tersimpan ke Riwayat & KPI bulanan (+Draft dibersihkan).');
    });

    $('#btn-reset-laporan').addEventListener('click', () => {
      if (!confirm('Reset form & hapus draft Laporan Sore saat ini?')) return;
      state.reportDraft = null;
      localStorage.removeItem(KEYS.reportDraft);
      scheduleCloudPush();
      applyReportDraftToForm();
      showToast('Form Laporan Sore direset.');
    });

    $('#lap-history-list').addEventListener('click', (e) => {
      const b = e.target.closest('[data-resend-report]');
      if (!b) return;
      const r = state.reports.find((x) => x.id === b.getAttribute('data-resend-report'));
      if (r) sendTelegramWithCopy(state.settings.groups.reportTg, r.text, 'Grup Laporan');
    });

    $('#btn-save-settings').addEventListener('click', collectAndSaveSettings);
    $('#btn-save-settings-top').addEventListener('click', collectAndSaveSettings);
    $('#btn-reset-official-links').addEventListener('click', () => {
      state.settings = defaultSettings(); saveSettings(); refreshAll('Semua link & ID Telegram default dikembalikan.');
    });

    $('#btn-import-odp').addEventListener('click', () => {
      const file = $('#odp-file-input').files[0];
      if (!file) { showToast('Pilih file KML/XML/CSV dulu.'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || '');
        const parsed = [];
        const fname = file.name.toLowerCase();
        if (fname.endsWith('.kml') || fname.endsWith('.xml') || text.includes('<Placemark')) {
          const doc = new DOMParser().parseFromString(text, 'text/xml');
          Array.from(doc.getElementsByTagName('Placemark')).forEach((pm, i) => {
            const c = pm.getElementsByTagName('coordinates')[0];
            if (!c) return;
            const [lng, lat] = (c.textContent || '').trim().split(/\s+/)[0].split(',').map(Number);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
            const name = (pm.getElementsByTagName('name')[0] && pm.getElementsByTagName('name')[0].textContent || `ODP-${i + 1}`).trim();
            const desc = (pm.getElementsByTagName('description')[0] && pm.getElementsByTagName('description')[0].textContent || '').trim();
            let av = null, sto = '', kec = '', kel = '';
            Array.from(pm.getElementsByTagName('Data')).concat(Array.from(pm.getElementsByTagName('SimpleData'))).forEach((el) => {
              const k = (el.getAttribute('name') || '').trim().toUpperCase();
              const vEl = el.getElementsByTagName('value')[0];
              const val = (vEl ? vEl.textContent : el.textContent || '').trim();
              if (k === 'AVAI' || k === 'AV' || k.includes('AVAIL')) { const n = parseFloat(val); if (Number.isFinite(n)) av = Math.round(n); }
              else if (k === 'TELKOM STO' || k === 'STO') { if (val) sto = val.toUpperCase(); }
              else if (k.includes('KECAMATAN')) { if (val) kec = val; }
              else if (k.includes('KELURAHAN')) { if (val) kel = val; }
            });
            if (av === null) av = parseAvFromText(desc);
            if (!sto) sto = inferStoFromName(name);
            parsed.push({ id: `o-${i}`, name, sto, lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)), av, kec, kel });
          });
        } else {
          const lines = text.split(/\r?\n/).filter(Boolean);
          const delim = lines[0].includes(';') ? ';' : ',';
          lines.forEach((line, i) => {
            const cols = line.split(delim).map((x) => x.replace(/^"|"$/g, '').trim());
            const lat = parseFloat(cols[1]), lng = parseFloat(cols[2]);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
            const name = cols[0] || `ODP-${i}`;
            const sto = (cols[3] || inferStoFromName(name)).toUpperCase();
            const avVal = cols[4] !== undefined && cols[4] !== '' ? Math.round(parseFloat(cols[4])) : parseAvFromText(line);
            parsed.push({ id: `o-${i}`, name, sto, lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)), av: Number.isFinite(avVal) ? avVal : null });
          });
        }
        const map = new Map();
        state.odps.forEach((o) => map.set(o.name, o));
        let added = 0;
        parsed.forEach((o) => { if (!map.has(o.name)) added++; map.set(o.name, o); });
        state.odps = Array.from(map.values());
        saveOdps(); renderAturTab(); $('#odp-file-input').value = '';
        showToast(`Import selesai: ${parsed.length} ODP (${added} baru). Klik "Simpan ODP" untuk kirim ke Cloud.`);
      };
      reader.readAsText(file);
    });

    $('#btn-save-odp-cloud').addEventListener('click', () => { saveOdps(); pushOdpsToCloud(true); });
    $('#btn-clear-odp').addEventListener('click', () => {
      if (confirm('Hapus semua ODP dari perangkat & Cloud?')) { state.odps = []; saveOdps(); renderAturTab(); pushOdpsToCloud(true); }
    });

    $('#btn-download-backup').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({ orders: state.orders, odps: state.odps, settings: state.settings, checklist: state.checklist, reports: state.reports, reportDraft: state.reportDraft, briefingDates: state.briefingDates }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `ruang-kerja-18plus-backup-${todayISO()}.json`; a.click(); URL.revokeObjectURL(url);
    });

    $('#restore-file-input').addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const d = JSON.parse(String(r.result || ''));
          pushUndoSnapshot('Restore Backup');
          if (Array.isArray(d.orders)) writeJSON(KEYS.orders, d.orders);
          if (Array.isArray(d.odps)) writeJSON(KEYS.odps, d.odps);
          if (d.settings) writeJSON(KEYS.settings, d.settings);
          if (d.checklist) writeJSON(KEYS.checklist, d.checklist);
          if (Array.isArray(d.reports)) writeJSON(KEYS.reports, d.reports);
          if (d.reportDraft !== undefined) writeJSON(KEYS.reportDraft, d.reportDraft);
          if (Array.isArray(d.briefingDates)) writeJSON(KEYS.briefings, d.briefingDates);
          refreshAll('Backup dipulihkan.', true);
          applyReportDraftToForm();
          pushMainToCloud();
          if (Array.isArray(d.odps) && d.odps.length) pushOdpsToCloud(false);
        } catch (_) { showToast('File JSON tidak valid.'); }
        e.target.value = '';
      };
      r.readAsText(f);
    });

    $('#btn-factory-reset').addEventListener('click', () => {
      if (!confirm('Hapus semua data lokal & Cloud?')) return;
      pushUndoSnapshot('Hapus Semua Data');
      Object.values(KEYS).forEach((k) => { if (k !== KEYS.pinUnlocked && k !== KEYS.theme) localStorage.removeItem(k); });
      refreshAll('Data direset.', true);
      applyReportDraftToForm();
      pushMainToCloud();
      pushOdpsToCloud(false);
    });
  }

  global.RK18_APP = { refreshAll, performUndo };
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(localStorage.getItem(KEYS.theme) || 'auto');
    loadAllStorage();
    bindEvents();
    renderAllViews();
    initLaporanForm();
    checkPinGate();
    initFirebaseSync();
  });
})(window);
