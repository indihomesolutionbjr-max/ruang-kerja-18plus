/**
 * Ruang Kerja 18+ — Logika Utama Aplikasi (app.js)
 * Aplikasi harian sales lapangan IndiHome & Telkomsel (Banjarnegara, Purbalingga, Wonosobo)
 * Penyimpanan lokal browser (localStorage) + Backup/Restore JSON (tanpa database server).
 */

(function (global) {
  'use strict';

  const KEYS = {
    orders: 'rk18_orders_v2',
    odps: 'rk18_odps_v2',
    settings: 'rk18_settings_v2',
    checklist: 'rk18_checklist_v2',
    reports: 'rk18_reports_v2'
  };

  const OFFICIAL_LINKS = {
    digipos: 'https://play.google.com/store/apps/details?id=com.telkomsel.digipos.dsirevamp.fmc',
    newIndiana: '',
    finpay: '',
    zoomPagi: 'https://telkomsel.zoom.us/j/6746850475',
    absenZoom: 'https://docs.google.com/forms/d/e/1FAIpQLSdZ16N41JH1aK8BEszKhOO0XYSMNGdd4tJHZsPSpnZzhindjQ/viewform?pli=1'
  };

  const DAILY_CHECKLIST_ITEMS = [
    { id: 'zoom', label: 'Briefing & Absen Zoom' },
    { id: 'status_wa', label: 'Update Status WA' },
    { id: 'google_bisnis', label: 'Update Google Bisnis' },
    { id: 'kawal_wo', label: 'Kawal WO Aktif' },
    { id: 'laporan_sore', label: 'Laporan Sore' }
  ];

  const CONTACT_GROUPS = {
    zoomEscalation: [
      { key: 'teguh', name: 'Mas Teguh', role: 'TL Sales' },
      { key: 'abbas', name: 'Mas Abbas', role: 'TL Sales' },
      { key: 'bayu', name: 'Mas Bayu', role: 'TL Sales' },
      { key: 'sulis', name: 'Mbak Sulis', role: 'TL Sales' },
      { key: 'zaki', name: 'Mas Zaki', role: 'Zoom/Eskalasi' },
      { key: 'niam', name: "Mas Ni'am", role: 'Zoom/Eskalasi' }
    ],
    ctbOnly: [
      { key: 'rin', name: 'Mbak Rin', role: 'Pengajuan CTB' }
    ],
    radarTlTeknis: [
      { key: 'farid', name: 'Mas Farid', role: 'TL Teknis' },
      { key: 'ibnu', name: 'Mas Ibnu', role: 'TL Teknis' }
    ],
    radarTlSales: [
      { key: 'teguh', name: 'Mas Teguh', role: 'TL Sales' },
      { key: 'abbas', name: 'Mas Abbas', role: 'TL Sales' },
      { key: 'bayu', name: 'Mas Bayu', role: 'TL Sales' },
      { key: 'sulis', name: 'Mbak Sulis', role: 'TL Sales' }
    ],
    cancelOnly: [
      { key: 'meylin', name: 'Mbak Meylin', role: 'Cancel AO' },
      { key: 'eka', name: 'Mbak Eka', role: 'Cancel AO' }
    ]
  };

  function defaultSettings() {
    return {
      links: Object.assign({}, OFFICIAL_LINKS),
      groups: {
        offline: '',
        tanamTiang: '',
        reportWa: '',
        reportTg: ''
      },
      contacts: {
        teguh: '',
        abbas: '',
        bayu: '',
        sulis: '',
        zaki: '',
        niam: '',
        rin: '',
        farid: '',
        ibnu: '',
        meylin: '',
        eka: ''
      },
      teknisi: []
    };
  }

  const state = {
    orders: [],
    odps: [],
    settings: defaultSettings(),
    checklist: { date: '', items: {} },
    reports: [],
    activeTab: 'beranda',
    subtabs: { order: 'siap', radar: 'belum_visit', kawal: 'branch' }
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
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
    if (!iso || typeof iso !== 'string') return '-';
    const parts = iso.split('-');
    if (parts.length !== 3) return iso;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function formatLongToday() {
    return new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  function formatMonthName(ym) {
    if (!ym || !ym.includes('-')) return ym || '-';
    const [y, m] = ym.split('-').map(Number);
    const d = new Date(y, m - 1, 1);
    return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  }

  function formatRupiah(num) {
    const n = Number(num) || 0;
    return 'Rp ' + n.toLocaleString('id-ID');
  }

  function calcDaysDiff(isoDate) {
    if (!isoDate) return 0;
    const p = isoDate.split('-').map(Number);
    if (p.length !== 3) return 0;
    const target = new Date(p[0], p[1] - 1, p[2]);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.max(0, Math.floor((today - target) / 86400000));
  }

  function calcMonthsSince(isoDate) {
    if (!isoDate) return 0;
    const p = isoDate.split('-').map(Number);
    if (p.length !== 3) return 0;
    const now = new Date();
    let months = (now.getFullYear() - p[0]) * 12 + (now.getMonth() - (p[1] - 1));
    if (now.getDate() < p[2]) months -= 1;
    return Math.max(0, months);
  }

  function getBillInfo(order) {
    const baseDate = order.psDate || order.orderDate;
    const months = calcMonthsSince(baseDate);
    const billNum = months + 1;
    if (months >= 6) {
      return { zone: 'lulus', label: 'Lulus (>6 Bulan)', badge: 'badge-green', card: 'ok', billNum };
    }
    if (billNum <= 2) {
      return { zone: 'rawan', label: `Zona Rawan (B${billNum})`, badge: 'badge-red', card: 'urgent', billNum };
    }
    return { zone: 'insentif', label: `Kawal Insentif (B${billNum})`, badge: 'badge-amber', card: 'warn', billNum };
  }

  function normalizePhone(raw) {
    const digits = String(raw || '').replace(/\D+/g, '');
    if (!digits) return '';
    if (digits.startsWith('0')) return '62' + digits.slice(1);
    if (digits.startsWith('8')) return '62' + digits;
    return digits;
  }

  function openWhatsApp(phoneRaw, text) {
    const num = normalizePhone(phoneRaw);
    const encoded = encodeURIComponent(text || '');
    const url = num ? `https://wa.me/${num}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
    window.open(url, '_blank', 'noopener');
  }

  function openTelegram(targetRaw, text) {
    const target = String(targetRaw || '').trim();
    const encoded = encodeURIComponent(text || '');
    if (target && /^https?:\/\//i.test(target)) {
      copyText(text, 'Teks disalin. Membuka grup Telegram...');
      window.open(target, '_blank', 'noopener');
      return;
    }
    if (target && target.startsWith('@')) {
      copyText(text, 'Teks disalin. Membuka chat Telegram...');
      window.open(`https://t.me/${target.slice(1)}`, '_blank', 'noopener');
      return;
    }
    window.open(`https://t.me/share/url?url=&text=${encoded}`, '_blank', 'noopener');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function copyText(text, successMsg) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast(successMsg || 'Berhasil disalin ke clipboard.'))
        .catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg || 'Berhasil disalin.');
    } catch (e) {
      showToast('Gagal menyalin otomatis. Silakan salin manual.');
    }
    document.body.removeChild(ta);
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      showToast('Penyimpanan browser penuh. Unduh Backup JSON terlebih dahulu.');
      return false;
    }
  }

  function loadAllStorage() {
    state.orders = readJSON(KEYS.orders, []);
    state.odps = readJSON(KEYS.odps, []);

    const savedSet = readJSON(KEYS.settings, null);
    const def = defaultSettings();
    if (savedSet && typeof savedSet === 'object') {
      state.settings = {
        links: Object.assign({}, def.links, savedSet.links || {}),
        groups: Object.assign({}, def.groups, savedSet.groups || {}),
        contacts: Object.assign({}, def.contacts, savedSet.contacts || {}),
        teknisi: Array.isArray(savedSet.teknisi) ? savedSet.teknisi : []
      };
    } else {
      state.settings = def;
      writeJSON(KEYS.settings, state.settings);
    }

    const today = todayISO();
    const savedChk = readJSON(KEYS.checklist, null);
    if (!savedChk || savedChk.date !== today) {
      state.checklist = { date: today, items: {} };
      writeJSON(KEYS.checklist, state.checklist);
    } else {
      state.checklist = savedChk;
    }

    state.reports = readJSON(KEYS.reports, []);
  }

  function saveOrders() { writeJSON(KEYS.orders, state.orders); }
  function saveOdps() { writeJSON(KEYS.odps, state.odps); }
  function saveSettings() { writeJSON(KEYS.settings, state.settings); }
  function saveChecklist() { writeJSON(KEYS.checklist, state.checklist); }
  function saveReports() { writeJSON(KEYS.reports, state.reports); }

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
      const lat = parseFloat(m[1]);
      const lng = parseFloat(m[2]);
      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        return { lat, lng };
      }
    }
    return null;
  }

  function haversineMeters(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function inferStoFromName(name) {
    const m = String(name || '').toUpperCase().match(/ODP[-_\s]?([A-Z]{2,4})/);
    return m ? m[1] : '';
  }

  function findNearestOdp(lat, lng) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !state.odps.length) return null;
    let best = null;
    let bestDist = Infinity;
    for (let i = 0; i < state.odps.length; i++) {
      const o = state.odps[i];
      const oLat = parseFloat(o.lat);
      const oLng = parseFloat(o.lng);
      if (!Number.isFinite(oLat) || !Number.isFinite(oLng)) continue;
      const d = haversineMeters(lat, lng, oLat, oLng);
      if (d < bestDist) {
        bestDist = d;
        best = o;
      }
    }
    return best ? { odp: best, distance: Math.round(bestDist) } : null;
  }

  async function resolveMapsInput(rawInput, statusEl) {
    const input = String(rawInput || '').trim();
    if (!input) {
      if (statusEl) statusEl.textContent = 'Tempel link Google Maps atau koordinat terlebih dahulu.';
      return null;
    }

    let coords = extractCoordsFromString(input);

    if (!coords && /^https?:\/\//i.test(input)) {
      if (statusEl) statusEl.textContent = 'Memanggil resolver Maps (/.netlify/functions/resolve-maps)...';
      try {
        const res = await fetch(`/.netlify/functions/resolve-maps?url=${encodeURIComponent(input)}`);
        const text = await res.text();
        let data = null;
        try { data = JSON.parse(text); } catch (_) { data = { raw: text }; }

        if (data) {
          const dLat = parseFloat(data.lat != null ? data.lat : data.latitude);
          const dLng = parseFloat(data.lng != null ? data.lng : (data.lon != null ? data.lon : data.longitude));
          if (Number.isFinite(dLat) && Number.isFinite(dLng)) {
            coords = { lat: dLat, lng: dLng };
          } else {
            const candidateUrl = data.resolvedUrl || data.finalUrl || data.url || data.location || data.raw || '';
            coords = extractCoordsFromString(candidateUrl);
          }
        }
      } catch (err) {
        console.warn('[Maps Resolver]', err);
      }
    }

    if (!coords) {
      if (statusEl) {
        statusEl.textContent = 'Koordinat belum terbaca otomatis. Buka link di Maps lalu salin angka koordinat (misal: -7.3972, 109.6968).';
      }
      return null;
    }

    const latStr = coords.lat.toFixed(6);
    const lngStr = coords.lng.toFixed(6);
    const nearest = findNearestOdp(coords.lat, coords.lng);

    if (statusEl) {
      if (nearest) {
        statusEl.textContent = `Koordinat ditemukan (${latStr}, ${lngStr}) • ODP terdekat: ${nearest.odp.name} (±${nearest.distance} m).`;
      } else {
        statusEl.textContent = `Koordinat ditemukan (${latStr}, ${lngStr}). Import KML/CSV ODP di Tab Atur agar ODP terisi otomatis.`;
      }
    }

    return { lat: latStr, lng: lngStr, nearest };
  }

  function parseKmlOdps(xmlText) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'text/xml');
    const placemarks = Array.from(doc.getElementsByTagName('Placemark'));
    const list = [];
    placemarks.forEach((pm, idx) => {
      const nameEl = pm.getElementsByTagName('name')[0];
      const coordEl = pm.getElementsByTagName('coordinates')[0];
      if (!coordEl) return;
      const coordText = (coordEl.textContent || '').trim().split(/\s+/)[0];
      const parts = coordText.split(',');
      if (parts.length < 2) return;
      const lng = parseFloat(parts[0]);
      const lat = parseFloat(parts[1]);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      const name = (nameEl && nameEl.textContent ? nameEl.textContent.trim() : `ODP-${idx + 1}`);
      list.push({
        id: `odp-${Date.now()}-${idx}`,
        isDemo: false,
        name,
        sto: inferStoFromName(name),
        lat,
        lng
      });
    });
    return list;
  }

  function parseCsvOdps(csvText) {
    const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return [];

    const delim = lines[0].includes(';') ? ';' : (lines[0].includes('\t') ? '\t' : ',');
    const splitRow = (row) => row.split(delim).map((c) => c.replace(/^"|"$/g, '').trim());

    const firstCols = splitRow(lines[0]).map((c) => c.toLowerCase());
    const hasHeader = firstCols.some((c) => /lat|lng|lon|odp|name|nama|sto/.test(c));

    let idxName = 0, idxLat = 1, idxLng = 2, idxSto = 3;
    if (hasHeader) {
      idxName = firstCols.findIndex((c) => /odp|name|nama/.test(c));
      idxLat = firstCols.findIndex((c) => /lat/.test(c));
      idxLng = firstCols.findIndex((c) => /lng|lon/.test(c));
      idxSto = firstCols.findIndex((c) => /sto/.test(c));
      if (idxName < 0) idxName = 0;
    }

    const list = [];
    for (let i = hasHeader ? 1 : 0; i < lines.length; i++) {
      const cols = splitRow(lines[i]);
      const lat = parseFloat(cols[idxLat]);
      const lng = parseFloat(cols[idxLng]);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
      const name = cols[idxName] || `ODP-${i}`;
      const sto = (idxSto >= 0 && cols[idxSto]) ? cols[idxSto].toUpperCase() : inferStoFromName(name);
      list.push({
        id: `odp-${Date.now()}-${i}`,
        isDemo: false,
        name,
        sto,
        lat,
        lng
      });
    }
    return list;
  }

  function renderHeader() {
    $('#header-today').textContent = formatLongToday();

    const hasDemo = global.RK18_DEMO && global.RK18_DEMO.hasDemoData();
    $('#demo-indicator').classList.toggle('active', Boolean(hasDemo));

    $$('#top-shortcuts .shortcut-btn').forEach((btn) => {
      const key = btn.getAttribute('data-shortcut');
      const url = (state.settings.links && state.settings.links[key]) || '';
      btn.classList.toggle('empty', !url.trim());
    });

    const orderCnt = state.orders.filter((o) => o.stage === 'siap_digipos' || o.stage === 'prospek').length;
    const radarCnt = state.orders.filter((o) => o.stage === 'belum_visit' || o.stage === 'kendala').length;
    const kawalCnt = state.orders.filter((o) => o.stage === 'ps').length;

    $('#badge-order').textContent = orderCnt;
    $('#badge-radar').textContent = radarCnt;
    $('#badge-kawal').textContent = kawalCnt;
  }

  function renderBeranda() {
    const ym = currentYM();
    const siap = state.orders.filter((o) => o.stage === 'siap_digipos');
    const prospek = state.orders.filter((o) => o.stage === 'prospek');
    const belumVisit = state.orders.filter((o) => o.stage === 'belum_visit');
    const kendala = state.orders.filter((o) => o.stage === 'kendala');
    const psAll = state.orders.filter((o) => o.stage === 'ps');
    const psMonth = psAll.filter((o) => (o.orderDate || '').startsWith(ym));
    const ctbActive = state.orders.filter((o) => o.isCtb && o.ctbStatus !== 'Sudah Dikirim');
    const agingDanger = belumVisit.filter((o) => calcDaysDiff(o.orderDate) >= 2).length;

    $('#kpi-siap').textContent = siap.length;
    $('#kpi-belum-visit').textContent = belumVisit.length;
    $('#kpi-belum-visit-sub').textContent = agingDanger > 0 ? `${agingDanger} WO usia H+2 / H+3+` : 'Semua masih aman';
    $('#kpi-kendala').textContent = kendala.length;
    $('#kpi-ps-month').textContent = psMonth.length;
    $('#kpi-ps-total-sub').textContent = `Total PS: ${psAll.length}`;
    $('#kpi-ctb').textContent = ctbActive.length;

    $('#home-prospek-note').textContent = prospek.length > 0
      ? `Catatan: Ada ${prospek.length} Prospek Gantung (tidak dihitung ke dalam KPI & tidak masuk Radar WO).`
      : 'Tidak ada Prospek Gantung saat ini.';

    const alerts = [];
    if (agingDanger > 0) {
      alerts.push(`<div class="banner banner-red" style="margin-bottom:8px;">⚠️ <strong>${agingDanger} WO Belum Visit</strong> sudah mencapai usia H+2 atau lebih. Segera kawal di Grup Offline / Briefing Zoom.</div>`);
    }
    if (kendala.length > 0) {
      alerts.push(`<div class="banner banner-amber" style="margin-bottom:8px;">🔧 <strong>${kendala.length} WO Kendala Lapangan</strong> menunggu eskalasi TL Teknis / TL Sales.</div>`);
    }
    const today = new Date().getDate();
    if (today >= 27 || today <= 6) {
      alerts.push(`<div class="banner banner-blue" style="margin-bottom:8px;">📄 <strong>Pengingat CTB:</strong> Pengumpulan ditutup akhir bulan &amp; dikirim ke Mbak Rin pada tanggal 6 bulan berikutnya (${ctbActive.length} data aktif).</div>`);
    }
    $('#home-alerts').innerHTML = alerts.join('') || '<div class="banner banner-green" style="margin-bottom:8px;">✅ Tidak ada WO kritis yang tertinggal saat ini.</div>';

    $('#checklist-date-info').textContent = `Tanggal aktif: ${formatDateID(state.checklist.date)} (reset otomatis besok).`;
    let doneCount = 0;
    const html = DAILY_CHECKLIST_ITEMS.map((item) => {
      const checked = Boolean(state.checklist.items[item.id]);
      if (checked) doneCount++;
      return `
        <label class="check-item ${checked ? 'done' : ''}">
          <input type="checkbox" data-chk-id="${item.id}" ${checked ? 'checked' : ''} />
          <span class="check-text">${escHtml(item.label)}</span>
        </label>
      `;
    }).join('');
    $('#daily-checklist').innerHTML = html;
    $('#checklist-progress-badge').textContent = `${doneCount}/${DAILY_CHECKLIST_ITEMS.length}`;
    $('#checklist-progress-bar').style.width = `${Math.round((doneCount / DAILY_CHECKLIST_ITEMS.length) * 100)}%`;
  }

  function buildZoomScript() {
    const belumVisit = state.orders.filter((o) => o.stage === 'belum_visit');
    const kendala = state.orders.filter((o) => o.stage === 'kendala');
    const siap = state.orders.filter((o) => o.stage === 'siap_digipos');

    const lines = [
      `LAPORAN BRIEFING ZOOM PAGI — ${formatLongToday()}`,
      `Area: Banjarnegara / Purbalingga / Wonosobo`,
      `----------------------------------------`,
      `Ringkasan: ${belumVisit.length} Belum Visit | ${kendala.length} Kendala | ${siap.length} Siap Input Digipos`,
      ``
    ];

    if (belumVisit.length) {
      lines.push(`A. WO BELUM VISIT (${belumVisit.length}):`);
      belumVisit.forEach((o, i) => {
        const age = calcDaysDiff(o.orderDate);
        lines.push(`${i + 1}. [H+${age}] ${o.nama} (${o.area}/${o.sto || '-'}) | AOI: ${o.aoi || '-'} | ODP: ${o.odp || '-'} | Ket: ${o.kendalaNote || 'Menunggu visit teknisi'}`);
      });
      lines.push('');
    }

    if (kendala.length) {
      lines.push(`B. WO KENDALA LAPANGAN / ESKALASI (${kendala.length}):`);
      kendala.forEach((o, i) => {
        const age = calcDaysDiff(o.orderDate);
        lines.push(`${i + 1}. [${o.kendalaType || 'Kendala'} • H+${age}] ${o.nama} (${o.area}/${o.sto || '-'}) | AOI: ${o.aoi || '-'} | ${o.kendalaNote || '-'}`);
      });
      lines.push('');
    }

    if (!belumVisit.length && !kendala.length) {
      lines.push('Tidak ada WO Belum Visit maupun WO Kendala aktif saat ini.');
    } else {
      lines.push('Mohon bantuan kawal & percepatan dari tim terkait. Terima kasih.');
    }

    return lines.join('\n');
  }

  function renderZoomTab() {
    $('#zoom-link-preview').textContent = state.settings.links.zoomPagi || 'Belum diisi (atur di Tab Atur)';
    $('#absen-link-preview').textContent = state.settings.links.absenZoom || 'Belum diisi (atur di Tab Atur)';
    $('#zoom-script-output').value = buildZoomScript();

    const html = CONTACT_GROUPS.zoomEscalation.map((c) => {
      const phone = state.settings.contacts[c.key] || '';
      const hasPhone = Boolean(phone.trim());
      return `
        <button type="button" class="btn btn-sm ${hasPhone ? 'btn-wa' : ''}" data-zoom-contact="${c.key}">
          💬 ${escHtml(c.name)} <span style="opacity:.85; font-weight:600;">(${escHtml(c.role)})</span>
        </button>
      `;
    }).join('');
    $('#zoom-quick-contacts').innerHTML = html;
  }

  function buildDigiposCopyText(o) {
    return [
      `DATA CLOSING — SIAP INPUT DIGIPOS`,
      `Tanggal Order: ${formatDateID(o.orderDate)}`,
      `Nama: ${o.nama}`,
      `No HP: ${o.hp || '-'}`,
      `NIK: ${o.nik || '-'}`,
      `Email: ${o.email || '-'}`,
      `Wilayah: ${o.area} (STO: ${o.sto || '-'})`,
      `Alamat: ${o.alamat || '-'}`,
      `Koordinat: ${o.lat && o.lng ? `${o.lat}, ${o.lng}` : '-'}`,
      `ODP Terdekat: ${o.odp || '-'}`,
      `Paket: ${o.paket || '-'} (${formatRupiah(o.harga)})`,
      `Catatan: ${o.catatan || '-'}`
    ].join('\n');
  }

  function renderOrderTab() {
    const q = ($('#order-search').value || '').toLowerCase().trim();
    const area = $('#order-filter-area').value;

    const filterFn = (o) => {
      if (area && o.area !== area) return false;
      if (!q) return true;
      const hay = `${o.nama} ${o.alamat} ${o.paket} ${o.odp} ${o.sto} ${o.catatan}`.toLowerCase();
      return hay.includes(q);
    };

    const siapAll = state.orders.filter((o) => o.stage === 'siap_digipos');
    const prospekAll = state.orders.filter((o) => o.stage === 'prospek');
    $('#count-siap').textContent = siapAll.length;
    $('#count-prospek').textContent = prospekAll.length;

    const siapList = siapAll.filter(filterFn);
    const prospekList = prospekAll.filter(filterFn);

    $('#list-siap-digipos').innerHTML = siapList.length ? siapList.map((o) => `
      <article class="order-card info">
        <div class="order-top">
          <div>
            <h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3>
            <div class="text-muted">Tgl Order: <strong>${formatDateID(o.orderDate)}</strong> • ${escHtml(o.area)} (${escHtml(o.sto || '-')})</div>
          </div>
          <span class="badge badge-blue">Siap Digipos</span>
        </div>
        <div class="order-meta">
          <div>📦 <strong>${escHtml(o.paket || '-')}</strong> • ${formatRupiah(o.harga)}</div>
          <div>📍 ${escHtml(o.alamat || '-')}</div>
          <div>🛰️ ODP: <strong>${escHtml(o.odp || 'Belum diisi')}</strong> ${o.lat && o.lng ? `• (${escHtml(o.lat)}, ${escHtml(o.lng)})` : ''}</div>
        </div>
        ${o.catatan ? `<div class="order-note">${escHtml(o.catatan)}</div>` : ''}
        <div class="order-actions">
          <button type="button" class="btn btn-xs btn-navy" data-act="copy-digipos" data-id="${o.id}">📋 Salin Digipos</button>
          <button type="button" class="btn btn-xs btn-primary" data-act="open-digipos">↗ Buka Digipos</button>
          <button type="button" class="btn btn-xs btn-soft-green" data-act="to-belum-visit" data-id="${o.id}">📡 Masuk Radar WO</button>
          <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit / ⚡ Baca Maps</button>
        </div>
      </article>
    `).join('') : '<div class="empty-state">Belum ada pelanggan di jalur Siap Input Digipos. Klik "+ Siap Input Digipos" untuk pelanggan yang langsung deal.</div>';

    $('#list-prospek').innerHTML = prospekList.length ? prospekList.map((o) => `
      <article class="order-card warn">
        <div class="order-top">
          <div>
            <h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3>
            <div class="text-muted">Tgl Tanya: <strong>${formatDateID(o.orderDate)}</strong> • ${escHtml(o.area)}</div>
          </div>
          <span class="badge badge-amber">Prospek (Non-KPI)</span>
        </div>
        <div class="order-meta">
          <div>📦 Minat: <strong>${escHtml(o.paket || '-')}</strong></div>
          <div>📍 ${escHtml(o.alamat || '-')}</div>
        </div>
        ${o.catatan ? `<div class="order-note">${escHtml(o.catatan)}</div>` : ''}
        <div class="order-actions">
          <button type="button" class="btn btn-xs btn-wa" data-act="followup-prospek" data-id="${o.id}">💬 Follow Up WA</button>
          <button type="button" class="btn btn-xs btn-primary" data-act="promote-prospek" data-id="${o.id}">⚡ Naikkan ke Siap Input Digipos</button>
          <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
        </div>
      </article>
    `).join('') : '<div class="empty-state">Tidak ada Prospek Gantung saat ini.</div>';
  }

  function renderRadarContactBars() {
    const kendalaBtns = [];
    CONTACT_GROUPS.radarTlTeknis.forEach((c) => {
      kendalaBtns.push(`<button type="button" class="btn btn-xs btn-navy" data-radar-contact="${c.key}">🔧 ${escHtml(c.name)} (TL Teknis)</button>`);
    });
    CONTACT_GROUPS.radarTlSales.forEach((c) => {
      kendalaBtns.push(`<button type="button" class="btn btn-xs btn-soft-blue" data-radar-contact="${c.key}">📣 ${escHtml(c.name)} (TL Sales)</button>`);
    });
    state.settings.teknisi.forEach((t, idx) => {
      if (t && t.name) {
        kendalaBtns.push(`<button type="button" class="btn btn-xs btn-wa" data-teknisi-idx="${idx}">🛠️ ${escHtml(t.name)}${t.area ? ` (${escHtml(t.area)})` : ''}</button>`);
      }
    });
    $('#radar-kendala-contacts').innerHTML = kendalaBtns.join('');

    $('#radar-cancel-contacts').innerHTML = CONTACT_GROUPS.cancelOnly.map((c) => `
      <button type="button" class="btn btn-xs btn-danger" data-cancel-contact="${c.key}">💬 Japri ${escHtml(c.name)} (Cancel AO)</button>
    `).join('');
  }

  function renderRadarTab() {
    renderRadarContactBars();

    const q = ($('#radar-search').value || '').toLowerCase().trim();
    const area = $('#radar-filter-area').value;
    const kType = $('#radar-filter-kendala').value;

    const matchCommon = (o) => {
      if (area && o.area !== area) return false;
      if (!q) return true;
      const hay = `${o.nama} ${o.aoi} ${o.alamat} ${o.odp} ${o.sto} ${o.teknisiName} ${o.kendalaType} ${o.kendalaNote}`.toLowerCase();
      return hay.includes(q);
    };

    const bvAll = state.orders.filter((o) => o.stage === 'belum_visit');
    const kdAll = state.orders.filter((o) => o.stage === 'kendala');
    const cnAll = state.orders.filter((o) => o.stage === 'cancel_ao');

    $('#count-belum-visit').textContent = bvAll.length;
    $('#count-kendala').textContent = kdAll.length;
    $('#count-cancel').textContent = cnAll.length;

    const bvList = bvAll.filter(matchCommon).sort((a, b) => calcDaysDiff(b.orderDate) - calcDaysDiff(a.orderDate));
    $('#list-belum-visit').innerHTML = bvList.length ? bvList.map((o) => {
      const age = calcDaysDiff(o.orderDate);
      const ageBadge = age >= 3 ? 'badge-red' : (age >= 1 ? 'badge-amber' : 'badge-green');
      const cardCls = age >= 3 ? 'urgent' : (age >= 1 ? 'warn' : 'info');
      return `
        <article class="order-card ${cardCls}">
          <div class="order-top">
            <div>
              <h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3>
              <div class="text-muted">Order: <strong>${formatDateID(o.orderDate)}</strong> • ${escHtml(o.area)} (${escHtml(o.sto || '-')})</div>
            </div>
            <span class="badge ${ageBadge}">H+${age}</span>
          </div>
          <div class="order-meta">
            <div>🆔 AOI: <strong>${escHtml(o.aoi || '-')}</strong> • ODP: <strong>${escHtml(o.odp || '-')}</strong></div>
            <div>📦 ${escHtml(o.paket || '-')} • Teknisi: ${escHtml(o.teknisiName || '-')}</div>
            <div>📍 ${escHtml(o.alamat || '-')}</div>
          </div>
          ${o.kendalaNote ? `<div class="order-note">${escHtml(o.kendalaNote)}</div>` : ''}
          <div class="order-actions">
            <button type="button" class="btn btn-xs btn-wa" data-act="kawal-offline" data-id="${o.id}">👥 Salin &amp; Grup Offline</button>
            <button type="button" class="btn btn-xs btn-soft-blue" data-act="japri-teknisi" data-id="${o.id}">🛠️ Japri Teknisi</button>
            <button type="button" class="btn btn-xs btn-soft-green" data-act="mark-ps" data-id="${o.id}">✅ Sudah PS</button>
            <button type="button" class="btn btn-xs btn-danger" data-act="to-kendala" data-id="${o.id}">⚠️ Tandai Kendala</button>
            <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
          </div>
        </article>
      `;
    }).join('') : '<div class="empty-state">Tidak ada WO Belum Visit yang sesuai filter.</div>';

    const kdList = kdAll.filter((o) => matchCommon(o) && (!kType || o.kendalaType === kType))
      .sort((a, b) => calcDaysDiff(b.orderDate) - calcDaysDiff(a.orderDate));

    $('#list-kendala').innerHTML = kdList.length ? kdList.map((o) => {
      const age = calcDaysDiff(o.orderDate);
      return `
        <article class="order-card urgent">
          <div class="order-top">
            <div>
              <h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3>
              <div class="text-muted">Order: <strong>${formatDateID(o.orderDate)}</strong> (H+${age}) • ${escHtml(o.area)} (${escHtml(o.sto || '-')})</div>
            </div>
            <span class="badge badge-red">${escHtml(o.kendalaType || 'Kendala')}</span>
          </div>
          <div class="order-meta">
            <div>🆔 AOI: <strong>${escHtml(o.aoi || '-')}</strong> • ODP: <strong>${escHtml(o.odp || '-')}</strong></div>
            <div>📦 ${escHtml(o.paket || '-')} • Teknisi: ${escHtml(o.teknisiName || '-')}</div>
            <div>📍 ${escHtml(o.alamat || '-')}</div>
          </div>
          <div class="order-note"><strong>Kronologi:</strong> ${escHtml(o.kendalaNote || '-')}</div>
          <div class="order-actions">
            <button type="button" class="btn btn-xs btn-navy" data-act="copy-eskalasi" data-id="${o.id}">📋 Salin Eskalasi</button>
            ${o.kendalaType === 'Tanam Tiang' ? `<button type="button" class="btn btn-xs btn-amber" data-act="open-grup-tiang" data-id="${o.id}">🗼 Grup Tanam Tiang</button>` : ''}
            <button type="button" class="btn btn-xs btn-soft-green" data-act="mark-ps" data-id="${o.id}">✅ Sudah PS</button>
            <button type="button" class="btn btn-xs btn-danger" data-act="to-cancel" data-id="${o.id}">🚫 Moban Cancel</button>
            <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
          </div>
        </article>
      `;
    }).join('') : '<div class="empty-state">Tidak ada WO Kendala Lapangan yang sesuai filter.</div>';

    const cnList = cnAll.filter(matchCommon);
    $('#list-cancel-ao').innerHTML = cnList.length ? cnList.map((o) => `
      <article class="order-card">
        <div class="order-top">
          <div>
            <h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3>
            <div class="text-muted">Order: ${formatDateID(o.orderDate)} • ${escHtml(o.area)} • AOI: <strong>${escHtml(o.aoi || '-')}</strong></div>
          </div>
          <span class="badge">${escHtml(o.cancelStatus || 'Cancel AO')}</span>
        </div>
        <div class="order-meta">
          <div>📦 ${escHtml(o.paket || '-')}</div>
          <div>📍 ${escHtml(o.alamat || '-')}</div>
        </div>
        <div class="order-note"><strong>Alasan Cancel:</strong> ${escHtml(o.cancelReason || '-')}</div>
        <div class="order-actions">
          <button type="button" class="btn btn-xs btn-danger" data-act="wa-cancel-meylin" data-id="${o.id}">💬 Mbak Meylin</button>
          <button type="button" class="btn btn-xs btn-danger" data-act="wa-cancel-eka" data-id="${o.id}">💬 Mbak Eka</button>
          <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
        </div>
      </article>
    `).join('') : '<div class="empty-state">Arsip Cancel AO / Moban Cancel kosong.</div>';
  }

  function renderKawalTab() {
    const psAll = state.orders.filter((o) => o.stage === 'ps');
    const ctbAll = state.orders.filter((o) => o.isCtb);

    $('#count-ps-all').textContent = psAll.length;
    $('#count-ctb-all').textContent = ctbAll.filter((o) => o.ctbStatus !== 'Sudah Dikirim').length;

    let cRawan = 0, cInsentif = 0, cLulus = 0;
    const enrichedPs = psAll.map((o) => {
      const info = getBillInfo(o);
      if (info.zone === 'rawan') cRawan++;
      else if (info.zone === 'insentif') cInsentif++;
      else cLulus++;
      return { order: o, info };
    });

    $('#bill-count-rawan').textContent = cRawan;
    $('#bill-count-insentif').textContent = cInsentif;
    $('#bill-count-lulus').textContent = cLulus;

    const fZone = $('#bill-filter-zone').value;
    const fArea = $('#bill-filter-area').value;
    const filteredPs = enrichedPs.filter(({ order, info }) => {
      if (fZone && info.zone !== fZone) return false;
      if (fArea && order.area !== fArea) return false;
      return true;
    });

    $('#list-kawal-bill').innerHTML = filteredPs.length ? filteredPs.map(({ order: o, info }) => `
      <article class="order-card ${info.card}">
        <div class="order-top">
          <div>
            <h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3>
            <div class="text-muted">Order: ${formatDateID(o.orderDate)} • PS: <strong>${formatDateID(o.psDate || o.orderDate)}</strong> • ${escHtml(o.area)}</div>
          </div>
          <span class="badge ${info.badge}">${escHtml(info.label)}</span>
        </div>
        <div class="order-meta">
          <div>📦 ${escHtml(o.paket || '-')} (${formatRupiah(o.harga)}) • AOI: ${escHtml(o.aoi || '-')}</div>
          <div>💳 Status Bayar: <strong>${escHtml(o.billStatus || 'Belum dicatat')}</strong> ${o.isCtb ? '• <span class="badge badge-purple">Masuk CTB</span>' : ''}</div>
        </div>
        ${o.catatan ? `<div class="order-note">${escHtml(o.catatan)}</div>` : ''}
        <div class="order-actions">
          <button type="button" class="btn btn-xs btn-wa" data-act="remind-bill" data-id="${o.id}">💬 Ingatkan Bayar WA</button>
          <button type="button" class="btn btn-xs btn-soft-purple" data-act="toggle-ctb" data-id="${o.id}">${o.isCtb ? '✓ Di Daftar CTB' : '+ Masukkan CTB'}</button>
          <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
        </div>
      </article>
    `).join('') : '<div class="empty-state">Belum ada pelanggan Sudah PS yang cocok dengan filter.</div>';

    const monthPicker = $('#gaji-month-picker');
    if (!monthPicker.value) monthPicker.value = currentYM();
    const selMonth = monthPicker.value;

    const validMonth = state.orders.filter((o) =>
      o.stage !== 'prospek' && o.stage !== 'cancel_ao' && (o.orderDate || '').startsWith(selMonth)
    );
    const psMonth = validMonth.filter((o) => o.stage === 'ps');
    const estSales = validMonth.reduce((sum, o) => sum + (Number(o.commissionSales) || 0), 0);

    const allDownline = state.orders.filter((o) => o.isDownline && o.stage !== 'prospek' && o.stage !== 'cancel_ao');
    const dlUnpaid = allDownline.filter((o) => !o.downlinePaid);
    const dlPaid = allDownline.filter((o) => o.downlinePaid);

    $('#gaji-valid-count').textContent = validMonth.length;
    $('#gaji-ps-count').textContent = psMonth.length;
    $('#gaji-est-sales').textContent = formatRupiah(estSales);
    $('#gaji-dl-unpaid').textContent = formatRupiah(dlUnpaid.reduce((s, o) => s + (Number(o.commissionDownline) || 0), 0));
    $('#gaji-dl-unpaid-cnt').textContent = `${dlUnpaid.length} order`;
    $('#gaji-dl-paid').textContent = formatRupiah(dlPaid.reduce((s, o) => s + (Number(o.commissionDownline) || 0), 0));
    $('#gaji-dl-paid-cnt').textContent = `${dlPaid.length} order`;

    const dlFilter = $('#downline-filter-status').value;
    const dlShown = allDownline.filter((o) => {
      if (dlFilter === 'unpaid') return !o.downlinePaid;
      if (dlFilter === 'paid') return o.downlinePaid;
      return true;
    });

    $('#list-downline').innerHTML = dlShown.length ? dlShown.map((o) => `
      <article class="order-card ${o.downlinePaid ? 'ok' : 'warn'}">
        <div class="order-top">
          <div>
            <h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3>
            <div class="text-muted">Mitra: <strong>${escHtml(o.downlineName || '-')}</strong> • Order: ${formatDateID(o.orderDate)}</div>
          </div>
          <span class="badge ${o.downlinePaid ? 'badge-green' : 'badge-amber'}">${o.downlinePaid ? 'Sudah Dibayar' : 'Belum Dibayar'}</span>
        </div>
        <div class="order-meta">
          <div>📦 ${escHtml(o.paket || '-')} • Status: <strong>${escHtml(o.stage.toUpperCase())}</strong></div>
          <div>💰 Komisi Downline: <strong>${formatRupiah(o.commissionDownline)}</strong> | Sales: ${formatRupiah(o.commissionSales)}</div>
        </div>
        <div class="order-actions">
          <button type="button" class="btn btn-xs ${o.downlinePaid ? '' : 'btn-soft-green'}" data-act="toggle-dl-paid" data-id="${o.id}">
            ${o.downlinePaid ? '↩ Tandai Belum Dibayar' : '✅ Tandai Sudah Dibayar'}
          </button>
          <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
        </div>
      </article>
    `).join('') : '<div class="empty-state">Belum ada catatan order downline untuk filter ini.</div>';

    const now = new Date();
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const thisMonthName = now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    const nextMonthDate = new Date(now.getFullYear(), now.getMonth() + 1, 6);
    const sendDateText = nextMonthDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    $('#ctb-schedule-banner').innerHTML = `
      <strong>📅 Jadwal Pengajuan CTB ke Mbak Rin:</strong><br />
      Pengumpulan periode <strong>${escHtml(thisMonthName)}</strong> ditutup pada akhir bulan (<strong>${lastDayOfMonth} ${escHtml(thisMonthName)}</strong>), lalu dikirim ke <strong>Mbak Rin</strong> pada tanggal <strong>${escHtml(sendDateText)}</strong>.
    `;

    const ctbPending = ctbAll.filter((o) => o.ctbStatus !== 'Sudah Dikirim');
    const ctbLines = [
      `Halo Mbak Rin, berikut Daftar Pengajuan CTB (${thisMonthName}) untuk pengiriman tanggal 6:`,
      ``
    ];
    if (ctbPending.length) {
      ctbPending.forEach((o, i) => {
        ctbLines.push(`${i + 1}. ${o.nama} | AOI: ${o.aoi || '-'} | ${o.area} | Tgl PS: ${formatDateID(o.psDate || o.orderDate)} | Paket: ${o.paket || '-'}${o.ctbNote ? ` | Ket: ${o.ctbNote}` : ''}`);
      });
      ctbLines.push('', 'Mohon bantuannya untuk diproses ya Mbak Rin. Terima kasih.');
    } else {
      ctbLines.push('(Belum ada pelanggan aktif yang masuk daftar pengajuan CTB)');
    }
    $('#ctb-preview-text').value = ctbLines.join('\n');

    $('#list-ctb').innerHTML = ctbAll.length ? ctbAll.map((o) => `
      <article class="order-card ${o.ctbStatus === 'Sudah Dikirim' ? 'ok' : 'info'}">
        <div class="order-top">
          <div>
            <h3 class="order-name">${escHtml(o.nama)} ${o.isDemo ? '<span class="badge badge-amber">Demo</span>' : ''}</h3>
            <div class="text-muted">Periode: <strong>${escHtml(formatMonthName(o.ctbPeriod || currentYM()))}</strong> • PS: ${formatDateID(o.psDate || o.orderDate)}</div>
          </div>
          <span class="badge ${o.ctbStatus === 'Sudah Dikirim' ? 'badge-green' : 'badge-purple'}">${escHtml(o.ctbStatus || 'Terkumpul')}</span>
        </div>
        <div class="order-meta">
          <div>🆔 AOI: <strong>${escHtml(o.aoi || '-')}</strong> • ${escHtml(o.area)}</div>
          <div>📦 ${escHtml(o.paket || '-')}</div>
        </div>
        ${o.ctbNote ? `<div class="order-note">${escHtml(o.ctbNote)}</div>` : ''}
        <div class="order-actions">
          <button type="button" class="btn btn-xs btn-soft-green" data-act="mark-ctb-sent" data-id="${o.id}">
            ${o.ctbStatus === 'Sudah Dikirim' ? '↩ Kembalikan ke Terkumpul' : '✅ Tandai Sudah Dikirim'}
          </button>
          <button type="button" class="btn btn-xs" data-act="edit" data-id="${o.id}">✏️ Edit</button>
        </div>
      </article>
    `).join('') : '<div class="empty-state">Belum ada pelanggan di Daftar Pengajuan CTB. Tandai pelanggan dari tab Kawal Bill 1–6 atau form Edit.</div>';
  }

  function addDynamicRow(containerId, placeholder, value) {
    const wrap = $(containerId);
    const row = document.createElement('div');
    row.className = 'dyn-row';
    row.innerHTML = `
      <input type="text" placeholder="${escHtml(placeholder)}" value="${escHtml(value || '')}" />
      <button type="button" class="btn btn-xs btn-danger" title="Hapus baris">&times;</button>
    `;
    row.querySelector('input').addEventListener('input', updateLaporanPreview);
    row.querySelector('button').addEventListener('click', () => {
      row.remove();
      if (!wrap.children.length) addDynamicRow(containerId, placeholder, '');
      updateLaporanPreview();
    });
    wrap.appendChild(row);
  }

  function initLaporanForm() {
    if (!$('#lap-tanggal').value) $('#lap-tanggal').value = todayISO();
    if (!$('#lap-wilayah-list').children.length) {
      addDynamicRow('#lap-wilayah-list', 'Contoh: Kec. Mandiraja, Banjarnegara', '');
    }
    if (!$('#lap-kompetitor-list').children.length) {
      addDynamicRow('#lap-kompetitor-list', 'Contoh: Biznet / Iconnet / MyRepublic — info promo lokal', '');
    }
    updateLaporanPreview();
    renderLaporanHistory();
  }

  function updateLaporanPreview() {
    const tgl = formatDateID($('#lap-tanggal').value || todayISO());
    const keg = ($('#lap-kegiatan').value || '').trim();
    const brosur = Number($('#lap-brosur').value) || 0;
    const prospek = Number($('#lap-prospek').value) || 0;
    const deal = Number($('#lap-deal').value) || 0;
    const lokasi = ($('#lap-lokasi').value || '').trim();
    const catatan = ($('#lap-catatan').value || '').trim();

    const wilayahs = $$('#lap-wilayah-list input').map((i) => i.value.trim()).filter(Boolean);
    const kompetitors = $$('#lap-kompetitor-list input').map((i) => i.value.trim()).filter(Boolean);

    const lines = [
      `LAPORAN SORE HARIAN`,
      `Tanggal: ${tgl}`
    ];
    if (keg) lines.push(`Kegiatan: ${keg}`);
    lines.push(
      ``,
      `Hasil Aktivitas:`,
      `- Brosur: ${brosur}`,
      `- Prospek: ${prospek}`,
      `- Deal: ${deal}`
    );

    if (wilayahs.length) {
      lines.push('', 'Wilayah Kunjungan:');
      wilayahs.forEach((w, i) => lines.push(`${i + 1}. ${w}`));
    }

    if (kompetitors.length) {
      lines.push('', 'Info Kompetitor:');
      kompetitors.forEach((k, i) => lines.push(`${i + 1}. ${k}`));
    }

    if (lokasi) {
      lines.push('', `Share Lokasi / Pin Lokasi:\n${lokasi}`);
    }

    if (catatan) {
      lines.push('', `Catatan:\n${catatan}`);
    }

    $('#lap-preview').value = lines.join('\n');
  }

  function renderLaporanHistory() {
    const el = $('#lap-history-list');
    if (!state.reports.length) {
      el.innerHTML = '<div class="text-muted">Belum ada riwayat laporan sore yang disimpan.</div>';
      return;
    }
    el.innerHTML = state.reports.slice(0, 5).map((r) => `
      <div class="order-note" style="margin-bottom:7px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <div>
          <strong>${formatDateID(r.date)}</strong> • Brosur: ${r.brosur} | Prospek: ${r.prospek} | Deal: ${r.deal}
        </div>
        <button type="button" class="btn btn-xs" data-copy-report="${r.id}">📋 Salin</button>
      </div>
    `).join('');
  }

  function renderTeknisiSettings() {
    const wrap = $('#set-teknisi-list');
    if (!state.settings.teknisi.length) {
      wrap.innerHTML = '<div class="text-muted">Belum ada kontak teknisi. Klik "+ Tambah Teknisi" untuk menambahkan.</div>';
      return;
    }
    wrap.innerHTML = state.settings.teknisi.map((t, idx) => `
      <div class="dyn-row" data-tek-row="${idx}">
        <input type="text" class="tek-name" placeholder="Nama Teknisi" value="${escHtml(t.name || '')}" />
        <input type="tel" class="tek-phone" placeholder="No WA (08...)" value="${escHtml(t.phone || '')}" />
        <input type="text" class="tek-area" placeholder="Area (BNJ/PBG/WSB)" value="${escHtml(t.area || '')}" style="max-width:140px;" />
        <button type="button" class="btn btn-xs btn-danger" data-del-tek="${idx}">&times;</button>
      </div>
    `).join('');
  }

  function renderOdpPreview() {
    $('#odp-count-badge').textContent = `${state.odps.length} ODP Tersimpan`;
    const q = ($('#odp-quick-search').value || '').toLowerCase().trim();
    const list = state.odps.filter((o) => !q || `${o.name} ${o.sto} ${o.area || ''}`.toLowerCase().includes(q)).slice(0, 12);

    if (!list.length) {
      $('#odp-preview-list').innerHTML = '<div class="text-muted">Belum ada data ODP yang cocok. Import file KML atau CSV di atas.</div>';
      return;
    }
    $('#odp-preview-list').innerHTML = list.map((o) => `
      <span class="badge ${o.isDemo ? 'badge-amber' : 'badge-blue'}" style="margin:2px;">
        ${escHtml(o.name)} (${escHtml(o.sto || '-')})
      </span>
    `).join('');
  }

  function renderAturTab() {
    const s = state.settings;
    $('#set-link-digipos').value = s.links.digipos || '';
    $('#set-link-newIndiana').value = s.links.newIndiana || '';
    $('#set-link-finpay').value = s.links.finpay || '';
    $('#set-link-zoomPagi').value = s.links.zoomPagi || '';
    $('#set-link-absenZoom').value = s.links.absenZoom || '';

    $('#set-group-offline').value = s.groups.offline || '';
    $('#set-group-tiang').value = s.groups.tanamTiang || '';
    $('#set-report-wa').value = s.groups.reportWa || '';
    $('#set-report-tg').value = s.groups.reportTg || '';

    Object.keys(s.contacts).forEach((k) => {
      const inp = $(`#c-${k}`);
      if (inp) inp.value = s.contacts[k] || '';
    });

    renderTeknisiSettings();
    renderOdpPreview();
  }

  function collectAndSaveSettings() {
    const s = state.settings;
    s.links.digipos = $('#set-link-digipos').value.trim();
    s.links.newIndiana = $('#set-link-newIndiana').value.trim();
    s.links.finpay = $('#set-link-finpay').value.trim();
    s.links.zoomPagi = $('#set-link-zoomPagi').value.trim();
    s.links.absenZoom = $('#set-link-absenZoom').value.trim();

    s.groups.offline = $('#set-group-offline').value.trim();
    s.groups.tanamTiang = $('#set-group-tiang').value.trim();
    s.groups.reportWa = $('#set-report-wa').value.trim();
    s.groups.reportTg = $('#set-report-tg').value.trim();

    Object.keys(s.contacts).forEach((k) => {
      const inp = $(`#c-${k}`);
      if (inp) s.contacts[k] = inp.value.trim();
    });

    const tekRows = $$('#set-teknisi-list [data-tek-row]');
    s.teknisi = tekRows.map((row) => ({
      name: row.querySelector('.tek-name').value.trim(),
      phone: row.querySelector('.tek-phone').value.trim(),
      area: row.querySelector('.tek-area').value.trim()
    })).filter((t) => t.name || t.phone);

    saveSettings();
    refreshAll('Pengaturan & kontak berhasil disimpan.');
  }

  function toggleModalConditionalFields() {
    const stage = $('#f-stage').value;
    $('#wrap-kendala-type').classList.toggle('hidden', stage !== 'kendala');
    $('#wrap-cancel-fields').classList.toggle('hidden', stage !== 'cancel_ao');
    $('#wrap-downline-fields').classList.toggle('hidden', !$('#f-isDownline').checked);
    $('#wrap-ctb-fields').classList.toggle('hidden', !$('#f-isCtb').checked);
  }

  function openOrderModal(orderObj, defaultStage) {
    const isEdit = Boolean(orderObj && orderObj.id);
    $('#order-modal-title').textContent = isEdit ? `Edit Data: ${orderObj.nama}` : 'Tambah Data Baru';
    $('#btn-delete-order').classList.toggle('hidden', !isEdit);

    const o = orderObj || {
      id: '',
      stage: defaultStage || 'siap_digipos',
      orderDate: todayISO(),
      psDate: '',
      nama: '',
      hp: '',
      nik: '',
      email: '',
      area: 'Banjarnegara',
      paket: '',
      harga: '',
      aoi: '',
      alamat: '',
      mapsLink: '',
      lat: '',
      lng: '',
      sto: '',
      odp: '',
      teknisiName: '',
      kendalaType: '',
      kendalaNote: '',
      cancelStatus: '',
      cancelReason: '',
      commissionSales: 0,
      billStatus: '',
      isDownline: false,
      downlineName: '',
      commissionDownline: 0,
      downlinePaid: false,
      isCtb: false,
      ctbPeriod: currentYM(),
      ctbStatus: 'Terkumpul',
      ctbNote: '',
      catatan: ''
    };

    $('#f-id').value = o.id || '';
    $('#f-stage').value = o.stage || 'siap_digipos';
    $('#f-orderDate').value = o.orderDate || todayISO();
    $('#f-psDate').value = o.psDate || '';
    $('#f-nama').value = o.nama || '';
    $('#f-hp').value = o.hp || '';
    $('#f-nik').value = o.nik || '';
    $('#f-email').value = o.email || '';
    $('#f-area').value = o.area || 'Banjarnegara';
    $('#f-paket').value = o.paket || '';
    $('#f-harga').value = o.harga || '';
    $('#f-aoi').value = o.aoi || '';
    $('#f-alamat').value = o.alamat || '';
    $('#f-mapsLink').value = o.mapsLink || '';
    $('#f-lat').value = o.lat || '';
    $('#f-lng').value = o.lng || '';
    $('#f-sto').value = o.sto || '';
    $('#f-odp').value = o.odp || '';
    $('#f-teknisiName').value = o.teknisiName || '';
    $('#f-kendalaType').value = o.kendalaType || '';
    $('#f-kendalaNote').value = o.kendalaNote || '';
    $('#f-cancelStatus').value = o.cancelStatus || '';
    $('#f-cancelReason').value = o.cancelReason || '';
    $('#f-commissionSales').value = o.commissionSales || 0;
    $('#f-billStatus').value = o.billStatus || '';
    $('#f-isDownline').checked = Boolean(o.isDownline);
    $('#f-downlineName').value = o.downlineName || '';
    $('#f-commissionDownline').value = o.commissionDownline || 0;
    $('#f-downlinePaid').checked = Boolean(o.downlinePaid);
    $('#f-isCtb').checked = Boolean(o.isCtb);
    $('#f-ctbPeriod').value = o.ctbPeriod || currentYM();
    $('#f-ctbStatus').value = o.ctbStatus || 'Terkumpul';
    $('#f-ctbNote').value = o.ctbNote || '';
    $('#f-catatan').value = o.catatan || '';
    $('#f-maps-status').textContent = 'Klik ⚡ Baca untuk memanggil resolver & mencari STO/ODP terdekat dari data KML/CSV.';

    toggleModalConditionalFields();
    $('#order-modal').classList.add('open');
  }

  function closeOrderModal() {
    $('#order-modal').classList.remove('open');
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    $$('#main-nav .nav-tab').forEach((b) => b.classList.toggle('active', b.getAttribute('data-tab') === tabName));
    $$('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tabName}`));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function switchSubtab(group, subName) {
    state.subtabs[group] = subName;
    $$(`[data-subtab-group="${group}"]`).forEach((b) => b.classList.toggle('active', b.getAttribute('data-subtab') === subName));
    $$(`[id^="subtab-${group}-"]`).forEach((p) => p.classList.toggle('active', p.id === `subtab-${group}-${subName}`));
    if (group === 'radar') {
      $('#radar-filter-kendala').classList.toggle('hidden', subName !== 'kendala');
    }
  }

  function refreshAll(toastMessage) {
    loadAllStorage();
    renderHeader();
    renderBeranda();
    renderZoomTab();
    renderOrderTab();
    renderRadarTab();
    renderKawalTab();
    renderAturTab();
    if (toastMessage) showToast(toastMessage);
  }

  function bindEvents() {
    document.addEventListener('click', (e) => {
      const scBtn = e.target.closest('[data-shortcut]');
      if (scBtn) {
        const key = scBtn.getAttribute('data-shortcut');
        const url = (state.settings.links && state.settings.links[key] || '').trim();
        if (!url) {
          showToast('Link belum diisi. Silakan isi di Tab Atur.');
          switchTab('atur');
          return;
        }
        window.open(url, '_blank', 'noopener');
        return;
      }

      const jumpBtn = e.target.closest('[data-jump-tab]');
      if (jumpBtn) {
        switchTab(jumpBtn.getAttribute('data-jump-tab'));
        return;
      }
    });

    $$('#main-nav .nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });

    $$('[data-subtab-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchSubtab(btn.getAttribute('data-subtab-group'), btn.getAttribute('data-subtab'));
      });
    });

    $('#daily-checklist').addEventListener('change', (e) => {
      const id = e.target.getAttribute('data-chk-id');
      if (!id) return;
      state.checklist.items[id] = e.target.checked;
      saveChecklist();
      renderBeranda();
    });

    ['#btn-load-demo', '#btn-load-demo-atur'].forEach((sel) => {
      const el = $(sel);
      if (el) el.addEventListener('click', () => {
        if (global.RK18_DEMO) global.RK18_DEMO.loadDemoData();
      });
    });
    ['#btn-clear-demo', '#btn-clear-demo-atur'].forEach((sel) => {
      const el = $(sel);
      if (el) el.addEventListener('click', () => {
        if (global.RK18_DEMO) global.RK18_DEMO.clearDemoData();
      });
    });

    $('#btn-quick-prospek').addEventListener('click', () => openOrderModal(null, 'prospek'));
    $('#btn-add-prospek').addEventListener('click', () => openOrderModal(null, 'prospek'));
    $('#btn-quick-closing').addEventListener('click', () => openOrderModal(null, 'siap_digipos'));
    $('#btn-add-closing').addEventListener('click', () => openOrderModal(null, 'siap_digipos'));
    $('#btn-add-wo-radar').addEventListener('click', () => openOrderModal(null, 'belum_visit'));

    $('#btn-refresh-zoom-script').addEventListener('click', () => {
      $('#zoom-script-output').value = buildZoomScript();
      showToast('Skrip laporan WO diperbarui.');
    });
    $('#btn-copy-zoom-link').addEventListener('click', () => copyText(state.settings.links.zoomPagi, 'Link Zoom Pagi disalin.'));
    $('#btn-copy-absen-link').addEventListener('click', () => copyText(state.settings.links.absenZoom, 'Link Form Absensi disalin.'));
    $('#btn-copy-zoom-script').addEventListener('click', () => copyText($('#zoom-script-output').value, 'Skrip laporan Zoom disalin.'));
    $('#btn-share-zoom-tg').addEventListener('click', () => openTelegram(state.settings.groups.reportTg, $('#zoom-script-output').value));
    $('#btn-mark-zoom-done').addEventListener('click', () => {
      state.checklist.items.zoom = true;
      saveChecklist();
      renderBeranda();
      showToast('Checklist Briefing & Absen Zoom ditandai selesai.');
    });

    $('#zoom-quick-contacts').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-zoom-contact]');
      if (!btn) return;
      const key = btn.getAttribute('data-zoom-contact');
      const meta = CONTACT_GROUPS.zoomEscalation.find((c) => c.key === key);
      const phone = state.settings.contacts[key] || '';
      if (!phone) {
        showToast(`Nomor WA ${meta ? meta.name : ''} belum diisi. Isi di Tab Atur.`);
        switchTab('atur');
        return;
      }
      openWhatsApp(phone, `Halo ${meta.name}, izin konfirmasi/eskalasi terkait Briefing Zoom Pagi:\n\n${$('#zoom-script-output').value}`);
    });

    $('#order-search').addEventListener('input', renderOrderTab);
    $('#order-filter-area').addEventListener('change', renderOrderTab);
    $('#radar-search').addEventListener('input', renderRadarTab);
    $('#radar-filter-area').addEventListener('change', renderRadarTab);
    $('#radar-filter-kendala').addEventListener('change', renderRadarTab);
    $('#bill-filter-zone').addEventListener('change', renderKawalTab);
    $('#bill-filter-area').addEventListener('change', renderKawalTab);
    $('#gaji-month-picker').addEventListener('change', renderKawalTab);
    $('#downline-filter-status').addEventListener('change', renderKawalTab);

    $('#btn-radar-grup-offline').addEventListener('click', () => {
      const url = (state.settings.groups.offline || '').trim();
      if (!url) { showToast('Link Grup Offline belum diisi di Tab Atur.'); switchTab('atur'); return; }
      window.open(url, '_blank', 'noopener');
    });
    $('#btn-radar-grup-tiang').addEventListener('click', () => {
      const url = (state.settings.groups.tanamTiang || '').trim();
      if (!url) { showToast('Link Grup Tanam Tiang belum diisi di Tab Atur.'); switchTab('atur'); return; }
      window.open(url, '_blank', 'noopener');
    });

    $('#radar-kendala-contacts').addEventListener('click', (e) => {
      const cBtn = e.target.closest('[data-radar-contact]');
      if (cBtn) {
        const key = cBtn.getAttribute('data-radar-contact');
        const all = CONTACT_GROUPS.radarTlTeknis.concat(CONTACT_GROUPS.radarTlSales);
        const meta = all.find((c) => c.key === key);
        const phone = state.settings.contacts[key] || '';
        if (!phone) { showToast(`Nomor WA ${meta.name} belum diisi di Tab Atur.`); switchTab('atur'); return; }
        openWhatsApp(phone, `Halo ${meta.name}, mohon bantuan kawal WO kendala lapangan hari ini.`);
        return;
      }
      const tBtn = e.target.closest('[data-teknisi-idx]');
      if (tBtn) {
        const t = state.settings.teknisi[Number(tBtn.getAttribute('data-teknisi-idx'))];
        if (!t || !t.phone) { showToast('Nomor WA teknisi belum diisi.'); switchTab('atur'); return; }
        openWhatsApp(t.phone, `Halo ${t.name}, mohon update progres pemasangan WO lapangan hari ini.`);
      }
    });

    $('#radar-cancel-contacts').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cancel-contact]');
      if (!btn) return;
      const key = btn.getAttribute('data-cancel-contact');
      const meta = CONTACT_GROUPS.cancelOnly.find((c) => c.key === key);
      const phone = state.settings.contacts[key] || '';
      if (!phone) { showToast(`Nomor WA ${meta.name} belum diisi di Tab Atur.`); switchTab('atur'); return; }
      openWhatsApp(phone, `Halo ${meta.name}, izin follow up pengajuan Cancel AO / Moban Cancel.`);
    });

    $('#btn-copy-ctb').addEventListener('click', () => copyText($('#ctb-preview-text').value, 'Daftar Pengajuan CTB disalin.'));
    $('#btn-send-ctb-rin').addEventListener('click', () => {
      const phone = state.settings.contacts.rin || '';
      if (!phone) { showToast('Nomor WA Mbak Rin belum diisi. Isi di Tab Atur.'); switchTab('atur'); return; }
      openWhatsApp(phone, $('#ctb-preview-text').value);
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.getAttribute('data-act');
      const id = btn.getAttribute('data-id');
      const order = state.orders.find((o) => o.id === id);

      if (act === 'open-digipos') {
        window.open(state.settings.links.digipos || OFFICIAL_LINKS.digipos, '_blank', 'noopener');
        return;
      }
      if (!order) return;

      if (act === 'edit') {
        openOrderModal(order);
      } else if (act === 'copy-digipos') {
        copyText(buildDigiposCopyText(order), 'Data siap input Digipos disalin.');
      } else if (act === 'followup-prospek') {
        const msg = `Halo ${order.nama}, saya follow up terkait rencana pemasangan ${order.paket || 'WiFi IndiHome/Telkomsel'}. Apakah ada yang masih ingin ditanyakan?`;
        openWhatsApp(order.hp, msg);
      } else if (act === 'promote-prospek') {
        order.stage = 'siap_digipos';
        order.orderDate = todayISO();
        saveOrders();
        refreshAll(`${order.nama} dinaikkan ke Siap Input Digipos.`);
        switchSubtab('order', 'siap');
      } else if (act === 'to-belum-visit') {
        order.stage = 'belum_visit';
        saveOrders();
        refreshAll(`${order.nama} dipindahkan ke Radar WO (Belum Visit).`);
      } else if (act === 'to-kendala') {
        order.stage = 'kendala';
        saveOrders();
        refreshAll();
        openOrderModal(order);
      } else if (act === 'to-cancel') {
        order.stage = 'cancel_ao';
        order.cancelStatus = order.cancelStatus || 'Diajukan';
        saveOrders();
        refreshAll(`${order.nama} dipindah ke Arsip Cancel AO.`);
      } else if (act === 'mark-ps') {
        order.stage = 'ps';
        order.psDate = order.psDate || todayISO();
        order.billStatus = order.billStatus || 'Menunggu Bill 1';
        saveOrders();
        refreshAll(`${order.nama} ditandai Sudah PS & masuk Kawal Bill 1–6.`);
      } else if (act === 'kawal-offline') {
        const age = calcDaysDiff(order.orderDate);
        const msg = `KAWAL WO BELUM VISIT (H+${age})\nNama: ${order.nama}\nAOI: ${order.aoi || '-'}\nArea/STO: ${order.area}/${order.sto || '-'}\nODP: ${order.odp || '-'}\nAlamat: ${order.alamat || '-'}\nMohon bantuannya untuk dijadwalkan visit.`;
        copyText(msg, 'Format kawal WO disalin.');
        if (state.settings.groups.offline) window.open(state.settings.groups.offline, '_blank', 'noopener');
      } else if (act === 'japri-teknisi') {
        const age = calcDaysDiff(order.orderDate);
        const msg = `Halo mas, izin kawal WO Belum Visit (H+${age}):\nNama: ${order.nama}\nAOI: ${order.aoi || '-'}\nODP: ${order.odp || '-'}\nAlamat: ${order.alamat || '-'}`;
        const matchedTek = state.settings.teknisi.find((t) =>
          (order.teknisiName && t.name && order.teknisiName.toLowerCase().includes(t.name.toLowerCase())) ||
          (t.area && order.area && order.area.toLowerCase().includes(t.area.toLowerCase()))
        );
        openWhatsApp(matchedTek ? matchedTek.phone : '', msg);
      } else if (act === 'copy-eskalasi') {
        const age = calcDaysDiff(order.orderDate);
        const msg = `ESKALASI WO KENDALA [${order.kendalaType || 'Kendala'} • H+${age}]\nNama: ${order.nama}\nAOI: ${order.aoi || '-'}\nArea/STO: ${order.area}/${order.sto || '-'}\nODP: ${order.odp || '-'}\nKronologi: ${order.kendalaNote || '-'}`;
        copyText(msg, 'Teks eskalasi kendala disalin.');
      } else if (act === 'open-grup-tiang') {
        const msg = `FOLLOW UP TANAM TIANG\nNama: ${order.nama}\nAOI: ${order.aoi || '-'}\nAlamat: ${order.alamat || '-'}\nKet: ${order.kendalaNote || '-'}`;
        copyText(msg, 'Format Tanam Tiang disalin.');
        if (state.settings.groups.tanamTiang) {
          window.open(state.settings.groups.tanamTiang, '_blank', 'noopener');
        } else {
          showToast('Link Grup Tanam Tiang belum diisi di Tab Atur.');
        }
      } else if (act === 'wa-cancel-meylin' || act === 'wa-cancel-eka') {
        const key = act === 'wa-cancel-meylin' ? 'meylin' : 'eka';
        const label = key === 'meylin' ? 'Mbak Meylin' : 'Mbak Eka';
        const phone = state.settings.contacts[key] || '';
        const msg = `Halo ${label}, izin ajukan/follow up Cancel AO / Moban Cancel:\nNama: ${order.nama}\nAOI: ${order.aoi || '-'}\nArea: ${order.area}\nAlasan: ${order.cancelReason || '-'}`;
        if (!phone) { showToast(`Nomor WA ${label} belum diisi di Tab Atur.`); switchTab('atur'); return; }
        openWhatsApp(phone, msg);
      } else if (act === 'remind-bill') {
        const info = getBillInfo(order);
        const msg = `Halo ${order.nama}, izin mengingatkan tagihan WiFi IndiHome/Telkomsel (${info.label}) bulan ini agar layanan tetap lancar tanpa terisolir. Terima kasih.`;
        openWhatsApp(order.hp, msg);
      } else if (act === 'toggle-ctb') {
        order.isCtb = !order.isCtb;
        if (order.isCtb && !order.ctbPeriod) order.ctbPeriod = currentYM();
        if (order.isCtb && !order.ctbStatus) order.ctbStatus = 'Terkumpul';
        saveOrders();
        refreshAll(order.isCtb ? `${order.nama} ditambahkan ke Daftar CTB.` : `${order.nama} dikeluarkan dari Daftar CTB.`);
      } else if (act === 'mark-ctb-sent') {
        order.ctbStatus = order.ctbStatus === 'Sudah Dikirim' ? 'Terkumpul' : 'Sudah Dikirim';
        saveOrders();
        refreshAll(`Status CTB ${order.nama}: ${order.ctbStatus}.`);
      } else if (act === 'toggle-dl-paid') {
        order.downlinePaid = !order.downlinePaid;
        saveOrders();
        refreshAll(`Komisi downline ${order.nama}: ${order.downlinePaid ? 'Sudah Dibayar' : 'Belum Dibayar'}.`);
      }
    });

    $('#btn-close-modal').addEventListener('click', closeOrderModal);
    $('#btn-cancel-modal').addEventListener('click', closeOrderModal);
    $('#order-modal').addEventListener('click', (e) => {
      if (e.target.id === 'order-modal') closeOrderModal();
    });
    $('#f-stage').addEventListener('change', toggleModalConditionalFields);
    $('#f-isDownline').addEventListener('change', toggleModalConditionalFields);
    $('#f-isCtb').addEventListener('change', toggleModalConditionalFields);

    $('#btn-parse-maps').addEventListener('click', async () => {
      const btn = $('#btn-parse-maps');
      btn.disabled = true;
      btn.textContent = '⏳ Membaca...';
      const result = await resolveMapsInput($('#f-mapsLink').value, $('#f-maps-status'));
      if (result) {
        $('#f-lat').value = result.lat;
        $('#f-lng').value = result.lng;
        if (result.nearest) {
          $('#f-odp').value = result.nearest.odp.name;
          if (result.nearest.odp.sto) $('#f-sto').value = result.nearest.odp.sto;
        }
      }
      btn.disabled = false;
      btn.textContent = '⚡ Baca';
    });

    $('#btn-find-odp').addEventListener('click', () => {
      const lat = parseFloat($('#f-lat').value);
      const lng = parseFloat($('#f-lng').value);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        showToast('Isi Latitude dan Longitude terlebih dahulu.');
        return;
      }
      const nearest = findNearestOdp(lat, lng);
      if (!nearest) {
        showToast('Belum ada data ODP. Import KML/CSV di Tab Atur terlebih dahulu.');
        return;
      }
      $('#f-odp').value = nearest.odp.name;
      if (nearest.odp.sto) $('#f-sto').value = nearest.odp.sto;
      $('#f-maps-status').textContent = `ODP terdekat ditemukan: ${nearest.odp.name} (±${nearest.distance} m).`;
      showToast(`ODP terdekat: ${nearest.odp.name} (±${nearest.distance} m)`);
    });

    $('#order-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('#f-id').value;
      const existing = id ? state.orders.find((o) => o.id === id) : null;

      const record = {
        id: id || `wo-${Date.now()}`,
        isDemo: existing ? Boolean(existing.isDemo) : false,
        stage: $('#f-stage').value,
        orderDate: $('#f-orderDate').value || todayISO(),
        psDate: $('#f-psDate').value || '',
        nama: $('#f-nama').value.trim(),
        hp: $('#f-hp').value.trim(),
        nik: $('#f-nik').value.trim(),
        email: $('#f-email').value.trim(),
        area: $('#f-area').value,
        paket: $('#f-paket').value.trim(),
        harga: Number($('#f-harga').value) || 0,
        aoi: $('#f-aoi').value.trim(),
        alamat: $('#f-alamat').value.trim(),
        mapsLink: $('#f-mapsLink').value.trim(),
        lat: $('#f-lat').value.trim(),
        lng: $('#f-lng').value.trim(),
        sto: $('#f-sto').value.trim().toUpperCase(),
        odp: $('#f-odp').value.trim(),
        teknisiName: $('#f-teknisiName').value.trim(),
        kendalaType: $('#f-kendalaType').value,
        kendalaNote: $('#f-kendalaNote').value.trim(),
        cancelStatus: $('#f-cancelStatus').value,
        cancelReason: $('#f-cancelReason').value.trim(),
        commissionSales: Number($('#f-commissionSales').value) || 0,
        billStatus: $('#f-billStatus').value,
        isDownline: $('#f-isDownline').checked,
        downlineName: $('#f-downlineName').value.trim(),
        commissionDownline: Number($('#f-commissionDownline').value) || 0,
        downlinePaid: $('#f-downlinePaid').checked,
        isCtb: $('#f-isCtb').checked,
        ctbPeriod: $('#f-ctbPeriod').value || currentYM(),
        ctbStatus: $('#f-ctbStatus').value || 'Terkumpul',
        ctbNote: $('#f-ctbNote').value.trim(),
        catatan: $('#f-catatan').value.trim()
      };

      if (existing) {
        const idx = state.orders.findIndex((o) => o.id === id);
        state.orders[idx] = record;
      } else {
        state.orders.unshift(record);
      }

      saveOrders();
      closeOrderModal();
      refreshAll(existing ? 'Data berhasil diperbarui.' : 'Data baru berhasil disimpan.');
    });

    $('#btn-delete-order').addEventListener('click', () => {
      const id = $('#f-id').value;
      if (!id) return;
      if (!confirm('Hapus data pelanggan ini secara permanen?')) return;
      state.orders = state.orders.filter((o) => o.id !== id);
      saveOrders();
      closeOrderModal();
      refreshAll('Data pelanggan dihapus.');
    });

    ['#lap-tanggal', '#lap-kegiatan', '#lap-brosur', '#lap-prospek', '#lap-deal', '#lap-lokasi', '#lap-catatan'].forEach((sel) => {
      $(sel).addEventListener('input', updateLaporanPreview);
    });
    $('#btn-add-wilayah').addEventListener('click', () => addDynamicRow('#lap-wilayah-list', 'Wilayah berikutnya...', ''));
    $('#btn-add-kompetitor').addEventListener('click', () => addDynamicRow('#lap-kompetitor-list', 'Kompetitor & info promo...', ''));

    $('#btn-lap-gps').addEventListener('click', () => {
      if (!navigator.geolocation) {
        $('#lap-gps-status').textContent = 'Perangkat/browser tidak mendukung GPS otomatis.';
        return;
      }
      $('#lap-gps-status').textContent = 'Mengambil titik GPS perangkat...';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(6);
          const lng = pos.coords.longitude.toFixed(6);
          $('#lap-lokasi').value = `https://maps.google.com/?q=${lat},${lng}`;
          $('#lap-gps-status').textContent = `Titik GPS berhasil diambil (${lat}, ${lng}).`;
          updateLaporanPreview();
        },
        () => {
          $('#lap-gps-status').textContent = 'Izin lokasi ditolak atau GPS tidak aktif. Tempel link Maps secara manual.';
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });

    $('#btn-lap-copy').addEventListener('click', () => copyText($('#lap-preview').value, 'Laporan Sore disalin.'));
    $('#btn-lap-wa').addEventListener('click', () => {
      const target = (state.settings.groups.reportWa || '').trim();
      const text = $('#lap-preview').value;
      if (target && /^https?:\/\//i.test(target)) {
        copyText(text, 'Laporan disalin. Membuka grup WA...');
        window.open(target, '_blank', 'noopener');
      } else {
        openWhatsApp(target, text);
      }
    });
    $('#btn-lap-tg').addEventListener('click', () => openTelegram(state.settings.groups.reportTg, $('#lap-preview').value));
    $('#btn-lap-save').addEventListener('click', () => {
      state.reports.unshift({
        id: `rep-${Date.now()}`,
        date: $('#lap-tanggal').value || todayISO(),
        brosur: Number($('#lap-brosur').value) || 0,
        prospek: Number($('#lap-prospek').value) || 0,
        deal: Number($('#lap-deal').value) || 0,
        text: $('#lap-preview').value
      });
      state.reports = state.reports.slice(0, 30);
      saveReports();
      state.checklist.items.laporan_sore = true;
      saveChecklist();
      renderBeranda();
      renderLaporanHistory();
      showToast('Riwayat Laporan Sore disimpan & checklist ditandai selesai.');
    });

    $('#btn-reset-laporan').addEventListener('click', () => {
      $('#lap-tanggal').value = todayISO();
      $('#lap-kegiatan').value = '';
      $('#lap-brosur').value = 0;
      $('#lap-prospek').value = 0;
      $('#lap-deal').value = 0;
      $('#lap-lokasi').value = '';
      $('#lap-catatan').value = '';
      $('#lap-wilayah-list').innerHTML = '';
      $('#lap-kompetitor-list').innerHTML = '';
      initLaporanForm();
      showToast('Form Laporan Sore direset.');
    });

    $('#lap-history-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-copy-report]');
      if (!btn) return;
      const rep = state.reports.find((r) => r.id === btn.getAttribute('data-copy-report'));
      if (rep) copyText(rep.text, 'Riwayat laporan disalin.');
    });

    $('#btn-save-settings').addEventListener('click', collectAndSaveSettings);
    $('#btn-save-settings-top').addEventListener('click', collectAndSaveSettings);
    $('#btn-reset-official-links').addEventListener('click', () => {
      $('#set-link-digipos').value = OFFICIAL_LINKS.digipos;
      $('#set-link-zoomPagi').value = OFFICIAL_LINKS.zoomPagi;
      $('#set-link-absenZoom').value = OFFICIAL_LINKS.absenZoom;
      collectAndSaveSettings();
    });

    $('#btn-add-teknisi').addEventListener('click', () => {
      state.settings.teknisi.push({ name: '', phone: '', area: '' });
      renderTeknisiSettings();
    });
    $('#set-teknisi-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-del-tek]');
      if (!btn) return;
      state.settings.teknisi.splice(Number(btn.getAttribute('data-del-tek')), 1);
      renderTeknisiSettings();
    });

    $('#btn-import-odp').addEventListener('click', () => {
      const file = $('#odp-file-input').files[0];
      if (!file) { showToast('Pilih file KML atau CSV terlebih dahulu.'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || '');
        const isKml = file.name.toLowerCase().endsWith('.kml') || text.includes('<Placemark');
        const parsed = isKml ? parseKmlOdps(text) : parseCsvOdps(text);
        if (!parsed.length) {
          showToast('Tidak ditemukan koordinat ODP yang valid pada file tersebut.');
          return;
        }
        const existingNames = new Set(state.odps.map((o) => o.name));
        let added = 0;
        parsed.forEach((o) => {
          if (!existingNames.has(o.name)) {
            state.odps.push(o);
            existingNames.add(o.name);
            added++;
          }
        });
        saveOdps();
        renderOdpPreview();
        $('#odp-file-input').value = '';
        showToast(`Import selesai: ${added} ODP baru ditambahkan (Total: ${state.odps.length}).`);
      };
      reader.readAsText(file);
    });

    $('#btn-clear-odp').addEventListener('click', () => {
      if (!confirm('Hapus seluruh data ODP tersimpan?')) return;
      state.odps = [];
      saveOdps();
      renderOdpPreview();
      showToast('Seluruh data ODP telah dihapus.');
    });
    $('#odp-quick-search').addEventListener('input', renderOdpPreview);

    $('#btn-download-backup').addEventListener('click', () => {
      const payload = {
        app: 'Ruang Kerja 18+',
        version: '2.0',
        exportedAt: new Date().toISOString(),
        orders: state.orders,
        odps: state.odps,
        settings: state.settings,
        checklist: state.checklist,
        reports: state.reports
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ruang-kerja-18plus-backup-${todayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Backup JSON berhasil diunduh.');
    });

    $('#restore-file-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result || ''));
          if (!data || typeof data !== 'object') throw new Error('Format tidak valid');
          if (Array.isArray(data.orders)) writeJSON(KEYS.orders, data.orders);
          if (Array.isArray(data.odps)) writeJSON(KEYS.odps, data.odps);
          if (data.settings && typeof data.settings === 'object') writeJSON(KEYS.settings, data.settings);
          if (data.checklist && typeof data.checklist === 'object') writeJSON(KEYS.checklist, data.checklist);
          if (Array.isArray(data.reports)) writeJSON(KEYS.reports, data.reports);
          refreshAll('Restore Backup JSON berhasil dimuat.');
        } catch (err) {
          showToast('File JSON tidak valid atau rusak.');
        }
        e.target.value = '';
      };
      reader.readAsText(file);
    });

    $('#btn-factory-reset').addEventListener('click', () => {
      if (!confirm('PERINGATAN: Hapus SEMUA data order, ODP, laporan, dan pengaturan di browser ini?')) return;
      Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
      refreshAll('Semua data lokal telah direset ke kondisi awal.');
    });
  }

  global.RK18_APP = {
    refreshAll: refreshAll
  };

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    refreshAll();
    initLaporanForm();
  });
})(window);
