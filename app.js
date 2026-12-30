/**
 * Ruang Kerja 18+ — Logika Utama Aplikasi (app.js) v7.0 FINAL
 * - Firebase Cloud Sync Real-time (Tab <-> HP) + PIN 080696 + Penyimpanan Permanen Lintas Bulan/Tahun.
 * - Tombol Undo (hingga 15 langkah) di header & toast.
 * - Paket otomatis sesuai Wilayah: Banjarnegara/Purbalingga (25 paket) & Wonosobo (21 paket).
 * - Aturan Radar WO per Wilayah:
 *   • Banjarnegara: Full akses (Japri Teknisi, Grup Offline, Grup Tiang, Mas Farid Workfall/Pasif, Mbak Meylin/Eka).
 *   • Purbalingga & Wonosobo: Mode dorong saja (Push TL Wilayah, Mbak Sulis, Mas Ni'am, Mas Zaki + Cek Grup Kolaborasi tanpa salin teks + Cancel Mbak Meylin/Eka).
 * - Nama & Username TL Purbalingga / Wonosobo bisa diedit di Tab Atur (tombol & sapaan "Moban [Nama]" otomatis ikut berubah).
 * - KPI Bulanan 100% + Kirim Rekap Data Langsung ke Martian (@martianeks) tanpa sapaan + Wajib Lokasi TMW/CFD.
 * - CTB dipisah 2 Folder (Banjarnegara ke Rin vs Purbalingga/Wonosobo) — hanya Nomor Internet Lama tanpa nama.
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
    briefings: 'rk18_briefing_dates_v1',
    theme: 'rk18_theme_mode_v1',
    pinUnlocked: 'rk18_pin_unlocked_v1',
    odpVersion: 'rk18_odp_version_v1'
  };

  const OFFICIAL_LINKS = {
    digipos: 'https://play.google.com/store/apps/details?id=com.telkomsel.digipos.dsirevamp.fmc',
    newIndiana: 'https://indiana-web.com/login',
    finpay: 'https://tsel.id/bayartagihanindihome',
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
    bayu: '@bayu050396',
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
    bayu: 'Mas Bayu',
    sulis: 'Mbak Sulis',
    zaki: 'Mas Zaki',
    niam: "Mas Ni'am",
    rin: 'Rin',
    farid: 'Mas Farid',
    meylin: 'Mbak Meylin',
    eka: 'Mbak Eka',
    martian: 'Martian'
  };

  // Format: [namaRapi, speedDasar, monthlyPriceNet, installFee, feeSales, feeDownline]
  const RAW_PACKAGES_BJR_PBG = [
    ["One Dynamic Promo 20 Mbps + 30GB", "20 Mbps", 171950, 99000, 68136, 30000],
    ["Internet 50 Mbps (Booster 75 Mbps)", "50 Mbps", 262800, 55500, 176295, 50000],
    ["Internet 75 Mbps (Booster 200 Mbps)", "75 Mbps", 273900, 55500, 183960, 50000],
    ["Internet 100 Mbps (Booster 300 Mbps)", "100 Mbps", 307200, 55500, 206955, 65000],
    ["Internet 150 Mbps (Booster 500 Mbps)", "150 Mbps", 340500, 55500, 229950, 75000],
    ["Internet 200 Mbps (Booster 500 Mbps)", "200 Mbps", 396000, 55500, 295103, 100000],
    ["Internet 300 Mbps (Booster 500 Mbps)", "300 Mbps", 562500, 55500, 498225, 125000],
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

  // 21 Paket Resmi Area Wonosobo (Brosur 1P + One Dynamic + Promo 171)
  const RAW_PACKAGES_WONOSOBO = [
    ["One Dynamic Promo 20 Mbps + 30GB", "20 Mbps", 171950, 99000, 68136, 30000],
    ["Internet 20 Mbps (EZnet)", "20 Mbps", 207300, 99000, 91214, 30000],
    ["Internet 50 Mbps (Booster 75 Mbps)", "50 Mbps", 273900, 55500, 176295, 50000],
    ["Internet 75 Mbps (Booster 150 Mbps)", "75 Mbps", 285000, 55500, 183960, 50000],
    ["Internet 100 Mbps (Booster 200 Mbps)", "100 Mbps", 318300, 55500, 206955, 65000],
    ["Internet 150 Mbps (Booster 300 Mbps)", "150 Mbps", 351600, 55500, 229950, 75000],
    ["Internet 200 Mbps (Booster 500 Mbps)", "200 Mbps", 396000, 55500, 295103, 100000],
    ["Internet 300 Mbps (Booster 500 Mbps)", "300 Mbps", 562500, 55500, 498225, 125000],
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
    bjrPbg: mapPackages(RAW_PACKAGES_BJR_PBG),
    wonosobo: mapPackages(RAW_PACKAGES_WONOSOBO)
  };

  function getPackagesForArea(area) {
    return area === 'Wonosobo' ? PACKAGES_BY_AREA.wonosobo : PACKAGES_BY_AREA.bjrPbg;
  }

  const DAILY_CHECKLIST_ITEMS = [
    { id: 'zoom', label: 'Briefing & Absen Zoom' },
    { id: 'status_wa', label: 'Update Status WA' },
    { id: 'google_bisnis', label: 'Update Google Bisnis' },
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

  function calcMonthsSince(isoDate) {
    if (!isoDate) return 0;
    const p = isoDate.split('-').map(Number);
    if (p.length !== 3) return 0;
    const now = new Date();
    let m = (now.getFullYear() - p[0]) * 12 + (now.getMonth() - (p[1] - 1));
    if (now.getDate() < p[2]) m -= 1;
    return Math.max(0, m);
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

  /* ===== SISTEM UNDO ===== */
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

  /* ===== MODE SIANG / MALAM / OTOMATIS ===== */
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

  /* ===== PIN KEAMANAN ===== */
  function getActivePin() { return (state.settings && state.settings.pin && String(state.settings.pin).trim()) || DEFAULT_PIN; }
  function checkPinGate() {
    const unlocked = localStorage.getItem(KEYS.pinUnlocked) === 'yes';
    $('#pin-overlay').classList.toggle('hidden', unlocked);
    if (!unlocked) {
      $('#pin-input').value = ''; $('#pin-error').textContent = '';
      setTimeout(() => { if ($('#pin-input')) $('#pin-input').focus(); }, 100);
    }
  }

  /* ===== FIREBASE CLOUD SYNC ===== */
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
        reports: state.reports, briefingDates: state.briefingDates,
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
        if (Array.isArray(data.briefingDates)) writeJSON(KEYS.briefings, data.briefingDates);
        loadAllStorage(); renderAllViews();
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

    const today = todayISO();
    const chk = readJSON(KEYS.checklist, null);
    state.checklist = (!chk || chk.date !== today) ? { date: today, items: {} } : chk;
    state.reports = readJSON(KEYS.reports, []);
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

  /* ===== HELPER STATUS KENDALA, WILAYAH & CTB ===== */
  function isPastMonthMentok(o) {
    if (o.stage !== 'kendala' || o.kendalaType !== 'Mentok') return false;
    const refDate = o.mentokDate || o.orderDate || '';
    return refDate && !refDate.startsWith(currentYM());
  }

  function isActiveKendalaForZoom(o) {
    if (o.stage !== 'kendala') return false;
    if (o.kendalaDone) return false;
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

  /* ===== HITUNGAN KPI BULANAN (100% BOBOT) & REKAP MARTIAN ===== */
  function calculateMonthlyKPI(ym) {
    const briefingCount = (state.briefingDates || []).filter((d) => String(d).startsWith(ym)).length;
    const monthReports = (state.reports || []).filter((r) => (r.date || '').startsWith(ym));
    const djpOdp = monthReports.reduce((s, r) => s + (Number(r.djpOdp) || 0), 0);
    const prospekHp = monthReports.reduce((s, r) => s + (Number(r.prospekHomepass != null ? r.prospekHomepass : r.prospek) || 0), 0);
    const tmwReports = monthReports.filter((r) => Boolean(r.isTmwCfd));
    const tmwCfd = tmwReports.length;
    const tmwLocations = tmwReports.map((r) => ({ date: r.date, location: r.tmwLocation || '-' }));

    // RE sesuai bulan input (termasuk Cancel AO!)
    const reCount = state.orders.filter((o) =>
      o.stage !== 'prospek' && o.stage !== 'siap_digipos' && (o.orderDate || '').startsWith(ym)
    ).length;

    // PS & Sales Fee sesuai bulan psDate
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
      { label: 'PS (Pasang Selesai)', weight: 30, actual: psCount, target: 25, unit: ' PS' },
      { label: 'Aktivitas TMW / CFD', weight: 10, actual: tmwCfd, target: 2, unit: 'x' },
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

  // Format langsung data murni untuk Martian (tanpa sapaan)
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
      if (it.label === 'Aktivitas TMW / CFD' && kpi.tmwLocations.length) {
        kpi.tmwLocations.forEach((loc) => lines.push(`   - ${formatDateID(loc.date)}: ${loc.location}`));
      }
    });
    return lines.join('\n');
  }

  /* ===== MAPS PARSER & ODP (OSRM FOOT <= 250M) ===== */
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
          odp: c.odp, distance: Math.round(c.straight * 1.25), isRoadExact: false, within250: false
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
      return { odp: c.odp, distance: dist, isRoadExact: rd !== null, within250: dist <= limit };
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

  async function reverseGeocodeArea(lat, lng) {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`, { headers: { Accept: 'application/json' } });
      if (!res.ok) return '';
      const a = (await res.json()).address || {};
      return [a.village || a.hamlet || a.suburb, a.district || a.city_district, a.county || a.city].filter(Boolean).join(', ');
    } catch (_) { return ''; }
  }

  /* ===== HEADER & BERANDA ===== */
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

  /* ===== ZOOM PAGI ===== */
  function buildZoomScript() {
    const bv = state.orders.filter((o) => o.stage === 'belum_visit');
    const kd = state.orders.filter(isActiveKendalaForZoom);
    const lines = [`BRIEFING ZOOM PAGI — ${formatLongToday()}`, `Belum Visit: ${bv.length} | Kendala Aktif: ${kd.length}`, ''];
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
      { key: 'teguh', role: 'TL BJR' },
      { key: 'abbas', role: 'TL PBG' },
      { key: 'bayu', role: 'TL WSB' },
      { key: 'sulis', role: 'TL Sales' },
      { key: 'zaki', role: 'Zoom' },
      { key: 'niam', role: 'Zoom' }
    ];
    $('#zoom-quick-contacts').innerHTML = zoomContacts.map((c) => `
      <button type="button" class="btn btn-sm btn-tg" data-tg-zoom="${c.key}">✈️ ${escHtml(getContactName(c.key))} (${escHtml(c.role)})</button>
    `).join('');
  }

  /* ===== ORDER (PROSPEK & TAMBAH INPUTAN) ===== */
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
          <div><h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3><div class="text-muted">Tgl Input: <strong>${formatDateID(o.orderDate)}</strong> • ${escHtml(o.orderType || 'PSB')} • ${escHtml(o.area)}</div></div>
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
          <button type="button" class="btn btn-xs btn-primary" data-act="open-digipos">↗ Buka Digipos</button>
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

  /* ===== FORMAT PESAN RADAR WO & WA ===== */
  function buildTeknisiMessage(o) {
    const type = (o.orderType || 'PSB').toUpperCase();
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
      `Sharelok: ${mapsUrl}`
    );
    if (o.kendalaType === 'Tanam Tiang' && o.tiangPlanted) {
      lines.push('Keterangan: Tiang sudah ditanam, mohon bantu lanjut pemasangan PSB.');
    }
    return lines.join('\n');
  }

  function buildGrupOfflineMessage(o) {
    const age = calcDaysDiff(o.orderDate);
    const mapsUrl = o.mapsLink || (o.lat && o.lng ? `https://maps.google.com/?q=${o.lat},${o.lng}` : '-');
    const ket = (o.kendalaType === 'Tanam Tiang' && o.tiangPlanted)
      ? 'Tiang sudah ditanam, mohon bantu FU lanjut PSB.'
      : (o.kendalaNote || 'Belum visit teknisi, mohon dibantu percepatan.');
    return [
      `Mohon bantu kawal WO [H+${age}]:`,
      `AOI: ${o.aoi || '-'}`,
      `Nama: ${o.nama}`,
      `No. HP: ${o.hp || '-'}`,
      `Alamat: ${o.alamat || '-'}`,
      `ODP: ${o.odp || '-'} (${o.odpDistance ? o.odpDistance + ' m' : '-'})`,
      `Paket: ${o.paket || '-'}`,
      `Sharelok: ${mapsUrl}`,
      `Keterangan: ${ket}`
    ].join('\n');
  }

  function buildPushRegionalMessage(o, targetKey) {
    const targetName = getContactName(targetKey);
    const age = calcDaysDiff(o.orderDate);
    const lines = [
      `Moban ${targetName}, mohon bantu push/kawal WO area ${o.area} [H+${age}]:`,
      `AOI: ${o.aoi || '-'}`,
      `Nama: ${o.nama}`,
      `No. HP: ${o.hp || '-'}`,
      `Alamat: ${o.alamat || '-'}`,
      `ODP: ${o.odp || '-'}`,
      `Paket: ${o.paket || '-'}`
    ];
    if (o.stage === 'kendala' && o.kendalaType) {
      lines.push(`Kendala: ${o.kendalaType}${o.kendalaType === 'Tanam Tiang' ? ` (${o.tiangCount || 1} tiang, Izin: ${o.izinStatus || 'Belum Clear'})` : ''}`);
      if (o.kendalaNote) lines.push(`Catatan: ${o.kendalaNote}`);
    } else {
      lines.push('Keterangan: Mohon dibantu dorong agar segera divisit teknisi. Terima kasih.');
    }
    return lines.join('\n');
  }

  function buildLaporanInputMessage(list) {
    const lines = [`LAPORAN INPUT — ${formatLongToday()}`, ''];
    list.forEach((o, i) => {
      lines.push(
        `${i + 1}. ${o.nama} (${o.area})`,
        `   No. HP: ${o.hp || '-'} | AOI: ${o.aoi || '-'}`,
        `   Paket: ${o.paket || '-'} | ODP: ${o.odp || '-'}`,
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

  function renderPushButtonsForOutsideBjr(o) {
    const tlKey = o.area === 'Wonosobo' ? 'bayu' : 'abbas';
    const tlName = getContactName(tlKey);
    return `
      <button type="button" class="btn btn-xs btn-tg" data-act="push-wo" data-target="${tlKey}" data-id="${o.id}">✈️ Push ${escHtml(tlName)}</button>
      <button type="button" class="btn btn-xs btn-soft-blue" data-act="push-wo" data-target="sulis" data-id="${o.id}">✈️ Mbak Sulis</button>
      <button type="button" class="btn btn-xs btn-soft-blue" data-act="push-wo" data-target="niam" data-id="${o.id}">✈️ Mas Ni'am</button>
      <button type="button" class="btn btn-xs btn-soft-blue" data-act="push-wo" data-target="zaki" data-id="${o.id}">✈️ Mas Zaki</button>
    `;
  }

  function renderRadarTab() {
    const radarContacts = [
      { key: 'farid', role: 'TL Teknis BJR', cls: 'btn-navy' },
      { key: 'teguh', role: 'TL BJR', cls: 'btn-soft-blue' },
      { key: 'abbas', role: 'TL PBG', cls: 'btn-soft-blue' },
      { key: 'bayu', role: 'TL WSB', cls: 'btn-soft-blue' },
      { key: 'sulis', role: 'TL Sales', cls: 'btn-soft-blue' },
      { key: 'niam', role: 'Push', cls: 'btn-soft-blue' },
      { key: 'zaki', role: 'Push', cls: 'btn-soft-blue' }
    ];
    $('#radar-kendala-contacts').innerHTML = radarContacts.map((c) => `
      <button type="button" class="btn btn-xs ${c.cls}" data-tg-radar="${c.key}">✈️ ${escHtml(getContactName(c.key))} (${escHtml(c.role)})</button>
    `).join('');

    $('#radar-cancel-contacts').innerHTML = ['meylin', 'eka'].map((k) => `
      <button type="button" class="btn btn-xs btn-danger" data-tg-cancel="${k}">✈️ ${escHtml(getContactName(k))} (Cancel AO)</button>
    `).join('');

    const q = ($('#radar-search').value || '').toLowerCase().trim();
    const area = $('#radar-filter-area').value;
    const kType = $('#radar-filter-kendala').value;
    const match = (o) => (!area || o.area === area) && (!q || `${o.nama} ${o.aoi} ${o.alamat} ${o.odp} ${o.kendalaType}`.toLowerCase().includes(q));

    const bvAll = state.orders.filter((o) => o.stage === 'belum_visit');
    const kdAll = state.orders.filter((o) => o.stage === 'kendala' && !isPastMonthMentok(o));
    const cnAll = state.orders.filter((o) => o.stage === 'cancel_ao');

    $('#count-belum-visit').textContent = bvAll.length;
    $('#count-kendala').textContent = kdAll.filter((o) => !o.kendalaDone && o.kendalaType !== 'Mentok').length;
    $('#count-cancel').textContent = cnAll.filter((o) => !o.cancelDone).length;

    const bvList = bvAll.filter(match).sort((a, b) => calcDaysDiff(b.orderDate) - calcDaysDiff(a.orderDate));
    $('#list-belum-visit').innerHTML = bvList.length ? bvList.map((o) => {
      const age = calcDaysDiff(o.orderDate);
      const isBjr = isBanjarnegaraOrder(o);
      return `
        <article class="order-card ${age >= 3 ? 'urgent' : (age >= 1 ? 'warn' : 'info')}">
          <div class="order-top">
            <div><h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3><div class="text-muted">Input: <strong>${formatDateID(o.orderDate)}</strong> • AOI: <strong>${escHtml(o.aoi || '-')}</strong> • ${escHtml(o.area)} ${!isBjr ? '<span class="badge badge-purple">Push Only</span>' : ''}</div></div>
            <span class="badge ${age >= 3 ? 'badge-red' : 'badge-amber'}">H+${age}</span>
          </div>
          <div class="order-meta">
            <div>📦 ${escHtml(o.paket || '-')}</div>
            ${o.hp ? `<div>📞 ${escHtml(o.hp)}</div>` : ''}
            <div>📍 ${escHtml(o.alamat || '-')}</div>
            <div>🛰️ ${escHtml(o.odp || '-')} ${o.odpDistance ? `(${o.odpDistance} m)` : ''}</div>
          </div>
          <div class="order-actions">
            ${isBjr ? `
              <button type="button" class="btn btn-xs btn-tg" data-act="kawal-offline" data-id="${o.id}">✈️ Grup Offline</button>
              <button type="button" class="btn btn-xs btn-navy" data-act="japri-teknisi-tg" data-id="${o.id}">✈️ Japri Teknisi</button>
            ` : renderPushButtonsForOutsideBjr(o)}
            <button type="button" class="btn btn-xs btn-soft-green" data-act="mark-ps" data-id="${o.id}">✅ Sudah PS</button>
            <button type="button" class="btn btn-xs btn-danger" data-act="to-kendala" data-id="${o.id}">⚠️ Tandai Kendala</button>
            <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
          </div>
        </article>
      `;
    }).join('') : '<div class="empty-state">Tidak ada WO Belum Visit.</div>';

    const kdList = kdAll.filter((o) => match(o) && (!kType || o.kendalaType === kType));
    $('#list-kendala').innerHTML = kdList.length ? kdList.map((o) => {
      const isBjr = isBanjarnegaraOrder(o);
      const isMentok = o.kendalaType === 'Mentok';
      const isDone = Boolean(o.kendalaDone);
      const isPlanted = o.kendalaType === 'Tanam Tiang' && Boolean(o.tiangPlanted);
      const isIzinType = o.kendalaType === 'Tanam Tiang' || o.kendalaType === 'P2P';
      const cardClass = isDone || isMentok ? 'muted-card' : (isPlanted ? 'ok' : 'urgent');
      return `
        <article class="order-card ${cardClass}">
          <div class="order-top">
            <div><h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3><div class="text-muted">AOI: <strong>${escHtml(o.aoi || '-')}</strong> • ${escHtml(o.area)} ${!isBjr ? '<span class="badge badge-purple">Push Only</span>' : ''}</div></div>
            <div style="display:flex; gap:4px; flex-wrap:wrap; justify-content:flex-end;">
              <span class="badge ${isMentok ? '' : 'badge-red'}">${escHtml(o.kendalaType || 'Kendala')}</span>
              ${isDone ? '<span class="badge badge-green">✓ Done</span>' : ''}
              ${isMentok ? '<span class="badge">Tidak Didorong</span>' : ''}
              ${isPlanted ? '<span class="badge badge-green">FU Tiang Ditanam → Lanjut PSB</span>' : ''}
            </div>
          </div>
          <div class="order-meta">
            ${o.hp ? `<div>📞 ${escHtml(o.hp)}</div>` : ''}
            <div>📍 ${escHtml(o.alamat || '-')}</div>
            <div>🛰️ ${escHtml(o.odp || '-')} ${o.odpDistance ? `(${o.odpDistance} m)` : ''}</div>
            ${o.kendalaType === 'Tanam Tiang' ? `<div>🗼 Butuh Tiang: <strong>${o.tiangCount || 1}</strong></div>` : ''}
            ${isIzinType ? `<div>📋 Status Izin: <strong>${escHtml(o.izinStatus || 'Belum Clear')}</strong></div>` : ''}
            ${o.kendalaNote ? `<div class="order-note">${escHtml(o.kendalaNote)}</div>` : ''}
          </div>
          <div class="order-actions">
            ${isMentok ? `<button type="button" class="btn btn-xs btn-wa" data-act="wa-mentok" data-id="${o.id}">💬 WA Info Mentok</button>` : ''}
            ${!isMentok && isBjr ? `
              <button type="button" class="btn btn-xs btn-navy" data-act="japri-teknisi-tg" data-id="${o.id}">✈️ Japri Teknisi</button>
              <button type="button" class="btn btn-xs btn-tg" data-act="kawal-offline" data-id="${o.id}">✈️ Grup Offline</button>
              ${o.kendalaType === 'Tanam Tiang' && !isPlanted ? `<button type="button" class="btn btn-xs btn-amber" data-act="tg-tiang" data-id="${o.id}">🗼 Grup Tiang</button>` : ''}
              ${o.kendalaType === 'ODP Butuh Pasif' && !isDone ? `<button type="button" class="btn btn-xs btn-soft-purple" data-act="tg-pasif-farid" data-id="${o.id}">✈️ Pasif Mas Farid</button>` : ''}
            ` : ''}
            ${!isMentok && !isBjr ? `
              ${renderPushButtonsForOutsideBjr(o)}
              ${o.kendalaType === 'Tanam Tiang' ? `<button type="button" class="btn btn-xs btn-soft-purple" data-act="cek-kolaborasi" data-id="${o.id}">👀 Cek Grup Kolaborasi</button>` : ''}
            ` : ''}
            ${o.kendalaType === 'Tanam Tiang' ? `<button type="button" class="btn btn-xs btn-soft-blue" data-act="toggle-tiang-planted" data-id="${o.id}">${isPlanted ? '↩ Belum Ditanam' : '🗼 Sudah Ditanam'}</button>` : ''}
            <button type="button" class="btn btn-xs ${isDone ? '' : 'btn-soft-green'}" data-act="toggle-kendala-done" data-id="${o.id}">${isDone ? '↩ Batal Done' : '☑️ Done'}</button>
            ${!isMentok ? `<button type="button" class="btn btn-xs btn-soft-green" data-act="mark-ps" data-id="${o.id}">✅ Sudah PS</button>` : ''}
            ${!isMentok ? `<button type="button" class="btn btn-xs btn-danger" data-act="to-cancel" data-id="${o.id}">🚫 Cancel AO</button>` : ''}
            <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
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
            <div><h3 class="order-name">${escHtml(o.nama)}</h3><div class="text-muted">Input: ${formatDateID(o.orderDate)} • AOI: <strong>${escHtml(o.aoi || '-')}</strong> • ${escHtml(o.area)}</div></div>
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

  /* ===== KAWAL: SUDAH PS, BILL 1-2, KPI & GAJI, CTB (2 FOLDER) ===== */
  function renderKawalTab() {
    const psAll = state.orders.filter((o) => o.stage === 'ps').sort((a, b) => (b.psDate || b.orderDate || '').localeCompare(a.psDate || a.orderDate || ''));
    const ctbAll = state.orders.filter((o) => o.isCtb || (o.orderType === 'CULOK' && o.oldInternetId));

    // 1. Folder Sudah PS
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
          <button type="button" class="btn btn-xs btn-soft-blue" data-act="wa-ps-thanks" data-id="${o.id}">⭐ 2. WA Terima Kasih &amp; Ulasan</button>
          <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
        </div>
      </article>
    `).join('') : '<div class="empty-state">Belum ada data di folder Sudah PS.</div>';

    // 2. Kawal Bill 1-2
    const area = $('#bill-filter-area').value;
    const bill12 = psAll.filter((o) => calcMonthsSince(o.psDate || o.orderDate) < 2);
    $('#bill-count-rawan').textContent = bill12.length;
    $('#bill-count-ps').textContent = psAll.length;
    $('#count-ps-all').textContent = bill12.length;
    $('#count-ctb-all').textContent = ctbAll.filter((o) => o.ctbStatus !== 'Sudah Dikirim').length;

    const shown = bill12.filter((o) => !area || o.area === area);
    $('#list-kawal-bill').innerHTML = shown.length ? shown.map((o) => {
      const b = calcMonthsSince(o.psDate || o.orderDate) + 1;
      return `
        <article class="order-card urgent">
          <div class="order-top">
            <div><h3 class="order-name">${escHtml(o.nama)}</h3><div class="text-muted">PS: ${formatDateID(o.psDate || o.orderDate)} • ${escHtml(o.area)}</div></div>
            <span class="badge badge-red">Bill ${b}</span>
          </div>
          <div class="order-meta"><div>📦 ${escHtml(o.paket || '-')} (${formatRupiah(o.harga)}/bln)</div></div>
          <div class="order-actions">
            <button type="button" class="btn btn-xs btn-wa" data-act="remind-bill" data-id="${o.id}">💬 Ingatkan Bayar WA</button>
            <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
          </div>
        </article>
      `;
    }).join('') : '<div class="empty-state">Tidak ada data Bill 1–2.</div>';

    // 3. KPI Bulanan, Gaji & Downline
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
      tmwBox.innerHTML = `<strong>🎪 Lokasi TMW / CFD Bulan ${escHtml(formatYMName(sel))}:</strong><br/>` +
        kpi.tmwLocations.map((l, i) => `${i + 1}. ${formatDateID(l.date)} — <strong>${escHtml(l.location)}</strong>`).join('<br/>');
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
        <div class="order-top"><div><h3 class="order-name">${escHtml(o.nama)}</h3><div class="text-muted">Downline: ${escHtml(o.downlineName || '-')}</div></div><span class="badge ${o.downlinePaid ? 'badge-green' : 'badge-amber'}">${o.downlinePaid ? 'Sudah Dibayar' : 'Belum Dibayar'}</span></div>
        <div class="order-meta"><div>💰 Fee Downline: <strong>${formatRupiah(o.commissionDownline)}</strong></div></div>
        <div class="order-actions"><button type="button" class="btn btn-xs btn-soft-green" data-act="toggle-dl-paid" data-id="${o.id}">${o.downlinePaid ? '↩ Belum Dibayar' : '✅ Sudah Dibayar'}</button></div>
      </article>
    `).join('') : '<div class="empty-state">Belum ada order downline.</div>';

    // 4. CTB — DIPISAH 2 FOLDER (BANJARNEGARA vs PURBALINGGA & WONOSOBO) — HANYA NO. INTERNET LAMA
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

  /* ===== LAPORAN SORE ===== */
  function addDynamicRow(containerId, p1, p2, v1, v2, isPrice) {
    const wrap = $(containerId);
    const row = document.createElement('div');
    row.className = 'dyn-row';
    row.innerHTML = isPrice
      ? `<input type="text" class="comp-name" placeholder="${escHtml(p1)}" value="${escHtml(v1 || '')}" />
         <input type="text" class="comp-price" placeholder="${escHtml(p2)}" value="${escHtml(v2 || '')}" style="max-width:170px;" />
         <button type="button" class="btn btn-xs btn-danger">&times;</button>`
      : `<input type="text" placeholder="${escHtml(p1)}" value="${escHtml(v1 || '')}" />
         <button type="button" class="btn btn-xs btn-danger">&times;</button>`;
    row.querySelectorAll('input').forEach((inp) => inp.addEventListener('input', updateLaporanPreview));
    row.querySelector('button').addEventListener('click', () => { row.remove(); if (!wrap.children.length) addDynamicRow(containerId, p1, p2, '', '', isPrice); updateLaporanPreview(); });
    wrap.appendChild(row);
  }

  function initLaporanForm() {
    if (!$('#lap-tanggal').value) $('#lap-tanggal').value = todayISO();
    if (!$('#lap-wilayah-list').children.length) addDynamicRow('#lap-wilayah-list', 'Wilayah (otomatis terisi dari GPS/Maps)', '', '', '', false);
    if (!$('#lap-kompetitor-list').children.length) addDynamicRow('#lap-kompetitor-list', 'Nama Kompetitor (misal: Biznet)', 'Harga / bulan (misal: 185rb)', '', '', true);
    $('#wrap-tmw-lokasi').classList.toggle('hidden', !$('#lap-tmw-cfd').checked);
    updateLaporanPreview();
    renderLaporanHistory();
  }

  function updateLaporanPreview() {
    const tgl = formatDateID($('#lap-tanggal').value || todayISO());
    const keg = ($('#lap-kegiatan').value || '').trim();
    const djpOdp = Number($('#lap-djp-odp').value) || 0;
    const prospekHp = Number($('#lap-prospek').value) || 0;
    const brosur = Number($('#lap-brosur').value) || 0;
    const dealOt = Number($('#lap-deal-ot').value) || 0;
    const dealLuar = Number($('#lap-deal-luar').value) || 0;
    const isTmw = $('#lap-tmw-cfd').checked;
    const tmwLoc = ($('#lap-tmw-lokasi').value || '').trim();
    const totalDeal = dealOt + dealLuar;
    const lokasi = extractCleanMapsLink($('#lap-lokasi').value || '');
    const catatan = ($('#lap-catatan').value || '').trim();
    const wilayahs = $$('#lap-wilayah-list input').map((i) => i.value.trim()).filter(Boolean);

    const comps = $$('#lap-kompetitor-list .dyn-row').map((row) => {
      const n = (row.querySelector('.comp-name') && row.querySelector('.comp-name').value || '').trim();
      const p = (row.querySelector('.comp-price') && row.querySelector('.comp-price').value || '').trim();
      if (!n && !p) return '';
      return p ? `${n || 'Kompetitor'}: ${p}/bulan` : n;
    }).filter(Boolean);

    const lines = [`LAPORAN KEGIATAN & DEAL`, `Tanggal: ${tgl}`];
    if (keg) lines.push(`Kegiatan: ${keg}`);
    if (isTmw) lines.push(`Aktivitas Khusus: TMW / CFD${tmwLoc ? ` — Lokasi: ${tmwLoc}` : ''}`);
    lines.push(
      '',
      `DJP ODP: ${djpOdp} | Prospek Homepass: ${prospekHp} | Brosur: ${brosur}`,
      `Deal OT / D2D: ${dealOt} | Deal di luar OT / D2D: ${dealLuar} (Total Deal: ${totalDeal})`
    );
    if (wilayahs.length) lines.push('', 'Wilayah Kunjungan:', ...wilayahs.map((w, i) => `${i + 1}. ${w}`));
    if (comps.length) lines.push('', 'Info Kompetitor:', ...comps.map((c, i) => `${i + 1}. ${c}`));
    if (lokasi) lines.push('', `Lokasi: ${lokasi}`);
    if (catatan) lines.push('', `Catatan: ${catatan}`);
    $('#lap-preview').value = lines.join('\n');
  }

  function renderLaporanHistory() {
    const el = $('#lap-history-list');
    if (!state.reports.length) { el.innerHTML = '<div class="text-muted">Belum ada riwayat.</div>'; return; }
    el.innerHTML = state.reports.slice(0, 8).map((r) => `
      <div class="order-note" style="margin-bottom:6px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <div><strong>${formatDateID(r.date)}</strong> • DJP ${r.djpOdp || 0} | Homepass ${r.prospekHomepass != null ? r.prospekHomepass : (r.prospek || 0)} | Deal ${r.deal || 0}${r.isTmwCfd ? ` • <span class="badge badge-purple">TMW/CFD: ${escHtml(r.tmwLocation || '-')}</span>` : ''}</div>
        <button type="button" class="btn btn-xs btn-tg" data-resend-report="${r.id}">✈️ Kirim</button>
      </div>
    `).join('');
  }

  /* ===== ATUR & MODAL ===== */
  function renderAturTab() {
    const s = state.settings;
    $('#set-pin-code').value = getActivePin();
    $('#set-link-digipos').value = s.links.digipos || '';
    $('#set-link-newIndiana').value = s.links.newIndiana || '';
    $('#set-link-finpay').value = s.links.finpay || '';
    $('#set-link-zoomPagi').value = s.links.zoomPagi || '';
    $('#set-link-absenZoom').value = s.links.absenZoom || '';
    $('#set-report-tg').value = s.groups.reportTg || '';
    $('#set-laporan-input-tg').value = s.groups.laporanInputTg || '';
    $('#set-group-offline').value = s.groups.offline || '';
    $('#set-group-tiang').value = s.groups.tanamTiang || '';
    $('#set-group-kolaborasi').value = s.groups.kolaborasi || '';
    $('#c-abbas-name').value = getContactName('abbas');
    $('#c-bayu-name').value = getContactName('bayu');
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
    s.groups.reportTg = $('#set-report-tg').value.trim();
    s.groups.laporanInputTg = $('#set-laporan-input-tg').value.trim();
    s.groups.offline = $('#set-group-offline').value.trim();
    s.groups.tanamTiang = $('#set-group-tiang').value.trim();
    s.groups.kolaborasi = $('#set-group-kolaborasi').value.trim();
    s.contactNames = s.contactNames || Object.assign({}, DEFAULT_CONTACT_NAMES);
    s.contactNames.abbas = $('#c-abbas-name').value.trim() || DEFAULT_CONTACT_NAMES.abbas;
    s.contactNames.bayu = $('#c-bayu-name').value.trim() || DEFAULT_CONTACT_NAMES.bayu;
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
    if (badge) badge.textContent = area === 'Wonosobo' ? `Area Wonosobo (${list.length} Paket)` : `Area BJR & PBG (${list.length} Paket)`;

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
      const roadLabel = item.isRoadExact ? 'jalur jalan/gang' : 'estimasi jalan';
      const locInfo = [o.kel, o.kec].filter(Boolean).join(', ');
      return `
        <button type="button" class="odp-detected-item ${isSel ? 'selected' : ''} ${isFull ? 'full' : ''}" data-pick-odp="${idx}">
          <div class="odp-detected-left">
            <span class="odp-detected-name">${escHtml(o.name)} ${isSel ? '✓' : ''}</span>
            <span class="odp-detected-meta">STO ${escHtml(o.sto || '-')} • ${item.distance} m (${roadLabel})${locInfo ? ' • ' + escHtml(locInfo) : ''}</span>
          </div>
          <div class="odp-detected-badges">
            <span class="badge ${item.within250 ? 'badge-blue' : 'badge-amber'}">${item.distance} m</span>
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
    $('#f-kendalaDone').checked = Boolean(o.kendalaDone);
    $('#f-psDate').value = o.psDate || '';
    $('#f-kendalaNote').value = o.kendalaNote || '';
    $('#f-cancelReason').value = o.cancelReason || '';
    $('#f-workfallDone').checked = Boolean(o.workfallDone);
    $('#f-cancelDone').checked = Boolean(o.cancelDone);
    $('#f-isDownline').checked = Boolean(o.isDownline);
    $('#f-downlineName').value = o.downlineName || '';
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

    $('#box-radar-fields').classList.toggle('hidden', !isRadarOrPs);
    $('#wrap-kendala-only').classList.toggle('hidden', st !== 'kendala');
    $('#wrap-cancel-only').classList.toggle('hidden', st !== 'cancel_ao');
    $('#wrap-ps-date').classList.toggle('hidden', st !== 'ps');
    updateKendalaModalVisibility();

    $('#wrap-old-internet-id').classList.toggle('hidden', $('#f-orderType').value !== 'CULOK');
    $('#f-dist-warning').classList.add('hidden');
    $('#f-maps-status').textContent = o.odp
      ? `ODP tersimpan: ${o.odp}${o.odpDistance ? ` (${o.odpDistance} m)` : ''}`
      : 'Menghitung jarak menyusuri jalan/gang (maks. 250 m) & menampilkan semua ODP + AVAI.';

    const qa = $('#modal-quick-actions');
    if (st === 'prospek') qa.innerHTML = `<button type="button" class="btn btn-sm btn-wa" id="m-wa-prospek">💬 Follow Up WA</button>`;
    else if (st === 'siap_digipos') qa.innerHTML = `<button type="button" class="btn btn-sm btn-navy" id="m-open-digipos">↗ Digipos</button><button type="button" class="btn btn-sm btn-wa" id="m-wa-pelanggan">💬 WA Pelanggan</button>`;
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
      if (dlp) { $('#f-isDownline').checked = true; $('#f-commissionDownline').value = dlp.getAttribute('data-dl-preset'); }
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
      if (global.RK18_DEMO) { pushUndoSnapshot('Muat Data Demo'); global.RK18_DEMO.loadDemoData(); loadAllStorage(); scheduleCloudPush(); }
    }));
    ['#btn-clear-demo', '#btn-clear-demo-atur'].forEach((s) => $(s) && $(s).addEventListener('click', () => {
      if (global.RK18_DEMO) { pushUndoSnapshot('Hapus Data Demo'); global.RK18_DEMO.clearDemoData(); loadAllStorage(); scheduleCloudPush(); }
    }));

    $('#btn-quick-prospek').addEventListener('click', () => openOrderModal(null, 'prospek'));
    $('#btn-add-prospek').addEventListener('click', () => openOrderModal(null, 'prospek'));
    $('#btn-quick-inputan').addEventListener('click', () => openOrderModal(null, 'siap_digipos'));
    $('#btn-add-inputan').addEventListener('click', () => openOrderModal(null, 'siap_digipos'));
    $('#btn-add-wo-radar').addEventListener('click', () => openOrderModal(null, 'belum_visit'));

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

    // Kirim Rekap KPI langsung ke Martian (tanpa sapaan)
    $('#btn-send-kpi-martian').addEventListener('click', () => {
      const ym = $('#gaji-month-picker').value || currentYM();
      sendTelegramWithCopy(state.settings.contacts.martian, buildMartianKpiMessage(ym), 'Martian');
    });

    $('#btn-radar-grup-offline').addEventListener('click', () => {
      const bvBjr = state.orders.filter((o) => o.stage === 'belum_visit' && isBanjarnegaraOrder(o));
      const txt = bvBjr.length ? bvBjr.map((o) => buildGrupOfflineMessage(o)).join('\n\n---\n\n') : 'Mohon bantu kawal WO Banjarnegara aktif.';
      sendTelegramWithCopy(state.settings.groups.offline, txt, 'Grup Offline');
    });
    $('#btn-radar-laporan-input').addEventListener('click', () => {
      const bv = state.orders.filter((o) => o.stage === 'belum_visit');
      const txt = bv.length ? buildLaporanInputMessage(bv) : 'Laporan Input';
      sendTelegramWithCopy(state.settings.groups.laporanInputTg, txt, 'Laporan Input');
    });
    $('#btn-radar-grup-tiang').addEventListener('click', () => {
      const tiang = state.orders.filter((o) => o.stage === 'kendala' && isBanjarnegaraOrder(o) && o.kendalaType === 'Tanam Tiang' && !o.tiangPlanted && !o.kendalaDone);
      const txt = tiang.length ? tiang.map((o) => buildTanamTiangMessage(o)).join('\n\n---\n\n') : 'Mohon izin follow up tanam tiang Banjarnegara.';
      sendTelegramWithCopy(state.settings.groups.tanamTiang, txt, 'Grup Tanam Tiang');
    });
    // Khusus Cek Grup Kolaborasi (TANPA salin pesan laporan!)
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

    // Tombol CTB 2 Folder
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

    // Delegasi aksi kartu
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.getAttribute('data-act');
      const o = state.orders.find((x) => x.id === btn.getAttribute('data-id'));
      if (act === 'open-digipos') { window.open(state.settings.links.digipos || OFFICIAL_LINKS.digipos, '_blank', 'noopener'); return; }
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
      else if (act === 'push-wo') {
        const tk = btn.getAttribute('data-target');
        sendTelegramWithCopy(state.settings.contacts[tk], buildPushRegionalMessage(o, tk), getContactName(tk));
      }
      else if (act === 'cek-kolaborasi') {
        openTelegramLinkOnly(state.settings.groups.kolaborasi, 'Link Grup Kolaborasi belum diisi di Tab Atur.');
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
        o.stage = 'belum_visit'; saveOrders(); refreshAll('Masuk Radar WO (+1 RE).', true);
      }
      else if (act === 'to-kendala') {
        pushUndoSnapshot(`Tandai Kendala (${o.nama})`);
        o.stage = 'kendala'; saveOrders(); refreshAll('Ditandai Kendala.', true); openOrderModal(o);
      }
      else if (act === 'toggle-kendala-done') {
        pushUndoSnapshot(`Kendala Done (${o.nama})`);
        o.kendalaDone = !o.kendalaDone; saveOrders();
        refreshAll(o.kendalaDone ? 'Kendala Done (keluar dari Zoom Pagi).' : 'Kendala aktif kembali.', true);
      }
      else if (act === 'toggle-tiang-planted') {
        pushUndoSnapshot(`Tiang Ditanam (${o.nama})`);
        o.tiangPlanted = !o.tiangPlanted; saveOrders();
        refreshAll(o.tiangPlanted ? 'Tiang Sudah Ditanam → FU Lanjut PSB (keluar dari Zoom).' : 'Status tiang dikembalikan.', true);
      }
      else if (act === 'to-cancel') {
        pushUndoSnapshot(`Cancel AO (${o.nama})`);
        o.stage = 'cancel_ao'; saveOrders(); refreshAll('Masuk Arsip Cancel AO.', true);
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
      } else if (act === 'remind-bill') openWhatsApp(o.hp, `Halo ${o.nama}, izin mengingatkan tagihan WiFi bulan ini (${formatRupiah(o.harga)}) agar tetap lancar.`);
      else if (act === 'mark-ctb-sent') {
        pushUndoSnapshot(`Status CTB (${o.oldInternetId || o.nama})`);
        o.ctbStatus = o.ctbStatus === 'Sudah Dikirim' ? 'Terkumpul' : 'Sudah Dikirim'; saveOrders(); refreshAll('Status CTB diperbarui.', true);
      }
      else if (act === 'toggle-dl-paid') {
        pushUndoSnapshot(`Status Downline (${o.nama})`);
        o.downlinePaid = !o.downlinePaid; saveOrders(); refreshAll('Status komisi downline diperbarui.', true);
      }
    });

    // Modal events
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
      if ($('#f-isDownline').checked && Number($('#f-commissionDownline').value) === 0) {
        const p = getSelectedPackageObj(); if (p) $('#f-commissionDownline').value = p.feeDownline;
      }
    });

    $('#modal-quick-actions').addEventListener('click', (e) => {
      if (e.target.id === 'm-open-digipos') window.open(state.settings.links.digipos || OFFICIAL_LINKS.digipos, '_blank', 'noopener');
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
      if (!val) { showToast('Belum ada koordinat. Klik ⚡ Baca dulu.'); return; }
      copyText(val, `Koordinat disalin: ${val}`);
    });

    $('#btn-parse-maps').addEventListener('click', async () => {
      const statusEl = $('#f-maps-status');
      const res = await resolveMapsCoordsOnly($('#f-mapsLink').value, statusEl);
      if (!res) return;
      $('#f-mapsLink').value = res.link;
      $('#f-lat').value = res.latStr; $('#f-lng').value = res.lngStr;
      $('#f-coordsDisplay').value = `${res.latStr},${res.lngStr}`;

      statusEl.textContent = 'Menghitung jarak menyusuri jalan/gang ke semua ODP sekitar...';
      const found = await findNearbyOdpsByRoad(res.lat, res.lng, 250);
      if (found.within.length) {
        state.modalOdpCandidates = found.within;
        const preferred = found.within.find((x) => x.odp.av === null || x.odp.av === undefined || x.odp.av === '' || Number(x.odp.av) > 0) || found.within[0];
        applySelectedOdpCandidate(preferred);
        $('#f-dist-warning').classList.add('hidden');
        statusEl.textContent = `Terdeteksi ${found.within.length} ODP dalam jarak jalan ≤ 250 m. Klik salah satu untuk memilih.`;
      } else {
        state.modalOdpCandidates = found.closestFallback;
        if (found.closestFallback.length) {
          applySelectedOdpCandidate(found.closestFallback[0]);
          statusEl.textContent = `Tidak ada ODP ≤ 250 m. Menampilkan ${found.closestFallback.length} ODP terdekat.`;
        } else {
          $('#f-odp-candidates').innerHTML = '';
          statusEl.textContent = `Koordinat ${res.latStr}, ${res.lngStr} terbaca. Import file KML/XML ODP di Tab Atur.`;
        }
        $('#f-dist-warning').classList.remove('hidden');
      }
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
        kendalaDone: $('#f-kendalaDone').checked,
        mentokDate: kType === 'Mentok' ? ((existing && existing.mentokDate) || todayISO()) : '',
        psDate: $('#f-psDate').value,
        kendalaNote: $('#f-kendalaNote').value.trim(),
        cancelReason: $('#f-cancelReason').value.trim(),
        workfallDone: $('#f-workfallDone').checked,
        cancelDone: $('#f-cancelDone').checked,
        isDownline: isDl,
        downlineName: $('#f-downlineName').value.trim(),
        commissionDownline: dlFee,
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

    // Laporan Sore events (Wajib isi Lokasi jika TMW/CFD dicentang)
    ['#lap-tanggal', '#lap-kegiatan', '#lap-djp-odp', '#lap-prospek', '#lap-brosur', '#lap-deal-ot', '#lap-deal-luar', '#lap-tmw-lokasi', '#lap-lokasi', '#lap-catatan'].forEach((s) => $(s).addEventListener('input', updateLaporanPreview));
    $('#lap-tmw-cfd').addEventListener('change', () => {
      const on = $('#lap-tmw-cfd').checked;
      $('#wrap-tmw-lokasi').classList.toggle('hidden', !on);
      if (on) setTimeout(() => $('#lap-tmw-lokasi').focus(), 50);
      updateLaporanPreview();
    });
    $('#btn-add-wilayah').addEventListener('click', () => addDynamicRow('#lap-wilayah-list', 'Wilayah...', '', '', '', false));
    $('#btn-add-kompetitor').addEventListener('click', () => addDynamicRow('#lap-kompetitor-list', 'Kompetitor', 'Harga / bulan', '', '', true));

    $('#btn-lap-parse-maps').addEventListener('click', async () => {
      const res = await resolveMapsCoordsOnly($('#lap-lokasi').value, $('#lap-gps-status'));
      if (!res) return;
      $('#lap-lokasi').value = res.link;
      const areaTxt = await reverseGeocodeArea(res.latStr, res.lngStr);
      if (areaTxt) { const first = $('#lap-wilayah-list input'); if (first && !first.value.trim()) first.value = areaTxt; }
      $('#lap-gps-status').textContent = `Titik terbaca (${res.latStr}, ${res.lngStr}).`;
      updateLaporanPreview();
    });

    $('#btn-lap-gps').addEventListener('click', () => {
      if (!navigator.geolocation) return;
      $('#lap-gps-status').textContent = 'Mengambil GPS...';
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude.toFixed(6), lng = pos.coords.longitude.toFixed(6);
        $('#lap-lokasi').value = `https://maps.google.com/?q=${lat},${lng}`;
        const areaTxt = await reverseGeocodeArea(lat, lng);
        if (areaTxt) { const first = $('#lap-wilayah-list input'); if (first && !first.value.trim()) first.value = areaTxt; }
        $('#lap-gps-status').textContent = `GPS terbaca (${lat}, ${lng}).`;
        updateLaporanPreview();
      }, () => { $('#lap-gps-status').textContent = 'GPS gagal/ditolak. Tempel link Maps manual.'; });
    });

    $('#btn-lap-open-maps').addEventListener('click', () => {
      const l = extractCleanMapsLink($('#lap-lokasi').value);
      if (l) window.open(l, '_blank', 'noopener'); else showToast('Belum ada link Maps.');
    });

    $('#btn-lap-tg-group').addEventListener('click', () => {
      if ($('#lap-tmw-cfd').checked && !$('#lap-tmw-lokasi').value.trim()) {
        showToast('Isi Nama Lokasi TMW / CFD dulu ya, Mas!');
        $('#lap-tmw-lokasi').focus(); return;
      }
      sendTelegramWithCopy(state.settings.groups.reportTg, $('#lap-preview').value, 'Grup Laporan');
    });

    $('#btn-lap-save').addEventListener('click', () => {
      const isTmw = $('#lap-tmw-cfd').checked;
      const tmwLocation = ($('#lap-tmw-lokasi').value || '').trim();
      if (isTmw && !tmwLocation) {
        showToast('Wajib isi Nama Lokasi TMW / CFD dulu sebelum simpan!');
        $('#lap-tmw-lokasi').focus(); return;
      }
      const djpOdp = Number($('#lap-djp-odp').value) || 0;
      const prospekHomepass = Number($('#lap-prospek').value) || 0;
      const dealOt = Number($('#lap-deal-ot').value) || 0;
      const dealLuar = Number($('#lap-deal-luar').value) || 0;
      state.reports.unshift({
        id: `rep-${Date.now()}`,
        date: $('#lap-tanggal').value || todayISO(),
        djpOdp, prospekHomepass,
        brosur: Number($('#lap-brosur').value) || 0,
        dealOt, dealLuar, deal: dealOt + dealLuar,
        isTmwCfd: isTmw, tmwLocation,
        text: $('#lap-preview').value
      });
      saveReports();
      state.checklist.items.laporan_sore = true; saveChecklist();
      renderBeranda(); renderKawalTab(); renderLaporanHistory();
      showToast('Riwayat & KPI bulanan tersimpan ke Cloud.');
    });

    $('#btn-reset-laporan').addEventListener('click', () => {
      $('#lap-tanggal').value = todayISO(); $('#lap-kegiatan').value = '';
      $('#lap-djp-odp').value = 0; $('#lap-prospek').value = 0; $('#lap-brosur').value = 0;
      $('#lap-deal-ot').value = 0; $('#lap-deal-luar').value = 0;
      $('#lap-tmw-cfd').checked = false; $('#lap-tmw-lokasi').value = '';
      $('#lap-lokasi').value = ''; $('#lap-catatan').value = '';
      $('#lap-wilayah-list').innerHTML = ''; $('#lap-kompetitor-list').innerHTML = '';
      initLaporanForm();
    });

    $('#lap-history-list').addEventListener('click', (e) => {
      const b = e.target.closest('[data-resend-report]');
      if (!b) return;
      const r = state.reports.find((x) => x.id === b.getAttribute('data-resend-report'));
      if (r) sendTelegramWithCopy(state.settings.groups.reportTg, r.text, 'Grup Laporan');
    });

    // Atur & Import ODP + Simpan Cloud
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
      const blob = new Blob([JSON.stringify({ orders: state.orders, odps: state.odps, settings: state.settings, checklist: state.checklist, reports: state.reports, briefingDates: state.briefingDates }, null, 2)], { type: 'application/json' });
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
          if (Array.isArray(d.briefingDates)) writeJSON(KEYS.briefings, d.briefingDates);
          refreshAll('Backup dipulihkan.', true);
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
