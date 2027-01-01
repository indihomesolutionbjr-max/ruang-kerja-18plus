const PROJECT_ID = 'ruang-kerja-18plus';
const FS_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

// Helper: konversi format Firestore REST <-> JS biasa
function fromFsVal(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromFsVal);
  if ('mapValue' in v) {
    const obj = {};
    for (const [k, val] of Object.entries(v.mapValue.fields || {})) {
      obj[k] = fromFsVal(val);
    }
    return obj;
  }
  return null;
}

function toFsVal(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'string') return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toFsVal) } };
  if (typeof v === 'object') {
    const fields = {};
    for (const [k, val] of Object.entries(v)) {
      if (val !== undefined) fields[k] = toFsVal(val);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(v) };
}

async function getMainState() {
  const res = await fetch(`${FS_BASE}/rk18_state/main`);
  if (!res.ok) throw new Error('Gagal baca Firestore');
  const data = await res.json();
  const fields = data.fields || {};
  const out = {};
  for (const [k, v] of Object.entries(fields)) out[k] = fromFsVal(v);
  return out;
}

async function saveOrders(orders) {
  const url = `${FS_BASE}/rk18_state/main?updateMask.fieldPaths=orders&updateMask.fieldPaths=updatedAt`;
  const body = {
    fields: {
      orders: toFsVal(orders),
      updatedAt: toFsVal(Date.now())
    }
  };
  await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
}

async function tg(method, payload) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

function daysSince(dateStr) {
  if (!dateStr) return 0;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 0;
  return Math.floor((Date.now() - d.getTime()) / 86400000);
}

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).send('Bot Asisten Mas Rudi aktif!');
  }

  const allowedChat = String(process.env.TELEGRAM_CHAT_ID || '');
  const update = req.body || {};

  try {
    // 1. Handle tombol inline (Tandai Lunas Bill 1-2)
    if (update.callback_query) {
      const cb = update.callback_query;
      const chatId = String(cb.message?.chat?.id || '');
      if (allowedChat && chatId !== allowedChat) return res.status(200).end();

      const data = cb.data || '';
      if (data.startsWith('lunas:')) {
        const orderId = data.replace('lunas:', '');
        const state = await getMainState();
        const orders = Array.isArray(state.orders) ? state.orders : [];
        let nama = 'Pelanggan';
        const updated = orders.map((o) => {
          if (String(o.id) === String(orderId)) {
            nama = o.name || o.nama || 'Pelanggan';
            return { ...o, billPaid: true, billPaidAt: new Date().toISOString().slice(0, 10) };
          }
          return o;
        });
        await saveOrders(updated);
        await tg('answerCallbackQuery', {
          callback_query_id: cb.id,
          text: `✅ ${nama} ditandai LUNAS!`
        });
        await tg('sendMessage', {
          chat_id: chatId,
          text: `✅ *${nama}* sudah ditandai *LUNAS* di Ruang Kerja 18+.\nKloter berikutnya otomatis dilewati.`,
          parse_mode: 'Markdown'
        });
      }
      return res.status(200).end();
    }

    const msg = update.message;
    if (!msg) return res.status(200).end();

    const chatId = String(msg.chat?.id || '');
    if (allowedChat && chatId !== allowedChat) {
      return res.status(200).end();
    }

    // 2. Handle Sharelok -> Cek ODP Terdekat
    if (msg.location) {
      const { latitude, longitude } = msg.location;
      await tg('sendMessage', { chat_id: chatId, text: '🔎 Mencari ODP terdekat dari titik lokasi...' });

      const listRes = await fetch(`${FS_BASE}/rk18_odp_chunks?pageSize=50`);
      const listData = await listRes.json();
      const docs = listData.documents || [];
      const nearest = [];

      for (const doc of docs) {
        const rows = fromFsVal(doc.fields?.rows || doc.fields?.data || doc.fields?.items) || [];
        for (const r of rows) {
          const lat = Number(r[2]);
          const lng = Number(r[3]);
          if (!lat || !lng) continue;
          const dist = haversineMeters(latitude, longitude, lat, lng);
          if (dist <= 2000) {
            nearest.push({
              name: r[0] || '-',
              sto: r[1] || '-',
              dist,
              route: Math.round(dist * 1.28),
              av: r[4],
              kec: r[5] || '',
              kel: r[6] || ''
            });
          }
        }
      }

      nearest.sort((a, b) => a.dist - b.dist);
      const top5 = nearest.slice(0, 5);

      if (!top5.length) {
        await tg('sendMessage', {
          chat_id: chatId,
          text: '⚠️ Tidak ada ODP dalam radius 2 km dari titik tersebut (atau data ODP belum di-sync ke Cloud).'
        });
      } else {
        const lines = top5.map((o, idx) => {
          const avText = o.av === null || o.av === undefined ? '?' : o.av;
          return `${idx + 1}. *${o.name}* (${o.sto})\n   📏 Udara: ${o.dist}m | Rute: ~${o.route}m | AVAI: *${avText}*`;
        });
        await tg('sendMessage', {
          chat_id: chatId,
          text: `📡 *5 ODP Terdekat*\n\n${lines.join('\n\n')}`,
          parse_mode: 'Markdown'
        });
      }
      return res.status(200).end();
    }

    const text = (msg.text || '').trim();

    // 3. Menu utama
    if (text === '/start' || text === '/menu') {
      await tg('sendMessage', {
        chat_id: chatId,
        text:
          `👋 Halo Mas Rudi! *Asisten Ruang Kerja 18+* siap jalan.\n\n` +
          `📌 *Perintah Cepat:*\n` +
          `• /wo — Cek WO H+2/H+3+ & Kendala\n` +
          `• /bill — Cek pelanggan Bill 1–2 belum lunas\n` +
          `• /rekap — Cek progres PS vs target 35\n` +
          `• \`/prospek Nama | No HP | Paket\` — Simpan prospek ke aplikasi\n` +
          `• 📍 *Kirim Sharelok* — Cek 5 ODP terdekat + AVAI`,
        parse_mode: 'Markdown'
      });
      return res.status(200).end();
    }

    // 4. Cek WO H+2 / H+3+ & Kendala
    if (text === '/wo') {
      const state = await getMainState();
      const orders = Array.isArray(state.orders) ? state.orders : [];
      const activeWo = orders.filter((o) => {
        const st = String(o.status || '').toLowerCase();
        return st.includes('wo') || st.includes('kendala') || st.includes('input') || st.includes('progres');
      });

      const aged = activeWo.filter((o) => daysSince(o.date || o.createdAt || o.tglInput) >= 2 || String(o.status || '').toLowerCase().includes('kendala'));

      if (!aged.length) {
        await tg('sendMessage', { chat_id: chatId, text: '✅ Aman, Mas! Tidak ada WO usia H+2/H+3+ atau kendala aktif.' });
      } else {
        const lines = aged.slice(0, 15).map((o, i) => {
          const d = daysSince(o.date || o.createdAt || o.tglInput);
          return `${i + 1}. *${o.name || o.nama || '-'}* (H+${d})\n   Status: ${o.status || '-'} | ${o.paket || o.package || '-'}`;
        });
        await tg('sendMessage', {
          chat_id: chatId,
          text: `🚨 *Daftar WO H+2/H+3+ & Kendala (${aged.length})*\n\n${lines.join('\n\n')}`,
          parse_mode: 'Markdown'
        });
      }
      return res.status(200).end();
    }

    // 5. Cek Bill 1-2 + Tombol Tandai Lunas
    if (text === '/bill') {
      const state = await getMainState();
      const orders = Array.isArray(state.orders) ? state.orders : [];
      const psList = orders.filter((o) => {
        const st = String(o.status || '').toLowerCase();
        return (st === 'ps' || st.includes('aktif')) && !o.billPaid;
      });

      if (!psList.length) {
        await tg('sendMessage', { chat_id: chatId, text: '✅ Semua pelanggan Bill 1–2 sudah beres/lunas!' });
      } else {
        const top = psList.slice(0, 10);
        const lines = top.map((o, i) => `${i + 1}. *${o.name || o.nama || '-'}* (${o.phone || o.hp || '-'})`);
        const buttons = top.map((o) => [{ text: `✅ Tandai Lunas: ${o.name || o.nama || 'Pelanggan'}`, callback_data: `lunas:${o.id}` }]);
        await tg('sendMessage', {
          chat_id: chatId,
          text: `💳 *Pengingat Bill 1–2 Belum Lunas (${psList.length})*\n\n${lines.join('\n')}\n\nKetuk tombol di bawah jika sudah bayar:`,
          parse_mode: 'Markdown',
          reply_markup: { inline_keyboard: buttons }
        });
      }
      return res.status(200).end();
    }

    // 6. Lempar Prospek Cepat
    if (text.toLowerCase().startsWith('/prospek')) {
      const raw = text.replace(/^\/prospek\s*/i, '');
      const parts = raw.split('|').map((s) => s.trim());
      if (parts.length < 2 || !parts[0]) {
        await tg('sendMessage', {
          chat_id: chatId,
          text: 'Format salah, Mas. Pakai:\n`/prospek Nama | No HP | Paket`',
          parse_mode: 'Markdown'
        });
        return res.status(200).end();
      }
      const [nama, hp, paket = 'IndiHome'] = parts;
      const state = await getMainState();
      const orders = Array.isArray(state.orders) ? state.orders : [];
      const newItem = {
        id: 'tg_' + Date.now(),
        name: nama,
        nama,
        phone: hp,
        hp,
        paket,
        status: 'Prospek',
        date: new Date().toISOString().slice(0, 10),
        createdAt: Date.now(),
        source: 'Telegram Bot'
      };
      orders.unshift(newItem);
      await saveOrders(orders);
      await tg('sendMessage', {
        chat_id: chatId,
        text: `✅ Prospek *${nama}* (${hp} - ${paket}) berhasil masuk ke *Ruang Kerja 18+*!`,
        parse_mode: 'Markdown'
      });
      return res.status(200).end();
    }

    // 7. Rekap PS Bulanan
    if (text === '/rekap') {
      const state = await getMainState();
      const orders = Array.isArray(state.orders) ? state.orders : [];
      const nowMonth = new Date().toISOString().slice(0, 7);
      const psCount = orders.filter((o) => {
        const st = String(o.status || '').toLowerCase();
        const dt = String(o.psDate || o.date || '').slice(0, 7);
        return st === 'ps' && dt === nowMonth;
      }).length;
      const target = 35;
      const sisa = Math.max(0, target - psCount);
      await tg('sendMessage', {
        chat_id: chatId,
        text: `📊 *Rekap PS Bulan Ini (${nowMonth})*\n\n✅ Tercapai: *${psCount} PS*\n🎯 Target: *${target} PS*\n🔥 Sisa Target: *${sisa} PS*`,
        parse_mode: 'Markdown'
      });
      return res.status(200).end();
    }

    await tg('sendMessage', {
      chat_id: chatId,
      text: 'Ketik /menu untuk lihat daftar perintah, atau kirim *Sharelok* untuk cek ODP terdekat.',
      parse_mode: 'Markdown'
    });
    return res.status(200).end();
  } catch (err) {
    console.error(err);
    return res.status(200).end();
  }
}
