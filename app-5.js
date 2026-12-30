/* ===================== KIRIM MASSAL PERMOHONAN PERPANJANGAN ===================== */
/* Satu klik mengirim ke semua mitra yang dokumennya berakhir. Satu email per mitra, tanpa kirim ganda. */
const MS = { data: null, jenis: ['MoU', 'MoA'], tab: '', jalan: false, henti: false, hasil: [] };
const MS_STATUS = {
  tanpa_kontak: ['Belum ada kontak', 'bad'], siap: ['Siap dikirim', 'ok'], tanpa_berkas: ['Berkas PDF belum ada', 'warn'], sudah: ['Sudah dikirim', 'info']
};

async function pgMassal(el) {
  S.hal = 'massal'; el.innerHTML = memuat();
  MS.data = await api('daftarMassalPerpanjangan', { jenis: MS.jenis });
  if (!MS.tab || !msKelompok(MS.tab).length) MS.tab = ['tanpa_kontak', 'siap', 'tanpa_berkas', 'sudah'].find(t => msKelompok(t).length) || 'siap';
  renderMassal(el);
}
const msKelompok = st => (MS.data ? MS.data.mitra : []).filter(g => g.status === st);
const msBelum = g => g.dokumen.filter(d => !d.terkirim);

function msBarisDok(d) {
  const kat = d.kategori === 'lama' ? ' <span class="sub">(lebih dari 2 tahun)</span>' : '';
  return `<div class="ms-dok">${lencana(d.jenis, 'emas')} <span>${esc(d.nomor || d.judul || 'tanpa nomor')}</span>
    <span class="sub">berakhir ${esc(tglPendek(d.tgl_berakhir))}${kat}</span>
    ${d.terkirim ? lencana('Terkirim ' + tglPendek(d.terkirim.waktu), 'ok') : ''}${d.ada_file ? '' : ' ' + lencana('Tanpa PDF', 'warn')}</div>`;
}

function renderMassal(el) {
  el = el || $('#isi'); if (!el || S.hal !== 'massal') return;
  const r = MS.data.ringkasan, siap = msKelompok('siap');
  const tab = [['tanpa_kontak', 'Belum ada kontak'], ['siap', 'Siap dikirim'], ['tanpa_berkas', 'Berkas belum ada'], ['sudah', 'Sudah dikirim']];
  const daftar = msKelompok(MS.tab);
  const dokSiap = siap.reduce((a, g) => a + msBelum(g).filter(d => d.ada_file).length, 0);
  const kuotaCukup = MS.data.kuota_email >= siap.length * 3;
  el.innerHTML = judulHal('Kirim perpanjangan massal',
    'Satu klik mengirim surat permohonan perpanjangan ke semua mitra yang MoU atau MoA-nya sudah berakhir, lengkap dengan lampiran PDF. Tiap mitra menerima satu surat.',
    `<button class="btn btn-utama" data-aksi="ms-kirim-semua" ${(MS.jalan || !siap.length) ? 'disabled' : ''}>${ikon('surat')} Kirim ke ${siap.length} mitra yang siap</button>`) +
    `<div class="panel mb"><div class="panel-isi ms-jenis"><b>Jenis dokumen yang diperpanjang</b>
      ${MS.data.jenis_tersedia.map(j => `<label class="centang"><input type="checkbox" data-ubah="ms-jenis" value="${j}" ${MS.jenis.includes(j) ? 'checked' : ''}><span>${esc(j)}</span></label>`).join('')}
      <span class="kecil">Berita Acara tidak pernah diperpanjang. Dokumen yang sudah digantikan dokumen baru tidak ikut dikirimi.</span></div></div>
    <div class="grid g4 mb">
      <div class="panel"><div class="panel-isi"><div class="kecil">Mitra dengan dokumen berakhir</div><div class="angka-besar">${r.mitra}</div><div class="sub">${r.dokumen} dokumen</div></div></div>
      <div class="panel"><div class="panel-isi"><div class="kecil">Siap dikirim</div><div class="angka-besar" style="color:var(--ok)">${r.siap}</div><div class="sub">${dokSiap} dokumen terlampir</div></div></div>
      <div class="panel"><div class="panel-isi"><div class="kecil">Belum ada kontak</div><div class="angka-besar" style="color:var(--bad)">${r.tanpa_kontak}</div><div class="sub">isi email di tab pertama</div></div></div>
      <div class="panel"><div class="panel-isi"><div class="kecil">Sudah dikirimi</div><div class="angka-besar">${r.sudah}</div><div class="sub">tidak dikirim ulang otomatis</div></div></div></div>
    ${kuotaCukup ? '' : `<div class="peringatan warn mb">Kuota email harian server tinggal ${MS.data.kuota_email}. Pengiriman akan berhenti saat kuota habis dan dapat dilanjutkan besok.</div>`}
    ${r.menunggu_validasi ? `<div class="peringatan info mb">${r.menunggu_validasi} dokumen berakhir belum tervalidasi, jadi tidak ikut. Validasi dulu di menu Dokumen.</div>` : ''}
    <div id="ms-progres"></div>
    <section class="panel"><div class="alat"><div class="pilih-chip">${tab.map(x => `<label><input type="radio" name="mstab" value="${x[0]}" data-ubah="ms-tab" ${MS.tab === x[0] ? 'checked' : ''}><span>${x[1]} (${msKelompok(x[0]).length})</span></label>`).join('')}</div></div>
    ${daftar.length ? `<div class="tbl-wrap tetap"><table class="tabel"><thead><tr><th>Mitra</th><th>Dokumen berakhir</th><th>Email kontak</th><th></th></tr></thead><tbody>${daftar.map(msBaris).join('')}</tbody></table></div>` :
      `<div class="kosong">${r.mitra ? 'Tidak ada mitra pada kelompok ini.' : 'Tidak ada MoU atau MoA berakhir yang perlu diperpanjang. Semua mitra aman.'}</div>`}</section>
    ${MS.hasil.length ? msPanelHasil() : ''}
    <p class="kecil" style="margin-top:12px">Surat berbahasa Inggris untuk mitra luar negeri dan berbahasa Indonesia untuk mitra dalam negeri. Email hanya ditujukan ke alamat mitra, tanpa CC.${MS.data.tembusan && MS.data.tembusan.length ? ' Salinan (CC) dikirim ke ' + esc(MS.data.tembusan.join(', ')) + '.' : ''}</p>`;
}

function msBaris(g) {
  const belum = msBelum(g), bhs = g.bahasa === 'en' ? 'English' : 'Indonesia';
  const kontak = g.status === 'tanpa_kontak'
    ? `<div class="ms-isi"><input class="inp" type="email" placeholder="email kontak mitra (maks. 3, pisahkan koma)" data-ms-email="${g.mitra_id}" value="${esc(g.kontak_email)}" aria-label="Email kontak ${esc(g.mitra_nama)}">
        <input class="inp" type="text" placeholder="nama penerima (opsional)" data-ms-nama="${g.mitra_id}" value="${esc(g.kontak_nama)}" aria-label="Nama penerima"></div>`
    : `${g.email_valid.length ? g.email_valid.map(esc).join('<br>') : '<span class="kecil">-</span>'}${g.kontak_nama ? `<div class="sub">${esc(g.kontak_nama)}</div>` : ''}`;
  let aksi = '';
  if (g.status === 'tanpa_kontak') aksi = `<button class="btn btn-utama btn-sm" data-aksi="ms-simpan" data-id="${g.mitra_id}">Simpan kontak</button>`;
  else if (g.status === 'siap') aksi = `<button class="btn btn-ghost btn-sm" data-aksi="ms-lihat" data-id="${g.mitra_id}">Pratinjau</button> <button class="btn btn-utama btn-sm" data-aksi="ms-kirim" data-id="${g.mitra_id}">Kirim</button> <button class="btn btn-teks btn-sm" data-aksi="ms-ubah-kontak" data-id="${g.mitra_id}">Ubah email</button>`;
  else if (g.status === 'sudah') aksi = `<button class="btn btn-ghost btn-sm" data-aksi="ms-lihat" data-id="${g.mitra_id}" data-ulang="1">Pratinjau</button> <button class="btn btn-teks btn-sm" data-aksi="ms-kirim" data-id="${g.mitra_id}" data-ulang="1">Kirim ulang</button>`;
  else aksi = `<a class="btn btn-ghost btn-sm" href="#/dokumen/lihat/${g.dokumen.find(d => !d.ada_file).id}">Buka dokumen</a>`;
  return `<tr><td><b>${esc(g.mitra_nama)}</b><div class="sub">${esc([g.kota, g.negara].filter(Boolean).join(', '))} · surat ${bhs}</div>${g.sebagian ? '<div class="sub" style="color:var(--warn)">Sebagian dokumen sudah dikirimi</div>' : ''}</td>
    <td>${g.dokumen.map(msBarisDok).join('')}</td><td>${kontak}</td><td style="white-space:nowrap">${aksi}</td></tr>`;
}

function msPanelHasil() {
  const ikn = { terkirim: ['Terkirim', 'ok'], gagal: ['Gagal', 'bad'], ditunda: ['Ditunda', 'warn'], dilewati: ['Dilewati', 'abu'], tanpa_kontak: ['Belum ada kontak', 'bad'] };
  const n = s => MS.hasil.filter(x => x.status === s).length;
  return `<section class="panel" style="margin-top:20px"><div class="panel-kepala"><h3>Hasil pengiriman terakhir</h3><span class="kecil">${n('terkirim')} terkirim, ${n('gagal')} gagal, ${n('ditunda')} ditunda</span></div>
    <div class="tbl-wrap tetap"><table class="tabel"><tbody>${MS.hasil.map(x => `<tr><td><b>${esc(x.mitra_nama)}</b></td><td>${lencana(ikn[x.status][0], ikn[x.status][1])}</td>
      <td class="sub">${x.status === 'terkirim' ? esc(x.ke.join(', ')) + ` (${x.jumlah_dok} dokumen)` : ''} ${esc(x.pesan)}</td></tr>`).join('')}</tbody></table></div></section>`;
}

AKSI['ms-tab'] = t => { MS.tab = t.value; renderMassal(); };
AKSI['ms-jenis'] = async () => {
  const pilih = $$('[data-ubah="ms-jenis"]').filter(c => c.checked).map(c => c.value);
  if (!pilih.length) { toast('Pilih minimal satu jenis dokumen', 'bad'); renderMassal(); return; }
  MS.jenis = pilih; MS.tab = ''; await pgMassal($('#isi'));
};
async function msSegar() { MS.data = await api('daftarMassalPerpanjangan', { jenis: MS.jenis }); if (!msKelompok(MS.tab).length) MS.tab = ['tanpa_kontak', 'siap', 'tanpa_berkas', 'sudah'].find(t => msKelompok(t).length) || MS.tab; renderMassal(); }

AKSI['ms-simpan'] = async t => {
  const id = t.dataset.id, em = $(`[data-ms-email="${id}"]`), nm = $(`[data-ms-nama="${id}"]`);
  if (!em.value.trim()) { toast('Isi email kontak mitra', 'bad'); em.focus(); return; }
  muatTombol(t, true, 'Menyimpan');
  try { await api('simpanKontakMitra', { mitra_id: id, email: em.value, nama: nm.value }); toast('Kontak disimpan. Mitra dipindah ke "Siap dikirim"', 'ok'); await msSegar(); }
  catch (e) { muatTombol(t, false); toast(e.message, 'bad'); }
};
AKSI['ms-ubah-kontak'] = t => {
  const g = MS.data.mitra.find(x => x.mitra_id === t.dataset.id); if (!g) return;
  const m = modal({ judul: 'Ubah email kontak', lebar: 480, isi: `<p class="kecil">${esc(g.mitra_nama)}</p>
    <div class="medan"><label for="ku-em">Email (maks. 3, pisahkan koma)</label><input class="inp" id="ku-em" type="text" value="${esc(g.kontak_email)}"></div>
    <div class="medan" style="margin-top:12px"><label for="ku-nm">Nama penerima</label><input class="inp" id="ku-nm" type="text" value="${esc(g.kontak_nama)}"></div>`,
    tombol: [{ label: 'Batal', aksi: () => m.tutup() }, { label: 'Simpan', kelas: 'btn-utama', aksi: async () => {
      await api('simpanKontakMitra', { mitra_id: g.mitra_id, email: $('#ku-em').value, nama: $('#ku-nm').value }); m.tutup(); toast('Kontak diperbarui', 'ok'); await msSegar();
    } }] });
};
AKSI['ms-lihat'] = async t => {
  const tm = toast('Menyusun pratinjau', '', true);
  try {
    const r = await api('pratinjauMassalPerpanjangan', { mitra_id: t.dataset.id, jenis: MS.jenis, ulang: t.dataset.ulang === '1' });
    modal({ judul: 'Pratinjau surat', lebar: 760, isi: `<p class="kecil">Perihal</p><p><b>${esc(r.subjek)}</b></p>
      <div class="pp-surat">${r.isi_html}</div><p class="kecil" style="margin-top:12px">Lampiran: ${r.lampiran.map(esc).join(', ')}</p>` });
  } catch (e) { toast(e.message, 'bad'); } finally { tm.tutup(); }
};
AKSI['ms-kirim'] = async t => {
  const g = MS.data.mitra.find(x => x.mitra_id === t.dataset.id), ulang = t.dataset.ulang === '1'; if (!g) return;
  if (!(await konfirmasi(ulang ? 'Kirim ulang surat' : 'Kirim surat perpanjangan', `${ulang ? 'Surat sudah pernah dikirim ke mitra ini. ' : ''}Surat ${g.bahasa === 'en' ? 'berbahasa Inggris' : 'berbahasa Indonesia'} akan dikirim ke ${g.email_valid.join(', ')} dengan lampiran PDF ${ulang ? g.dokumen.length : msBelum(g).filter(d => d.ada_file).length} dokumen.`, 'Kirim'))) return;
  muatTombol(t, true, 'Mengirim');
  try { const r = await api('kirimMassalPerpanjangan', { mitra_ids: [g.mitra_id], jenis: MS.jenis, ulang }); MS.hasil = r.hasil; MS.data.kuota_email = r.kuota_email; toast(r.hasil[0].status === 'terkirim' ? 'Surat terkirim' : (r.hasil[0].pesan || 'Tidak terkirim'), r.hasil[0].status === 'terkirim' ? 'ok' : 'bad'); await msSegar(); }
  catch (e) { muatTombol(t, false); toast(e.message, 'bad'); }
};
AKSI['ms-kirim-semua'] = async () => {
  const siap = msKelompok('siap'); if (!siap.length || MS.jalan) return;
  const en = siap.filter(g => g.bahasa === 'en').length, dok = siap.reduce((a, g) => a + msBelum(g).filter(d => d.ada_file).length, 0);
  const tanpa = msKelompok('tanpa_kontak').length;
  const ok = await konfirmasi('Kirim ke semua mitra yang siap',
    `${siap.length} email akan dikirim (${en} berbahasa Inggris, ${siap.length - en} berbahasa Indonesia) dengan ${dok} lampiran PDF. Mitra yang sudah pernah dikirimi tidak dikirim lagi.` +
    (tanpa ? ` ${tanpa} mitra yang belum punya email tidak ikut dan tetap ditandai.` : '') + ' Biarkan halaman ini terbuka sampai selesai.', `Kirim ${siap.length} email`);
  if (!ok) return;
  MS.jalan = true; MS.henti = false; MS.hasil = []; renderMassal();
  const ids = siap.map(g => g.mitra_id); let selesai = 0;
  const tampil = () => { const w = $('#ms-progres'); if (w) w.innerHTML = `<div class="panel mb"><div class="panel-isi"><div class="memuat" style="padding:0"><div class="spin"></div><span>Mengirim ${Math.min(selesai + 1, ids.length)} dari ${ids.length}. Biarkan halaman ini tetap terbuka.</span></div>
    <div class="bar-prog"><span style="width:${Math.round(selesai / ids.length * 100)}%"></span></div><button class="btn btn-ghost btn-sm" data-aksi="ms-henti">Hentikan setelah surat yang sedang diproses</button></div></div>`; };
  try {
    for (let i = 0; i < ids.length && !MS.henti && S.hal === 'massal';) {
      tampil();
      const r = await api('kirimMassalPerpanjangan', { mitra_ids: ids.slice(i, i + 3), jenis: MS.jenis });
      MS.hasil = MS.hasil.concat(r.hasil); MS.data.kuota_email = r.kuota_email; i += 3; selesai = Math.min(i, ids.length);
      if (r.hasil.some(x => x.status === 'ditunda' && /Kuota/.test(x.pesan))) { MS.henti = true; toast('Kuota email harian habis. Lanjutkan besok untuk sisanya.', 'bad'); }
    }
    const n = MS.hasil.filter(x => x.status === 'terkirim').length;
    toast(`${n} surat terkirim${MS.hasil.some(x => x.status === 'gagal') ? ', ada yang gagal (lihat hasil)' : ''}`, n ? 'ok' : 'bad');
  } catch (e) { toast(e.message + ' Kirim ulang tidak akan dobel: mitra yang sudah terkirim otomatis dilewati.', 'bad'); }
  finally { MS.jalan = false; if (S.hal === 'massal') await msSegar(); }
};
AKSI['ms-henti'] = () => { MS.henti = true; toast('Dihentikan setelah surat yang sedang diproses selesai'); };
