/* ===================== SURVEI KEPUASAN MITRA (sisi admin) ===================== */
const SV = { daftar: [], opsi: null, hasil: null, lib: null };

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

async function pgSurvei(el, sub, id) {
  S.hal = 'survei'; el.innerHTML = memuat();
  if (sub === 'hasil') return pgSurveiHasil(el, id || 'semua');
  SV.daftar = await api('daftarSurvei');
  tampilDaftarSurvei(el);
}

function tampilDaftarSurvei(el) {
  const l = SV.daftar, aktif = l.filter(s => s.buka).length, total = l.reduce((a, s) => a + s.jumlah, 0);
  el.innerHTML = judulHal('Survei kepuasan mitra', 'Buat survei untuk kerja sama tertentu, bagikan tautannya ke mitra (tanpa login), lalu unduh laporan hasilnya.',
    `${l.length ? '<a class="btn btn-ghost" href="#/survei/hasil/semua">Dasbor gabungan</a>' : ''}<button class="btn btn-utama" data-aksi="sv-baru">${ikon('plus')} Buat survei</button>`) +
    `<div class="grid g4 mb"><div class="panel"><div class="panel-isi"><div class="kecil">Survei dibuat</div><div class="angka-besar">${l.length}</div></div></div>
      <div class="panel"><div class="panel-isi"><div class="kecil">Sedang dibuka</div><div class="angka-besar" style="color:var(--ok)">${aktif}</div></div></div>
      <div class="panel"><div class="panel-isi"><div class="kecil">Jawaban masuk</div><div class="angka-besar">${angka(total)}</div></div></div>
      <div class="panel"><div class="panel-isi"><div class="kecil">Cakupan</div><div style="font-weight:600;margin-top:6px">${ada('kelola') ? 'Seluruh unit UMB' : 'Unit Anda'}</div></div></div></div>` +
    `<section class="panel">${l.length ? `<div class="tbl-wrap"><table class="tabel"><thead><tr><th>Kegiatan / program yang disurvei</th><th>Unit</th><th>Mitra</th><th>Jawaban</th><th>Kepuasan</th><th>Status</th><th></th></tr></thead><tbody>${l.map(s => `<tr>
      <td><a href="#/survei/hasil/${s.id}" style="text-decoration:none;color:inherit"><b>${esc(s.judul)}</b></a><div class="sub">dibuat ${esc(tglPendek(s.dibuat))}${s.tgl_tutup ? ' · ditutup ' + esc(tglPendek(s.tgl_tutup)) : ''}</div></td>
      <td>${esc(s.unit_nama || '-')}</td><td>${esc(s.mitra_nama || 'Semua mitra unit')}</td><td>${s.jumlah}</td><td>${s.rata_kepuasan === null ? '-' : (Math.round(s.rata_kepuasan * 100) / 100).toString().replace('.', ',') + ' / 5'}</td>
      <td>${s.buka ? lencana('Dibuka', 'ok') : lencana('Ditutup', 'abu')}</td>
      <td style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-aksi="sv-bagikan" data-id="${s.id}">Bagikan</button> <a class="btn btn-ghost btn-sm" href="#/survei/hasil/${s.id}">Hasil</a> <button class="btn btn-teks btn-sm" data-aksi="sv-ubah" data-id="${s.id}">Ubah</button></td></tr>`).join('')}</tbody></table></div>`
      : '<div class="kosong"><h3>Belum ada survei</h3><p>Klik “Buat survei”, isi judul kegiatan atau program yang ingin dinilai mitra, lalu bagikan tautannya.</p></div>'}</section>`;
}

/* ---------- buat dan ubah ---------- */
async function formSurvei(s) {
  if (!SV.opsi) SV.opsi = await api('opsiSurvei');
  const o = SV.opsi, baru = !s; s = s || { bahasa: 'id', target_indeks: 80, status: 'buka', unit_id: '' };
  const unitAwal = s.unit_id || (o.unit.length === 1 ? o.unit[0].id : (S.user.unit_id || ''));
  const bhs = [['id', 'Indonesia'], ['en', 'English'], ['zh', '中文'], ['ar', 'العربية'], ['th', 'ไทย']];
  const m = modal({ judul: baru ? 'Buat survei kepuasan mitra' : 'Ubah survei', lebar: 640,
    isi: `<datalist id="sv-mitra-dl">${o.mitra.map(x => `<option value="${esc(x.nama)}"></option>`).join('')}</datalist>
      <div class="medan"><label>Judul kegiatan, program, atau bentuk kerja sama yang disurvei <span class="wajib">*</span></label><input class="inp" id="sv-judul" value="${esc(s.judul || '')}" placeholder="Contoh: Program Magang MBKM Semester Genap 2026" maxlength="200"></div>
      <div class="baris2"><div class="medan"><label>Unit pelaksana</label>${o.unit.length === 1 ? `<input class="inp" value="${esc(o.unit[0].nama)}" disabled><input type="hidden" id="sv-unit" value="${o.unit[0].id}">` :
        `<select class="inp" id="sv-unit">${o.semua ? `<option value="">UGE (tingkat universitas)</option>` : '<option value="">Pilih unit</option>'}${o.unit.map(x => `<option value="${x.id}" ${unitAwal === x.id ? 'selected' : ''}>${esc(x.nama)}</option>`).join('')}</select>`}</div>
      <div class="medan"><label>Mitra yang disurvei</label><input class="inp" id="sv-mitra" list="sv-mitra-dl" value="${esc(s.mitra_nama || '')}" placeholder="Ketik nama mitra (kosongkan bila untuk banyak mitra)" autocomplete="off"><span class="hint">Bila diisi, nama institusi, negara, dan kota mitra terisi otomatis di formulir.</span></div></div>
      <div class="baris2"><div class="medan"><label>Bahasa awal formulir</label><select class="inp" id="sv-bhs">${bhs.map(b => `<option value="${b[0]}" ${s.bahasa === b[0] ? 'selected' : ''}>${b[1]}</option>`).join('')}</select><span class="hint">Mitra tetap dapat mengganti bahasa di formulir.</span></div>
      <div class="medan"><label>Ditutup otomatis pada (opsional)</label><input class="inp" id="sv-tutup" type="date" value="${esc(s.tgl_tutup || '')}"></div></div>
      <div class="baris2"><div class="medan"><label>Target indeks kepuasan (%)</label><input class="inp" id="sv-target" type="number" min="50" max="100" value="${s.target_indeks || 80}"></div>
      <div class="medan"><label>Status</label><select class="inp" id="sv-status"><option value="buka" ${s.status !== 'tutup' ? 'selected' : ''}>Dibuka (menerima jawaban)</option><option value="tutup" ${s.status === 'tutup' ? 'selected' : ''}>Ditutup</option></select></div></div>
      <div class="medan"><label>Pesan pengantar untuk mitra (opsional)</label><textarea class="inp" id="sv-pengantar" rows="3" maxlength="600" placeholder="Contoh: Terima kasih telah berpartisipasi dalam program magang bersama kami.">${esc(s.pengantar || '')}</textarea></div>`,
    tombol: [...(baru ? [] : [{ label: 'Hapus survei', kelas: 'btn-bahaya', aksi: async mm => { if (!(await konfirmasi('Hapus survei?', 'Survei ditutup dan disembunyikan. Jawaban yang sudah masuk tidak ikut dihapus dari lembar data.', 'Hapus', true))) return; await api('hapusSurvei', { id: s.id }); mm.tutup(); toast('Survei dihapus', 'ok'); route(true); } }]),
      { label: 'Batal', aksi: mm => mm.tutup() },
      { label: baru ? 'Buat survei' : 'Simpan', kelas: 'btn-utama', aksi: async mm => {
        const nm = $('#sv-mitra').value.trim(), mt = nm ? o.mitra.find(x => x.nama.toLowerCase() === nm.toLowerCase()) : null;
        if (nm && !mt) throw new Error('Mitra tidak ada di daftar. Pilih dari saran yang muncul, atau tambahkan dulu di menu Mitra.');
        const r = await api('simpanSurvei', { id: s.id || '', judul: $('#sv-judul').value, unit_id: $('#sv-unit').value, mitra_id: mt ? mt.id : '', bahasa: $('#sv-bhs').value, tgl_tutup: $('#sv-tutup').value,
          target_indeks: $('#sv-target').value, status: $('#sv-status').value, pengantar: $('#sv-pengantar').value });
        mm.tutup(); toast(baru ? 'Survei dibuat' : 'Survei disimpan', 'ok'); await route(true); if (baru) bagikanSurvei(r);
      } }] });
}
AKSI['sv-baru'] = () => formSurvei(null);
AKSI['sv-ubah'] = t => formSurvei(SV.daftar.find(x => x.id === t.dataset.id));

/* ---------- bagikan ---------- */
function gambarQr(url, px) {
  const q = qrcode(0, 'M'); q.addData(url); q.make();
  const n = q.getModuleCount(), m = 4, k = document.createElement('canvas'), sel = Math.floor(px / (n + m * 2)); k.width = k.height = sel * (n + m * 2);
  const c = k.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, k.width, k.height); c.fillStyle = '#0D2340';
  for (let r = 0; r < n; r++) for (let j = 0; j < n; j++) if (q.isDark(r, j)) c.fillRect((j + m) * sel, (r + m) * sel, sel, sel);
  return k;
}
async function bagikanSurvei(s) {
  if (!window.qrcode) await muatSkrip('vendor/qrcode.js');
  const url = s.url, teks = `Yth. Bapak/Ibu mitra kerja sama UMB, mohon kesediaannya mengisi survei kepuasan "${s.judul}" (sekitar 10 menit, tanpa login): ${url}`;
  const m = modal({ judul: 'Bagikan survei ke mitra', lebar: 560, isi: `
    <p class="kecil" style="margin-top:0"><b>${esc(s.judul)}</b>${s.mitra_nama ? ' · ' + esc(s.mitra_nama) : ''}</p>
    ${s.buka ? '' : '<div class="peringatan warn" style="margin-bottom:12px">Survei ini sedang ditutup. Buka kembali lewat tombol Ubah agar mitra dapat mengisi.</div>'}
    <div class="medan"><label>Tautan survei (tanpa login)</label><div style="display:flex;gap:8px"><input class="inp" id="bg-url" readonly value="${esc(url)}"><button class="btn btn-ghost" data-aksi="sv-salin">Salin</button></div></div>
    <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin:6px 0 14px"><div id="bg-qr"></div><div style="flex:1;min-width:200px"><p class="kecil" style="margin:0 0 8px">Kode QR untuk poster, slide, atau acara.</p>
      <button class="btn btn-ghost btn-sm" data-aksi="sv-qr-unduh">Unduh QR (PNG)</button> <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(teks)}">Kirim lewat WhatsApp</a></div></div>
    <div class="medan"><label>Kirim tautan lewat email (maks. 5 alamat, pisahkan koma)</label><input class="inp" id="bg-email" type="text" placeholder="email1@mitra.com, email2@mitra.com"></div>
    <div class="medan"><label>Bahasa email</label><select class="inp" id="bg-bhs"><option value="id">Indonesia</option><option value="en">English</option></select></div>`,
    tombol: [{ label: 'Tutup', aksi: mm => mm.tutup() }, { label: 'Kirim email', kelas: 'btn-utama', aksi: async () => { const r = await api('kirimEmailSurvei', { id: s.id, email: $('#bg-email').value, bahasa: $('#bg-bhs').value }); toast(r.terkirim + ' email terkirim', 'ok'); $('#bg-email').value = ''; } }] });
  const k = gambarQr(url, 220); k.style.cssText = 'width:150px;height:150px;border:1px solid var(--line);border-radius:8px'; $('#bg-qr', m.el).appendChild(k); m.qr = url;
}
AKSI['sv-bagikan'] = t => bagikanSurvei(SV.daftar.find(x => x.id === t.dataset.id));
AKSI['sv-salin'] = async () => { const i = $('#bg-url'); try { await navigator.clipboard.writeText(i.value); } catch (e) { i.select(); document.execCommand('copy'); } toast('Tautan disalin', 'ok'); };
AKSI['sv-qr-unduh'] = () => { const k = gambarQr($('#bg-url').value, 900); k.toBlob(b => unduhBlob(b, 'qr-survei.png')); };

/* ---------- dasbor hasil ---------- */
const SVH = { id: '', lang: 'id', st: null, nar: null, data: null };
async function pgSurveiHasil(el, id) {
  await muatPustakaSurvei();
  const r = await api('dataSurvei', { id });
  SV.hasil = r; SVH.id = id;
  renderHasil(el);
}
function renderHasil(el) {
  el = el || $('#isi'); const r = SV.hasil, semua = SVH.id === 'semua', sv = semua ? null : r.survei[0];
  const target = sv ? sv.target_indeks : 80, A = LaporanSurvei.analisis(r.baris, sv, SVH.lang, target), st = A.st, nar = A.narasi, nf = LaporanSurvei.nf;
  SVH.st = st; SVH.nar = nar; SVH.data = A.data;
  const R = Narrative.RS[SVH.lang], judul = semua ? 'Dasbor gabungan survei' : sv.judul;
  const nm = o => o[SVH.lang] || o.en || o.id;
  el.innerHTML = judulHal(judul, semua ? `Gabungan ${r.survei.length} survei yang dapat Anda lihat.` : [sv.unit_nama, sv.mitra_nama].filter(Boolean).join(' · '),
    `<a class="btn btn-ghost" href="#/survei">${ikon('x')} Kembali</a>${sv ? `<button class="btn btn-ghost" data-aksi="sv-bagikan-hasil">Bagikan</button>` : ''}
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
      <section class="panel mb"><div class="panel-kepala"><h3>${esc(R.lowestItems)}</h3></div><div class="tbl-wrap"><table class="tabel"><thead><tr><th>Butir</th><th>Rata-rata</th><th>Indeks</th></tr></thead><tbody>${st.lowestItems.map(i => `<tr><td>${esc(i.id)} · ${esc(nm(i.t))}</td><td>${nf(i.mean, 2, SVH.lang)}</td><td>${nf(i.index, 1, SVH.lang)}%</td></tr>`).join('')}</tbody></table></div></section>
      ${semua && st.segments.unit.length ? `<section class="panel mb"><div class="panel-kepala"><h3>Per unit UMB</h3></div><div class="tbl-wrap"><table class="tabel"><thead><tr><th>Unit</th><th>n</th><th>Indeks</th><th>Kepuasan</th><th>NPS</th></tr></thead><tbody>${st.segments.unit.slice().sort((a, b) => b.n - a.n).map(g => `<tr><td>${esc(g.label)}</td><td>${g.n}</td><td>${nf(g.index, 1, SVH.lang)}%</td><td>${nf(g.overall, 2, SVH.lang)}</td><td>${g.nps === null || g.nps === undefined ? '-' : nf(g.nps, 0, SVH.lang)}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
      <section class="panel"><div class="panel-kepala"><h3>Masukan terbuka</h3></div><div class="panel-isi">${[['openStrength', R.cStrength], ['openImprove', R.cImprove], ['openSuggest', R.cSuggest]].map(c => { const l = SVH.data.map(x => x[c[0]]).filter(x => String(x || '').trim()); return l.length ? `<details ${c[0] === 'openImprove' ? 'open' : ''}><summary><b>${esc(c[1])}</b> (${l.length})</summary><ul>${l.slice(0, 40).map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>` : ''; }).join('') || '<p class="kecil">Belum ada masukan tertulis.</p>'}</div></section>`
    : `<div class="panel"><div class="kosong"><h3>Belum ada jawaban</h3><p>Bagikan tautan survei ke mitra. Hasil dan laporan muncul otomatis begitu ada yang mengisi.</p>${sv ? `<button class="btn btn-utama" data-aksi="sv-bagikan-hasil">Bagikan survei</button>` : ''}</div></div>`);
}
AKSI['sv-lang'] = t => { SVH.lang = t.value; renderHasil(); };
AKSI['sv-bagikan-hasil'] = () => bagikanSurvei(SV.hasil.survei[0]);
AKSI['sv-csv'] = () => { if (!SV.hasil.baris.length) return toast('Belum ada data', 'bad'); unduhBlob(new Blob([LaporanSurvei.csv(SV.hasil.baris)], { type: 'text/csv;charset=utf-8' }), 'jawaban-survei-' + slug(SV.hasil.survei[0] && SVH.id !== 'semua' ? SV.hasil.survei[0].judul : 'gabungan') + '.csv'); };

async function susunLaporan(tombol) {
  if (!SVH.st || !SVH.st.n) throw new Error('Belum ada jawaban untuk dibuat laporan.');
  muatTombol(tombol, true, 'Menyusun laporan');
  try {
    await muatDocx();
    let logo = null; try { logo = new Uint8Array(await (await fetch('logo.png')).arrayBuffer()); } catch (e) {}
    const sv = SVH.id === 'semua' ? { judul: 'Gabungan seluruh survei', unit_nama: 'UMB Global Engagement' } : SV.hasil.survei[0];
    return await LaporanSurvei.buatDocx({ lang: SVH.lang, st: SVH.st, narasi: SVH.nar, data: SVH.data, survei: sv, logo, penyusun: S.user.nama, kepala: 'Andi Azhar, Ph.D' });
  } finally { muatTombol(tombol, false); }
}
const namaBerkasLaporan = () => 'laporan-survei-' + slug(SVH.id === 'semua' ? 'gabungan' : SV.hasil.survei[0].judul);
AKSI['sv-docx'] = async t => { try { const b = await susunLaporan(t); unduhBlob(b, namaBerkasLaporan() + '.docx'); toast('Laporan DOCX diunduh', 'ok'); } catch (e) { toast(e.message, 'bad'); } };
AKSI['sv-pdf'] = async t => {
  try {
    const b = await susunLaporan(t); muatTombol(t, true, 'Mengonversi ke PDF');
    const b64 = await new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(',')[1]); f.onerror = rej; f.readAsDataURL(b); });
    const r = await api('konversiPdf', { docx: b64, nama: namaBerkasLaporan() });
    unduhBlob(b64Blob(r.pdf), namaBerkasLaporan() + '.pdf'); toast('Laporan PDF diunduh', 'ok');
  } catch (e) { toast(e.message, 'bad', true); } finally { muatTombol(t, false); }
};
