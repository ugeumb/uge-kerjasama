/* ===================== PETA SEBARAN MITRA ===================== */
/* Satu mesin gambar dipakai dua tempat: peta statis di layar masuk dan peta interaktif (globe 3D atau peta datar). */

const WARNA_PETA = { aktif: '#34D399', segera: '#FBBF24', kedaluwarsa: '#F87171', tanpa_dokumen: '#94A3B8' };
const NAMA_STATUS_PETA = { aktif: 'Aktif', segera: 'Segera berakhir', kedaluwarsa: 'Sudah berakhir', tanpa_dokumen: 'Belum ada dokumen' };

/* Nama negara dalam bahasa Indonesia atau Inggris -> nama pada data peta. */
const ALIAS_NEGARA = {
  'amerika serikat': 'United States of America', 'as': 'United States of America', 'usa': 'United States of America', 'us': 'United States of America', 'united states': 'United States of America', 'amerika': 'United States of America',
  'inggris': 'United Kingdom', 'britania raya': 'United Kingdom', 'uk': 'United Kingdom', 'great britain': 'United Kingdom', 'england': 'United Kingdom',
  'korea selatan': 'South Korea', 'korea': 'South Korea', 'republic of korea': 'South Korea', 'korea utara': 'North Korea',
  'tiongkok': 'China', 'cina': 'China', 'republik rakyat tiongkok': 'China', 'prc': 'China', 'rrt': 'China', 'republic of china': 'Taiwan',
  'makau': 'Macao', 'macau': 'Macao', 'jepang': 'Japan', 'jerman': 'Germany', 'belanda': 'Netherlands', 'prancis': 'France', 'perancis': 'France', 'spanyol': 'Spain',
  'italia': 'Italy', 'rusia': 'Russia', 'turki': 'Turkey', 'turkiye': 'Turkey', 'mesir': 'Egypt', 'arab saudi': 'Saudi Arabia', 'saudi': 'Saudi Arabia',
  'uni emirat arab': 'United Arab Emirates', 'uea': 'United Arab Emirates', 'uae': 'United Arab Emirates', 'filipina': 'Philippines', 'singapura': 'Singapore',
  'kamboja': 'Cambodia', 'burma': 'Myanmar', 'irak': 'Iraq', 'yordania': 'Jordan', 'libanon': 'Lebanon', 'suriah': 'Syria', 'palestina': 'Palestine', 'maroko': 'Morocco',
  'aljazair': 'Algeria', 'afrika selatan': 'South Africa', 'selandia baru': 'New Zealand', 'kanada': 'Canada', 'meksiko': 'Mexico', 'brasil': 'Brazil', 'cile': 'Chile',
  'chili': 'Chile', 'kolombia': 'Colombia', 'swiss': 'Switzerland', 'belgia': 'Belgium', 'swedia': 'Sweden', 'norwegia': 'Norway', 'finlandia': 'Finland', 'polandia': 'Poland',
  'ceko': 'Czechia', 'czech republic': 'Czechia', 'hungaria': 'Hungary', 'yunani': 'Greece', 'irlandia': 'Ireland', 'ukraina': 'Ukraine', 'brunei darussalam': 'Brunei',
  'timor leste': 'Timor-Leste', 'papua nugini': 'Papua New Guinea', 'katar': 'Qatar', 'yaman': 'Yemen', 'kuba': 'Cuba', 'islandia': 'Iceland', 'rumania': 'Romania',
  'kroasia': 'Croatia', 'slowakia': 'Slovakia', 'kirgistan': 'Kyrgyzstan', 'maladewa': 'Maldives', 'madagaskar': 'Madagascar', 'mozambik': 'Mozambique', 'kamerun': 'Cameroon',
  'pantai gading': "Côte d'Ivoire", 'republik demokratik kongo': 'Dem. Rep. Congo', 'tanzania': 'Tanzania', 'thai': 'Thailand', 'siprus': 'Cyprus', 'selandia': 'New Zealand'
};

/* Kota-kota di Indonesia: [lintang, bujur]. Dipakai bila lokasi belum dihitung server. */
const KOTA_ID = {
  'jakarta': [-6.21, 106.85], 'bandung': [-6.91, 107.61], 'surabaya': [-7.26, 112.75], 'yogyakarta': [-7.80, 110.36], 'semarang': [-6.97, 110.42], 'malang': [-7.98, 112.63],
  'medan': [3.59, 98.67], 'padang': [-0.95, 100.35], 'palembang': [-2.98, 104.76], 'pekanbaru': [0.51, 101.45], 'jambi': [-1.61, 103.61], 'bengkulu': [-3.80, 102.26],
  'bandar lampung': [-5.43, 105.26], 'lampung': [-5.43, 105.26], 'banda aceh': [5.55, 95.32], 'aceh': [5.55, 95.32], 'batam': [1.05, 104.03], 'pontianak': [-0.03, 109.33],
  'banjarmasin': [-3.32, 114.59], 'palangka raya': [-2.21, 113.92], 'samarinda': [-0.50, 117.15], 'balikpapan': [-1.24, 116.83], 'makassar': [-5.15, 119.43],
  'manado': [1.47, 124.84], 'palu': [-0.90, 119.87], 'kendari': [-3.97, 122.51], 'denpasar': [-8.65, 115.22], 'bali': [-8.65, 115.22], 'mataram': [-8.58, 116.12],
  'kupang': [-10.18, 123.61], 'ambon': [-3.70, 128.18], 'jayapura': [-2.53, 140.72], 'surakarta': [-7.57, 110.83], 'solo': [-7.57, 110.83], 'purwokerto': [-7.42, 109.23],
  'serang': [-6.12, 106.15], 'bogor': [-6.60, 106.80], 'depok': [-6.40, 106.82], 'tangerang': [-6.18, 106.63], 'bekasi': [-6.24, 106.99], 'cirebon': [-6.71, 108.56],
  'jember': [-8.17, 113.70], 'kediri': [-7.82, 112.01], 'pangkalpinang': [-2.13, 106.11], 'tanjungpinang': [0.92, 104.45], 'gorontalo': [0.54, 123.06], 'ternate': [0.79, 127.38],
  'sorong': [-0.88, 131.26], 'manokwari': [-0.86, 134.06], 'lubuklinggau': [-3.30, 102.86], 'curup': [-3.47, 102.52], 'rejang lebong': [-3.47, 102.52], 'sleman': [-7.72, 110.35],
  'depok sleman': [-7.72, 110.35], 'karawang': [-6.31, 107.30], 'cilegon': [-6.00, 106.05], 'salatiga': [-7.33, 110.49], 'magelang': [-7.47, 110.22], 'tasikmalaya': [-7.33, 108.22],
  'sukabumi': [-6.92, 106.93], 'mojokerto': [-7.47, 112.43], 'madiun': [-7.63, 111.52], 'pekalongan': [-6.89, 109.68], 'lhokseumawe': [5.18, 97.15], 'bukittinggi': [-0.31, 100.37],
  'dumai': [1.67, 101.45], 'metro': [-5.11, 105.31], 'prabumulih': [-3.43, 104.24], 'bengkulu utara': [-3.40, 102.10], 'mukomuko': [-2.57, 101.10]
};
const PUSAT_INDONESIA = { lon: 114, lat: -2.5, k: 2.6 };
const ASAL_UMB = { lat: -3.8004, lng: 102.2655 };

const normNama = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

/* ---- pemuat pustaka dan data negara (sekali, malas) ---- */
let GEO = null, GEO_JANJI = null;
function muatSkrip(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Pustaka peta gagal dimuat.')); document.head.appendChild(s); });
}
function muatGeo() {
  if (GEO) return Promise.resolve(GEO);
  if (GEO_JANJI) return GEO_JANJI;
  GEO_JANJI = (async () => {
    if (!window.d3geo) await muatSkrip('vendor/geo.min.js');
    const top = await (await fetch('vendor/negara-50m.json')).json();
    const g = window.d3geo, kol = g.feature(top, top.objects.countries), batas = g.mesh(top, top.objects.countries, (a, b) => a !== b);
    const peta = {};
    kol.features.forEach((f, i) => { f._i = i; peta[normNama(f.properties.name)] = f; });
    GEO = { g, kol, batas, peta, pusat: {} };
    return GEO;
  })();
  GEO_JANJI.catch(() => { GEO_JANJI = null; });
  return GEO_JANJI;
}
function fiturNegara(geo, nama) {
  const n = normNama(nama); if (!n) return null;
  const alias = ALIAS_NEGARA[n];
  return geo.peta[n] || (alias ? geo.peta[normNama(alias)] : null) || null;
}
function pusatNegara(geo, f) { // pusat daratan utama (poligon terluas) agar negara kepulauan atau berwilayah seberang laut tidak meleset
  if (geo.pusat[f._i]) return geo.pusat[f._i];
  const gm = f.geometry; let best = f;
  if (gm.type === 'MultiPolygon') {
    let maks = -1;
    gm.coordinates.forEach(c => { const poli = { type: 'Polygon', coordinates: c }, a = geo.g.geoArea(poli); if (a > maks) { maks = a; best = poli; } });
  }
  const c = geo.g.geoCentroid(best); geo.pusat[f._i] = c; return c;
}
/* Titik [bujur, lintang] sebuah mitra. perkiraan=true bila hanya dari kota atau negara. */
function titikMitra(geo, m) {
  if (m.lat !== null && m.lat !== undefined && m.lng !== null && m.lng !== undefined && m.lat !== '' && !isNaN(m.lat)) return { lng: +m.lng, lat: +m.lat, perkiraan: false };
  const kota = normNama(m.kota), f = fiturNegara(geo, m.negara);
  if (kota && KOTA_ID[kota] && (!f || f.properties.name === 'Indonesia')) return { lng: KOTA_ID[kota][1], lat: KOTA_ID[kota][0], perkiraan: false };
  if (f) { const c = pusatNegara(geo, f); return { lng: c[0], lat: c[1], perkiraan: true }; }
  if (kota && KOTA_ID[kota]) return { lng: KOTA_ID[kota][1], lat: KOTA_ID[kota][0], perkiraan: false };
  return null;
}

/* ---- mesin gambar ---- */
function buatMesinPeta(kanvas, geo, opsi) {
  opsi = opsi || {};
  const g = geo.g, ctx = kanvas.getContext('2d');
  const hemat = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const M = { mode: opsi.mode || 'flat', lon: opsi.lon === undefined ? 100 : opsi.lon, lat: opsi.lat === undefined ? 8 : opsi.lat, k: opsi.k || 1, W: 0, H: 0, dpr: 1,
    titik: [], gabung: [], sasaran: [], terpilih: null, hover: null, putar: !!opsi.putar && !hemat, aktif: true, asal: ASAL_UMB, busur: opsi.busur !== false,
    onPilih: opsi.onPilih || null, onHover: opsi.onHover || null, jedaPutar: 0, terbang: null, lapis: null, lapisKunci: '' };
  const tegakNegara = new Set();
  let proy = null, ukuran0 = null, raf = 0, tAkhir = 0;

  M.ukur = () => {
    const r = kanvas.getBoundingClientRect(); M.dpr = Math.min(window.devicePixelRatio || 1, 2);
    M.W = Math.max(120, Math.round(r.width)); M.H = Math.max(120, Math.round(r.height));
    kanvas.width = M.W * M.dpr; kanvas.height = M.H * M.dpr; M.lapisKunci = ''; ukuran0 = null;
  };
  const bangun = () => {
    if (M.mode === 'globe') {
      const R = Math.min(M.W, M.H) / 2 * 0.9;
      proy = g.geoOrthographic().clipAngle(90).precision(0.5).scale(R * M.k).translate([M.W / 2, M.H / 2]).rotate([-M.lon, -M.lat]);
    } else {
      if (!ukuran0) { const p0 = g.geoEqualEarth().precision(0.5); p0.fitExtent([[6, 6], [M.W - 6, M.H - 6]], { type: 'Sphere' }); ukuran0 = p0.scale(); }
      proy = g.geoEqualEarth().precision(0.5).scale(ukuran0 * M.k).center([M.lon, M.lat]).translate([M.W / 2, M.H / 2]);
    }
    return proy;
  };
  M.skala = () => (M.mode === 'globe' ? Math.min(M.W, M.H) / 2 * 0.9 * M.k : (ukuran0 || 1) * M.k);

  M.setTitik = (t) => {
    M.titik = t.filter(x => x.lng !== undefined && x.lat !== undefined);
    tegakNegara.clear();
    M.titik.forEach(x => { if (x.fitur !== undefined && x.fitur !== null) tegakNegara.add(x.fitur); });
    M.lapisKunci = '';
  };

  const lapisDasar = (p) => { // lapisan laut, daratan, perbatasan (digambar ulang hanya saat tampilan berubah)
    const c = ctx, path = g.geoPath(p, c);
    c.clearRect(0, 0, M.W, M.H);
    if (M.mode === 'globe') {
      const cx = M.W / 2, cy = M.H / 2, R = p.scale();
      const halo = c.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.22); halo.addColorStop(0, 'rgba(90,150,255,.35)'); halo.addColorStop(1, 'rgba(90,150,255,0)');
      c.fillStyle = halo; c.beginPath(); c.arc(cx, cy, R * 1.22, 0, 7); c.fill();
      const laut = c.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R); laut.addColorStop(0, '#1B4A86'); laut.addColorStop(1, '#0A2145');
      c.fillStyle = laut; c.beginPath(); path({ type: 'Sphere' }); c.fill();
    } else if (!opsi.tanpaLaut) { c.fillStyle = 'rgba(10,33,69,.55)'; c.beginPath(); path({ type: 'Sphere' }); c.fill(); }
    c.strokeStyle = 'rgba(160,190,235,.10)'; c.lineWidth = 0.6; c.beginPath(); path(g.geoGraticule10()); c.stroke();
    kolFill(c, path);
    c.strokeStyle = 'rgba(190,210,245,.22)'; c.lineWidth = 0.5; c.beginPath(); path(geo.batas); c.stroke();
    if (M.mode === 'globe') { c.strokeStyle = 'rgba(150,190,255,.55)'; c.lineWidth = 1.2; c.beginPath(); path({ type: 'Sphere' }); c.stroke(); }
  };
  const kolFill = (c, path) => {
    c.beginPath(); geo.kol.features.forEach(f => { if (!tegakNegara.has(f._i)) path(f); }); c.fillStyle = M.mode === 'globe' ? '#2C5C93' : '#1C4474'; c.fill();
    c.beginPath(); geo.kol.features.forEach(f => { if (tegakNegara.has(f._i)) path(f); }); c.fillStyle = M.mode === 'globe' ? '#3B7C9E' : '#2A6A8C'; c.fill();
  };

  const kelompok = (p, sel) => { // pengelompokan pin yang berdekatan di layar
    const sel0 = sel || 30, sel2 = {}; const hasil = [];
    const tampak = [];
    M.titik.forEach(t => {
      if (M.mode === 'globe' && g.geoDistance([M.lon, M.lat], [t.lng, t.lat]) > Math.PI / 2 - 0.03) return;
      const xy = p([t.lng, t.lat]); if (!xy || xy[0] < -20 || xy[1] < -20 || xy[0] > M.W + 20 || xy[1] > M.H + 20) return;
      tampak.push({ t, x: xy[0], y: xy[1] });
    });
    const kunci = M.k > 14 ? 1 : sel0;
    tampak.forEach(o => {
      const key = kunci === 1 ? o.t.id : Math.floor(o.x / kunci) + ',' + Math.floor(o.y / kunci);
      if (!sel2[key]) { sel2[key] = { x: 0, y: 0, daftar: [] }; hasil.push(sel2[key]); }
      const c = sel2[key]; c.daftar.push(o.t); c.x += o.x; c.y += o.y;
    });
    hasil.forEach(c => { c.x /= c.daftar.length; c.y /= c.daftar.length; });
    return hasil;
  };

  const gambarPin = (c, k, t) => {
    const n = k.daftar.length, jumlah = k.daftar.reduce((a, x) => a + (x.n || 1), 0);
    const sel = M.terpilih && k.daftar.some(x => x.id === M.terpilih), hov = M.hover && k.daftar.some(x => x.id === M.hover);
    if (n === 1) {
      const d = k.daftar[0], w = WARNA_PETA[d.status] || '#94A3B8', r = (opsi.kecil ? 3.2 : 5) + Math.min(4, Math.log2(jumlah)) + (sel || hov ? 2 : 0);
      if (!hemat && (d.status === 'aktif' || d.status === 'segera')) {
        const ph = ((t / 1600) + (d.fase || 0)) % 1; c.strokeStyle = w; c.globalAlpha = (1 - ph) * 0.55; c.lineWidth = 1.6;
        c.beginPath(); c.arc(k.x, k.y, r + ph * (opsi.kecil ? 9 : 16), 0, 7); c.stroke(); c.globalAlpha = 1;
      }
      const gl = c.createRadialGradient(k.x, k.y, 0, k.x, k.y, r * 3); gl.addColorStop(0, w + '88'); gl.addColorStop(1, w + '00');
      c.fillStyle = gl; c.beginPath(); c.arc(k.x, k.y, r * 3, 0, 7); c.fill();
      c.fillStyle = w; c.beginPath(); c.arc(k.x, k.y, r, 0, 7); c.fill();
      c.lineWidth = sel ? 2.5 : 1.4; c.strokeStyle = sel ? '#fff' : 'rgba(255,255,255,.85)'; c.stroke();
      if (d.perkiraan) { c.setLineDash([2, 2]); c.strokeStyle = 'rgba(8,24,52,.9)'; c.beginPath(); c.arc(k.x, k.y, r + 3, 0, 7); c.stroke(); c.setLineDash([]); }
    } else {
      const r = 11 + Math.min(10, Math.sqrt(n) * 2.2) + (hov ? 2 : 0), cnt = { aktif: 0, segera: 0, kedaluwarsa: 0, tanpa_dokumen: 0 };
      k.daftar.forEach(d => { cnt[d.status] = (cnt[d.status] || 0) + 1; });
      c.fillStyle = 'rgba(10,27,51,.92)'; c.beginPath(); c.arc(k.x, k.y, r, 0, 7); c.fill();
      let a0 = -Math.PI / 2; c.lineWidth = 4;
      ['aktif', 'segera', 'kedaluwarsa', 'tanpa_dokumen'].forEach(s => { if (!cnt[s]) return; const a1 = a0 + cnt[s] / n * Math.PI * 2; c.strokeStyle = WARNA_PETA[s]; c.beginPath(); c.arc(k.x, k.y, r - 2, a0, a1 - 0.04); c.stroke(); a0 = a1; });
      c.fillStyle = '#fff'; c.font = '700 ' + (r > 17 ? 13 : 11) + 'px Public Sans, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), k.x, k.y + 0.5);
    }
  };

  const gambarBusur = (c, p, t) => {
    const path = g.geoPath(p, c), a = [M.asal.lng, M.asal.lat];
    c.lineWidth = 1; c.lineCap = 'round';
    M.titik.forEach((d, i) => {
      if (d.status === 'tanpa_dokumen' || d.domestik && M.k < 1.6) return;
      const b = [d.lng, d.lat]; if (Math.abs(a[0] - b[0]) < 0.3 && Math.abs(a[1] - b[1]) < 0.3) return;
      const w = WARNA_PETA[d.status] || '#94A3B8';
      c.strokeStyle = w + '33'; c.beginPath(); path({ type: 'LineString', coordinates: [a, b] }); c.stroke();
      if (!hemat && (d.status === 'aktif' || d.status === 'segera') && i % 2 === 0) {
        const it = g.geoInterpolate(a, b), f = ((t / 4200) + (d.fase || 0)) % 1, f2 = Math.max(0, f - 0.12), pts = [];
        for (let s = 0; s <= 8; s++) pts.push(it(f2 + (f - f2) * s / 8));
        c.strokeStyle = w + 'DD'; c.lineWidth = 2; c.beginPath(); path({ type: 'LineString', coordinates: pts }); c.stroke(); c.lineWidth = 1;
      }
    });
  };

  const gambarAsal = (c, p, t) => {
    if (M.mode === 'globe' && g.geoDistance([M.lon, M.lat], [M.asal.lng, M.asal.lat]) > Math.PI / 2) return;
    const xy = p([M.asal.lng, M.asal.lat]); if (!xy) return;
    const ph = hemat ? 0.5 : (t / 2200) % 1;
    c.strokeStyle = '#E3C677'; c.globalAlpha = 1 - ph; c.lineWidth = 1.6; c.beginPath(); c.arc(xy[0], xy[1], 6 + ph * 20, 0, 7); c.stroke(); c.globalAlpha = 1;
    c.fillStyle = '#E3C677'; c.beginPath();
    for (let s = 0; s < 10; s++) { const rr = s % 2 ? 3.6 : 8, aa = -Math.PI / 2 + s * Math.PI / 5; c.lineTo(xy[0] + Math.cos(aa) * rr, xy[1] + Math.sin(aa) * rr); }
    c.closePath(); c.fill(); c.strokeStyle = '#0A1B33'; c.lineWidth = 1; c.stroke();
  };

  const gambar = (t) => {
    const p = bangun(), c = ctx;
    c.setTransform(M.dpr, 0, 0, M.dpr, 0, 0);
    const kunci = [M.mode, M.W, M.H, M.lon.toFixed(3), M.lat.toFixed(3), M.k.toFixed(3), tegakNegara.size].join('|');
    if (!M.lapis || M.lapisKunci !== kunci) {
      lapisDasar(p);
      if (!M.lapis) M.lapis = document.createElement('canvas');
      M.lapis.width = kanvas.width; M.lapis.height = kanvas.height;
      M.lapis.getContext('2d').drawImage(kanvas, 0, 0); M.lapisKunci = kunci;
    } else { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, kanvas.width, kanvas.height); c.drawImage(M.lapis, 0, 0); c.restore(); }
    c.setTransform(M.dpr, 0, 0, M.dpr, 0, 0);
    if (M.busur && M.titik.length) gambarBusur(c, p, t);
    M.gabung = kelompok(p, opsi.sel);
    M.gabung.forEach(k => gambarPin(c, k, t));
    gambarAsal(c, p, t);
    M.sasaran = M.gabung.map(k => ({ x: k.x, y: k.y, r: k.daftar.length > 1 ? 16 + Math.sqrt(k.daftar.length) * 2 : 12, k }));
    if (M.hover) { // label nama saat disorot
      const k = M.gabung.find(x => x.daftar.some(d => d.id === M.hover));
      if (k) {
        const teks = k.daftar.length > 1 ? k.daftar.length + ' mitra' : k.daftar[0].label;
        c.font = '600 12px Public Sans, system-ui, sans-serif'; const w = c.measureText(teks).width + 16;
        let lx = Math.min(Math.max(k.x - w / 2, 4), M.W - w - 4), ly = k.y - 34; if (ly < 4) ly = k.y + 18;
        c.fillStyle = 'rgba(8,22,46,.95)'; c.beginPath(); c.roundRect ? c.roundRect(lx, ly, w, 24, 6) : c.rect(lx, ly, w, 24); c.fill();
        c.strokeStyle = 'rgba(227,198,119,.8)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(teks, lx + 8, ly + 12.5);
      }
    }
  };

  const detak = (t) => {
    raf = requestAnimationFrame(detak);
    if (!M.aktif || document.hidden) { tAkhir = t; return; }
    const dt = Math.min(64, t - (tAkhir || t)); tAkhir = t;
    if (M.terbang) {
      const f = Math.min(1, (t - M.terbang.mulai) / M.terbang.dur), e = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2, a = M.terbang;
      const ip = g.geoInterpolate([a.dari.lon, a.dari.lat], [a.ke.lon, a.ke.lat])(e);
      M.lon = ip[0]; M.lat = ip[1]; M.k = a.dari.k * Math.pow(a.ke.k / a.dari.k, e);
      if (f >= 1) M.terbang = null;
    } else if (M.putar && M.mode === 'globe' && !M.terpilih && performance.now() > M.jedaPutar) { M.lon = ((M.lon + dt * 0.012 + 180) % 360) - 180; }
    gambar(t);
  };

  M.terbangKe = (lon, lat, k, dur) => {
    M.terbang = { mulai: performance.now(), dur: dur || 1100, dari: { lon: M.lon, lat: M.lat, k: M.k }, ke: { lon, lat, k } };
    M.jedaPutar = performance.now() + 6000;
  };
  M.mulai = () => { M.ukur(); if (!raf) raf = requestAnimationFrame(detak); };
  M.henti = () => { cancelAnimationFrame(raf); raf = 0; M.aktif = false; };
  M.ubahMode = (m) => { M.mode = m; M.lapisKunci = ''; if (m === 'flat') { M.lat = Math.max(-60, Math.min(70, M.lat)); } };

  // ---- interaksi ----
  if (opsi.interaktif) {
    const ptr = new Map(); let geser = null, jarak0 = 0, k0 = 1, gerak = 0;
    const cari = (x, y) => { let b = null, bd = 1e9; M.sasaran.forEach(s => { const d = Math.hypot(s.x - x, s.y - y); if (d <= s.r && d < bd) { b = s; bd = d; } }); return b; };
    const lokal = e => { const r = kanvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    kanvas.addEventListener('pointerdown', e => {
      kanvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, lokal(e)); gerak = 0; M.terbang = null; M.jedaPutar = performance.now() + 6000;
      if (ptr.size === 1) geser = lokal(e); else if (ptr.size === 2) { const [a, b] = [...ptr.values()]; jarak0 = Math.hypot(a[0] - b[0], a[1] - b[1]); k0 = M.k; }
    });
    kanvas.addEventListener('pointermove', e => {
      const [x, y] = lokal(e);
      if (!ptr.has(e.pointerId)) { const s = cari(x, y), id = s ? s.k.daftar[0].id : null; if (id !== M.hover) { M.hover = id; kanvas.style.cursor = s ? 'pointer' : 'grab'; if (M.onHover) M.onHover(s ? s.k.daftar : null); } return; }
      ptr.set(e.pointerId, [x, y]);
      if (ptr.size === 2) { const [a, b] = [...ptr.values()]; const j = Math.hypot(a[0] - b[0], a[1] - b[1]); if (jarak0) M.k = Math.max(0.85, Math.min(60, k0 * j / jarak0)); return; }
      if (!geser) return; const dx = x - geser[0], dy = y - geser[1]; gerak += Math.abs(dx) + Math.abs(dy); geser = [x, y];
      if (M.mode === 'globe') { const sk = M.skala() * Math.PI / 180; M.lon = ((M.lon - dx / sk + 540) % 360) - 180; M.lat = Math.max(-85, Math.min(85, M.lat + dy / sk)); }
      else { const p = bangun(), n = p.invert([M.W / 2 - dx, M.H / 2 - dy]); if (n) { M.lon = n[0]; M.lat = Math.max(-70, Math.min(80, n[1])); } }
      kanvas.style.cursor = 'grabbing';
    });
    const lepas = e => {
      const [x, y] = lokal(e);
      if (ptr.size === 1 && gerak < 6) { const s = cari(x, y); if (M.onPilih) M.onPilih(s ? s.k.daftar : null, s); }
      ptr.delete(e.pointerId); if (!ptr.size) { geser = null; jarak0 = 0; kanvas.style.cursor = 'grab'; } else if (ptr.size === 1) geser = [...ptr.values()][0];
    };
    kanvas.addEventListener('pointerup', lepas); kanvas.addEventListener('pointercancel', e => { ptr.delete(e.pointerId); geser = null; });
    kanvas.addEventListener('wheel', e => { e.preventDefault(); M.terbang = null; M.jedaPutar = performance.now() + 6000; M.k = Math.max(0.85, Math.min(60, M.k * Math.exp(-e.deltaY * 0.0016))); }, { passive: false });
    kanvas.addEventListener('pointerleave', () => { if (!ptr.size) { M.hover = null; if (M.onHover) M.onHover(null); } });
    kanvas.style.cursor = 'grab'; kanvas.style.touchAction = 'none';
  }
  return M;
}

/* ---- peta statis di layar masuk ---- */
let PETA_DEPAN = null;
async function petaDepan() {
  const wadah = $('#peta-depan'); if (!wadah) return;
  let data; try { data = await api('petaPublik'); } catch (e) { wadah.hidden = true; return; }
  let geo; try { geo = await muatGeo(); } catch (e) { wadah.hidden = true; return; }
  if (!$('#peta-depan')) return;
  const titik = [];
  data.titik.forEach((t, i) => {
    const p = titikMitra(geo, t); if (!p) return;
    const f = fiturNegara(geo, t.negara);
    titik.push({ id: 'p' + i, lng: p.lng, lat: p.lat, status: t.status, n: t.n, perkiraan: p.perkiraan, fitur: f ? f._i : null, fase: (i * 0.37) % 1, domestik: t.negara === 'Indonesia', label: '' });
  });
  wadah.innerHTML = `<canvas id="peta-depan-k" aria-label="Peta sebaran mitra UMB"></canvas>
    <div class="peta-depan-info"><div><b>${angka(data.ringkasan.mitra)}</b><span>mitra</span></div><div><b>${angka(data.ringkasan.negara)}</b><span>negara</span></div>
    <div><b>${angka(data.ringkasan.aktif)}</b><span>kerja sama aktif</span></div></div>`;
  const k = $('#peta-depan-k');
  if (PETA_DEPAN) PETA_DEPAN.henti();
  PETA_DEPAN = buatMesinPeta(k, geo, { mode: 'flat', lon: 0, lat: 0, k: 1.0, kecil: true, sel: 14, tanpaLaut: false });
  PETA_DEPAN.setTitik(titik); PETA_DEPAN.mulai();
  const ukur = () => { if (PETA_DEPAN && $('#peta-depan-k')) PETA_DEPAN.ukur(); };
  window.addEventListener('resize', ukur);
  const cek = setInterval(() => { if (!$('#peta-depan-k')) { if (PETA_DEPAN) PETA_DEPAN.henti(); PETA_DEPAN = null; clearInterval(cek); window.removeEventListener('resize', ukur); } }, 1500);
}

/* ---- halaman peta interaktif ---- */
const PT = { data: null, geo: null, mesin: null, filter: 'semua', cari: '', mode: 'globe', terpilih: null, titik: [], atur: false };

async function pgPeta(el) {
  S.hal = 'peta'; el.innerHTML = memuat();
  const [data, geo] = await Promise.all([api('petaMitra'), muatGeo()]);
  PT.data = data; PT.geo = geo; PT.terpilih = null; PT.filter = 'semua'; PT.cari = '';
  if (PT.mesin) PT.mesin.henti();
  const r = data.ringkasan;
  el.innerHTML = judulHal('Peta mitra', 'Sebaran mitra kerja sama UMB di Indonesia dan dunia. Seret untuk memutar, gulir atau cubit untuk memperbesar, klik titik untuk melihat dokumennya.',
    `<div class="pilih-chip" id="pt-mode"><label><input type="radio" name="ptmode" value="globe" data-ubah="pt-mode" checked><span>Globe</span></label><label><input type="radio" name="ptmode" value="flat" data-ubah="pt-mode"><span>Peta datar</span></label></div>
     <button class="btn btn-ghost" data-aksi="pt-indonesia">${ikon('globe')} Fokus Indonesia</button><button class="btn btn-ghost" data-aksi="pt-dunia">Seluruh dunia</button>`) +
    `<div class="peta-tata"><section class="peta-panggung" id="pt-panggung"><canvas id="pt-kanvas" aria-label="Peta sebaran mitra"></canvas>
      <div class="peta-lapisan peta-kiri"><div class="peta-pil"><b>${angka(r.total)}</b> mitra · <b>${angka(r.negara)}</b> negara</div></div>
      <div class="peta-lapisan peta-bawah"><div class="peta-legenda" id="pt-legenda">${['aktif', 'segera', 'kedaluwarsa'].map(s => `<button type="button" class="pt-leg" data-aksi="pt-filter" data-f="${s}"><i style="background:${WARNA_PETA[s]}"></i>${NAMA_STATUS_PETA[s]} <b>${r[s]}</b></button>`).join('')}
        <button type="button" class="pt-leg" data-aksi="pt-filter" data-f="semua">Tampilkan semua</button></div>
        <div class="peta-catatan kecil">★ UMB, Bengkulu${data.belum_lokasi ? ` · ${data.belum_lokasi} mitra belum punya koordinat tepat (ditandai putus-putus bila diperkirakan)` : ''}</div></div></section>
      <aside class="peta-samping"><div class="panel"><div class="panel-isi"><div class="medan"><label for="pt-cari">Cari mitra</label><input class="inp" id="pt-cari" type="search" placeholder="Nama mitra, kota, atau negara" autocomplete="off"></div></div></div>
      <div class="panel" id="pt-detail" hidden></div>
      <div class="panel"><div class="panel-kepala"><h3>Daftar per negara</h3></div><div id="pt-daftar" class="pt-daftar"></div></div>
      ${data.boleh_atur ? `<div class="panel" id="pt-admin"><div class="panel-isi"><p class="kecil" style="margin:0 0 8px">Koordinat dihitung otomatis dari kota dan negara, lalu disimpan. Mitra yang lokasinya meleset bisa diatur manual.</p>
        <button class="btn btn-ghost btn-sm" data-aksi="pt-geokode">Perbarui lokasi mitra</button><div id="pt-geo-status" class="sub" style="margin-top:8px"></div></div></div>` : ''}</aside></div>`;
  const k = $('#pt-kanvas');
  PT.mesin = buatMesinPeta(k, geo, { mode: 'globe', putar: true, interaktif: true, lon: 105, lat: 5, k: 1,
    onPilih: (daftar) => { if (!daftar) { ptPilih(null); return; } if (daftar.length === 1) ptPilih(daftar[0].id, true); else { const lng = daftar.reduce((a, x) => a + x.lng, 0) / daftar.length, lat = daftar.reduce((a, x) => a + x.lat, 0) / daftar.length; PT.mesin.terbangKe(lng, lat, Math.min(PT.mesin.k * 3, 40), 900); } } });
  ptTerapkan(); PT.mesin.mulai();
  const ukur = () => { if (S.hal === 'peta' && PT.mesin) PT.mesin.ukur(); };
  window.addEventListener('resize', ukur);
  const jaga = setInterval(() => { if (S.hal !== 'peta') { if (PT.mesin) PT.mesin.henti(); PT.mesin = null; clearInterval(jaga); window.removeEventListener('resize', ukur); } }, 1500);
  $('#pt-cari').addEventListener('input', e => { PT.cari = e.target.value; ptTerapkan(); });
  if (data.boleh_atur && data.belum_lokasi) ptGeokode(true);
}

function ptTerapkan() {
  const geo = PT.geo, q = normNama(PT.cari), data = PT.data;
  const lihat = data.mitra.filter(m => (PT.filter === 'semua' || m.status === PT.filter) && (!q || normNama(m.nama + ' ' + m.kota + ' ' + m.negara).includes(q)));
  PT.titik = []; PT.tanpaTitik = [];
  lihat.forEach((m, i) => {
    const p = titikMitra(geo, m);
    if (!p) { PT.tanpaTitik.push(m); return; }
    const f = fiturNegara(geo, m.negara);
    PT.titik.push({ id: m.id, lng: p.lng, lat: p.lat, status: m.status, perkiraan: p.perkiraan, label: m.nama, fitur: f ? f._i : null, fase: (i * 0.173) % 1, domestik: norm0(m.negara) === 'indonesia', m });
  });
  if (PT.mesin) PT.mesin.setTitik(PT.titik);
  ptDaftar(lihat);
}
const norm0 = s => normNama(s);

function ptDaftar(lihat) {
  const w = $('#pt-daftar'); if (!w) return;
  const per = {};
  lihat.forEach(m => { const k = m.negara || 'Belum diisi'; (per[k] = per[k] || []).push(m); });
  const urut = Object.keys(per).sort((a, b) => per[b].length - per[a].length || a.localeCompare(b));
  w.innerHTML = urut.length ? urut.map(n => `<details ${urut.length <= 3 || per[n].length === 1 ? 'open' : ''}><summary><b>${esc(n)}</b><span class="lencana l-abu">${per[n].length}</span></summary>
    ${per[n].map(m => `<button type="button" class="pt-mitra" data-aksi="pt-pilih" data-id="${m.id}"><i style="background:${WARNA_PETA[m.status]}"></i><span>${esc(m.nama)}<small>${esc(m.kota || '')}</small></span></button>`).join('')}</details>`).join('')
    : '<div class="kosong" style="padding:20px">Tidak ada mitra yang cocok.</div>';
}

function ptPilih(id, terbang) {
  PT.terpilih = id; if (PT.mesin) PT.mesin.terpilih = id;
  const box = $('#pt-detail'); if (!box) return;
  if (!id) { box.hidden = true; return; }
  const m = PT.data.mitra.find(x => x.id === id); if (!m) return;
  const t = PT.titik.find(x => x.id === id);
  if (t && terbang !== false && PT.mesin) PT.mesin.terbangKe(t.lng, t.lat, Math.max(PT.mesin.k, t.domestik ? 7 : 4.5), 1100);
  box.hidden = false;
  box.innerHTML = `<div class="panel-isi"><div class="pt-d-kepala"><div><h3>${esc(m.nama)}</h3><div class="sub">${esc([m.kota, m.negara].filter(Boolean).join(', '))} · ${esc(m.jenis)}</div></div>
    <button class="ikon-btn" data-aksi="pt-tutup" aria-label="Tutup">${ikon('x')}</button></div>
    <div style="margin:10px 0">${lencana(NAMA_STATUS_PETA[m.status], m.status === 'aktif' ? 'ok' : m.status === 'segera' ? 'warn' : m.status === 'kedaluwarsa' ? 'bad' : 'abu')}
      <span class="sub">${m.jumlah_dok} dokumen${m.berakhir_terdekat ? ' · berakhir terdekat ' + esc(tglPendek(m.berakhir_terdekat)) : ''}</span></div>
    ${m.dokumen.length ? `<div class="pt-dok">${m.dokumen.map(d => `<a href="#/dokumen/lihat/${d.id}"><span>${lencana(d.jenis, 'emas')} ${esc(d.nomor || 'tanpa nomor')}</span><span class="sub">${d.tgl_berakhir ? 'berakhir ' + esc(tglPendek(d.tgl_berakhir)) : 'tanpa batas'}</span></a>`).join('')}</div>` : '<p class="kecil">Belum ada dokumen kerja sama untuk mitra ini.</p>'}
    ${t && t.perkiraan ? '<p class="sub" style="margin:8px 0 0">Lokasi ini perkiraan (pusat negara). Isi kota pada data mitra agar lebih tepat.</p>' : ''}
    ${PT.data.boleh_atur ? `<button class="btn btn-teks btn-sm" data-aksi="pt-lokasi" data-id="${m.id}">Atur lokasi manual</button>` : ''}</div>`;
  box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

AKSI['pt-mode'] = t => { PT.mode = t.value; if (PT.mesin) { PT.mesin.ubahMode(t.value); PT.mesin.k = 1; PT.mesin.putar = t.value === 'globe'; if (t.value === 'flat') { PT.mesin.lon = 105; PT.mesin.lat = 10; } } };
AKSI['pt-indonesia'] = () => { if (!PT.mesin) return; const m = PT.mesin; if (m.mode === 'globe') m.terbangKe(PUSAT_INDONESIA.lon, PUSAT_INDONESIA.lat, PUSAT_INDONESIA.k, 1300); else m.terbangKe(PUSAT_INDONESIA.lon, PUSAT_INDONESIA.lat, 4.2, 1300); };
AKSI['pt-dunia'] = () => { if (!PT.mesin) return; const m = PT.mesin; PT.terpilih = null; m.terpilih = null; ptPilih(null); m.terbangKe(m.mode === 'globe' ? m.lon : 105, m.mode === 'globe' ? 10 : 10, 1, 1100); };
AKSI['pt-filter'] = t => { PT.filter = t.dataset.f; $$('.pt-leg').forEach(b => b.classList.toggle('on', b.dataset.f === PT.filter)); ptTerapkan(); };
AKSI['pt-pilih'] = t => ptPilih(t.dataset.id, true);
AKSI['pt-tutup'] = () => ptPilih(null);
AKSI['pt-lokasi'] = t => {
  const m = PT.data.mitra.find(x => x.id === t.dataset.id); if (!m) return;
  const f = modal({ judul: 'Atur lokasi mitra', lebar: 460, isi: `<p class="kecil">${esc(m.nama)}. Buka Google Maps, klik kanan pada lokasi, lalu salin dua angka koordinatnya.</p>
    <div class="baris2"><div class="medan"><label for="lk-lat">Lintang</label><input class="inp" id="lk-lat" inputmode="decimal" value="${m.lat === null ? '' : m.lat}" placeholder="-3.8004"></div>
    <div class="medan"><label for="lk-lng">Bujur</label><input class="inp" id="lk-lng" inputmode="decimal" value="${m.lng === null ? '' : m.lng}" placeholder="102.2655"></div></div>`,
    tombol: [{ label: 'Hitung ulang otomatis', aksi: async () => { await api('aturLokasiMitra', { mitra_id: m.id, hapus: true }); f.tutup(); await ptSegar(); await ptGeokode(false); } },
      { label: 'Simpan', kelas: 'btn-utama', aksi: async () => { await api('aturLokasiMitra', { mitra_id: m.id, lat: $('#lk-lat').value.replace(',', '.'), lng: $('#lk-lng').value.replace(',', '.') }); f.tutup(); toast('Lokasi disimpan', 'ok'); await ptSegar(); } }] });
};
async function ptSegar() { const id = PT.terpilih; PT.data = await api('petaMitra'); ptTerapkan(); if (id) ptPilih(id, false); }
async function ptGeokode(senyap) {
  const st = $('#pt-geo-status'); let putaran = 0;
  try {
    while (putaran++ < 40 && S.hal === 'peta') {
      if (st) st.textContent = 'Menghitung lokasi mitra...';
      const r = await api('geokodeMitra', {});
      if (r.maps_off) { if (st) st.textContent = 'Layanan Maps di Apps Script belum aktif. Peta memakai perkiraan dari kota dan negara.'; return; }
      if (!r.diproses || !r.sisa) break;
    }
    if (st) st.textContent = 'Lokasi mitra sudah diperbarui.';
    await ptSegar();
  } catch (e) { if (st) st.textContent = e.message; if (!senyap) toast(e.message, 'bad'); }
}
AKSI['pt-geokode'] = () => ptGeokode(false);
