/* ===================== PEMBUAT DOKUMEN (MoU, MoA, IA, Berita Acara, Laporan) DAN PENGATURAN DOKUMEN ===================== */
const DG = { draf: [], set: null, pejabat: [], mitra: [], impl: [], induk: [], m: null, id: '', jenis: '', pratinjau: null, kotor: false, lib: null, ai: false, unitIzin: [] };
const NAMA_JENIS = { MoU: 'Nota Kesepahaman (MoU)', MoA: 'Perjanjian Kerja Sama (MoA)', IA: 'Perjanjian Pelaksanaan Kegiatan (IA)', BA: 'Berita Acara Kegiatan', LAP: 'Laporan Implementasi' };
const KET_JENIS = {
  MoU: 'Payung kerja sama antarlembaga. Ditandatangani Rektor.', MoA: 'Perjanjian rinci di bawah MoU. Ditandatangani Dekan, Kepala Unit, Lembaga, Biro, atau Unit Bisnis.',
  IA: 'Pelaksanaan satu kegiatan tertentu. Ditandatangani Kaprodi atau pimpinan unit.', BA: 'Catatan resmi pelaksanaan satu kegiatan.', LAP: 'Laporan hasil dan capaian kegiatan kerja sama.'
};
const PATH = (o, p, v) => { const a = p.split('.'); let c = o; while (a.length > 1) { const k = a.shift(); c = c[k] = c[k] || {}; } if (v === undefined) return c[a[0]]; c[a[0]] = v; };

function muatPustakaDok() {
  if (DG.lib) return DG.lib;
  DG.lib = (async () => {
    if (typeof DocGen === 'undefined' || typeof DocRender === 'undefined') throw new Error('Berkas pembuat dokumen belum termuat. Muat ulang halaman.');
    await muatDocx();
  })();
  DG.lib.catch(() => { DG.lib = null; });
  return DG.lib;
}

async function pgBuat(el, sub, id) {
  S.hal = 'buat'; el.innerHTML = memuat();
  await muatPustakaDok();
  if (!DG.set) { const r = await api('ambilPengaturan'); DG.set = r.setelan; DG.pejabat = r.pejabat; DG.ai = r.ai_aktif; }
  if (sub === 'baru') return formDok(el, null, id);
  if (sub === 'draf') { const d = await api('ambilDraf', { id }); return formDok(el, d, d.jenis); }
  DG.draf = await api('daftarDraf');
  el.innerHTML = judulHal('Buat dokumen kerja sama', 'Isi formulir, lihat pratinjau langsung, lalu unduh sebagai PDF atau DOCX. Format mengikuti naskah kerja sama akademik Tridharma.') +
    (!DG.set.rektor_nama ? `<div class="peringatan warn">Nama Rektor belum diisi, sehingga kolom tanda tangan MoU kosong. ${ada('kelola') ? '<a href="#/pengaturan">Isi di Pengaturan dokumen</a>' : 'Minta Admin Utama UGE mengisinya di Pengaturan dokumen.'}</div>` : '') +
    `<div class="grid g3 mb">${Object.keys(NAMA_JENIS).map(j => `<a class="panel dg-kartu" href="#/buat/baru/${j}"><div class="panel-isi"><b>${esc(NAMA_JENIS[j])}</b><p class="kecil">${esc(KET_JENIS[j])}</p><span class="btn btn-ghost btn-sm">${ikon('plus')} Buat</span></div></a>`).join('')}</div>` +
    `<section class="panel"><div class="panel-kepala"><h3>Draf tersimpan</h3></div>${DG.draf.length ? `<div class="tbl-wrap"><table class="tabel"><thead><tr><th>Dokumen</th><th>Mitra</th><th>Bahasa</th><th>Diubah</th><th></th></tr></thead><tbody>${DG.draf.map(d => `<tr>
      <td><a href="#/buat/draf/${d.id}"><b>${esc(d.judul)}</b></a><div class="sub">${esc(NAMA_JENIS[d.jenis] || d.jenis)}</div></td><td>${esc(d.mitra_nama || '-')}</td><td>${d.bahasa === 'en' ? 'English' : 'Indonesia'}</td><td>${esc(tglPendek(d.diubah))}</td>
      <td style="white-space:nowrap"><a class="btn btn-ghost btn-sm" href="#/buat/draf/${d.id}">Buka</a> <button class="btn btn-teks btn-sm" data-aksi="dg-hapus" data-id="${d.id}">Hapus</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="kosong"><p>Belum ada draf. Pilih jenis dokumen di atas untuk memulai.</p></div>'}</section>`;
}
AKSI['dg-hapus'] = async t => { if (!(await konfirmasi('Hapus draf?', 'Draf ini akan dihapus.', 'Hapus', true))) return; try { await api('hapusDraf', { id: t.dataset.id }); toast('Draf dihapus', 'ok'); route(true); } catch (e) { toast(e.message, 'bad'); } };

function pejabatUnit(unitId) { return (DG.pejabat || []).find(x => x.unit_id === unitId) || null; }
function isiPenandaUmb(m) {
  const L = m.bahasa, s = DG.set || {};
  if (m.jenis === 'MoU') { m.umb.nama = s.rektor_nama || ''; m.umb.jabatan = (L === 'en' ? s.rektor_jabatan_en : s.rektor_jabatan_id) || 'Rektor'; m.umb.unit_nama = ''; return; }
  const u = S.user, uid = m.umb.unit_id, pj = pejabatUnit(uid), un = (S.opsi && S.opsi.unit.find(x => x.id === uid)) || null;
  m.umb.unit_nama = un ? un.nama : '';
  if (pj) { m.umb.nama = pj.nama; m.umb.jabatan = (L === 'en' ? pj.jabatan_en : pj.jabatan_id) || pj.jabatan_id || ''; }
  else if (u.unit_id === uid) { m.umb.nama = u.nama; m.umb.jabatan = u.jabatan || ''; }
  else { m.umb.nama = ''; m.umb.jabatan = ''; }
}

async function formDok(el, draf, jenis) {
  if (!DocGen.JENIS[jenis]) { location.hash = '#/buat'; return; }
  const op = await pastikanOpsi(); DG.mitra = await muatMitra();
  const unitIzin = op.unit.filter(x => ada('kelola') || x.id === S.user.unit_id || (S.user.role === 'admin_fakultas' && x.fakultas_id === S.user.unit_id) || (S.user.role === 'admin_rektorat' && x.jenis === 'rektorat'));
  DG.unitIzin = unitIzin; DG.jenis = jenis; DG.id = draf ? draf.id : ''; DG.kotor = false;
  const m = DocGen.baru(jenis, draf ? draf.bahasa : 'id');
  if (draf) { const d = draf.data || {}; Object.keys(d).forEach(k => { m[k] = (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) ? Object.assign(m[k] || {}, d[k]) : d[k]; }); m.logo = draf.logo || ''; }
  else { m.tempat = (DG.set && DG.set.tempat_ttd) || 'Bengkulu'; m.umb.unit_id = unitIzin.length === 1 ? unitIzin[0].id : ((unitIzin.find(x => x.id === S.user.unit_id) || {}).id || ''); isiPenandaUmb(m); }
  m.jenis = jenis; DG.m = m; DG.impl = [];
  DG.induk = jenis !== 'MoU' && m.mitra.id ? await api('opsiInduk', { jenis, mitra_id: m.mitra.id }).catch(() => []) : [];
  tampilForm(el);
  segarkanPratinjau();
}

const FD = (k, label, tipe, o) => Object.assign({ k, label, tipe }, o || {});
function bidangJenis(j) {
  const f = [];
  if (j === 'MoU' || j === 'MoA') {
    f.push(FD('judul', 'Judul atau topik kerja sama (opsional)', 'text', { hint: 'Contoh: Pengembangan Tridharma Perguruan Tinggi di Bidang Kesehatan' }));
    f.push(FD('maksud', 'Maksud kerja sama', 'area', { ai: 'maksud', hint: 'Kosongkan untuk memakai teks standar.' }));
    if (j === 'MoU') f.push(FD('tujuan', 'Tujuan (satu butir per baris)', 'area', { ai: 'daftar_tujuan' }));
    f.push(FD('ruang_lain', 'Ruang lingkup tambahan (satu butir per baris)', 'area'));
    if (j === 'MoA') { f.push(FD('hak_umb', 'Hak dan kewajiban PIHAK PERTAMA (satu per baris)', 'area', { ai: 'daftar_hak_umb' })); f.push(FD('hak_mitra', 'Hak dan kewajiban PIHAK KEDUA (satu per baris)', 'area', { ai: 'daftar_hak_mitra' })); f.push(FD('luaran', 'Luaran', 'area', { ai: 'luaran' })); }
    f.push(FD('biaya', 'Pembiayaan', 'area', { ai: 'biaya' }));
  }
  if (j === 'IA') {
    f.push(FD('judul', 'Judul perjanjian (opsional)', 'text'));
    f.push(FD('kegiatan.nama', 'Nama kegiatan', 'text')); f.push(FD('kegiatan.waktu', 'Waktu pelaksanaan', 'text', { hint: 'Contoh: 3 sampai 7 Maret 2027' })); f.push(FD('kegiatan.tempat', 'Tempat', 'text')); f.push(FD('kegiatan.peserta', 'Peserta atau sasaran', 'text'));
    f.push(FD('kegiatan.uraian', 'Uraian kegiatan', 'area', { ai: 'uraian' }));
    f.push(FD('hak_umb', 'Peran PIHAK PERTAMA (satu per baris)', 'area', { ai: 'daftar_hak_umb' })); f.push(FD('hak_mitra', 'Peran PIHAK KEDUA (satu per baris)', 'area', { ai: 'daftar_hak_mitra' }));
    f.push(FD('biaya', 'Pembiayaan', 'area', { ai: 'biaya' })); f.push(FD('luaran', 'Luaran dan pelaporan', 'area', { ai: 'luaran' }));
  }
  if (j === 'BA' || j === 'LAP') {
    f.push(FD('judul', j === 'BA' ? 'Judul kegiatan' : 'Judul laporan', 'text'));
    f.push(FD('kegiatan.nama', 'Nama kegiatan', 'text')); f.push(FD('kegiatan.tempat', 'Tempat', 'text'));
    if (j === 'BA') { f.push(FD('kegiatan.peserta', 'Peserta', 'text')); f.push(FD('kegiatan.uraian', 'Uraian pelaksanaan', 'area', { ai: 'uraian' })); f.push(FD('kegiatan.hasil', 'Hasil dan kesepakatan (satu per baris)', 'area', { ai: 'daftar_hasil' })); f.push(FD('kegiatan.tindak', 'Tindak lanjut (satu per baris)', 'area', { ai: 'daftar_tindak' })); }
    else {
      f.push(FD('lap.periode', 'Periode pelaporan', 'text', { hint: 'Contoh: Januari sampai Desember 2026' })); f.push(FD('lap.latar', 'Latar belakang', 'area', { ai: 'latar' })); f.push(FD('lap.tujuan', 'Tujuan (satu per baris)', 'area', { ai: 'daftar_tujuan' }));
      f.push(FD('lap.pelaksanaan', 'Pelaksanaan kegiatan', 'area', { ai: 'uraian' })); f.push(FD('lap.hasil', 'Hasil dan capaian (satu per baris)', 'area', { ai: 'daftar_hasil' })); f.push(FD('lap.kendala', 'Kendala (satu per baris)', 'area', { ai: 'daftar_kendala' }));
      f.push(FD('lap.tindak', 'Tindak lanjut (satu per baris)', 'area', { ai: 'daftar_tindak' })); f.push(FD('lap.simpulan', 'Simpulan', 'area', { ai: 'simpulan' }));
    }
  }
  return f;
}

function medan(f, m) {
  const v = PATH(m, f.k) || '', id = 'dg-' + f.k.replace(/\./g, '-');
  const ai = f.ai ? `<button type="button" class="btn btn-teks btn-sm" data-aksi="dg-ai" data-ai="${f.ai}" data-k="${f.k}">${DG.ai ? 'Isi dengan AI' : 'AI belum aktif'}</button>` : '';
  return `<div class="medan"><label for="${id}">${esc(f.label)}${ai ? `<span class="dg-ai">${ai}</span>` : ''}</label>${f.tipe === 'area' ? `<textarea class="inp" id="${id}" data-k="${f.k}" rows="4">${esc(v)}</textarea>` : `<input class="inp" id="${id}" data-k="${f.k}" value="${esc(v)}">`}${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ''}</div>`;
}

function tampilForm(el) {
  const m = DG.m, j = m.jenis, asing = !!(m.mitra.negara && !/^indonesia$/i.test(m.mitra.negara)), perjanjian = ['MoU', 'MoA', 'IA'].includes(j);
  const unit = DG.unitIzin, lain = m.bahasa === 'en' ? 'Indonesia' : 'English';
  el.innerHTML = judulHal(NAMA_JENIS[j], KET_JENIS[j], `<a class="btn btn-ghost" href="#/buat">Kembali</a><button class="btn btn-ghost" data-aksi="dg-simpan">Simpan draf</button>`) +
    `<datalist id="dg-mitra-dl">${DG.mitra.map(x => `<option value="${esc(x.nama)}"></option>`).join('')}</datalist>
    <div class="dg-grid"><div class="dg-form">
      <section class="panel"><div class="panel-kepala"><h3>Identitas dokumen</h3></div><div class="panel-isi">
        <div class="medan"><label>Bahasa dokumen</label><div class="dg-pilih"><label><input type="radio" name="dg-bhs" value="id" ${m.bahasa === 'id' ? 'checked' : ''}> Bahasa Indonesia</label><label><input type="radio" name="dg-bhs" value="en" ${m.bahasa === 'en' ? 'checked' : ''}> English</label></div></div>
        <div class="medan"><label>Unit UMB</label>${j === 'MoU' ? '<input class="inp" value="Universitas Muhammadiyah Bengkulu" disabled>' : (unit.length === 1 ? `<input class="inp" value="${esc(unit[0].nama)}" disabled>` : `<select class="inp" data-k="umb.unit_id"><option value="">Pilih unit</option>${unit.map(x => `<option value="${x.id}" ${m.umb.unit_id === x.id ? 'selected' : ''}>${esc(x.nama)}</option>`).join('')}</select>`)}</div>
        <div class="medan"><label>Mitra <span class="wajib">*</span></label><input class="inp" id="dg-mitra" list="dg-mitra-dl" value="${esc(m.mitra.nama)}" autocomplete="off" placeholder="Ketik nama mitra dari daftar"><span class="hint">Belum ada? Tambahkan dulu di menu Mitra.</span></div>
        <div class="baris2"><div class="medan"><label>Alamat mitra</label><input class="inp" data-k="mitra.alamat" value="${esc(m.mitra.alamat)}"></div><div class="medan"><label>Negara mitra</label><input class="inp" data-k="mitra.negara" value="${esc(m.mitra.negara)}"></div></div>
        <div class="medan"><label>Gambaran singkat mitra (opsional)</label><input class="inp" data-k="mitra.deskripsi" value="${esc(m.mitra.deskripsi)}" placeholder="Contoh: perguruan tinggi negeri yang berkedudukan di Kuala Lumpur"></div>
        <div class="medan"><label>Logo mitra (opsional)</label><div class="dg-logo">${m.logo ? `<img src="${esc(m.logo)}" alt="Logo mitra">` : ''}<input type="file" id="dg-logo" accept="image/png,image/jpeg,image/webp">${m.logo ? '<button type="button" class="btn btn-teks btn-sm" data-aksi="dg-logo-hapus">Hapus logo</button>' : ''}</div><span class="hint">Gambar dikecilkan otomatis. Logo UMB sudah disertakan.</span></div>
        ${perjanjian ? `<div class="baris2"><div class="medan"><label>Nomor dokumen UMB <button type="button" class="btn btn-teks btn-sm" data-aksi="dg-saran">Sarankan nomor</button></label><input class="inp" data-k="nomor_umb" value="${esc(m.nomor_umb)}"></div><div class="medan"><label>Nomor dokumen mitra</label><input class="inp" data-k="nomor_mitra" value="${esc(m.nomor_mitra)}"></div></div>`
          : `<div class="medan"><label>Nomor surat (opsional)</label><input class="inp" data-k="nomor_umb" value="${esc(m.nomor_umb)}"></div>`}
        <div class="baris2"><div class="medan"><label>Tanggal</label><input class="inp" type="date" data-k="tanggal" value="${esc(m.tanggal)}"></div><div class="medan"><label>Tempat penandatanganan</label><input class="inp" data-k="tempat" value="${esc(m.tempat)}"></div></div>
        ${j !== 'MoU' ? `<div class="medan"><label>Dasar kerja sama (dokumen induk)</label><select class="inp" id="dg-induk"><option value="">Tanpa dokumen induk</option>${DG.induk.map(x => `<option value="${x.id}" ${m.induk.id === x.id ? 'selected' : ''}>${esc(x.jenis)} ${esc(x.nomor || '')} ${x.judul ? '· ' + esc(x.judul) : ''}</option>`).join('')}</select><span class="hint">${m.mitra.id ? (DG.induk.length ? 'Dari dokumen mitra ini yang sudah tercatat.' : 'Belum ada dokumen induk tercatat untuk mitra ini.') : 'Pilih mitra dahulu.'}</span></div>` : ''}
        ${['IA', 'BA', 'LAP'].includes(j) ? `<div class="medan"><label>Ambil dari catatan implementasi</label><select class="inp" id="dg-impl"><option value="">Pilih kegiatan yang sudah dicatat (opsional)</option>${(DG.impl || []).map(x => `<option value="${x.id}">${esc(x.judul)} · ${esc(tglPendek(x.tgl_mulai))}</option>`).join('')}</select></div>` : ''}
      </div></section>
      <section class="panel"><div class="panel-kepala"><h3>Penandatangan</h3></div><div class="panel-isi">
        <div class="baris2"><div class="medan"><label>Nama pihak UMB</label><input class="inp" data-k="umb.nama" value="${esc(m.umb.nama)}"></div><div class="medan"><label>Jabatan pihak UMB</label><input class="inp" data-k="umb.jabatan" value="${esc(m.umb.jabatan)}"></div></div>
        ${j === 'MoU' && !m.umb.nama ? '<div class="peringatan warn">Nama Rektor belum tersimpan. Isi di sini, atau simpan permanen di Pengaturan dokumen.</div>' : ''}
        ${perjanjian || j === 'BA' ? `<div class="baris2"><div class="medan"><label>Nama wakil mitra</label><input class="inp" data-k="mitra.wakil_nama" value="${esc(m.mitra.wakil_nama)}"></div><div class="medan"><label>Jabatan wakil mitra</label><input class="inp" data-k="mitra.wakil_jabatan" value="${esc(m.mitra.wakil_jabatan)}"></div></div>` : ''}
        ${perjanjian ? `<label class="dg-cek"><input type="checkbox" data-k="meterai" ${m.meterai ? 'checked' : ''}> Sediakan tempat meterai Rp10.000 pada tanda tangan PIHAK PERTAMA</label>` : ''}
      </div></section>
      <section class="panel"><div class="panel-kepala"><h3>Isi dokumen</h3></div><div class="panel-isi">
        ${j === 'MoU' || j === 'MoA' ? `<div class="medan"><label>Ruang lingkup Tridharma</label><div class="dg-ruang">${Object.keys(DocGen.RUANG).map(k => `<label><input type="checkbox" data-ruang="${k}" ${(m.ruang || []).includes(k) ? 'checked' : ''}> ${esc(DocGen.RUANG[k].id.split(',')[0])}</label>`).join('')}</div></div>` : ''}
        ${perjanjian && j !== 'IA' ? '' : ''}
        ${bidangJenis(j).map(f => medan(f, m)).join('')}
        ${perjanjian ? `<div class="baris2"><div class="medan"><label>Jangka waktu (tahun)</label><input class="inp" type="number" min="1" max="10" data-k="tahun" value="${esc(m.tahun)}"></div><div class="medan"><label>Forum penyelesaian perselisihan</label><select class="inp" data-k="forum"><option value="" ${!m.forum ? 'selected' : ''}>Otomatis (${asing ? 'BANI' : 'Pengadilan Negeri Bengkulu'})</option>${Object.keys(DocGen.FORUM).map(k => `<option value="${k}" ${m.forum === k ? 'selected' : ''}>${esc(DocGen.FORUM[k].id)}</option>`).join('')}</select></div></div>
          ${asing ? `<div class="medan"><label>Naskah yang berlaku bila berbeda penafsiran</label><select class="inp" data-k="bahasa_berlaku"><option value="id" ${m.bahasa_berlaku !== 'en' ? 'selected' : ''}>Bahasa Indonesia</option><option value="en" ${m.bahasa_berlaku === 'en' ? 'selected' : ''}>English</option></select></div>` : ''}` : ''}
        ${asing && perjanjian ? `<div class="peringatan warn"><b>Mitra luar negeri.</b> Perjanjian yang melibatkan lembaga Indonesia lazimnya perlu naskah berbahasa Indonesia di samping bahasa mitra dan/atau Inggris (Perpres 63/2019). Unduh kedua versi bahasa, lalu minta pihak hukum mengecek sebelum ditandatangani.</div>` : ''}
        <span class="hint">Bagian yang dikosongkan memakai teks standar yang lazim dipakai perguruan tinggi, sehingga dokumen tetap lengkap.</span>
      </div></section>
    </div>
    <div class="dg-kanan"><div class="dg-sticky">
      <div class="dg-bar"><b>Pratinjau</b></div>
      <div class="dg-layar" id="dg-pratinjau"></div>
      <div class="dg-unduh"><button class="btn btn-utama" data-aksi="dg-docx">${ikon('unduh')} Unduh DOCX</button><button class="btn btn-utama" data-aksi="dg-pdf">${ikon('unduh')} Unduh PDF</button></div>
      ${asing && perjanjian ? `<div class="dg-unduh"><button class="btn btn-ghost btn-sm" data-aksi="dg-docx-lain">DOCX versi ${lain}</button><button class="btn btn-ghost btn-sm" data-aksi="dg-pdf-lain">PDF versi ${lain}</button></div>` : ''}
      <span class="hint">PDF dibuat dari DOCX melalui Google Drive. Bila PDF gagal, unduh DOCX lalu simpan sebagai PDF dari Word.</span>
    </div></div></div>`;
  ikatForm(el);
  if (['IA', 'BA', 'LAP'].includes(j) && m.mitra.id) muatImplMitra();
}

async function muatImplMitra() {
  try {
    const l = await api('daftarImplementasi'); DG.impl = l.filter(x => x.mitra_id === DG.m.mitra.id);
    const s = $('#dg-impl'); if (s) s.innerHTML = '<option value="">Pilih kegiatan yang sudah dicatat (opsional)</option>' + DG.impl.map(x => `<option value="${x.id}">${esc(x.judul)} · ${esc(tglPendek(x.tgl_mulai))}</option>`).join('');
  } catch (e) { /* abaikan */ }
}

function ikatForm(el) {
  const m = DG.m;
  el.oninput = el.onchange = ev => {
    const t = ev.target;
    if (t.dataset && t.dataset.k) {
      PATH(m, t.dataset.k, t.type === 'checkbox' ? t.checked : (t.type === 'number' ? Number(t.value) : t.value)); DG.kotor = true;
      if (t.dataset.k === 'umb.unit_id') { isiPenandaUmb(m); tampilForm(el); }
      segarkanPratinjau();
    } else if (t.dataset && t.dataset.ruang) { const s = new Set(m.ruang || []); if (t.checked) s.add(t.dataset.ruang); else s.delete(t.dataset.ruang); m.ruang = [...s]; DG.kotor = true; segarkanPratinjau(); }
    else if (t.name === 'dg-bhs' && ev.type === 'change') { m.bahasa = t.value; isiPenandaUmb(m); DG.kotor = true; tampilForm(el); segarkanPratinjau(); }
    else if (t.id === 'dg-mitra' && ev.type === 'change') pilihMitra(el, t.value);
    else if (t.id === 'dg-induk') pilihInduk(t.value);
    else if (t.id === 'dg-impl') pilihImpl(el, t.value);
    else if (t.id === 'dg-logo') unggahLogo(el, t.files[0]);
  };
}

async function pilihMitra(el, nama) {
  const x = DG.mitra.find(y => y.nama.toLowerCase() === String(nama).trim().toLowerCase());
  if (!x) { if (nama) toast('Mitra tidak ada di daftar. Pilih dari saran, atau tambahkan di menu Mitra.', 'bad'); return; }
  const m = DG.m; m.mitra.id = x.id; m.mitra.nama = x.nama; m.mitra.alamat = x.alamat || x.kota || ''; m.mitra.negara = x.negara || ''; m.mitra.kota = x.kota || '';
  try { DG.induk = m.jenis === 'MoU' ? [] : await api('opsiInduk', { jenis: m.jenis, mitra_id: x.id }); } catch (e) { DG.induk = []; }
  m.induk = { id: '', jenis: '', nomor: '', tanggal: '', judul: '' };
  try { const dok = await api('daftarDokumen'); const p = dok.filter(d => d.mitra_id === x.id && d.nama_ttd_mitra).sort((a, b) => String(b.tgl_ttd).localeCompare(String(a.tgl_ttd)))[0]; if (p && !m.mitra.wakil_nama) { m.mitra.wakil_nama = p.nama_ttd_mitra; m.mitra.wakil_jabatan = p.jabatan_ttd_mitra || ''; } } catch (e) { /* abaikan */ }
  DG.kotor = true; tampilForm(el); segarkanPratinjau();
}
function pilihInduk(id) {
  const x = DG.induk.find(y => y.id === id), m = DG.m;
  m.induk = x ? { id: x.id, jenis: x.jenis, nomor: x.nomor || '', tanggal: x.tgl_ttd || '', judul: x.judul || '' } : { id: '', jenis: '', nomor: '', tanggal: '', judul: '' };
  if (x && !m.judul && x.judul) { m.judul = x.judul; const e = $('#dg-judul'); if (e) e.value = x.judul; }
  DG.kotor = true; segarkanPratinjau();
}
function pilihImpl(el, id) {
  const x = DG.impl.find(y => y.id === id); if (!x) return;
  const m = DG.m; m.kegiatan.nama = x.judul || ''; m.kegiatan.tempat = x.tempat || ''; m.kegiatan.peserta = x.peserta || ''; m.kegiatan.uraian = x.uraian || m.kegiatan.uraian;
  if (x.capaian && m.jenis === 'BA' && !m.kegiatan.hasil) m.kegiatan.hasil = x.capaian;
  if (m.jenis === 'LAP') { m.lap.pelaksanaan = m.lap.pelaksanaan || x.uraian || ''; m.lap.hasil = m.lap.hasil || x.capaian || ''; m.lap.periode = m.lap.periode || [x.tgl_mulai, x.tgl_selesai].filter(Boolean).map(d => DocGen.tanggalKata(d, m.bahasa).panjang).join(' - '); }
  if (x.tgl_mulai && m.jenis !== 'LAP') m.tanggal = x.tgl_mulai;
  if (!m.judul) m.judul = x.judul || '';
  if (x.perjanjian_id) { const k = DG.induk.find(y => y.id === x.perjanjian_id); if (k && !m.induk.id) m.induk = { id: k.id, jenis: k.jenis, nomor: k.nomor || '', tanggal: k.tgl_ttd || '', judul: k.judul || '' }; }
  DG.kotor = true; tampilForm(el); segarkanPratinjau();
}

function kecilkanLogo(file) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('Gambar tidak dapat dibaca.')); };
    im.onload = () => {
      URL.revokeObjectURL(u);
      let tinggi = 160;
      for (let i = 0; i < 8; i++) {
        const sk = Math.min(1, tinggi / im.naturalHeight), w = Math.max(1, Math.round(im.naturalWidth * sk)), h = Math.max(1, Math.round(im.naturalHeight * sk));
        const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h);
        let d = c.toDataURL('image/png');
        if (d.length > 46000) { g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); d = c.toDataURL('image/jpeg', 0.82); }
        if (d.length <= 46000) return res(d);
        tinggi = Math.round(tinggi * 0.8);
      }
      rej(new Error('Logo terlalu rumit untuk dikecilkan. Pakai gambar yang lebih sederhana.'));
    };
    im.src = u;
  });
}
async function unggahLogo(el, f) { if (!f) return; try { DG.m.logo = await kecilkanLogo(f); DG.kotor = true; tampilForm(el); segarkanPratinjau(); } catch (e) { toast(e.message, 'bad'); } }
AKSI['dg-logo-hapus'] = () => { DG.m.logo = ''; DG.kotor = true; tampilForm($('#isi')); segarkanPratinjau(); };

let _tPrat = 0;
function segarkanPratinjau() {
  clearTimeout(_tPrat);
  _tPrat = setTimeout(() => {
    const el = $('#dg-pratinjau'); if (!el || !DG.m) return;
    try { DG.pratinjau = DocGen.susun(DG.m, DG.set || {}); el.innerHTML = DocRender.html(DG.pratinjau); }
    catch (e) { el.innerHTML = `<div class="peringatan">Pratinjau gagal dibuat: ${esc(e.message)}</div>`; }
  }, 200);
}

AKSI['dg-ai'] = async t => {
  const m = DG.m, kunci = t.dataset.ai, k = t.dataset.k;
  if (!DG.ai) return toast('Bantuan AI belum diaktifkan. Superadmin dapat mengisi kunci di Pengaturan dokumen. Anda tetap dapat menulis atau menempel teks sendiri.', 'bad');
  if (!m.mitra.nama) return toast('Pilih mitra terlebih dahulu agar AI punya konteks.', 'bad');
  const arahan = await new Promise(r => {
    let selesai = false; const fin = v => { if (!selesai) { selesai = true; r(v); } };
    modal({ judul: 'Arahan untuk AI (opsional)', lebar: 520, isi: '<div class="medan"><label>Hal yang perlu ditekankan</label><textarea class="inp" id="dg-arahan" rows="3" placeholder="Contoh: fokus pada pertukaran mahasiswa dan penelitian bersama bidang keperawatan"></textarea></div>',
      tombol: [{ label: 'Batal', aksi: x => { fin(null); x.tutup(); } }, { label: 'Buat teks', kelas: 'btn-utama', aksi: x => { const v = $('#dg-arahan').value; fin(v); x.tutup(); } }], onTutup: () => fin(null) });
  });
  if (arahan === null) return;
  const awal = t.textContent; muatTombol(t, true, 'Menulis');
  try {
    const r = await api('buatIsiAi', { jenis: m.jenis, bahasa: m.bahasa, bagian: [kunci], konteks: { judul: m.judul || (m.kegiatan && m.kegiatan.nama) || '', unit: m.umb.unit_nama || 'Universitas Muhammadiyah Bengkulu', mitra: m.mitra.nama, negara: m.mitra.negara, ruang: (m.ruang || []).map(x => DocGen.RUANG[x] ? DocGen.RUANG[x].id.split(',')[0] : x), kegiatan: (m.kegiatan && m.kegiatan.nama) || '', arahan } });
    const h = r[kunci]; PATH(m, k, Array.isArray(h) ? h.join('\n') : h);
    const e = $('#dg-' + k.replace(/\./g, '-')); if (e) e.value = PATH(m, k);
    DG.kotor = true; segarkanPratinjau(); toast('Teks dibuat. Periksa dan sesuaikan sebelum dipakai.', 'ok');
  } catch (e) { toast(e.message, 'bad'); } finally { muatTombol(t, false); if (t.isConnected) t.textContent = awal; }
};

AKSI['dg-saran'] = async () => {
  const m = DG.m;
  try { const r = await api('saranNomor', { jenis: m.jenis, unit_id: m.umb.unit_id || '' }); if (!r.saran) return toast('Belum ada nomor sebelumnya sebagai acuan. Isi nomor secara manual.', 'bad'); m.nomor_umb = r.saran; const e = $('[data-k="nomor_umb"]'); if (e) e.value = r.saran; DG.kotor = true; segarkanPratinjau(); toast('Saran dari nomor terakhir: ' + r.contoh, 'ok'); }
  catch (e) { toast(e.message, 'bad'); }
};

function dataSimpan() {
  const m = JSON.parse(JSON.stringify(DG.m)); delete m.logo;
  return { id: DG.id, jenis: m.jenis, bahasa: m.bahasa, judul: m.judul || (m.kegiatan && m.kegiatan.nama) || NAMA_JENIS[m.jenis], mitra_id: m.mitra.id, mitra_nama: m.mitra.nama, unit_id: m.umb.unit_id || '', data: m, logo: DG.m.logo || '' };
}
AKSI['dg-simpan'] = async t => {
  muatTombol(t, true, 'Menyimpan');
  try { const r = await api('simpanDraf', dataSimpan()); if (!DG.id) { DG.id = r.id; history.replaceState(null, '', '#/buat/draf/' + r.id); } DG.kotor = false; toast('Draf tersimpan', 'ok'); }
  catch (e) { toast(e.message, 'bad'); } finally { muatTombol(t, false); }
};
function modelBahasa(lain) { const m = JSON.parse(JSON.stringify(DG.m)); if (lain) { m.bahasa = m.bahasa === 'en' ? 'id' : 'en'; isiPenandaUmb(m); } return m; }
async function bangunDocx(lain) {
  const m = modelBahasa(lain);
  if (!m.mitra.nama) throw new Error('Pilih mitra terlebih dahulu.');
  if (m.jenis === 'MoU' && !m.umb.nama) throw new Error('Nama Rektor belum diisi. Isi di bagian Penandatangan atau Pengaturan dokumen.');
  const h = DocGen.susun(m, DG.set || {});
  return { blob: await DocRender.docx(h, { judul: h.judulBerkas }), nama: h.judulBerkas };
}
const keB64 = b => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(',')[1]); f.onerror = rej; f.readAsDataURL(b); });
async function unduhDok(t, pdf, lain) {
  muatTombol(t, true, pdf ? 'Membuat PDF' : 'Membuat DOCX');
  try {
    const { blob, nama } = await bangunDocx(lain);
    if (!pdf) unduhBlob(blob, nama + '.docx');
    else { const r = await api('konversiPdf', { docx: await keB64(blob), nama }); unduhBlob(b64Blob(r.pdf), nama + '.pdf'); }
    toast((pdf ? 'PDF' : 'DOCX') + ' diunduh', 'ok');
  } catch (e) { toast(e.message + (pdf ? ' Anda bisa unduh DOCX lalu simpan sebagai PDF dari Word.' : ''), 'bad', true); } finally { muatTombol(t, false); }
}
AKSI['dg-docx'] = t => unduhDok(t, false, false); AKSI['dg-pdf'] = t => unduhDok(t, true, false);
AKSI['dg-docx-lain'] = t => unduhDok(t, false, true); AKSI['dg-pdf-lain'] = t => unduhDok(t, true, true);

/* ===================== PENGATURAN DOKUMEN ===================== */
async function pgPengaturan(el) {
  S.hal = 'pengaturan'; el.innerHTML = memuat();
  const r = await api('ambilPengaturan'); DG.set = r.setelan; DG.pejabat = r.pejabat; DG.ai = r.ai_aktif;
  const op = await pastikanOpsi(), unit = op.unit.filter(x => ada('kelola') || x.id === S.user.unit_id), s = r.setelan, dis = r.boleh_setelan ? '' : 'disabled';
  el.innerHTML = judulHal('Pengaturan dokumen', 'Data tetap yang dipakai otomatis di MoU, MoA, IA, Berita Acara, dan Laporan.') +
    `<section class="panel mb"><div class="panel-kepala"><h3>Identitas universitas</h3></div><div class="panel-isi">
      <div class="baris2"><div class="medan"><label>Nama Rektor <span class="wajib">*</span></label><input class="inp" id="st-rektor" value="${esc(s.rektor_nama)}" ${dis}></div><div class="medan"><label>Tempat penandatanganan</label><input class="inp" id="st-tempat" value="${esc(s.tempat_ttd)}" ${dis}></div></div>
      <div class="baris2"><div class="medan"><label>Jabatan (Indonesia)</label><input class="inp" id="st-jid" value="${esc(s.rektor_jabatan_id)}" ${dis}></div><div class="medan"><label>Jabatan (English)</label><input class="inp" id="st-jen" value="${esc(s.rektor_jabatan_en)}" ${dis}></div></div>
      <div class="medan"><label>Alamat UMB pada naskah perjanjian</label><textarea class="inp" id="st-alamat" rows="2" ${dis}>${esc(s.alamat_umb)}</textarea><span class="hint">Bawaan: Kampus 1 UMB, Jalan Bali.</span></div>
      <div class="baris2"><div class="medan"><label>Email korespondensi UMB</label><input class="inp" id="st-email" value="${esc(s.email_umb)}" ${dis}></div><div class="medan"><label>Nomor HP narahubung</label><input class="inp" id="st-hp" value="${esc(s.kontak_hp)}" ${dis}></div></div>
      <div class="baris2"><div class="medan"><label>Nama narahubung</label><input class="inp" id="st-knama" value="${esc(s.kontak_nama)}" ${dis}></div><div class="medan"><label>Penanggung jawab kerja sama tingkat universitas (MoU)</label><input class="inp" id="st-pjn" value="${esc(s.pj_nama)}" ${dis}></div></div>
      <div class="baris2"><div class="medan"><label>Jabatan penanggung jawab (Indonesia)</label><input class="inp" id="st-pjid" value="${esc(s.pj_jabatan_id)}" ${dis}></div><div class="medan"><label>Jabatan penanggung jawab (English)</label><input class="inp" id="st-pjen" value="${esc(s.pj_jabatan_en)}" ${dis}></div></div>
      ${r.boleh_setelan ? '<button class="btn btn-utama" data-aksi="st-simpan">Simpan identitas</button>' : '<span class="hint">Hanya Admin Utama UGE yang dapat mengubah.</span>'}</div></section>
    <section class="panel mb"><div class="panel-kepala"><h3>Pejabat penandatangan per unit</h3></div><div class="panel-isi">
      <p class="kecil">Dipakai untuk MoA, IA, dan Berita Acara. Bila kosong, sistem memakai nama dan jabatan akun yang membuat dokumen.</p>
      <div class="tbl-wrap"><table class="tabel"><thead><tr><th>Unit</th><th>Nama</th><th>Jabatan (ID)</th><th>Jabatan (EN)</th><th></th></tr></thead><tbody>${unit.map(x => { const p = r.pejabat.find(y => y.unit_id === x.id) || {}; return `<tr data-unit="${x.id}"><td>${esc(x.nama)}</td><td><input class="inp" data-f="nama" value="${esc(p.nama || '')}" placeholder="Nama dan gelar"></td><td><input class="inp" data-f="jabatan_id" value="${esc(p.jabatan_id || '')}" placeholder="Dekan"></td><td><input class="inp" data-f="jabatan_en" value="${esc(p.jabatan_en || '')}" placeholder="Dean"></td><td><button class="btn btn-ghost btn-sm" data-aksi="st-pejabat">Simpan</button></td></tr>`; }).join('') || '<tr><td colspan="5" class="kecil">Tidak ada unit yang dapat Anda atur.</td></tr>'}</tbody></table></div></div></section>` +
    (r.boleh_ai ? `<section class="panel"><div class="panel-kepala"><h3>Bantuan AI (Gemini)</h3></div><div class="panel-isi">
      <p class="kecil">Status: ${r.ai_aktif ? '<b style="color:var(--ok)">aktif</b>' : '<b>belum aktif</b>'}. Kunci disimpan di server dan tidak pernah ditampilkan kembali. Tanpa kunci, pengguna tetap bisa menulis atau menempel teks sendiri.</p>
      <div class="medan"><label>Kunci API Google AI Studio</label><input class="inp" id="st-kunci" type="password" autocomplete="off" placeholder="${r.ai_aktif ? 'Terisi. Ketik kunci baru untuk mengganti' : 'Tempel kunci API'}"></div>
      <button class="btn btn-utama" data-aksi="st-kunci">Simpan kunci</button> ${r.ai_aktif ? '<button class="btn btn-ghost" data-aksi="st-kunci-hapus">Hapus kunci</button>' : ''}</div></section>` : '');
}
AKSI['st-simpan'] = async t => {
  muatTombol(t, true, 'Menyimpan');
  try { DG.set = await api('simpanSetelan', { rektor_nama: $('#st-rektor').value, tempat_ttd: $('#st-tempat').value, rektor_jabatan_id: $('#st-jid').value, rektor_jabatan_en: $('#st-jen').value, alamat_umb: $('#st-alamat').value, email_umb: $('#st-email').value, kontak_hp: $('#st-hp').value, kontak_nama: $('#st-knama').value, pj_nama: $('#st-pjn').value, pj_jabatan_id: $('#st-pjid').value, pj_jabatan_en: $('#st-pjen').value }); toast('Pengaturan tersimpan', 'ok'); }
  catch (e) { toast(e.message, 'bad'); } finally { muatTombol(t, false); }
};
AKSI['st-pejabat'] = async t => {
  const tr = t.closest('tr'), v = f => tr.querySelector(`[data-f="${f}"]`).value;
  muatTombol(t, true, 'Menyimpan');
  try { await api('simpanPejabat', { unit_id: tr.dataset.unit, nama: v('nama'), jabatan_id: v('jabatan_id'), jabatan_en: v('jabatan_en') }); DG.set = null; toast('Pejabat tersimpan', 'ok'); }
  catch (e) { toast(e.message, 'bad'); } finally { muatTombol(t, false); }
};
AKSI['st-kunci'] = async t => {
  const k = $('#st-kunci').value.trim(); if (!k) return toast('Tempel kunci API terlebih dahulu.', 'bad');
  muatTombol(t, true, 'Menyimpan');
  try { await api('aturKunciAi', { kunci: k }); DG.ai = true; toast('Kunci tersimpan. AI aktif.', 'ok'); route(true); } catch (e) { toast(e.message, 'bad'); } finally { muatTombol(t, false); }
};
AKSI['st-kunci-hapus'] = async () => { if (!(await konfirmasi('Hapus kunci AI?', 'Bantuan AI akan nonaktif sampai kunci baru diisi.', 'Hapus', true))) return; try { await api('aturKunciAi', { kunci: '' }); DG.ai = false; toast('Kunci dihapus', 'ok'); route(true); } catch (e) { toast(e.message, 'bad'); } };
