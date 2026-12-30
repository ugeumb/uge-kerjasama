/* ===================== PEMBUAT DOKUMEN (MoU, MoA, IA, Berita Acara, Laporan) DAN PENGATURAN DOKUMEN ===================== */
const DG = { draf: [], set: null, pejabat: [], mitra: [], impl: [], induk: [], m: null, id: '', jenis: '', pratinjau: null, kotor: false, lib: null, ai: false, unitIzin: [], wf: null };
const STATUS_DOK = { draf: ['Draf', 'abu'], revisi: ['Perlu revisi', 'bad'], menunggu_kepala_uge: ['Menunggu Kepala UGE', 'info'], menunggu_wr1: ['Menunggu Wakil Rektor I', 'info'], menunggu_nomor: ['Menunggu penomoran', 'warn'], selesai: ['Selesai', 'ok'] };
const WF_BARU = () => ({ status: 'draf', riwayat: [], validasi: [], nomor_final: '', kode_validasi: '', catatan_tolak: '', aksi_saya: 'edit', milik_saya: true, pembuat: '' });
const LANGKAH = { MoU: ['Draf', 'Kepala UGE', 'Wakil Rektor I', 'Sekretariat (nomor)', 'Selesai'], MoA: ['Draf', 'Kepala UGE', 'Penomoran unit', 'Selesai'] };
const BUTUH_SETUJU = j => j === 'MoU' || j === 'MoA';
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
  el.innerHTML = judulHal('Buat dokumen kerja sama', 'Isi formulir dan lihat pratinjau langsung. MoU dan MoA melewati persetujuan lalu penomoran sebelum PDF dapat diunduh. IA, Berita Acara, dan Laporan langsung diterbitkan oleh pembuatnya.') +
    (!DG.set.rektor_nama ? `<div class="peringatan warn">Nama Rektor belum diisi, sehingga kolom tanda tangan MoU kosong. ${ada('kelola') ? '<a href="#/pengaturan">Isi di Pengaturan dokumen</a>' : 'Minta Admin Utama UGE mengisinya di Pengaturan dokumen.'}</div>` : '') +
    `<div class="grid g3 mb">${Object.keys(NAMA_JENIS).map(j => `<a class="panel dg-kartu" href="#/buat/baru/${j}"><div class="panel-isi"><b>${esc(NAMA_JENIS[j])}</b><p class="kecil">${esc(KET_JENIS[j])}</p><span class="btn btn-ghost btn-sm">${ikon('plus')} Buat</span></div></a>`).join('')}</div>` +
    `<section class="panel"><div class="panel-kepala"><h3>Dokumen dan draf</h3></div>${DG.draf.length ? `<div class="tbl-wrap"><table class="tabel"><thead><tr><th>Dokumen</th><th>Mitra</th><th>Status</th><th>Diubah</th><th></th></tr></thead><tbody>${DG.draf.map(d => `<tr>
      <td><a href="#/buat/draf/${d.id}"><b>${esc(d.judul)}</b></a><div class="sub">${esc(NAMA_JENIS[d.jenis] || d.jenis)}</div></td><td>${esc(d.mitra_nama || '-')}</td><td>${lencana(STATUS_DOK[d.status][0], STATUS_DOK[d.status][1])}${d.nomor_final ? `<div class="sub">${esc(d.nomor_final)}</div>` : ''}</td><td>${esc(tglPendek(d.diubah))}</td>
      <td style="white-space:nowrap"><a class="btn btn-ghost btn-sm" href="#/buat/draf/${d.id}">Buka</a>${(['draf', 'revisi'].includes(d.status) && d.dibuat_oleh === S.user.email) || S.user.role === 'superadmin' ? ` <button class="btn btn-teks btn-sm" data-aksi="dg-hapus" data-id="${d.id}">Hapus</button>` : ''}</td></tr>`).join('')}</tbody></table></div><div class="kartu-daftar">${DG.draf.map(d => `<div class="kartu"><a href="#/buat/draf/${d.id}" style="text-decoration:none;color:inherit"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(d.judul)}</b>${lencana(STATUS_DOK[d.status][0], STATUS_DOK[d.status][1])}</div><div class="kecil">${esc(NAMA_JENIS[d.jenis] || d.jenis)} · ${esc(d.mitra_nama || '-')}${d.nomor_final ? ' · ' + esc(d.nomor_final) : ''}</div><div class="kecil">${esc(tglPendek(d.diubah))}</div></a><div><a class="btn btn-ghost btn-sm" href="#/buat/draf/${d.id}">Buka</a>${(['draf', 'revisi'].includes(d.status) && d.dibuat_oleh === S.user.email) || S.user.role === 'superadmin' ? ` <button class="btn btn-teks btn-sm" data-aksi="dg-hapus" data-id="${d.id}">Hapus</button>` : ''}</div></div>`).join('')}</div>` : '<div class="kosong"><p>Belum ada draf. Pilih jenis dokumen di atas untuk memulai.</p></div>'}</section>`;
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
  DG.wf = draf ? { status: draf.status, riwayat: draf.riwayat || [], validasi: draf.validasi || [], nomor_final: draf.nomor_final || '', kode_validasi: draf.kode_validasi || '', catatan_tolak: draf.catatan_tolak || '', aksi_saya: draf.aksi_saya, milik_saya: draf.milik_saya, pembuat: draf.pembuat, selesai_pada: draf.selesai_pada, wr1_ada: !!draf.wr1_ada } : WF_BARU();
  if (DG.wf.status === 'selesai' && !window.qrcode) await muatSkrip('vendor/qrcode.js');
  const m = DocGen.baru(jenis, draf ? draf.bahasa : 'id');
  if (draf) { const d = draf.data || {}; Object.keys(d).forEach(k => { m[k] = (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) ? Object.assign(m[k] || {}, d[k]) : d[k]; }); m.logo = draf.logo || ''; m.logo_umb = draf.logo_umb || ''; }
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
  const wf = DG.wf, kunci = wf.aksi_saya !== 'edit', selesai = wf.status === 'selesai';
  el.innerHTML = judulHal(NAMA_JENIS[j], KET_JENIS[j], `<a class="btn btn-ghost" href="#/buat">Kembali</a>${kunci ? '' : '<button class="btn btn-ghost" data-aksi="dg-simpan">Simpan draf</button>'}`) + bannerAlur() +
    `<datalist id="dg-mitra-dl">${DG.mitra.map(x => `<option value="${esc(x.nama)}"></option>`).join('')}</datalist>
    <div class="dg-grid"><div class="dg-form"><fieldset class="dg-fs" ${kunci ? 'disabled' : ''} style="border:0;padding:0;margin:0;min-width:0">
      <section class="panel"><div class="panel-kepala"><h3>Identitas dokumen</h3></div><div class="panel-isi">
        <div class="medan"><label>Bahasa dokumen</label><div class="dg-pilih"><label><input type="radio" name="dg-bhs" value="id" ${m.bahasa === 'id' ? 'checked' : ''}> Bahasa Indonesia</label><label><input type="radio" name="dg-bhs" value="en" ${m.bahasa === 'en' ? 'checked' : ''}> English</label></div></div>
        <div class="medan"><label>Unit UMB</label>${j === 'MoU' ? '<input class="inp" value="Universitas Muhammadiyah Bengkulu" disabled>' : (unit.length === 1 ? `<input class="inp" value="${esc(unit[0].nama)}" disabled>` : `<select class="inp" data-k="umb.unit_id"><option value="">Pilih unit</option>${unit.map(x => `<option value="${x.id}" ${m.umb.unit_id === x.id ? 'selected' : ''}>${esc(x.nama)}</option>`).join('')}</select>`)}</div>
        <div class="medan"><label>Mitra <span class="wajib">*</span></label><input class="inp" id="dg-mitra" list="dg-mitra-dl" value="${esc(m.mitra.nama)}" autocomplete="off" placeholder="Ketik nama mitra dari daftar"><span class="hint">Belum ada? Tambahkan dulu di menu Mitra.</span></div>
        <div class="baris2"><div class="medan"><label>Alamat mitra</label><input class="inp" data-k="mitra.alamat" value="${esc(m.mitra.alamat)}"></div><div class="medan"><label>Negara mitra</label><input class="inp" data-k="mitra.negara" value="${esc(m.mitra.negara)}"></div></div>
        <div class="medan"><label>Gambaran singkat mitra (opsional)</label><input class="inp" data-k="mitra.deskripsi" value="${esc(m.mitra.deskripsi)}" placeholder="Contoh: perguruan tinggi negeri yang berkedudukan di Kuala Lumpur"></div>
        <div class="medan"><label>Logo mitra (opsional)</label><div class="dg-logo">${m.logo ? `<img src="${esc(m.logo)}" alt="Logo mitra">` : ''}<input type="file" id="dg-logo" accept="image/png,image/jpeg,image/webp">${m.logo ? '<button type="button" class="btn btn-teks btn-sm" data-aksi="dg-logo-hapus">Hapus logo</button>' : ''}</div><span class="hint">Gambar dikecilkan otomatis.</span></div>
        <div class="medan"><label>Logo UMB atau unit (opsional)</label><div class="dg-logo">${m.logo_umb ? `<img src="${esc(m.logo_umb)}" alt="Logo UMB">` : '<img src="logo.png" alt="Logo UMB">'}<input type="file" id="dg-logo-umb" accept="image/png,image/jpeg,image/webp">${m.logo_umb ? '<button type="button" class="btn btn-teks btn-sm" data-aksi="dg-logo-umb-hapus">Pakai logo UMB bawaan</button>' : ''}</div><span class="hint">Kosong = logo UMB bawaan aplikasi. Unggah bila dokumen memakai logo fakultas, lembaga, atau unit lain.</span></div>
        ${BUTUH_SETUJU(j) ? `<div class="baris2"><div class="medan"><label>Nomor dokumen UMB</label><input class="inp" value="${esc(wf.nomor_final || '')}" placeholder="${selesai ? 'Dokumen ini tanpa nomor' : wf.status === 'menunggu_nomor' ? 'Menunggu nomor' : 'Diisi setelah disetujui'}" disabled><span class="hint">${wf.aksi_saya === 'nomor' ? '<a href="#" data-aksi="dg-nomor"><b>Isi nomor dokumen sekarang</b></a>. Nomor tidak diketik di kolom ini.' : wf.status === 'menunggu_nomor' ? 'Sudah disetujui. Menunggu ' + (j === 'MoU' ? 'Sekretariat Rektorat' : 'unit pembuat') + ' memberi nomor.' : 'Diisi ' + (j === 'MoU' ? 'Sekretariat Rektorat' : 'unit pembuat') + ' setelah persetujuan. Bersifat opsional.'}</span></div><div class="medan"><label>Nomor dokumen mitra (opsional)</label><input class="inp" data-k="nomor_mitra" value="${esc(m.nomor_mitra)}"></div></div>`
          : j === 'IA' ? `<div class="baris2"><div class="medan"><label>Nomor dokumen UMB (opsional) <button type="button" class="btn btn-teks btn-sm" data-aksi="dg-saran">Sarankan nomor</button></label><input class="inp" data-k="nomor_umb" value="${esc(m.nomor_umb)}"></div><div class="medan"><label>Nomor dokumen mitra (opsional)</label><input class="inp" data-k="nomor_mitra" value="${esc(m.nomor_mitra)}"></div></div>`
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
    </fieldset></div>
    <div class="dg-kanan"><div class="dg-sticky">
      <div class="dg-bar"><b>Pratinjau</b></div>
      <div class="dg-layar" id="dg-pratinjau"></div>
      ${selesai ? `<div class="dg-unduh"><button class="btn btn-utama" data-aksi="dg-docx">${ikon('unduh')} Unduh DOCX</button><button class="btn btn-utama" data-aksi="dg-pdf">${ikon('unduh')} Unduh PDF</button></div>` : `<div class="peringatan info">Pratinjau ini belum final. PDF dan DOCX dapat diunduh setelah ${BUTUH_SETUJU(j) ? 'dokumen disetujui dan diberi nomor' : 'dokumen diterbitkan'}.</div>`}
      ${selesai && asing && perjanjian ? `<div class="dg-unduh"><button class="btn btn-ghost btn-sm" data-aksi="dg-docx-lain">DOCX versi ${lain}</button><button class="btn btn-ghost btn-sm" data-aksi="dg-pdf-lain">PDF versi ${lain}</button></div>` : ''}
      ${selesai ? '<span class="hint">PDF dibuat dari DOCX melalui Google Drive. Bila PDF gagal, unduh DOCX lalu simpan sebagai PDF dari Word.</span>' : ''}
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
    else if (t.id === 'dg-logo') unggahLogo(el, t.files[0], 'logo');
    else if (t.id === 'dg-logo-umb') unggahLogo(el, t.files[0], 'logo_umb');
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
async function unggahLogo(el, f, kunci) { if (!f) return; try { DG.m[kunci || 'logo'] = await kecilkanLogo(f); DG.kotor = true; tampilForm(el); segarkanPratinjau(); } catch (e) { toast(e.message, 'bad'); } }
AKSI['dg-logo-umb-hapus'] = () => { DG.m.logo_umb = ''; DG.kotor = true; tampilForm($('#isi')); segarkanPratinjau(); };
AKSI['dg-logo-hapus'] = () => { DG.m.logo = ''; DG.kotor = true; tampilForm($('#isi')); segarkanPratinjau(); };

let _tPrat = 0;
function segarkanPratinjau() {
  clearTimeout(_tPrat);
  _tPrat = setTimeout(() => {
    const el = $('#dg-pratinjau'); if (!el || !DG.m) return;
    try { DG.pratinjau = DocGen.susun(modelFinal(DG.m), DG.set || {}); el.innerHTML = DocRender.html(DG.pratinjau, { logoUmb: DG.m.logo_umb || undefined }); }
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
  const m = JSON.parse(JSON.stringify(DG.m)); delete m.logo; delete m.logo_umb; delete m.validasi;
  return { id: DG.id, jenis: m.jenis, bahasa: m.bahasa, judul: m.judul || (m.kegiatan && m.kegiatan.nama) || NAMA_JENIS[m.jenis], mitra_id: m.mitra.id, mitra_nama: m.mitra.nama, unit_id: m.umb.unit_id || '', data: m, logo: DG.m.logo || '', logo_umb: DG.m.logo_umb || '' };
}
AKSI['dg-simpan'] = async t => {
  muatTombol(t, true, 'Menyimpan');
  try { const r = await api('simpanDraf', dataSimpan()), baru = !DG.id; if (baru) { DG.id = r.id; history.replaceState(null, '', '#/buat/draf/' + r.id); } DG.kotor = false; toast('Draf tersimpan', 'ok'); if (baru) await route(true); }
  catch (e) { toast(e.message, 'bad'); } finally { muatTombol(t, false); }
};
const urlValidasi = kode => location.origin + location.pathname + '#/validasi/' + kode;
const PERAN_EN = { 'Kepala UGE': 'Head of UGE', 'Wakil Rektor I': 'Vice Rector I (Academic Affairs)', 'Penerbit': 'Issuer' };
/* Salinan model untuk pratinjau dan berkas: memuat nomor akhir dan blok validasi hanya bila dokumen sudah selesai. */
function modelFinal(m) {
  const c = JSON.parse(JSON.stringify(m)), wf = DG.wf;
  if (wf && wf.status === 'selesai') {
    if (BUTUH_SETUJU(c.jenis)) c.nomor_umb = wf.nomor_final || '';
    const url = urlValidasi(wf.kode_validasi);
    let qr = ''; try { qr = gambarQr(url, 300).toDataURL('image/png'); } catch (e) {}
    c.validasi = { kode: wf.kode_validasi, url, qr, items: (wf.validasi || []).map(x => Object.assign({ peran_en: PERAN_EN[x.peran] }, x)) };
  } else delete c.validasi;
  return c;
}
function modelBahasa(lain) { const m = JSON.parse(JSON.stringify(DG.m)); if (lain) { m.bahasa = m.bahasa === 'en' ? 'id' : 'en'; isiPenandaUmb(m); } return m; }
async function bangunDocx(lain) {
  const m = modelBahasa(lain);
  if (!m.mitra.nama) throw new Error('Pilih mitra terlebih dahulu.');
  if (m.jenis === 'MoU' && !m.umb.nama) throw new Error('Nama Rektor belum diisi. Isi di bagian Penandatangan atau Pengaturan dokumen.');
  const h = DocGen.susun(modelFinal(m), DG.set || {});
  return { blob: await DocRender.docx(h, { judul: h.judulBerkas, logoUmb: m.logo_umb || undefined }), nama: h.judulBerkas };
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

/* ===================== ALUR PERSETUJUAN ===================== */
function bannerAlur() {
  const wf = DG.wf, j = DG.m.jenis, st = wf.status;
  if (!DG.id) return `<div class="panel dg-alur"><div class="panel-isi"><b>${BUTUH_SETUJU(j) ? 'Alur: Draf → ' + LANGKAH[j].slice(1).join(' → ') : 'Dokumen ini langsung diterbitkan oleh pembuatnya, tanpa persetujuan atasan.'}</b><div class="kecil">Simpan draf lebih dulu agar dapat diajukan.</div></div></div>`;
  let langkah = '';
  if (BUTUH_SETUJU(j)) {
    const L = LANGKAH[j], idx = { draf: 0, revisi: 0, menunggu_kepala_uge: 1, menunggu_wr1: 2, menunggu_nomor: j === 'MoU' ? 3 : 2, selesai: L.length - 1 }[st];
    langkah = `<div class="langkah">${L.map((x, i) => `<span class="${i < idx || st === 'selesai' ? 'lalu' : i === idx ? 'ini' : ''}">${esc(x)}</span>`).join('')}</div>`;
  }
  const tombol = [];
  if (wf.aksi_saya === 'edit') tombol.push(`<button class="btn btn-utama" data-aksi="dg-ajukan">${BUTUH_SETUJU(j) ? (st === 'revisi' ? 'Ajukan ulang' : 'Ajukan untuk persetujuan') : 'Terbitkan dokumen'}</button>`);
  if (S.user.role === 'superadmin' && DG.id && tahapTungguKlien({ status: st, jenis: j })) tombol.push(`<button class="btn btn-ghost" data-aksi="ingat" data-id="${DG.id}">Email pengingat ke ${tahapTungguKlien({ status: st, jenis: j })}</button><button class="btn btn-ghost" data-aksi="ingat-wa" data-id="${DG.id}">WhatsApp ke ${tahapTungguKlien({ status: st, jenis: j })}</button>`);
  if (wf.aksi_saya === 'putus') tombol.push(S.user.role === 'superadmin' && st === 'menunggu_wr1' && wf.wr1_ada ? '<button class="btn btn-utama" data-aksi="dg-setuju-wr">Catat persetujuan Wakil Rektor I</button>' : '<button class="btn btn-utama" data-aksi="dg-setuju">Setujui</button><button class="btn btn-bahaya" data-aksi="dg-kembali">Kembalikan untuk revisi</button>');
  if (wf.aksi_saya === 'nomor') tombol.push('<button class="btn btn-utama" data-aksi="dg-nomor">Isi nomor dokumen</button>');
  const r = wf.riwayat || [];
  return `<div class="panel dg-alur"><div class="panel-isi">
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b>Status:</b> ${lencana(STATUS_DOK[st][0], STATUS_DOK[st][1])}${wf.pembuat && !wf.milik_saya ? `<span class="kecil">Dibuat oleh ${esc(wf.pembuat)}</span>` : ''}${wf.nomor_final ? `<span class="kecil">Nomor: <b>${esc(wf.nomor_final)}</b></span>` : ''}</div>
    ${langkah}
    ${st === 'revisi' && wf.catatan_tolak ? `<div class="peringatan bad"><b>Catatan perbaikan.</b> ${esc(wf.catatan_tolak)}</div>` : ''}
    ${st === 'selesai' ? `<div class="peringatan ok">Dokumen selesai. Kode validasi <b>${esc(wf.kode_validasi)}</b> tercetak bersama QR di bagian bawah dokumen.${BUTUH_SETUJU(j) ? ' Cetak PDF, lalu tanda tangani.' : ''}</div>` : ''}
    ${!tombol.length && /^menunggu_/.test(st) ? `<div class="peringatan warn"><b>Tidak ada tindakan untuk Anda di tahap ini.</b> Dokumen menunggu ${esc(st === 'menunggu_kepala_uge' ? 'Kepala UGE' : st === 'menunggu_wr1' ? 'Wakil Rektor I' : (j === 'MoU' ? 'Sekretariat Rektorat (peran "Sekretariat Rektorat")' : 'pembuat atau admin unit pembuatnya'))}. Anda masuk dengan peran <b>${esc((typeof LABEL_PERAN !== 'undefined' && LABEL_PERAN[S.user.role]) || S.user.role)}</b>. Bila seharusnya Anda yang bertindak, minta Superadmin mencocokkan peran akun Anda di menu Pengguna.</div>` : ''}
    ${tombol.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${tombol.join('')}</div>` : ''}
    ${r.length ? `<details style="margin-top:10px"><summary class="kecil">Riwayat (${r.length})</summary><ul class="dg-riwayat">${r.slice().reverse().map(x => `<li>${esc(tglPendek(x.waktu))} · <b>${esc(x.oleh)}</b> (${esc(x.peran)}): ${esc(x.peristiwa)}${x.catatan ? ' — ' + esc(x.catatan) : ''}</li>`).join('')}</ul></details>` : ''}
  </div></div>`;
}
async function simpanLalu(t, fn) {
  muatTombol(t, true, 'Memproses');
  try { await fn(); } catch (e) { toast(e.message, 'bad', true); } finally { if (t.isConnected) muatTombol(t, false); }
}
AKSI['dg-ajukan'] = t => simpanLalu(t, async () => {
  const m = DG.m, terbit = !BUTUH_SETUJU(m.jenis);
  if (!m.mitra.nama) throw new Error('Pilih mitra terlebih dahulu.');
  if (m.jenis === 'MoU' && !m.umb.nama) throw new Error('Nama Rektor belum diisi. Isi di bagian Penandatangan atau Pengaturan dokumen.');
  if (!(await konfirmasi(terbit ? 'Terbitkan dokumen?' : 'Ajukan untuk persetujuan?', terbit ? 'Setelah diterbitkan isi dokumen terkunci dan mendapat kode validasi QR. Pastikan isinya sudah benar.' : 'Isi dokumen terkunci selama proses. Dokumen diteruskan ke Kepala UGE' + (m.jenis === 'MoU' ? ', lalu Wakil Rektor I dan Sekretariat Rektorat.' : ', lalu kembali ke unit Anda untuk diberi nomor.'), terbit ? 'Terbitkan' : 'Ajukan'))) return;
  const r = await api('simpanDraf', dataSimpan()); DG.id = r.id; DG.kotor = false;
  await api('ajukanDokumen', { id: DG.id }); toast(terbit ? 'Dokumen diterbitkan' : 'Pengajuan terkirim', 'ok');
  if (location.hash !== '#/buat/draf/' + DG.id) location.hash = '#/buat/draf/' + DG.id; else route(true);
});
AKSI['dg-setuju'] = t => simpanLalu(t, async () => {
  if (!(await konfirmasi('Setujui dokumen ini?', 'Dokumen diteruskan ke tahap berikutnya dan tidak dapat diubah lagi.', 'Setujui'))) return;
  await api('putusanDokumen', { id: DG.id, putusan: 'setuju' }); toast('Disetujui', 'ok'); route(true); segarkanBadgeSetuju();
});
AKSI['dg-setuju-wr'] = () => {
  const m = modal({ judul: 'Catat persetujuan Wakil Rektor I', lebar: 520, isi: '<p class="kecil">Gunakan ini bila Wakil Rektor I sudah menyetujui secara lisan atau di luar sistem. Kotak validasi dan halaman QR akan menampilkan nama Wakil Rektor I beserta keterangan bahwa persetujuannya <b>dicatat oleh Kepala UGE</b>, dan Wakil Rektor I menerima email pemberitahuan.</p><div class="medan"><label>Dasar persetujuan <span class="wajib">*</span></label><textarea class="inp" id="dg-dasar" rows="3" placeholder="Contoh: Persetujuan lisan Wakil Rektor I, 30 Desember 2026"></textarea></div>',
    tombol: [{ label: 'Batal', aksi: () => m.tutup() }, { label: 'Catat dan setujui', kelas: 'btn-utama', aksi: async () => { if ($('#dg-dasar').value.trim().length < 5) throw new Error('Tulis dasar persetujuan, misalnya tanggal dan bentuk persetujuan lisannya.'); await api('putusanDokumen', { id: DG.id, putusan: 'setuju', catatan: $('#dg-dasar').value }); m.tutup(); toast('Persetujuan Wakil Rektor I dicatat', 'ok'); segarkanBadgeSetuju(); route(true); } }] });
};
AKSI['dg-kembali'] = () => {
  const m = modal({ judul: 'Kembalikan untuk revisi', lebar: 500, isi: '<div class="medan"><label>Catatan perbaikan untuk pembuat <span class="wajib">*</span></label><textarea class="inp" id="dg-cat" rows="4" placeholder="Jelaskan bagian yang perlu diperbaiki"></textarea></div>',
    tombol: [{ label: 'Batal', aksi: () => m.tutup() }, { label: 'Kembalikan', kelas: 'btn-bahaya', aksi: async () => { if ($('#dg-cat').value.trim().length < 5) throw new Error('Tulis catatan perbaikan agar pembuat tahu apa yang harus diperbaiki.'); await api('putusanDokumen', { id: DG.id, putusan: 'tolak', catatan: $('#dg-cat').value }); m.tutup(); toast('Dikembalikan ke pembuat', 'ok'); segarkanBadgeSetuju(); location.hash = '#/persetujuan'; } }] });
};
AKSI['dg-nomor'] = () => {
  const m = modal({ judul: 'Nomor dokumen', lebar: 500, isi: '<div class="medan"><label>Nomor dokumen</label><input class="inp" id="dg-no" placeholder="Contoh: 123/B.2/UMB/2026" autocomplete="off"></div><label class="dg-cek"><input type="checkbox" id="dg-tanpa"> Dokumen ini tanpa nomor (misalnya MoU dengan mitra luar negeri)</label><p class="kecil">Setelah disimpan dokumen selesai dan PDF dapat diunduh.</p>',
    tombol: [{ label: 'Batal', aksi: () => m.tutup() }, { label: 'Simpan dan selesaikan', kelas: 'btn-utama', aksi: async () => { await api('isiNomorDokumen', { id: DG.id, nomor: $('#dg-no').value, tanpa_nomor: $('#dg-tanpa').checked }); m.tutup(); toast('Dokumen selesai', 'ok'); route(true); segarkanBadgeSetuju(); } }] });
};

async function pgPersetujuan(el) {
  S.hal = 'persetujuan'; el.innerHTML = memuat();
  const l = await api('daftarDraf'), saya = l.filter(x => x.aksi_saya === 'putus' || x.aksi_saya === 'nomor'), jalan = l.filter(x => x.status.indexOf('menunggu') === 0 && !saya.includes(x));
  const tabel = (a, aksi) => a.length ? `<div class="tbl-wrap"><table class="tabel"><thead><tr><th>Dokumen</th><th>Mitra</th><th>Status</th><th>Diubah</th><th></th></tr></thead><tbody>${a.map(d => `<tr><td><a href="#/buat/draf/${d.id}"><b>${esc(d.judul)}</b></a><div class="sub">${esc(NAMA_JENIS[d.jenis] || d.jenis)} · ${esc(d.dibuat_oleh)}</div></td><td>${esc(d.mitra_nama || '-')}</td><td>${lencana(STATUS_DOK[d.status][0], STATUS_DOK[d.status][1])}</td><td>${esc(tglPendek(d.diubah))}</td><td><a class="btn btn-${aksi ? 'utama' : 'ghost'} btn-sm" href="#/buat/draf/${d.id}">${aksi ? (d.aksi_saya === 'nomor' ? 'Isi nomor' : 'Tinjau') : 'Lihat'}</a></td></tr>`).join('')}</tbody></table></div><div class="kartu-daftar">${a.map(d => `<a class="kartu" href="#/buat/draf/${d.id}" style="text-decoration:none;color:inherit"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(d.judul)}</b>${lencana(STATUS_DOK[d.status][0], STATUS_DOK[d.status][1])}</div><div class="kecil">${esc(NAMA_JENIS[d.jenis] || d.jenis)} · ${esc(d.mitra_nama || '-')}</div><div class="kecil">Oleh ${esc(d.dibuat_oleh)} · ${esc(tglPendek(d.diubah))}</div><span class="btn btn-${aksi ? 'utama' : 'ghost'} btn-sm" style="align-self:flex-start">${aksi ? (d.aksi_saya === 'nomor' ? 'Isi nomor' : 'Tinjau') : 'Lihat'}</span></a>`).join('')}</div>` : '';
  el.innerHTML = judulHal('Persetujuan dokumen', 'Dokumen yang menunggu keputusan atau penomoran dari Anda.') + (S.user.role === 'superadmin' ? '<div id="pnl-tunggu"></div>' : '') +
    `<section class="panel mb"><div class="panel-kepala"><h3>Menunggu tindakan Anda (${saya.length})</h3></div>${saya.length ? tabel(saya, true) : '<div class="kosong"><p>Tidak ada dokumen yang menunggu Anda.</p></div>'}</section>` +
    (jalan.length ? `<section class="panel"><div class="panel-kepala"><h3>Sedang diproses pihak lain (${jalan.length})</h3></div>${tabel(jalan, false)}</section>` : '');
  const nb = $('#nb-setuju'); if (nb) { nb.hidden = !saya.length; nb.textContent = saya.length || ''; }
  muatPanelTunggu();
}
async function segarkanBadgeSetuju() {
  try {
    const l = await api('daftarDraf'), n = l.filter(x => x.aksi_saya === 'putus' || x.aksi_saya === 'nomor').length, nb = $('#nb-setuju');
    if (nb) { nb.hidden = !n; nb.textContent = n || ''; }
  } catch (e) { /* tidak kritis */ }
}

/* Halaman publik hasil pindai QR: tanpa login */
async function tampilValidasiPublik() {
  const kode = decodeURIComponent((location.hash.split('/')[2] || '').split('?')[0]);
  document.title = 'Validasi dokumen | UMB';
  const kerangka = isi => `<div class="val-pub"><div style="text-align:center;margin-bottom:14px"><img class="logo-merek besar" src="logo.png" alt="Logo UMB" style="margin:0 auto 10px"><div class="kecil">Universitas Muhammadiyah Bengkulu · UMB Global Engagement</div></div><section class="panel"><div class="panel-isi">${isi}</div></section><p class="kecil" style="text-align:center;margin-top:12px"><a href="#/beranda" data-aksi="ke-aplikasi">Buka aplikasi</a></p></div>`;
  $('#app').innerHTML = kerangka(memuat());
  try {
    const r = await api('cekValidasi', { kode });
    $('#app').innerHTML = kerangka(r.sah ? `<h2 style="margin-top:0;color:var(--ok)">Dokumen sah</h2><p class="kecil">Dokumen ini tercatat dan telah divalidasi di sistem kerja sama UMB.</p>
      <table class="dg-kv" style="width:100%"><tbody>${[['Jenis', NAMA_JENIS[r.jenis] || r.jenis], ['Judul', r.judul], ['Mitra', r.mitra], ['Unit', r.unit], ['Nomor', r.nomor || 'Tanpa nomor'], ['Selesai pada', String(r.selesai_pada || '').slice(0, 10)], ['Kode', kode.toUpperCase()]].map(x => `<tr><td style="padding:3px 8px 3px 0;color:#667">${x[0]}</td><td><b>${esc(x[1] || '-')}</b></td></tr>`).join('')}</tbody></table>
      <h3>Divalidasi oleh</h3>${r.validator.map(v => `<div style="border:1px solid var(--line);border-radius:8px;padding:8px 12px;margin-bottom:6px"><b>${esc(v.peran)}</b><br>${esc(v.nama)}${v.jabatan ? '<br><span class="kecil">' + esc(v.jabatan) + '</span>' : ''}${v.atas_nama ? '<br><span class="kecil"><i>Persetujuan lisan, dicatat oleh ' + esc(v.dicatat_oleh || 'Kepala UGE') + ' (Kepala UGE)</i></span>' : ''}<br><span class="kecil">${esc(String(v.waktu || '').slice(0, 16))} WIB</span></div>`).join('')}`
      : '<h2 style="margin-top:0;color:var(--bad)">Kode tidak dikenali</h2><p>Kode validasi ini tidak ditemukan. Dokumen mungkin tidak asli. Hubungi UMB Global Engagement (iro@umb.ac.id) untuk memastikan.</p>');
  } catch (e) { $('#app').innerHTML = kerangka(`<h2 style="margin-top:0">Pengecekan gagal</h2><p>${esc(e.message)}</p>`); }
}
AKSI['ke-aplikasi'] = () => { location.hash = '#/beranda'; location.reload(); };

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
      <div class="tbl-wrap tetap"><table class="tabel"><thead><tr><th>Unit</th><th>Nama</th><th>Jabatan (ID)</th><th>Jabatan (EN)</th><th></th></tr></thead><tbody>${unit.map(x => { const p = r.pejabat.find(y => y.unit_id === x.id) || {}; return `<tr data-unit="${x.id}"><td>${esc(x.nama)}</td><td><input class="inp" data-f="nama" value="${esc(p.nama || '')}" placeholder="Nama dan gelar"></td><td><input class="inp" data-f="jabatan_id" value="${esc(p.jabatan_id || '')}" placeholder="Dekan"></td><td><input class="inp" data-f="jabatan_en" value="${esc(p.jabatan_en || '')}" placeholder="Dean"></td><td><button class="btn btn-ghost btn-sm" data-aksi="st-pejabat">Simpan</button></td></tr>`; }).join('') || '<tr><td colspan="5" class="kecil">Tidak ada unit yang dapat Anda atur.</td></tr>'}</tbody></table></div></div></section>` +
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


/* ===================== PENGINGAT KEPALA UGE ke WR I / SEKRETARIAT ===================== */
const tahapTungguKlien = d => d.status === 'menunggu_wr1' ? 'Wakil Rektor I' : (d.status === 'menunggu_nomor' && d.jenis === 'MoU' ? 'Sekretariat Rektorat' : '');
async function muatPanelTunggu() {
  const w = $('#pnl-tunggu'); if (!w || S.user.role !== 'superadmin') return;
  let l = []; try { l = await api('daftarDraf'); } catch (e) { return; }
  const a = l.filter(tahapTungguKlien);
  if (!a.length) { w.innerHTML = ''; return; }
  const hari = d => { const t = Date.parse(String(d.sejak || '').replace(' ', 'T') + '+07:00'); return isNaN(t) ? '' : (Math.floor((Date.now() - t) / 86400000) > 0 ? Math.floor((Date.now() - t) / 86400000) + ' hari' : 'hari ini'); };
  w.innerHTML = `<section class="panel mb"><div class="panel-kepala"><h3>Menunggu Wakil Rektor I dan Sekretariat (${a.length})</h3><span style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-aksi="ingat-wa" data-id="">WhatsApp semua</button><button class="btn btn-utama btn-sm" data-aksi="ingat" data-id="">Email semua</button></span></div><div class="panel-isi">${a.map(d => `<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line-2);flex-wrap:wrap"><div style="min-width:0"><a href="#/buat/draf/${d.id}"><b>${esc(d.judul)}</b></a><div class="kecil">${esc(NAMA_JENIS[d.jenis] || d.jenis)} · menunggu ${esc(tahapTungguKlien(d))}${hari(d) ? ' · ' + hari(d) : ''}${d.diingatkan_jml ? ' · diingatkan ' + d.diingatkan_jml + 'x, terakhir ' + esc(tglPendek(d.diingatkan_pada)) : ''}</div></div><span style="display:flex;gap:6px"><button class="btn btn-ghost btn-sm" data-aksi="ingat-wa" data-id="${d.id}">WhatsApp</button><button class="btn btn-ghost btn-sm" data-aksi="ingat" data-id="${d.id}">Email</button></span></div>`).join('')}</div></section>`;
}
AKSI['ingat'] = async t => {
  const id = t.dataset.id || '';
  if (!(await konfirmasi(id ? 'Kirim pengingat?' : 'Ingatkan semua?', id ? 'Email pengingat dikirim ke pihak yang sedang ditunggu untuk dokumen ini.' : 'Satu email berisi daftar dokumen dikirim ke Wakil Rektor I dan ke Sekretariat Rektorat.', 'Kirim pengingat'))) return;
  muatTombol(t, true, 'Mengirim');
  try {
    const r = await api('ingatkanDokumen', id ? { id } : {}), p = [];
    if (r.terkirim) p.push('Pengingat terkirim untuk ' + r.terkirim + ' dokumen');
    if (r.dilewati) p.push(r.dilewati + ' dokumen dilewati karena baru diingatkan kurang dari 6 jam lalu');
    if (r.tanpa_akun.length) p.push('Belum ada akun aktif untuk ' + r.tanpa_akun.join(' dan '));
    if (r.gagal) p.push(r.gagal + ' dokumen gagal dikirim (kuota email habis?)');
    toast(p.join('. ') + '.', r.terkirim && !r.tanpa_akun.length && !r.gagal ? 'ok' : 'bad');
    muatPanelTunggu();
  } catch (e) { toast(e.message, 'bad'); } finally { muatTombol(t, false); }
};

AKSI['ingat-wa'] = async t => {
  muatTombol(t, true, 'Menyiapkan');
  try {
    const r = await api('waIngatan', t.dataset.id ? { id: t.dataset.id } : {});
    const info = [];
    if (r.tanpa_akun.length) info.push('Belum ada akun aktif untuk ' + r.tanpa_akun.join(' dan ') + '.');
    if (r.tanpa_wa.length) info.push('Nomor WhatsApp tidak valid: ' + r.tanpa_wa.join(', ') + '.');
    if (!r.penerima.length) { toast(info.join(' ') || 'Tidak ada penerima.', 'bad'); return; }
    const m = modal({ judul: 'Pengingat lewat WhatsApp', lebar: 520,
      isi: '<p class="kecil">Pesan sudah disiapkan. Tekan tombol di bawah untuk membuka WhatsApp, lalu kirim sendiri. Sistem tidak mengirim otomatis dan tidak tahu apakah pesan jadi terkirim.</p>' +
        r.penerima.map(x => `<div style="border:1px solid var(--line);border-radius:8px;padding:10px 12px;margin-bottom:8px"><b>${esc(x.nama)}</b> <span class="kecil">(${esc(x.label)} · ${x.jumlah} dokumen)</span><pre style="white-space:pre-wrap;font:inherit;font-size:13px;color:var(--ink-2);margin:6px 0 8px;max-height:150px;overflow:auto">${esc(x.teks)}</pre><a class="btn btn-utama btn-sm" target="_blank" rel="noopener" href="https://wa.me/${encodeURIComponent(x.wa)}?text=${encodeURIComponent(x.teks)}">Buka WhatsApp</a></div>`).join('') +
        (info.length ? `<p class="kecil" style="color:var(--bad)">${esc(info.join(' '))}</p>` : ''),
      tombol: [{ label: 'Tutup', aksi: () => m.tutup() }] });
  } catch (e) { toast(e.message, 'bad'); } finally { muatTombol(t, false); }
};
