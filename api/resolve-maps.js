/**
 * Vercel Serverless Function: /api/resolve-maps (v2)
 * Membaca link pendek maps.app.goo.gl / goo.gl/maps tahap demi tahap
 * agar lolos redirect/consent Google dan selalu dapat koordinat (lat, lng).
 */

function isValidCoord(lat, lng) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 && lat <= 90 &&
    lng >= -180 && lng <= 180 &&
    !(Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001)
  );
}

function extractCoords(text) {
  if (!text) return null;
  let str = String(text);
  try { str = decodeURIComponent(str); } catch (_) {}
  str = str.replace(/\\u0026/g, '&').replace(/&amp;/g, '&');

  const patterns = [
    /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/,
    /@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/,
    /[?&](?:q|ll|query|center)=(-?\d{1,2}\.\d+)(?:,|%2C|\s|\+)+(-?\d{1,3}\.\d+)/i,
    /\/search\/(-?\d{1,2}\.\d+),\s*\+?(-?\d{1,3}\.\d+)/i,
    /\[null,null,(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)\]/
  ];

  for (const re of patterns) {
    const m = str.match(re);
    if (m) {
      const lat = parseFloat(m[1]);
      const lng = parseFloat(m[2]);
      if (isValidCoord(lat, lng)) return { lat, lng };
    }
  }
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

  let coords = extractCoords(rawUrl);
  if (coords) {
    return res.status(200).json({ lat: coords.lat, lng: coords.lng, resolvedUrl: rawUrl });
  }

  const headers = {
    'User-Agent': 'Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
    'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8',
    'Cookie': 'CONSENT=YES+cb.20210720-07-p0.en+FX+410; SOCS=CAI'
  };

  let currentUrl = rawUrl;
  let finalHtml = '';

  try {
    for (let i = 0; i < 6; i++) {
      const r = await fetch(currentUrl, { method: 'GET', redirect: 'manual', headers });
      const loc = r.headers.get('location');

      if (loc) {
        const nextUrl = new URL(loc, currentUrl).href;
        coords = extractCoords(nextUrl);
        if (coords) {
          return res.status(200).json({ lat: coords.lat, lng: coords.lng, resolvedUrl: nextUrl });
        }
        if (/consent\.google\./i.test(nextUrl)) {
          const cont = new URL(nextUrl).searchParams.get('continue');
          if (cont) {
            coords = extractCoords(cont);
            if (coords) {
              return res.status(200).json({ lat: coords.lat, lng: coords.lng, resolvedUrl: cont });
            }
            currentUrl = cont;
            continue;
          }
        }
        currentUrl = nextUrl;
        continue;
      }

      finalHtml = await r.text();
      break;
    }

    if (!coords && finalHtml) {
      coords = extractCoords(finalHtml);
    }

    return res.status(200).json({
      lat: coords ? coords.lat : null,
      lng: coords ? coords.lng : null,
      resolvedUrl: currentUrl
    });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal membuka link Maps', detail: err.message });
  }
};
