const PROJECT_ID = 'ruang-kerja-18plus';
const FS_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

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

async function getMainState() {
  const res = await fetch(`${FS_BASE}/rk18_state/main`);
  if (!res.ok) throw new Error('Gagal baca Firestore');
  const data = await res.json();
  const fields = data.fields || {};
  const out = {};
  for (const [k, v] of Object.entries(fields)) out[k] = fromFsVal(v);
  return out;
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

export default async function handler(req, res) {
  const chatId = process.env.TELEGRAM_CHAT_ID;
  const type = String(req.query?.type || 'pagi').toLowerCase();

  if (!chatId) {
    return res.status(500).json({ ok: false, error: 'TELEGRAM_CHAT_ID belum diset' });
  }

  try {
    const state = await getMainState();
    const orders = Array.isArray(state.orders) ? state.orders : [];

    // 1. ALARM PAGI (08.30 WIB) - WO H+2/H+3+ & Kendala
    if (type === 'pagi') {
      const activeWo = orders.filter((o) => {
        const st = String(o.status || '').toLowerCase();
        return st.includes('wo') || st.includes('kendala') || st.includes('input') || st.includes('progres');
      });
      const aged = activeWo.filter(
        (o) =>
          daysSince(o.date || o.createdAt || o.tglInput) >= 2 ||
          String(o.status || '').toLowerCase().includes('kendala')
      );

      let text = `☀️ *Selamat Pagi, Mas Rudi! (08.30 WIB)*\nJangan lupa cek absen/briefing pagi ya.\n\n`;
      if (!aged.length) {
        text += `✅ *Status WO:* Aman! Tidak ada WO usia H+2/H+3+ atau kendala aktif.`;
      } else {
        const lines = aged.slice(0, 15).map((o, i) => {
          const d = daysSince(o.date || o.createdAt || o.tglInput);
          return `${i + 1}. *${o.name || o.nama || '-'}* (H+${d}) — ${o.status || '-'}`;
        });
        text += `🚨 *WO Perlu Kawalan (${aged.length}):*\n${lines.join('\n')}`;
      }

      await tg('sendMessage', { chat_id: chatId, text, parse_mode: 'Markdown' });
      return res.status(200).json({ ok: true, type });
    }

    // 2. ALARM BILL 1-2 (10.00 WIB tgl 4, 15, 20)
    if (type === 'bill') {
      const psList = orders.filter((o) => {
        const st = String(o.status || '').toLowerCase();
        return (st === 'ps' || st.includes('aktif')) && !o.billPaid;
      });

      if (!psList.length) {
        await tg('sendMessage', {
          chat_id: chatId,
          text: `💳 *Pengingat Bill 1–2 (10.00 WIB)*\n\n✅ Semua pelanggan Bill 1–2 sudah beres/lunas!`
        });
      } else {
        const top = psList.slice(0, 10);
        const lines = top.map((o, i) => `${i + 1}. *${o.name || o.nama || '-'}* (${o.phone || o.hp || '-'})`);
        const buttons = top.map((o) => [
          { text: `✅ Tandai Lunas: ${o.name || o.nama || 'Pelanggan'}`, callback_data: `lunas:${o.id}` }
        ]);
        await tg('sendMessage', {
          chat_id: chatId,
          text: `💳 *Pengingat Bill 1–2 Belum Lunas (${psList.length})*\n\n${lines.join('\n')}\n\nKetuk tombol di bawah jika sudah bayar:`,
          parse_mode: 'Markdown',
          reply_markup: { inline_keyboard: buttons }
        });
      }
      return res.status(200).json({ ok: true, type });
    }

    // 3. ALARM SORE (17.00 WIB) - Laporan Sore
    if (type === 'sore') {
      const nowMonth = new Date().toISOString().slice(0, 7);
      const psCount = orders.filter((o) => {
        const st = String(o.status || '').toLowerCase();
        const dt = String(o.psDate || o.date || '').slice(0, 7);
        return st === 'ps' && dt === nowMonth;
      }).length;
      const sisa = Math.max(0, 35 - psCount);

      await tg('sendMessage', {
        chat_id: chatId,
        text:
          `🌇 *Waktunya Laporan Sore (17.00 WIB)*\n\n` +
          `Jangan lupa kirim rekap aktivitas harian hari ini di Ruang Kerja 18+.\n\n` +
          `📊 Progres PS Bulan Ini: *${psCount} / 35 PS* (Sisa *${sisa} PS*)`,
        parse_mode: 'Markdown'
      });
      return res.status(200).json({ ok: true, type });
    }

    // 4. REKAP MINGGU (19.00 WIB)
    if (type === 'minggu') {
      const nowMonth = new Date().toISOString().slice(0, 7);
      const psCount = orders.filter((o) => {
        const st = String(o.status || '').toLowerCase();
        const dt = String(o.psDate || o.date || '').slice(0, 7);
        return st === 'ps' && dt === nowMonth;
      }).length;
      const prospekCount = orders.filter((o) => String(o.status || '').toLowerCase().includes('prospek')).length;
      const sisa = Math.max(0, 35 - psCount);

      await tg('sendMessage', {
        chat_id: chatId,
        text:
          `📅 *Rekap Mingguan — Ruang Kerja 18+*\n\n` +
          `✅ PS Bulan Ini: *${psCount} PS*\n` +
          `🎯 Target: *35 PS* (Sisa *${sisa} PS*)\n` +
          `📝 Total Prospek Aktif: *${prospekCount}*\n\n` +
          `Selamat istirahat, siap gas lagi besok Senin! 💪`,
        parse_mode: 'Markdown'
      });
      return res.status(200).json({ ok: true, type });
    }

    return res.status(200).json({ ok: true, message: 'Type tidak dikenal' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, error: err.message });
  }
}
