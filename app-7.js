/* ===================== SURVEI KEPUASAN MITRA (sisi admin) ===================== */
const SV = { info: null, hasil: null, lib: null };

function unduhBlob(blob, nama) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
const slug = s => String(s || 'laporan').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'laporan';
let LIB_SURVEI = null;
function muatPustakaSurvei() {
  if (LIB_SURVEI) return LIB_SURVEI;
  LIB_SURVEI = (async () => {
    for (const f of ['schema', 'stats', 'narrative', 'laporan']) if (!(f === 'schema' ? window.SCHEMA : f === 'stats' ? window.Stats : f === 'narrative' ? window.Narrative : window.LaporanSurvei)) await muatSkrip('survei/' + f + '.js');
  })();
  LIB_SURVEI.catch(() => { LIB_SURVEI = null; });
  return LIB_SURVEI;
}
let LIB_DOCX = null;
function muatDocx() { if (window.docx) return Promise.resolve(); if (!LIB_DOCX) { LIB_DOCX = muatSkrip('vendor/docx.min.js'); LIB_DOCX.catch(() => { LIB_DOCX = null; }); } return LIB_DOCX; }

async function pgSurvei(el) {
  S.hal = 'survei'; el.innerHTML = memuat();
  SV.info = await api('infoSurvei');
  if (!SV.info.terhubung) {
    el.innerHTML = judulHal('Survei kepuasan mitra', 'Survei diisi mitra lewat tautan umum tanpa login. Hasilnya dipantau di sini.', `<button class="btn btn-utama" data-aksi="sv-bagikan">Bagikan tautan survei</button>`) +
      `<div class="panel"><div class="kosong"><h3>Hasil survei belum dihubungkan</h3>${SV.info.boleh_atur
        ? '<p>Hubungkan sekali dengan Google Sheet tempat jawaban survei tersimpan. Setelah itu hasil muncul otomatis di sini.</p><button class="btn btn-utama" data-aksi="sv-hubung">Hubungkan hasil survei</button>'
        : '<p>Minta Admin Utama UGE menghubungkan hasil survei. Setelah itu hasilnya tampil di sini sesuai wewenang unit Anda.</p>'}</div></div>`;
    return;
  }
  await muatPustakaSurvei();
  const r = await api('dataSurvei'); SV.hasil = r; SVH.id = r.multi ? 'semua' : 'unit'; renderHasil(el);
}
AKSI['sv-hubung'] = () => {
  const m = modal({ judul: 'Hubungkan hasil survei', lebar: 560, isi: `<p class="kecil" style="margin-top:0">Buka Google Sheet jawaban survei (file “Survei Mitra UMB”), salin alamatnya dari peramban, lalu tempel di bawah. Akun Google pemilik skrip LAPKERMA harus punya akses ke Sheet itu.</p>
    <div class="medan"><label>Tautan Google Sheet <span class="wajib">*</span></label><input class="inp" id="sh-url" placeholder="https://docs.google.com/spreadsheets/d/…/edit" autocomplete="off"></div>
    <div class="medan"><label>Nama sheet jawaban</label><input class="inp" id="sh-nama" value="${esc((SV.info && SV.info.sheet_nama) || 'Responses')}"></div>`,
    tombol: [{ label: 'Batal', aksi: () => m.tutup() }, { label: 'Hubungkan', kelas: 'btn-utama', aksi: async () => {
      const r = await api('hubungkanSurvei', { sheet: $('#sh-url').value, nama: $('#sh-nama').value }); m.tutup(); toast('Terhubung. ' + r.jumlah + ' jawaban terbaca.', 'ok'); route(true);
    } }] });
};

/* ---------- bagikan ---------- */
function gambarQr(url, px) {
  const q = qrcode(0, 'M'); q.addData(url); q.make();
  const n = q.getModuleCount(), m = 4, k = document.createElement('canvas'), sel = Math.floor(px / (n + m * 2)); k.width = k.height = sel * (n + m * 2);
  const c = k.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, k.width, k.height); c.fillStyle = '#0D2340';
  for (let r = 0; r < n; r++) for (let j = 0; j < n; j++) if (q.isDark(r, j)) c.fillRect((j + m) * sel, (r + m) * sel, sel, sel);
  return k;
}
async function bagikanSurvei() {
  if (!window.qrcode) await muatSkrip('vendor/qrcode.js');
  if (!SV.info) SV.info = await api('infoSurvei');
  const url = SV.info.url, teks = `Yth. Bapak/Ibu mitra kerja sama UMB, mohon kesediaannya mengisi survei kepuasan mitra (sekitar 10 menit, tanpa login): ${url}`;
  const m = modal({ judul: 'Bagikan survei ke mitra', lebar: 560, isi: `
    <div class="medan"><label>Tautan survei (tanpa login)</label><div style="display:flex;gap:8px"><input class="inp" id="bg-url" readonly value="${esc(url)}"><button class="btn btn-ghost" data-aksi="sv-salin">Salin</button></div></div>
    <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin:6px 0 14px"><div id="bg-qr"></div><div style="flex:1;min-width:200px"><p class="kecil" style="margin:0 0 8px">Kode QR untuk poster, slide, atau acara.</p>
      <button class="btn btn-ghost btn-sm" data-aksi="sv-qr-unduh">Unduh QR (PNG)</button> <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(teks)}">Kirim lewat WhatsApp</a></div></div>
    <div class="medan"><label>Kirim tautan lewat email (maks. 5 alamat, pisahkan koma)</label><input class="inp" id="bg-email" type="text" placeholder="email1@mitra.com, email2@mitra.com"></div>
    <div class="medan"><label>Bahasa email</label><select class="inp" id="bg-bhs"><option value="id">Indonesia</option><option value="en">English</option></select></div>`,
    tombol: [{ label: 'Tutup', aksi: mm => mm.tutup() }, { label: 'Kirim email', kelas: 'btn-utama', aksi: async () => { const r = await api('kirimEmailSurvei', { email: $('#bg-email').value, bahasa: $('#bg-bhs').value }); toast(r.terkirim + ' email terkirim', 'ok'); $('#bg-email').value = ''; } }] });
  const k = gambarQr(url, 220); k.style.cssText = 'width:150px;height:150px;border:1px solid var(--line);border-radius:8px'; $('#bg-qr', m.el).appendChild(k);
}
AKSI['sv-bagikan'] = () => bagikanSurvei();
AKSI['sv-salin'] = async () => { const i = $('#bg-url'); try { await navigator.clipboard.writeText(i.value); } catch (e) { i.select(); document.execCommand('copy'); } toast('Tautan disalin', 'ok'); };
AKSI['sv-qr-unduh'] = () => { const k = gambarQr($('#bg-url').value, 900); k.toBlob(b => unduhBlob(b, 'qr-survei.png')); };

/* ---------- dasbor hasil ---------- */
const SVH = { id: '', lang: 'id', st: null, nar: null, data: null };
function renderHasil(el) {
  el = el || $('#isi'); const r = SV.hasil, semua = SVH.id === 'semua', sv = semua ? null : r.survei[0];
  const target = sv ? sv.target_indeks : 80, A = LaporanSurvei.analisis(r.baris, sv, SVH.lang, target), st = A.st, nar = A.narasi, nf = LaporanSurvei.nf;
  SVH.st = st; SVH.nar = nar; SVH.data = A.data;
  const R = Narrative.RS[SVH.lang], judul = 'Survei kepuasan mitra';
  const nm = o => o[SVH.lang] || o.en || o.id;
  el.innerHTML = judulHal(judul, semua ? 'Seluruh jawaban mitra UMB yang masuk lewat tautan survei umum.' : 'Cakupan data: ' + sv.unit_nama,
    `<button class="btn btn-ghost" data-aksi="sv-bagikan">Bagikan tautan</button>${SV.info && SV.info.boleh_atur ? '<button class="btn btn-teks" data-aksi="sv-hubung">Sumber data</button>' : ''}
     <select class="inp" id="sv-lang-lap" style="width:auto" data-ubah="sv-lang"><option value="id" ${SVH.lang === 'id' ? 'selected' : ''}>Laporan: Indonesia</option><option value="en" ${SVH.lang === 'en' ? 'selected' : ''}>Report: English</option></select>
     <button class="btn btn-ghost" data-aksi="sv-csv">CSV</button><button class="btn btn-ghost" data-aksi="sv-docx">DOCX</button><button class="btn btn-utama" data-aksi="sv-pdf">PDF</button>`) +
    (st.n ? `<div class="grid g4 mb">
      <div class="panel"><div class="panel-isi"><div class="kecil">Responden</div><div class="angka-besar">${st.n}</div><div class="sub">${st.institutions} institusi · ${st.countries} negara</div></div></div>
      <div class="panel"><div class="panel-isi"><div class="kecil">${esc(R.index)}</div><div class="angka-besar" style="color:${st.composite.index >= target ? 'var(--ok)' : 'var(--warn)'}">${nf(st.composite.index, 1, SVH.lang)}%</div><div class="sub">target ≥ ${target}% · skor ${nf(st.composite.mean, 2, SVH.lang)}/5</div></div></div>
      <div class="panel"><div class="panel-isi"><div class="kecil">${esc(R.overallSat)}</div><div class="angka-besar">${nf(st.overall.mean, 2, SVH.lang)}</div><div class="sub">${nf(st.overall.top2, 0, SVH.lang)}% puas atau sangat puas</div></div></div>
      <div class="panel"><div class="panel-isi"><div class="kecil">NPS</div><div class="angka-besar">${nf(st.nps.nps, 0, SVH.lang)}</div><div class="sub">promoter ${nf(st.nps.promoters, 0, SVH.lang)}% · detractor ${nf(st.nps.detractors, 0, SVH.lang)}%</div></div></div></div>
      ${st.lowSample ? `<div class="peringatan warn mb">${esc(R.lowSample)}</div>` : ''}
      <div class="grid g2 mb"><section class="panel"><div class="panel-kepala"><h3>Indeks per dimensi</h3></div><div class="panel-isi sv-bar">${st.dims.map(d => `<div class="sv-b"><div class="sv-bt"><span>${esc(nm(d.name))}</span><b>${nf(d.index, 1, SVH.lang)}%</b></div><div class="sv-bl"><i style="width:${d.index || 0}%;background:${d.belowTarget ? 'var(--warn)' : 'var(--ok)'}"></i><u style="left:${target}%"></u></div></div>`).join('')}<div class="sub" style="margin-top:8px">Garis tegak = target ${target}%. Oranye = di bawah target.</div></div></section>
      <section class="panel"><div class="panel-kepala"><h3>Kesimpulan otomatis</h3></div><div class="panel-isi">${nar.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}${nar.concerns.length ? `<b>${esc(R.weakT)}</b><ul>${nar.concerns.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
        ${nar.recommendations.length ? `<b>${esc(R.recs)}</b><ul>${nar.recommendations.map(x => `<li>${esc((x.name ? x.name + ': ' : '') + x.text)}</li>`).join('')}</ul>` : ''}${nar.caveats.map(c => `<p class="sub">${esc(c)}</p>`).join('')}</div></section></div>
      <section class="panel mb"><div class="panel-kepala"><h3>${esc(R.lowestItems)}</h3></div><div class="tbl-wrap tetap"><table class="tabel"><thead><tr><th>Butir</th><th>Rata-rata</th><th>Indeks</th></tr></thead><tbody>${st.lowestItems.map(i => `<tr><td>${esc(i.id)} · ${esc(nm(i.t))}</td><td>${nf(i.mean, 2, SVH.lang)}</td><td>${nf(i.index, 1, SVH.lang)}%</td></tr>`).join('')}</tbody></table></div></section>
      ${semua && st.segments.unit.length ? `<section class="panel mb"><div class="panel-kepala"><h3>Per unit UMB</h3></div><div class="tbl-wrap tetap"><table class="tabel"><thead><tr><th>Unit</th><th>n</th><th>Indeks</th><th>Kepuasan</th><th>NPS</th></tr></thead><tbody>${st.segments.unit.slice().sort((a, b) => b.n - a.n).map(g => `<tr><td>${esc(g.label)}</td><td>${g.n}</td><td>${nf(g.index, 1, SVH.lang)}%</td><td>${nf(g.overall, 2, SVH.lang)}</td><td>${g.nps === null || g.nps === undefined ? '-' : nf(g.nps, 0, SVH.lang)}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
      <section class="panel"><div class="panel-kepala"><h3>Masukan terbuka</h3></div><div class="panel-isi">${[['openStrength', R.cStrength], ['openImprove', R.cImprove], ['openSuggest', R.cSuggest]].map(c => { const l = SVH.data.map(x => x[c[0]]).filter(x => String(x || '').trim()); return l.length ? `<details ${c[0] === 'openImprove' ? 'open' : ''}><summary><b>${esc(c[1])}</b> (${l.length})</summary><ul>${l.slice(0, 40).map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>` : ''; }).join('') || '<p class="kecil">Belum ada masukan tertulis.</p>'}</div></section>`
    : `<div class="panel"><div class="kosong"><h3>Belum ada jawaban</h3><p>Bagikan tautan survei ke mitra. Hasil dan laporan muncul otomatis begitu ada yang mengisi.</p><button class="btn btn-utama" data-aksi="sv-bagikan">Bagikan tautan survei</button></div></div>`);
}
AKSI['sv-lang'] = t => { SVH.lang = t.value; renderHasil(); };
AKSI['sv-csv'] = () => { if (!SV.hasil.baris.length) return toast('Belum ada data', 'bad'); unduhBlob(new Blob([LaporanSurvei.csv(SV.hasil.baris)], { type: 'text/csv;charset=utf-8' }), 'jawaban-survei-' + slug(SVH.id !== 'semua' ? SV.hasil.survei[0].unit_nama : 'gabungan') + '.csv'); };

async function susunLaporan(tombol) {
  if (!SVH.st || !SVH.st.n) throw new Error('Belum ada jawaban untuk dibuat laporan.');
  muatTombol(tombol, true, 'Menyusun laporan');
  try {
    await muatDocx();
    let logo = null; try { logo = new Uint8Array(await (await fetch('logo.png')).arrayBuffer()); } catch (e) {}
    const sv = SVH.id === 'semua' ? { judul: 'Survei kepuasan mitra UMB', unit_nama: 'UMB Global Engagement' } : SV.hasil.survei[0];
    return await LaporanSurvei.buatDocx({ lang: SVH.lang, st: SVH.st, narasi: SVH.nar, data: SVH.data, survei: sv, logo, penyusun: S.user.nama, kepala: 'Andi Azhar, Ph.D' });
  } finally { muatTombol(tombol, false); }
}
const namaBerkasLaporan = () => 'laporan-survei-' + slug(SVH.id === 'semua' ? 'gabungan' : SV.hasil.survei[0].unit_nama);
AKSI['sv-docx'] = async t => { try { const b = await susunLaporan(t); unduhBlob(b, namaBerkasLaporan() + '.docx'); toast('Laporan DOCX diunduh', 'ok'); } catch (e) { toast(e.message, 'bad'); } };
AKSI['sv-pdf'] = async t => {
  try {
    const b = await susunLaporan(t); muatTombol(t, true, 'Mengonversi ke PDF');
    const b64 = await new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(',')[1]); f.onerror = rej; f.readAsDataURL(b); });
    const r = await api('konversiPdf', { docx: b64, nama: namaBerkasLaporan() });
    unduhBlob(b64Blob(r.pdf), namaBerkasLaporan() + '.pdf'); toast('Laporan PDF diunduh', 'ok');
  } catch (e) { toast(e.message, 'bad', true); } finally { muatTombol(t, false); }
};
