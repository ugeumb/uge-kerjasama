/* ===================== UCAPAN HARI RAYA DAN EMAIL QS (Tim UGE) ===================== */
const SP = { k: 'idulfitri', data: null, pilih: new Set(), qs: null, tautan: ['', ''], bhs: 'id', hasil: [], jalan: false, henti: false, tahun: 0, hijriah: 0 };
const SP_KAMP = [['idulfitri', 'Idul Fitri'], ['tahunbaru', 'Tahun Baru'], ['imlek', 'Tahun Baru Imlek'], ['qs', 'Email QS Ranking']];
const SP_SASARAN = {
  idulfitri: 'Semua mitra. Mitra dalam negeri menerima bahasa Indonesia, mitra luar negeri bahasa Inggris.',
  tahunbaru: 'Semua mitra. Mitra dalam negeri menerima bahasa Indonesia, mitra luar negeri bahasa Inggris.',
  imlek: 'Hanya mitra di Taiwan, Tiongkok, Hong Kong, dan Makau, dalam bahasa Mandarin (aksara tradisional untuk Taiwan, Hong Kong, Makau; aksara sederhana untuk Tiongkok).',
  qs: 'Hanya mitra berjenis Perguruan tinggi, dalam dan luar negeri. Dalam negeri berbahasa Indonesia, luar negeri berbahasa Inggris. Email ini dikirim tersendiri, tidak digabung dengan pesan lain, sesuai panduan QS untuk email persetujuan.'
};
const SP_BHS = { id: 'Indonesia', en: 'Inggris', 'zh-Hant': 'Mandarin tradisional', 'zh-Hans': 'Mandarin sederhana' };
const SP_STATUS = { tanpa_kontak: ['Belum ada email', 'bad'], siap: ['Siap dikirim', 'ok'], sudah: ['Sudah dikirim', 'info'] };
const spSimpanLokal = () => { try { localStorage.setItem('lapkerma_qs_isi', JSON.stringify({ qs: SP.qs, tautan: SP.tautan })); } catch (e) {} };

async function pgSapa(el) {
  S.hal = 'sapa'; el.innerHTML = memuat();
  if (!SP.qs) { try { const l = JSON.parse(localStorage.getItem('lapkerma_qs_isi') || 'null'); if (l && l.qs) { SP.qs = l.qs; SP.tautan = l.tautan || ['', '']; } } catch (e) {} }
  await spMuat(true); spRender(el);
}
async function spMuat(awal) {
  const d = await api('daftarSapa', { kampanye: SP.k, tahun: awal ? undefined : SP.tahun, hijriah: awal ? undefined : SP.hijriah });
  SP.data = d; SP.tahun = d.tahun; SP.hijriah = d.hijriah;
  if (!SP.qs) SP.qs = JSON.parse(JSON.stringify(d.qs_baku));
  SP.pilih = new Set(d.penerima.filter(x => x.status === 'siap').map(x => x.mitra_id));
}
function spRender(el) {
  el = el || $('#isi'); const d = SP.data, k = SP.k;
  const bhsAda = [...new Set(d.penerima.map(x => x.bahasa))];
  const hit = st => d.penerima.filter(x => x.status === st).length;
  const param = k === 'idulfitri' ? `<div class="medan" style="max-width:200px"><label>Tahun Hijriah</label><input class="inp" type="number" id="sp-hijriah" value="${SP.hijriah}" data-ubah="sp-param"></div>`
    : k === 'qs' ? `<div class="medan" style="max-width:200px"><label>Tahun siklus survei</label><input class="inp" type="number" id="sp-tahun" value="${SP.tahun}" data-ubah="sp-param"><span class="hint">Penanda agar tidak terkirim ganda per siklus.</span></div>`
    : `<div class="medan" style="max-width:200px"><label>Tahun</label><input class="inp" type="number" id="sp-tahun" value="${SP.tahun}" data-ubah="sp-param"></div>`;
  el.innerHTML = judulHal('Ucapan dan email QS', 'Kirim ucapan hari raya dan email QS Ranking ke mitra. Satu email per mitra, tanpa tembusan, dengan bahasa yang disesuaikan.') +
    `<div class="pilih-chip mb" id="sp-kamp">${SP_KAMP.map(c => `<label><input type="radio" name="spk" value="${c[0]}" ${SP.k === c[0] ? 'checked' : ''} data-ubah="sp-kamp"><span>${c[1]}</span></label>`).join('')}</div>` +
    `<section class="panel mb"><div class="panel-isi"><p style="margin:0 0 10px"><b>Sasaran:</b> ${esc(SP_SASARAN[k])}</p>${param}
      <div class="kecil">${d.penerima.length} mitra sasaran · ${hit('siap')} siap · ${hit('sudah')} sudah dikirimi · ${hit('tanpa_kontak')} belum ada email · kuota email hari ini ${d.kuota_email}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${bhsAda.map(b => `<button class="btn btn-ghost btn-sm" data-aksi="sp-lihat" data-b="${b}">Lihat contoh (${SP_BHS[b]})</button>`).join('')}${bhsAda.length ? `<button class="btn btn-ghost btn-sm" data-aksi="sp-contoh">Kirim contoh ke email saya</button>` : ''}</div></div></section>` +
    (k === 'qs' ? spQsPanel() : '') + `<div id="sp-progres"></div>` +
    `<section class="panel"><div class="panel-kepala"><h3>Penerima</h3><div style="display:flex;gap:8px"><button class="btn btn-ghost btn-sm" data-aksi="sp-semua">Pilih semua yang siap</button><button class="btn btn-utama btn-sm" data-aksi="sp-kirim" ${SP.jalan ? 'disabled' : ''}>Kirim ke yang dipilih (<span id="sp-n">${SP.pilih.size}</span>)</button></div></div>` +
    (d.penerima.length ? `<div class="tbl-wrap tetap"><table class="tabel"><thead><tr><th></th><th>Mitra</th><th>Negara</th><th>Bahasa</th><th>Email</th><th>Status</th></tr></thead><tbody>${d.penerima.map(x => `<tr>
      <td><input type="checkbox" data-ubah="sp-cek" data-id="${x.mitra_id}" ${SP.pilih.has(x.mitra_id) ? 'checked' : ''} ${x.status === 'tanpa_kontak' ? 'disabled' : ''} aria-label="Pilih ${esc(x.mitra_nama)}"></td>
      <td><b>${esc(x.mitra_nama)}</b><div class="sub">${esc(x.kontak_nama)}</div></td><td>${esc(x.negara || '-')}</td><td>${esc(SP_BHS[x.bahasa])}</td><td class="sub">${x.email_valid.length ? esc(x.email_valid.join(', ')) : '-'}</td>
      <td>${lencana(SP_STATUS[x.status][0], SP_STATUS[x.status][1])}${x.terkirim_pada ? `<div class="sub">${esc(tglPendek(x.terkirim_pada))}</div>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<div class="kosong"><p>Belum ada mitra yang menjadi sasaran kampanye ini.</p></div>') +
    `${hit('tanpa_kontak') ? `<div class="peringatan warn" style="margin:12px">Mitra tanpa email tidak ikut dikirim. Lengkapi emailnya di menu Mitra atau Kirim perpanjangan.</div>` : ''}</section>`;
}
function spQsPanel() {
  const b = SP.bhs, q = SP.qs[b] || { subjek: '', isi: '' };
  return `<section class="panel mb"><div class="panel-kepala"><h3>Isi email QS</h3><div style="display:flex;gap:8px"><button class="btn btn-ghost btn-sm" data-aksi="sp-ai">${SP.data.ai_aktif ? 'Buat dengan AI' : 'Buat dengan AI (belum aktif)'}</button><button class="btn btn-teks btn-sm" data-aksi="sp-baku">Kembalikan teks bawaan</button></div></div><div class="panel-isi">
    <div class="pilih-chip" style="margin-bottom:12px">${[['id', 'Versi Indonesia (mitra dalam negeri)'], ['en', 'Versi Inggris (mitra luar negeri)']].map(c => `<label><input type="radio" name="spb" value="${c[0]}" ${b === c[0] ? 'checked' : ''} data-ubah="sp-bhs"><span>${c[1]}</span></label>`).join('')}</div>
    <div class="medan"><label>Subjek</label><input class="inp" id="sp-subjek" value="${esc(q.subjek)}" data-saring="sp-isi" maxlength="200"></div>
    <div class="medan"><label>Isi email</label><textarea class="inp" id="sp-isi" rows="12" data-saring="sp-isi">${esc(q.isi)}</textarea><span class="hint">Salam pembuka, tombol tautan, dan tanda tangan ditambahkan otomatis. Tulis {mitra} untuk nama institusi mitra. Pisahkan paragraf dengan baris kosong.</span></div>
    <div class="baris2"><div class="medan"><label>Tautan pendaftaran QS Academic Survey <span class="wajib">*</span></label><input class="inp" id="sp-t0" value="${esc(SP.tautan[0])}" data-saring="sp-tautan" placeholder="https://..."></div>
    <div class="medan"><label>Tautan QS Employer Survey (opsional)</label><input class="inp" id="sp-t1" value="${esc(SP.tautan[1])}" data-saring="sp-tautan" placeholder="https://..."></div></div>
    <span class="hint">Tautan berasal dari QS Hub (fasilitas sign-up undangan persetujuan) atau formulir persetujuan milik UMB. Harus berawalan https://. Email dikirim tersendiri, tidak digabung dengan pesan lain.</span></div></section>`;
}
AKSI['sp-kamp'] = async t => { SP.k = t.value; SP.hasil = []; $('#isi').innerHTML = memuat(); try { await spMuat(true); } catch (e) { toast(e.message, 'bad'); } spRender(); };
AKSI['sp-param'] = async t => { SP[t.id === 'sp-hijriah' ? 'hijriah' : 'tahun'] = Number(t.value) || 0; try { await spMuat(false); spRender(); } catch (e) { toast(e.message, 'bad'); } };
AKSI['sp-cek'] = t => { if (t.checked) SP.pilih.add(t.dataset.id); else SP.pilih.delete(t.dataset.id); const n = $('#sp-n'); if (n) n.textContent = SP.pilih.size; };
AKSI['sp-semua'] = () => { SP.pilih = new Set(SP.data.penerima.filter(x => x.status === 'siap').map(x => x.mitra_id)); spRender(); };
AKSI['sp-bhs'] = t => { SP.bhs = t.value; spRender(); };
AKSI['sp-isi'] = t => { const q = SP.qs[SP.bhs]; if (t.id === 'sp-subjek') q.subjek = t.value; else q.isi = t.value; spSimpanLokal(); };
AKSI['sp-tautan'] = t => { SP.tautan[t.id === 'sp-t0' ? 0 : 1] = t.value.trim(); spSimpanLokal(); };
AKSI['sp-baku'] = async () => { if (!(await konfirmasi('Kembalikan teks bawaan?', 'Isi email QS yang Anda ubah akan diganti teks bawaan.', 'Kembalikan'))) return; SP.qs = JSON.parse(JSON.stringify(SP.data.qs_baku)); spSimpanLokal(); spRender(); };
const spParam = () => ({ kampanye: SP.k, tahun: SP.tahun, hijriah: SP.hijriah, tautan: SP.k === 'qs' ? SP.tautan.filter(Boolean).map(url => ({ url })) : undefined, qs: SP.k === 'qs' ? SP.qs : undefined });
AKSI['sp-lihat'] = async t => {
  muatTombol(t, true, 'Memuat');
  try {
    const r = await api('pratinjauSapa', Object.assign(spParam(), { bahasa: t.dataset.b }));
    modal({ judul: 'Contoh email (' + SP_BHS[t.dataset.b] + ')', lebar: 720, isi: `<p class="kecil" style="margin-top:0"><b>Subjek:</b> ${esc(r.subjek)}</p><iframe sandbox style="width:100%;height:480px;border:1px solid var(--line);border-radius:6px" srcdoc="${esc(r.html)}"></iframe>`, tombol: [{ label: 'Tutup', aksi: m => m.tutup() }] });
  } catch (e) { toast(e.message, 'bad', true); } finally { muatTombol(t, false); }
};
AKSI['sp-contoh'] = async t => {
  const bhs = [...new Set(SP.data.penerima.map(x => x.bahasa))];
  muatTombol(t, true, 'Mengirim');
  try { for (const b of bhs) await api('kirimSapa', Object.assign(spParam(), { uji: b })); toast(`${bhs.length} email contoh dikirim ke ${S.user.email}`, 'ok'); }
  catch (e) { toast(e.message, 'bad', true); } finally { muatTombol(t, false); }
};
AKSI['sp-ai'] = async t => {
  if (!SP.data.ai_aktif) return toast('Bantuan AI belum aktif. Superadmin dapat mengisi kunci di Pengaturan dokumen. Anda tetap dapat memakai teks bawaan atau menulis sendiri.', 'bad', true);
  const arahan = await new Promise(r => {
    let s = false; const fin = v => { if (!s) { s = true; r(v); } };
    modal({ judul: 'Arahan untuk AI (opsional)', lebar: 520, isi: '<div class="medan"><label>Hal yang perlu ditekankan</label><textarea class="inp" id="sp-arahan" rows="3" placeholder="Contoh: sebutkan bahwa kami sedang menyiapkan diri masuk pemeringkatan dunia dan sangat menghargai kerja sama riset bersama"></textarea></div><p class="kecil">AI menulis versi Indonesia dan Inggris sekaligus. Isi lama akan diganti. Periksa hasilnya sebelum mengirim.</p>',
      tombol: [{ label: 'Batal', aksi: x => { fin(null); x.tutup(); } }, { label: 'Buat teks', kelas: 'btn-utama', aksi: x => { const v = $('#sp-arahan').value; fin(v); x.tutup(); } }], onTutup: () => fin(null) });
  });
  if (arahan === null) return;
  muatTombol(t, true, 'Menulis');
  try { const r = await api('buatIsiQs', { arahan }); SP.qs = r; spSimpanLokal(); spRender(); toast('Teks dibuat. Periksa dan sesuaikan sebelum dikirim.', 'ok'); }
  catch (e) { toast(e.message, 'bad', true); muatTombol(t, false); }
};
AKSI['sp-kirim'] = async () => {
  const ids = [...SP.pilih]; if (!ids.length || SP.jalan) return toast('Pilih mitra yang akan dikirimi.', 'bad');
  if (SP.k === 'qs' && !/^https:\/\/\S+$/.test(SP.tautan[0] || '')) return toast('Isi tautan pendaftaran QS Academic Survey (https://...) terlebih dulu.', 'bad', true);
  const pen = SP.data.penerima.filter(x => SP.pilih.has(x.mitra_id)), ulang = pen.some(x => x.status === 'sudah');
  const per = {}; pen.forEach(x => { per[x.bahasa] = (per[x.bahasa] || 0) + 1; });
  if (!(await konfirmasi('Kirim ' + SP_KAMP.find(c => c[0] === SP.k)[1], `${ids.length} email akan dikirim (${Object.keys(per).map(b => per[b] + ' ' + SP_BHS[b]).join(', ')}).${ulang ? ' Sebagian sudah pernah dikirimi dan akan dikirim ulang.' : ' Mitra yang sudah dikirimi tidak dikirim lagi.'} Biarkan halaman ini terbuka sampai selesai.`, 'Kirim ' + ids.length + ' email'))) return;
  SP.jalan = true; SP.henti = false; SP.hasil = []; spRender();
  let selesai = 0;
  const tampil = () => { const w = $('#sp-progres'); if (w) w.innerHTML = `<div class="panel mb"><div class="panel-isi"><div class="memuat" style="padding:0"><div class="spin"></div><span>Mengirim ${Math.min(selesai + 1, ids.length)} dari ${ids.length}</span></div><div class="bar-prog"><span style="width:${Math.round(selesai / ids.length * 100)}%"></span></div><button class="btn btn-ghost btn-sm" data-aksi="sp-henti">Hentikan setelah email yang sedang diproses</button></div></div>`; };
  try {
    for (let i = 0; i < ids.length && !SP.henti && S.hal === 'sapa';) {
      tampil();
      const r = await api('kirimSapa', Object.assign(spParam(), { mitra_ids: ids.slice(i, i + 3), ulang }));
      SP.hasil = SP.hasil.concat(r.hasil); SP.data.kuota_email = r.kuota_email; i += 3; selesai = Math.min(i, ids.length);
      if (r.hasil.some(x => x.status === 'ditunda')) { SP.henti = true; toast('Kuota email harian habis. Lanjutkan besok untuk sisanya.', 'bad'); }
    }
    const n = SP.hasil.filter(x => x.status === 'terkirim').length;
    toast(`${n} email terkirim${SP.hasil.some(x => x.status === 'gagal') ? ', ada yang gagal' : ''}`, n ? 'ok' : 'bad');
  } catch (e) { toast(e.message + ' Mitra yang sudah terkirim otomatis dilewati bila Anda mengirim ulang.', 'bad', true); }
  finally {
    SP.jalan = false;
    if (S.hal === 'sapa') { const h = SP.hasil; try { await spMuat(false); } catch (e) {} spRender(); const w = $('#sp-progres'); const gagal = h.filter(x => x.status !== 'terkirim');
      if (w && h.length) w.innerHTML = `<div class="panel mb"><div class="panel-isi"><b>Hasil: ${h.filter(x => x.status === 'terkirim').length} terkirim${gagal.length ? ', ' + gagal.length + ' tidak terkirim' : ''}</b>${gagal.length ? `<ul class="daftar-hal">${gagal.map(x => `<li>${esc(x.mitra_nama)}: ${esc(x.pesan)}</li>`).join('')}</ul>` : ''}</div></div>`; }
  }
};
AKSI['sp-henti'] = () => { SP.henti = true; toast('Dihentikan setelah email yang sedang diproses selesai'); };
