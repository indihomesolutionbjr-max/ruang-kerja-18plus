// Netlify Function: Auto-Baca Link Pendek Google Maps -> Koordinat (Lat, Lng)
// Endpoint: /.netlify/functions/resolve-maps?url=https://maps.app.goo.gl/...

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Content-Type': 'application/json; charset=utf-8'
};

function isValidCoord(lat, lng) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 && lat <= 90 &&
    lng >= -180 && lng <= 180 &&
    !(lat === 0 && lng === 0)
  );
}

function extractCoordsFromText(text) {
  if (!text) return null;
  let decoded = text;
  try { decoded = decodeURIComponent(text); } catch (_) {}

  // Prioritas 1: Pin exact coordinates (!3dLAT!4dLNG)
  const pinMatches = [...decoded.matchAll(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/g)];
  if (pinMatches.length > 0) {
    const last = pinMatches[pinMatches.length - 1];
    const lat = parseFloat(last[1]);
    const lng = parseFloat(last[2]);
    if (isValidCoord(lat, lng)) return { lat, lng, source: 'pin_3d4d' };
  }

  // Prioritas 2: Query parameter q=, ll=, query=, destination=, center=
  const qPatterns = [
    /[?&](?:q|ll|query|destination|center|sll)=(-?\d+\.\d+)[,\s+]+(-?\d+\.\d+)/i,
    /\/(?:place|search|dir)\/(-?\d+\.\d+)[,\s+]+(-?\d+\.\d+)/i,
    /@(-?\d+\.\d+),(-?\d+\.\d+)/
  ];
  for (const rx of qPatterns) {
    const m = decoded.match(rx);
    if (m) {
      const lat = parseFloat(m[1]);
      const lng = parseFloat(m[2]);
      if (isValidCoord(lat, lng)) return { lat, lng, source: 'url_pattern' };
    }
  }

  // Prioritas 3: Raw coordinates string "-7.397123, 109.697456"
  const raw = decoded.trim().match(/^(-?\d{1,2}\.\d{3,})[,\s]+(-?\d{1,3}\.\d{3,})$/);
  if (raw) {
    const lat = parseFloat(raw[1]);
    const lng = parseFloat(raw[2]);
    if (isValidCoord(lat, lng)) return { lat, lng, source: 'raw' };
  }

  return null;
}

function extractCoordsFromHtml(html) {
  if (!html) return null;
  // Cek pola !3d...!4d... di dalam HTML / meta tag
  const fromUrlStyle = extractCoordsFromText(html);
  if (fromUrlStyle) return fromUrlStyle;

  // Cek meta og:image staticmap center=lat%2Clng
  const centerMatch = html.match(/center=(-?\d+\.\d+)(?:%2C|,)(-?\d+\.\d+)/i);
  if (centerMatch) {
    const lat = parseFloat(centerMatch[1]);
    const lng = parseFloat(centerMatch[2]);
    if (isValidCoord(lat, lng)) return { lat, lng, source: 'og_center' };
  }

  // Cek pola array JSON Google Maps [null,null,-7.xxxx,109.xxxx]
  const arrMatch = html.match(/\[null,null,(-?\d+\.\d{4,}),(-?\d+\.\d{4,})\]/);
  if (arrMatch) {
    const lat = parseFloat(arrMatch[1]);
    const lng = parseFloat(arrMatch[2]);
    if (isValidCoord(lat, lng)) return { lat, lng, source: 'json_array' };
  }

  return null;
}

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' };
  }

  try {
    let inputUrl = '';
    if (event.httpMethod === 'POST' && event.body) {
      const body = JSON.parse(event.body);
      inputUrl = (body.url || '').trim();
    } else {
      inputUrl = ((event.queryStringParameters && event.queryStringParameters.url) || '').trim();
    }

    if (!inputUrl) {
      return {
        statusCode: 400,
        headers: CORS_HEADERS,
        body: JSON.stringify({ ok: false, error: 'Parameter url kosong.' })
      };
    }

    // Jika di dalam teks WA ada kalimat + link, ambil linknya dulu
    const urlExtract = inputUrl.match(/https?:\/\/[^\s]+/i);
    const cleanInput = urlExtract ? urlExtract[0] : inputUrl;

    // Cek apakah sudah langsung memuat koordinat
    const direct = extractCoordsFromText(cleanInput);
    if (direct) {
      return {
        statusCode: 200,
        headers: CORS_HEADERS,
        body: JSON.stringify({
          ok: true,
          lat: direct.lat,
          lng: direct.lng,
          coords: `${direct.lat.toFixed(6)}, ${direct.lng.toFixed(6)}`,
          originalUrl: cleanInput,
          resolvedUrl: cleanInput,
          source: direct.source
        })
      };
    }

    if (!/^https?:\/\//i.test(cleanInput)) {
      return {
        statusCode: 400,
        headers: CORS_HEADERS,
        body: JSON.stringify({ ok: false, error: 'Format link atau koordinat tidak dikenali.' })
      };
    }

    // Ikuti redirect secara bertahap (maks 8 hop) untuk menangkap URL tujuan Google Maps
    let currentUrl = cleanInput;
    let found = null;
    const ua = 'Mozilla/5.0 (Linux; Android 13; SM-X510) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

    for (let hop = 0; hop < 8; hop++) {
      const res = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        headers: {
          'User-Agent': ua,
          'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8'
        }
      });

      const loc = res.headers.get('location');
      if (loc && res.status >= 300 && res.status < 400) {
        currentUrl = new URL(loc, currentUrl).toString();
        found = extractCoordsFromText(currentUrl);
        if (found) break;
        continue;
      }

      // Sudah di tujuan akhir, coba baca URL & isi HTML
      found = extractCoordsFromText(currentUrl);
      if (found) break;

      const html = await res.text();
      found = extractCoordsFromHtml(html);
      break;
    }

    if (!found) {
      return {
        statusCode: 422,
        headers: CORS_HEADERS,
        body: JSON.stringify({
          ok: false,
          error: 'Koordinat tidak ditemukan di link tersebut. Coba buka link di Maps lalu salin koordinatnya manual.',
          originalUrl: cleanInput,
          resolvedUrl: currentUrl
        })
      };
    }

    return {
      statusCode: 200,
      headers: CORS_HEADERS,
      body: JSON.stringify({
        ok: true,
        lat: found.lat,
        lng: found.lng,
        coords: `${found.lat.toFixed(6)}, ${found.lng.toFixed(6)}`,
        originalUrl: cleanInput,
        resolvedUrl: currentUrl,
        source: found.source
      })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({
        ok: false,
        error: 'Gagal membaca link Maps: ' + (err && err.message ? err.message : 'Unknown error')
      })
    };
  }
};
