/**
 * Vercel Serverless Function: /api/resolve-maps
 * Membuka link pendek Google Maps (maps.app.goo.gl / goo.gl/maps) secara gratis
 * dan mengembalikan koordinat (lat, lng) + URL akhir.
 */

function extractCoords(text) {
  if (!text) return null;
  let str = String(text);
  try { str = decodeURIComponent(str); } catch (_) {}

  let m = str.match(/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/);
  if (m) return { lat: parseFloat(m[1]), lng: parseFloat(m[2]) };

  m = str.match(/@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/);
  if (m) return { lat: parseFloat(m[1]), lng: parseFloat(m[2]) };

  m = str.match(/[?&](?:q|ll|query|center)=(-?\d{1,2}\.\d+)(?:,|%2C|\s)+(-?\d{1,3}\.\d+)/i);
  if (m) return { lat: parseFloat(m[1]), lng: parseFloat(m[2]) };

  m = str.match(/\/search\/(-?\d{1,2}\.\d+),\s*\+?(-?\d{1,3}\.\d+)/i);
  if (m) return { lat: parseFloat(m[1]), lng: parseFloat(m[2]) };

  m = str.match(/\[null,null,(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)\]/);
  if (m) return { lat: parseFloat(m[1]), lng: parseFloat(m[2]) };

  return null;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const rawUrl = (req.query && req.query.url ? String(req.query.url) : '').trim();
  if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
    return res.status(400).json({ error: 'URL tidak valid' });
  }

  // Cek apakah sudah ada koordinat langsung di URL
  const direct = extractCoords(rawUrl);
  if (direct) {
    return res.status(200).json({ lat: direct.lat, lng: direct.lng, resolvedUrl: rawUrl });
  }

  try {
    const response = await fetch(rawUrl, {
      method: 'GET',
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
        'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8'
      }
    });

    const finalUrl = response.url || rawUrl;
    let coords = extractCoords(finalUrl);

    if (!coords) {
      const html = await response.text();
      coords = extractCoords(html);
    }

    if (coords) {
      return res.status(200).json({ lat: coords.lat, lng: coords.lng, resolvedUrl: finalUrl });
    }
    return res.status(200).json({ lat: null, lng: null, resolvedUrl: finalUrl });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal membuka link Maps', detail: err.message });
  }
};
