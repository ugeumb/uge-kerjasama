/* Formulir survei kepuasan mitra (publik, tanpa login). Tautan: survei/?k=<kode> */
(function () {
  var API_URL = 'https://script.google.com/macros/s/AKfycbwTuAE29ofD3mdREy71i5m4tE2R0G6wwUHZr5V7PVl9gCq9OLsGEUy_tZ0Zde_xljoCYA/exec';
  var SC = window.SCHEMA, UI = window.UI;
  var EX = {
    id: { about: 'Kegiatan / program yang dinilai', unit: 'Unit pelaksana di UMB', prefilled: 'Sudah terisi dari data kerja sama. Ubah bila perlu.', whatsappHint: 'Opsional. Sertakan kode negara, contoh +62812…', required: 'wajib', draft: 'Jawaban tersimpan di perangkat ini sampai Anda mengirim.', notFound: 'Survei tidak ditemukan', notFoundBody: 'Tautan survei ini tidak valid atau sudah tidak berlaku. Mohon hubungi UMB Global Engagement.', tooFast: 'Pengiriman terlalu cepat. Periksa jawaban Anda lalu kirim kembali.', busy: 'Server sedang sibuk. Coba lagi sebentar lagi.' },
    en: { about: 'Activity / programme being evaluated', unit: 'Responsible UMB unit', prefilled: 'Pre-filled from the cooperation record. Edit if needed.', whatsappHint: 'Optional. Include the country code, e.g. +62812…', required: 'required', draft: 'Your answers are kept on this device until you submit.', notFound: 'Survey not found', notFoundBody: 'This survey link is invalid or no longer active. Please contact UMB Global Engagement.', tooFast: 'Submitted too quickly. Please review your answers and submit again.', busy: 'The server is busy. Please try again shortly.' },
    zh: { about: '被评价的活动 / 项目', unit: '负责的UMB单位', prefilled: '已根据合作记录预填，可按需修改。', whatsappHint: '选填。请包含国家区号，例如 +62812…', required: '必填', draft: '在您提交之前，答案会保存在本设备上。', notFound: '未找到问卷', notFoundBody: '此问卷链接无效或已失效，请联系UMB全球合作处。', tooFast: '提交过快，请检查答案后重新提交。', busy: '服务器繁忙，请稍后再试。' },
    ar: { about: 'النشاط / البرنامج قيد التقييم', unit: 'الوحدة المسؤولة في الجامعة', prefilled: 'مُعبأ مسبقًا من سجل التعاون. عدّله عند الحاجة.', whatsappHint: 'اختياري. أضف رمز الدولة، مثل +62812…', required: 'مطلوب', draft: 'تُحفظ إجاباتكم على هذا الجهاز حتى الإرسال.', notFound: 'الاستبيان غير موجود', notFoundBody: 'رابط الاستبيان غير صالح أو انتهت صلاحيته. يرجى التواصل مع مكتب UMB للتعاون الدولي.', tooFast: 'تم الإرسال بسرعة كبيرة. راجعوا إجاباتكم ثم أعيدوا الإرسال.', busy: 'الخادم مشغول. حاولوا بعد قليل.' },
    th: { about: 'กิจกรรม / โครงการที่ประเมิน', unit: 'หน่วยงานรับผิดชอบของ UMB', prefilled: 'กรอกไว้ล่วงหน้าจากข้อมูลความร่วมมือ แก้ไขได้ตามต้องการ', whatsappHint: 'ไม่บังคับ ใส่รหัสประเทศ เช่น +62812…', required: 'จำเป็น', draft: 'คำตอบจะถูกเก็บไว้ในอุปกรณ์นี้จนกว่าจะส่ง', notFound: 'ไม่พบแบบสำรวจ', notFoundBody: 'ลิงก์แบบสำรวจไม่ถูกต้องหรือหมดอายุ โปรดติดต่อ UMB Global Engagement', tooFast: 'ส่งเร็วเกินไป โปรดตรวจคำตอบแล้วส่งอีกครั้ง', busy: 'เซิร์ฟเวอร์ไม่ว่าง โปรดลองใหม่ภายหลัง' }
  };
  var kode = (new URLSearchParams(location.search).get('k') || '').trim();
  var $app = document.getElementById('app');
  var S = { lang: 'id', step: 0, info: null, d: {}, galat: {}, mulai: Date.now(), kirim: false };
  var KUNCI = 'lapkerma_srv_draf_' + kode;

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var T = function (k) { var L = UI[S.lang] || UI.en; return L[k] !== undefined ? L[k] : (UI.en[k] !== undefined ? UI.en[k] : k); };
  var X = function (k) { return (EX[S.lang] || EX.en)[k]; };
  var tt = function (o) { return o && (o[S.lang] || o.en || o.id) || ''; };
  var lsGet = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var lsSet = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var lsDel = function (k) { try { localStorage.removeItem(k); } catch (e) {} };

  function api(aksi, data) {
    return fetch(API_URL, { method: 'POST', body: JSON.stringify({ aksi: aksi, data: data }) }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) { var e = new Error(j.pesan || ''); e.kode = j.kode; throw e; } return j.data;
    });
  }
  function simpanDraf() { var c = Object.assign({}, S.d); delete c.consent; lsSet(KUNCI, JSON.stringify({ d: c, lang: S.lang, step: S.step })); }
  function atur(lang) { S.lang = lang; var L = SC.langs.filter(function (x) { return x.code === lang; })[0] || SC.langs[0]; document.documentElement.lang = L.locale; document.documentElement.dir = L.dir; }

  function kepala() {
    var langs = SC.langs.map(function (l) { return '<button type="button" class="bhs' + (l.code === S.lang ? ' on' : '') + '" data-lang="' + l.code + '" lang="' + l.locale + '">' + esc(l.name) + '</button>'; }).join('');
    return '<header class="kop"><img src="../logo.png" alt="UMB" width="52" height="52"><div><div class="kop-org">' + esc(T('org')) + '</div><div class="kop-sub">UMB Global Engagement</div></div></header>' +
      '<div class="bhs-baris" role="group" aria-label="' + esc(T('language')) + '">' + langs + '</div>';
  }
  function kartuInfo() {
    var i = S.info, b = '<div class="info-kartu"><div><span>' + esc(X('about')) + '</span><b>' + esc(i.judul) + '</b></div>';
    if (i.unit_nama) b += '<div><span>' + esc(X('unit')) + '</span><b>' + esc(i.unit_nama) + '</b></div>';
    return b + '</div>' + (i.pengantar ? '<p class="pengantar">' + esc(i.pengantar) + '</p>' : '');
  }

  /* ---------- komponen ---------- */
  function gal(k) { return S.galat[k] ? '<div class="galat" role="alert">' + esc(S.galat[k]) + '</div>' : ''; }
  function medan(k, label, opts) {
    opts = opts || {}; var v = S.d[k] || '';
    var inp = opts.area ? '<textarea id="f-' + k + '" data-k="' + k + '" rows="3" maxlength="1500">' + esc(v) + '</textarea>'
      : '<input id="f-' + k + '" data-k="' + k + '" type="' + (opts.type || 'text') + '" value="' + esc(v) + '" ' + (opts.mode ? 'inputmode="' + opts.mode + '" ' : '') + (opts.ac ? 'autocomplete="' + opts.ac + '" ' : '') + 'maxlength="' + (opts.max || 150) + '">';
    return '<div class="medan' + (S.galat[k] ? ' ada-galat' : '') + '"><label for="f-' + k + '">' + esc(label) + (opts.wajib ? ' <i class="wj" title="' + esc(X('required')) + '">*</i>' : ' <small>(' + esc(T('optional')) + ')</small>') + '</label>' + inp + (opts.hint ? '<div class="hint">' + esc(opts.hint) + '</div>' : '') + gal(k) + '</div>';
  }
  function pilih(k, label, daftar, opts) {
    opts = opts || {}; var v = S.d[k] || '';
    return '<div class="medan"><label for="f-' + k + '">' + esc(label) + '</label><select id="f-' + k + '" data-k="' + k + '"><option value="">' + esc(T('select')) + '</option>' +
      daftar.map(function (o) { return '<option value="' + o.id + '"' + (v === o.id ? ' selected' : '') + '>' + esc(tt(o.t)) + '</option>'; }).join('') + '</select></div>';
  }
  function centang(k, label, hint, daftar) {
    var cur = (S.d[k] || '').split(';').filter(Boolean);
    return '<fieldset class="medan"><legend>' + esc(label) + '</legend>' + (hint ? '<div class="hint">' + esc(hint) + '</div>' : '') + '<div class="kisi">' +
      daftar.map(function (o) { return '<label class="cek"><input type="checkbox" data-multi="' + k + '" value="' + o.id + '"' + (cur.indexOf(o.id) >= 0 ? ' checked' : '') + '><span>' + esc(tt(o.t)) + '</span></label>'; }).join('') + '</div></fieldset>';
  }
  function skala(item, scale) {
    var lab = SC.scales[scale || 'sat'][S.lang] || SC.scales[scale || 'sat'].en, v = S.d[item.id];
    var btn = [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="sk' + (v === n ? ' on' : '') + '" data-skor="' + item.id + '" data-n="' + n + '" aria-pressed="' + (v === n) + '" aria-label="' + n + ' - ' + esc(lab[n - 1]) + '">' + n + '</button>'; }).join('');
    return '<div class="butir' + (S.galat[item.id] ? ' ada-galat' : '') + '" id="b-' + item.id + '"><div class="butir-t">' + esc(tt(item.t)) + '</div><div class="skala">' + btn +
      '<button type="button" class="sk na' + (v === 'NA' ? ' on' : '') + '" data-skor="' + item.id + '" data-n="NA" aria-pressed="' + (v === 'NA') + '">' + esc(T('na')) + '</button></div>' +
      '<div class="ujung"><span>' + esc(lab[0]) + '</span><span>' + esc(lab[4]) + '</span></div>' + gal(item.id) + '</div>';
  }
  function nps() {
    var v = S.d.NPS, n = SC.nps, b = '';
    for (var i = 0; i <= 10; i++) b += '<button type="button" class="sk np' + (v === i ? ' on' : '') + '" data-skor="NPS" data-n="' + i + '" aria-pressed="' + (v === i) + '">' + i + '</button>';
    return '<div class="butir"><div class="butir-t">' + esc(tt(n.t)) + '</div><div class="skala np-baris">' + b + '</div><div class="ujung"><span>' + esc(tt(n.low)) + '</span><span>' + esc(tt(n.high)) + '</span></div></div>';
  }

  /* ---------- langkah ---------- */
  var JUMLAH = 4;
  function langkah() {
    var d = S.d, i = S.info, m = i.mitra || {}, h = '';
    if (S.step === 0) {
      h = kartuInfo() + '<p class="intro">' + esc(T('intro')) + '</p><div class="baris2">' + medan('FullName', T('fullName'), { wajib: 1, ac: 'name' }) + medan('Position', T('position'), { ac: 'organization-title' }) + '</div>' +
        medan('Institution', T('institution'), { wajib: 1, ac: 'organization', hint: m.nama ? X('prefilled') : '' }) + pilih('InstType', T('instType'), SC.instTypes) +
        '<div class="baris2">' + medan('Country', T('country'), { ac: 'country-name' }) + medan('Province', T('province')) + '</div>' +
        '<div class="baris2">' + medan('City', T('city'), { ac: 'address-level2' }) + medan('District', T('district')) + '</div>' +
        medan('Address', T('address'), { area: 1, hint: T('addressHint') }) +
        '<div class="baris2">' + medan('Email', T('email'), { wajib: 1, type: 'email', ac: 'email', mode: 'email' }) + medan('WhatsApp', T('whatsapp'), { type: 'tel', mode: 'tel', ac: 'tel', hint: X('whatsappHint') }) + '</div>';
    } else if (S.step === 1) {
      h = (i.unit_nama ? '' : pilih('UnitCategory', T('umbCategory'), SC.unitCategories)) + medan('UmbContact', T('umbContact'), { hint: T('umbContactHint') }) +
        centang('Activities', T('activities'), T('activitiesHint'), SC.activities) + medan('ActivitiesOther', T('activityOther')) +
        pilih('Duration', T('duration'), SC.durations) + pilih('DocStatus', T('docStatus'), SC.docStatus);
    } else if (S.step === 2) {
      h = '<p class="intro">' + esc(T('ratingIntro')) + '</p>' + SC.dimensions.map(function (dm) {
        return '<section class="dim"><h3>' + esc(tt(dm.name)) + '</h3>' + dm.items.map(function (it) { return skala(it); }).join('') + '</section>';
      }).join('');
    } else {
      h = '<section class="dim"><h3>' + esc(T('overallTitle')) + '</h3>' + SC.overall.map(function (o) { return skala(o, o.scale); }).join('') + nps() + '</section>' +
        '<section class="dim"><h3>' + esc(T('feedbackTitle')) + '</h3>' + medan('OpenStrength', T('openStrength'), { area: 1 }) + medan('OpenImprove', T('openImprove'), { area: 1 }) + medan('OpenSuggest', T('openSuggest'), { area: 1 }) +
        centang('FutureInterest', T('futureInterest'), '', SC.activities) + '</section>' +
        '<label class="cek besar' + (S.galat.consent ? ' ada-galat' : '') + '"><input type="checkbox" data-bool="consent"' + (d.consent ? ' checked' : '') + '><span>' + esc(T('consentData')) + '</span></label>' + gal('consent') +
        '<label class="cek"><input type="checkbox" data-bool="ConsentFollowUp"' + (d.ConsentFollowUp ? ' checked' : '') + '><span>' + esc(T('consentFollowUp')) + '</span></label>' +
        '<input class="jebakan" name="situs_web" tabindex="-1" autocomplete="off" aria-hidden="true">' + (S.galat.umum ? '<div class="galat besar" role="alert">' + esc(S.galat.umum) + '</div>' : '');
    }
    return h;
  }
  function gambar() {
    var pct = Math.round((S.step) / JUMLAH * 100), steps = T('steps');
    $app.className = '';
    $app.innerHTML = '<div class="halaman">' + kepala() + '<main class="kartu"><div class="progres"><div style="width:' + (pct + 25) + '%"></div></div>' +
      '<div class="langkah-info">' + esc(T('stepOf').replace('{n}', S.step + 1).replace('{t}', JUMLAH)) + ' · <b>' + esc(steps[S.step]) + '</b></div>' +
      '<form id="frm" novalidate>' + langkah() + '</form>' +
      '<div class="tombol-baris">' + (S.step > 0 ? '<button type="button" class="btn ghost" data-nav="-1">' + esc(T('back')) + '</button>' : '<span></span>') +
      (S.step < JUMLAH - 1 ? '<button type="button" class="btn" data-nav="1">' + esc(T('next')) + '</button>' : '<button type="button" class="btn utama" data-kirim="1"' + (S.kirim ? ' disabled' : '') + '>' + esc(S.kirim ? T('submitting') : T('submit')) + '</button>') + '</div>' +
      '<div class="kecil">' + esc(X('draft')) + '</div></main><footer>' + esc(T('footer')) + '</footer></div>';
  }
  function selesai(ref) {
    lsDel(KUNCI);
    $app.innerHTML = '<div class="halaman">' + kepala() + '<main class="kartu tengah"><div class="centang-besar">✓</div><h2>' + esc(T('thanksTitle')) + '</h2><p>' + esc(T('thanksBody')) + '</p><p class="kecil">' + esc(T('thanksRef')) + ': <b>' + esc(ref) + '</b></p></main><footer>' + esc(T('footer')) + '</footer></div>';
  }
  function pesanTunggal(judul, isi) {
    $app.className = ''; $app.innerHTML = '<div class="halaman">' + kepala() + '<main class="kartu tengah"><h2>' + esc(judul) + '</h2><p>' + esc(isi) + '</p></main><footer>' + esc(T('footer')) + '</footer></div>';
  }

  /* ---------- validasi dan pengiriman ---------- */
  var emailOk = function (s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim()); };
  function periksa(step) {
    var g = {}, d = S.d, w = T('errRequired');
    if (step === 0) {
      if (!String(d.FullName || '').trim()) g.FullName = w; if (!String(d.Institution || '').trim()) g.Institution = w;
      if (!String(d.Email || '').trim()) g.Email = w; else if (!emailOk(d.Email)) g.Email = T('errEmail');
    }
    if (step === 3) { if (d.OVR1 === undefined || d.OVR1 === 'NA') g.OVR1 = w; if (!d.consent) g.consent = T('errConsent'); }
    return g;
  }
  function tampilGalat() { gambar(); var e = document.querySelector('.ada-galat, .galat'); if (e) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  function pindah(arah) {
    var g = arah > 0 ? periksa(S.step) : {};
    if (Object.keys(g).length) { S.galat = g; tampilGalat(); return; }
    S.galat = {}; S.step = Math.max(0, Math.min(JUMLAH - 1, S.step + arah)); simpanDraf(); gambar(); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function kirim() {
    if (S.kirim) return;
    var g = Object.assign({}, periksa(0), periksa(3));
    if (Object.keys(g).length) { S.step = (g.FullName || g.Institution || g.Email) ? 0 : 3; S.galat = g; tampilGalat(); return; }
    S.kirim = true; S.galat = {}; gambar();
    var d = S.d, data = {}; Object.keys(d).forEach(function (k) { data[k] = d[k]; });
    SC.itemIds.forEach(function (id) { if (data[id] === 'NA' || data[id] === undefined) data[id] = ''; });
    data.Lang = S.lang; data.CountryCode = String(d.Country || '').trim().toLowerCase().slice(0, 40);
    var jb = document.querySelector('.jebakan');
    api('surveiKirim', { k: kode, data: data, jebakan: jb ? jb.value : '', lama_detik: Math.round((Date.now() - S.mulai) / 1000) }).then(function (r) { selesai(r.ref); }).catch(function (e) {
      S.kirim = false;
      if (e.kode === 'TUTUP') { pesanTunggal(T('closedTitle'), T('closedBody')); return; }
      var m = e.kode === 'KEMBAR' ? T('errDuplicate') : e.kode === 'CEPAT' ? X('tooFast') : e.kode === 'SIBUK' ? X('busy') : (e.kode && e.message) ? e.message : T('errNetwork');
      S.galat = { umum: m }; S.step = JUMLAH - 1; gambar(); var x = document.querySelector('.galat.besar'); if (x) x.scrollIntoView({ block: 'center' });
    });
  }

  /* ---------- peristiwa ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-lang],[data-nav],[data-skor],[data-kirim]'); if (!t || !$app.contains(t)) return;
    if (t.dataset.lang) { atur(t.dataset.lang); simpanDraf(); gambar(); }
    else if (t.dataset.nav) pindah(Number(t.dataset.nav));
    else if (t.dataset.skor) {
      var n = t.dataset.n === 'NA' ? 'NA' : Number(t.dataset.n); S.d[t.dataset.skor] = S.d[t.dataset.skor] === n ? undefined : n; simpanDraf();
      var sel = t.parentNode.querySelectorAll('.sk'); Array.prototype.forEach.call(sel, function (b) { var on = String(S.d[t.dataset.skor]) === b.dataset.n; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    } else if (t.dataset.kirim) kirim();
  });
  document.addEventListener('input', function (e) { var t = e.target; if (t.dataset && t.dataset.k) { S.d[t.dataset.k] = t.value; simpanDraf(); } });
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t.dataset) return;
    if (t.dataset.k) { S.d[t.dataset.k] = t.value; simpanDraf(); }
    else if (t.dataset.bool) { S.d[t.dataset.bool] = t.checked; if (t.dataset.bool === 'ConsentFollowUp') simpanDraf(); }
    else if (t.dataset.multi) { var cur = (S.d[t.dataset.multi] || '').split(';').filter(Boolean), i = cur.indexOf(t.value); if (t.checked && i < 0) cur.push(t.value); if (!t.checked && i >= 0) cur.splice(i, 1); S.d[t.dataset.multi] = cur.join(';'); simpanDraf(); }
  });

  /* ---------- mulai ---------- */
  function langAwal(def) {
    var q = new URLSearchParams(location.search).get('lang'), pil = [q, lsGet('lapkerma_srv_lang'), def, (navigator.language || '').slice(0, 2)];
    for (var i = 0; i < pil.length; i++) if (pil[i] && SC.langs.some(function (l) { return l.code === pil[i]; })) return pil[i];
    return 'id';
  }
  if (!kode) { atur('id'); pesanTunggal(X('notFound'), X('notFoundBody')); return; }
  atur('id'); $app.innerHTML = '<div class="halaman"><main class="kartu tengah"><p>' + esc(T('loading')) + '</p></main></div>';
  api('surveiPublik', { k: kode }).then(function (info) {
    S.info = info; var draf = null; try { draf = JSON.parse(lsGet(KUNCI) || 'null'); } catch (e) {}
    atur(langAwal(info.bahasa));
    var m = info.mitra || {}; S.d = { Institution: m.nama || '', Country: m.negara || '', City: m.kota || '', InstType: m.jenis && /universit|perguruan|kampus|institut|politeknik|sekolah tinggi/i.test(m.jenis) ? 'university' : '' };
    if (draf && draf.d) { Object.keys(draf.d).forEach(function (k) { if (draf.d[k] !== '' && draf.d[k] !== undefined) S.d[k] = draf.d[k]; }); if (draf.lang) atur(draf.lang); S.step = draf.step || 0; }
    S.mulai = Date.now() - 20000 * (S.step || 0);
    document.title = info.judul + ' | ' + T('title');
    if (!info.buka) { pesanTunggal(T('closedTitle'), T('closedBody')); return; }
    gambar();
  }).catch(function (e) { if (e && e.kode === 'TAK_ADA') pesanTunggal(X('notFound'), X('notFoundBody')); else { atur('id'); pesanTunggal(T('errNetwork'), ''); } });
})();
