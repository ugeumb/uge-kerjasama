/* Penyusun laporan survei (DOCX) dan unduhan CSV. Bergantung pada: docx (vendor), SCHEMA, Stats, Narrative. */
(function () {
  var SC = window.SCHEMA, St = window.Stats, Nr = window.Narrative;
  var NAVY = '0D2340', HIJAU = '074A28', EMAS = 'B58A2E';

  function nf(v, d, lang) { return Nr.nf ? Nr.nf(v, d, lang) : (v === null || v === undefined || !isFinite(v) ? '–' : Number(v).toLocaleString(lang === 'en' ? 'en-US' : 'id-ID', { minimumFractionDigits: d, maximumFractionDigits: d })); }
  function pv(p, lang) { return Nr.pv ? Nr.pv(p, lang) : (p === null || p === undefined ? '–' : p < 0.001 ? '< 0,001' : nf(p, 3, lang)); }

  /* ---------- analisis ---------- */
  function analisis(baris, survei, lang, target) {
    var data = St.normalize(baris);
    var st = St.analyze(data, { lang: lang, targetIndex: target || 80 });
    return { data: data, st: st, narasi: Nr.build(st, lang) };
  }

  /* ---------- grafik ke PNG ---------- */
  function kanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.textBaseline = 'middle'; return { c: c, x: x, w: w, h: h }; }
  var FONT = 'Arial, Helvetica, sans-serif';
  function png(k) { return new Promise(function (res) { k.c.toBlob(function (b) { b.arrayBuffer().then(function (a) { res(new Uint8Array(a)); }); }, 'image/png'); }); }
  function potong(x, t, maks) { if (x.measureText(t).width <= maks) return t; while (t.length > 3 && x.measureText(t + '…').width > maks) t = t.slice(0, -1); return t + '…'; }

  function gBatang(labels, nilai, target, judulSumbu, warnaFn) {   // batang horizontal 0-100 dengan garis target
    var n = labels.length, bar = 34, top = 20, kiri = 330, k = kanvas(1100, top + n * (bar + 14) + 50), x = k.x, lebar = k.w - kiri - 70;
    x.font = '22px ' + FONT;
    for (var i = 0; i < n; i++) {
      var y = top + i * (bar + 14), v = nilai[i] === null ? 0 : nilai[i];
      x.fillStyle = '#243044'; x.textAlign = 'right'; x.fillText(potong(x, labels[i], kiri - 16), kiri - 12, y + bar / 2);
      x.fillStyle = '#EEF1F4'; x.fillRect(kiri, y, lebar, bar);
      x.fillStyle = warnaFn ? warnaFn(v) : (target && v < target ? '#C97B1A' : '#1D7A55'); x.fillRect(kiri, y, lebar * v / 100, bar);
      x.fillStyle = '#18212F'; x.textAlign = 'left'; x.fillText(nilai[i] === null ? '–' : nf(v, 1, 'id') + '%', kiri + lebar * v / 100 + 8, y + bar / 2);
    }
    var yAkhir = top + n * (bar + 14);
    if (target) { var tx = kiri + lebar * target / 100; x.strokeStyle = '#B0352D'; x.lineWidth = 3; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(tx, top - 8); x.lineTo(tx, yAkhir); x.stroke(); x.setLineDash([]); x.fillStyle = '#B0352D'; x.textAlign = 'center'; x.font = '20px ' + FONT; x.fillText(judulSumbu || ('Target ' + target + '%'), tx, yAkhir + 18); }
    return png(k);
  }
  function gKolom(labels, nilai, warna, satuan) {   // kolom vertikal
    var n = labels.length, k = kanvas(1100, 520), x = k.x, kiri = 70, bawah = 90, atas = 40, lebar = k.w - kiri - 30, tinggi = k.h - atas - bawah, maks = Math.max.apply(null, nilai.concat([1]));
    x.font = '20px ' + FONT; x.strokeStyle = '#E3E7EC'; x.lineWidth = 1;
    for (var g = 0; g <= 4; g++) { var gy = atas + tinggi - tinggi * g / 4; x.beginPath(); x.moveTo(kiri, gy); x.lineTo(k.w - 30, gy); x.stroke(); x.fillStyle = '#667388'; x.textAlign = 'right'; x.fillText(nf(maks * g / 4, satuan === '%' ? 0 : 0, 'id') + (satuan || ''), kiri - 8, gy); }
    var lb = lebar / n;
    for (var i = 0; i < n; i++) {
      var h = tinggi * nilai[i] / maks, bx = kiri + i * lb + lb * 0.18;
      x.fillStyle = Array.isArray(warna) ? warna[i] : warna; x.fillRect(bx, atas + tinggi - h, lb * 0.64, h);
      x.fillStyle = '#18212F'; x.textAlign = 'center'; x.fillText(nf(nilai[i], 1, 'id') + (satuan || ''), bx + lb * 0.32, atas + tinggi - h - 14);
      x.fillStyle = '#243044'; x.fillText(potong(x, labels[i], lb - 8), bx + lb * 0.32, atas + tinggi + 28);
    }
    return png(k);
  }
  function gNps(p, d, pr, lbl) {   // satu batang bertumpuk
    var k = kanvas(1100, 170), x = k.x, kiri = 30, lebar = k.w - 60, seg = [[d, '#B0352D', lbl[0]], [p, '#C9A227', lbl[1]], [pr, '#1D7A55', lbl[2]]], cur = kiri;
    x.font = 'bold 22px ' + FONT;
    seg.forEach(function (s) { var w = lebar * s[0] / 100; x.fillStyle = s[1]; x.fillRect(cur, 30, w, 60); if (w > 70) { x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(nf(s[0], 0, 'id') + '%', cur + w / 2, 60); } cur += w; });
    x.font = '20px ' + FONT; var lx = kiri; seg.forEach(function (s) { x.fillStyle = s[1]; x.fillRect(lx, 115, 22, 22); x.fillStyle = '#243044'; x.textAlign = 'left'; x.fillText(s[2] + ' (' + nf(s[0], 1, 'id') + '%)', lx + 30, 127); lx += 340; });
    return png(k);
  }
  function gGaris(labels, nilai, target) {
    var n = labels.length, k = kanvas(1100, 460), x = k.x, kiri = 80, atas = 30, bawah = 70, lebar = k.w - kiri - 40, tinggi = k.h - atas - bawah, min = 0, maks = 100;
    x.font = '20px ' + FONT; x.strokeStyle = '#E3E7EC';
    for (var g = 0; g <= 4; g++) { var gy = atas + tinggi - tinggi * g / 4; x.beginPath(); x.moveTo(kiri, gy); x.lineTo(k.w - 40, gy); x.stroke(); x.fillStyle = '#667388'; x.textAlign = 'right'; x.fillText(String(g * 25), kiri - 8, gy); }
    if (target) { var ty = atas + tinggi - tinggi * target / 100; x.strokeStyle = '#B0352D'; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(kiri, ty); x.lineTo(k.w - 40, ty); x.stroke(); x.setLineDash([]); }
    x.strokeStyle = '#0B6B3A'; x.lineWidth = 4; x.beginPath();
    var pt = nilai.map(function (v, i) { return [kiri + (n === 1 ? lebar / 2 : lebar * i / (n - 1)), atas + tinggi - tinggi * (v || 0) / 100]; });
    pt.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke();
    pt.forEach(function (p, i) { x.fillStyle = '#0B6B3A'; x.beginPath(); x.arc(p[0], p[1], 7, 0, 7); x.fill(); x.fillStyle = '#18212F'; x.textAlign = 'center'; x.fillText(nf(nilai[i], 1, 'id'), p[0], p[1] - 20); x.fillStyle = '#243044'; x.fillText(labels[i], p[0], atas + tinggi + 30); });
    return png(k);
  }

  /* ---------- DOCX ---------- */
  function buatDocx(ctx) {
    var D = window.docx, lang = ctx.lang, id = lang === 'id', R = Nr.RS[lang], st = ctx.st, nar = ctx.narasi, sv = ctx.survei || {}, data = ctx.data;
    var P = D.Paragraph, TR = D.TextRun, TB = D.Table, TRow = D.TableRow, TC = D.TableCell, WT = D.WidthType, AL = D.AlignmentType;
    var tanggal = new Date().toLocaleDateString(id ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    var txt = function (t, o) { return new TR(Object.assign({ text: String(t == null ? '' : t), font: 'Calibri', size: 22 }, o || {})); };
    var para = function (t, o) { o = o || {}; return new P({ alignment: o.align || AL.JUSTIFIED, spacing: { after: o.after === undefined ? 120 : o.after, line: 300 }, children: [txt(t, o.run)], bullet: o.bullet ? { level: 0 } : undefined, keepNext: o.keepNext }); };
    var h1 = function (t) { return new P({ heading: D.HeadingLevel.HEADING_1, spacing: { before: 320, after: 140 }, keepNext: true, children: [txt(t, { bold: true, size: 28, color: NAVY })], border: { bottom: { style: D.BorderStyle.SINGLE, size: 6, color: EMAS, space: 3 } } }); };
    var h2 = function (t) { return new P({ heading: D.HeadingLevel.HEADING_2, spacing: { before: 200, after: 100 }, keepNext: true, children: [txt(t, { bold: true, size: 24, color: HIJAU })] }); };
    var cap = function (t) { return new P({ alignment: AL.CENTER, spacing: { before: 60, after: 200 }, children: [txt(t, { italics: true, size: 19, color: '566074' })] }); };
    var gambar = function (bytes, w, h) { return new P({ alignment: AL.CENTER, spacing: { before: 80 }, keepNext: true, children: [new D.ImageRun({ data: bytes, transformation: { width: w, height: h } })] }); };
    function tabel(head, rows, lebar, opt) {
      opt = opt || {}; var TOT = 9300, cw = head.map(function (_, i) { return Math.round(TOT * (lebar ? lebar[i] : 100 / head.length) / 100); });
      var sisi = { style: D.BorderStyle.SINGLE, size: 4, color: 'C9D1DB' }, bd = { top: sisi, bottom: sisi, left: sisi, right: sisi };
      var sel = function (t, i, kepala, baris) {
        return new TC({ borders: bd, width: { size: Math.round(TOT * (lebar ? lebar[i] : 100 / head.length) / 100), type: WT.DXA }, margins: { top: 50, bottom: 50, left: 80, right: 80 },
          shading: kepala ? { type: D.ShadingType.CLEAR, fill: NAVY, color: 'auto' } : (baris % 2 ? { type: D.ShadingType.CLEAR, fill: 'F4F6F9', color: 'auto' } : undefined),
          children: [new P({ alignment: i > 0 && opt.angka !== false && !kepala && /^[-–\d.,%<> ±()]+$/.test(String(t)) ? AL.RIGHT : AL.LEFT, children: [txt(t, { size: 19, bold: kepala, color: kepala ? 'FFFFFF' : '18212F' })] })] });
      };
      return new TB({ width: { size: TOT, type: WT.DXA }, columnWidths: cw, layout: D.TableLayoutType.FIXED, rows: [new TRow({ tableHeader: true, cantSplit: true, children: head.map(function (t, i) { return sel(t, i, true); }) })].concat(rows.map(function (r, bi) { return new TRow({ cantSplit: true, children: r.map(function (t, i) { return sel(t, i, false, bi); }) }); })) });
    }
    var sp = function () { return new P({ spacing: { after: 120 }, children: [] }); };
    var kids = [];
    var C = R.cols, cat = function (m) { return m === null ? '–' : m >= 4.21 ? R.cat.veryHigh : m >= 3.41 ? R.cat.high : m >= 2.61 ? R.cat.medium : m >= 1.81 ? R.cat.low : R.cat.veryLow; };
    var nama = function (o) { return o && (o[lang] || o.en || o.id) || ''; };

    var tasks = [];
    var logo = ctx.logo;
    // ---------- sampul ----------
    var sampul = [];
    if (logo) sampul.push(new P({ alignment: AL.CENTER, spacing: { before: 600, after: 240 }, children: [new D.ImageRun({ data: logo, transformation: { width: 110, height: 110 } })] }));
    sampul.push(new P({ alignment: AL.CENTER, spacing: { after: 60 }, children: [txt(R.org.toUpperCase(), { bold: true, size: 30, color: NAVY })] }));
    sampul.push(new P({ alignment: AL.CENTER, spacing: { after: 700 }, children: [txt('UMB Global Engagement', { size: 24, color: EMAS, bold: true })] }));
    sampul.push(new P({ alignment: AL.CENTER, spacing: { after: 160 }, children: [txt(R.reportTitle, { bold: true, size: 44, color: HIJAU })] }));
    if (sv.judul) sampul.push(new P({ alignment: AL.CENTER, spacing: { after: 100 }, children: [txt(sv.judul, { bold: true, size: 30, color: NAVY })] }));
    if (sv.unit_nama) sampul.push(new P({ alignment: AL.CENTER, spacing: { after: 60 }, children: [txt(sv.unit_nama, { size: 26 })] }));
    if (sv.mitra_nama) sampul.push(new P({ alignment: AL.CENTER, spacing: { after: 60 }, children: [txt((id ? 'Mitra: ' : 'Partner: ') + sv.mitra_nama, { size: 24, color: '566074' })] }));
    sampul.push(new P({ alignment: AL.CENTER, spacing: { before: 900, after: 40 }, children: [txt(R.printed + ': ' + tanggal, { size: 22, color: '566074' })] }));
    sampul.push(new P({ alignment: AL.CENTER, children: [txt(R.by, { size: 22, color: '566074' })] }));
    sampul.push(new P({ children: [new D.PageBreak()] }));
    kids = kids.concat(sampul);

    if (!st.n) { kids.push(h1(R.s1), para(R.noData)); return Promise.resolve(selesaikan()); }

    // ---------- 1 ringkasan ----------
    var met = st.composite.index !== null && st.composite.index >= st.target;
    kids.push(h1(R.s1));
    kids.push(tabel([id ? 'Indikator' : 'Indicator', id ? 'Nilai' : 'Value'], [
      [R.respondents, String(st.n)], [R.institutions, String(st.institutions)], [R.countries, String(st.countries)], [R.unitsInvolved, String(st.units)],
      [R.composite, nf(st.composite.mean, 2, lang) + ' (' + cat(st.composite.mean) + ')'], [R.index + ' (' + R.target + ' ≥ ' + st.target + '%)', nf(st.composite.index, 1, lang) + '% — ' + (met ? R.met : R.notMet)],
      [R.overallSat, nf(st.overall.mean, 2, lang)], [R.top2, nf(st.overall.top2, 1, lang) + '%'], [R.cont, nf(st.cont.mean, 2, lang)], [R.nps, nf(st.nps.nps, 0, lang)]], [62, 38]));
    kids.push(cap(R.kpiNote + ': ' + (st.composite.ci ? nf(st.composite.ci[0], 2, lang) + ' – ' + nf(st.composite.ci[1], 2, lang) : '–')));
    nar.paragraphs.forEach(function (t) { kids.push(para(t)); });
    if (nar.caveats.length) nar.caveats.forEach(function (t) { kids.push(para(t, { run: { italics: true, color: '8A5A00' } })); });

    // ---------- 2 metodologi ----------
    kids.push(h1(R.s2));
    ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'].forEach(function (k) { kids.push(para(R.m[k].replace('{T}', st.target))); });
    if (sv.judul) kids.push(para((id ? 'Cakupan data: survei “' : 'Data scope: survey “') + sv.judul + '”' + (sv.unit_nama ? ' — ' + sv.unit_nama : '') + (sv.mitra_nama ? ' — ' + sv.mitra_nama : '') + '.'));

    // ---------- 3 profil ----------
    kids.push(h1(R.s3));
    var prof = [['country', 'country'], ['instType', 'instType'], ['activity', 'activity'], ['duration', 'duration'], ['docStatus', 'docStatus']];
    prof.forEach(function (pk) {
      var seg = (st.segments[pk[0]] || []).slice().sort(function (a, b) { return b.n - a.n; }).slice(0, 12); if (!seg.length) return;
      var tot = data.length;
      kids.push(h2(R.profile[pk[1]] || pk[0]));
      kids.push(tabel([C.group, C.count, C.share], seg.map(function (g) { return [g.label, String(g.n), nf(g.n / tot * 100, 1, lang)]; }), [60, 20, 20]));
      kids.push(sp());
    });

    // ---------- 4 hasil ----------
    kids.push(h1(R.s4));
    kids.push(h2(R.t42));
    kids.push(tabel([C.dim, C.n, C.mean, C.sd, C.idx, C.top2, C.status], st.dims.map(function (d) { return [nama(d.name), String(d.nResp), nf(d.mean, 2, lang), nf(d.sd, 2, lang), nf(d.index, 1, lang), nf(d.top2, 1, lang), d.belowTarget ? R.below : cat(d.mean)]; }), [32, 7, 11, 9, 11, 11, 19]));
    kids.push(sp());
    var G = [];
    G.push(gBatang(st.dims.map(function (d) { return nama(d.name); }), st.dims.map(function (d) { return d.index; }), st.target, (id ? 'Target ' : 'Target ') + st.target + '%'));
    var d1 = st.overall.dist || [0, 0, 0, 0, 0], s1 = d1.reduce(function (a, b) { return a + b; }, 0) || 1;
    G.push(gKolom((SC.scales.sat[lang] || SC.scales.sat.en).map(function (l, i) { return (i + 1) + ' ' + l; }), d1.map(function (v) { return v / s1 * 100; }), ['#B0352D', '#D9822B', '#C9A227', '#5CA37A', '#1D7A55'], '%'));
    G.push(gNps(st.nps.passives, st.nps.detractors, st.nps.promoters, id ? ['Detractor 0–6', 'Pasif 7–8', 'Promoter 9–10'] : ['Detractors 0–6', 'Passives 7–8', 'Promoters 9–10']));
    var tren = st.trend.filter(function (t) { return t.index !== null; });
    if (tren.length >= 2) G.push(gGaris(tren.map(function (t) { return t.month; }), tren.map(function (t) { return t.index; }), st.target));
    return Promise.all(G).then(function (img) {
      kids.push(gambar(img[0], 600, Math.round(600 * (34 + 14) * st.dims.length / 1100 + 60)), cap(R.f42));
      kids.push(gambar(img[1], 560, 265), cap(R.f41));
      kids.push(gambar(img[2], 600, 93), cap(R.f44));
      if (img[3]) { kids.push(gambar(img[3], 560, 234), cap(R.f45)); }
      kids.push(h2(R.t43));
      var butir = []; st.dims.forEach(function (d) { d.items.forEach(function (it) { butir.push([it.id, nama(it.t), String(it.n), nf(it.mean, 2, lang), nf(it.sd, 2, lang), nf(it.index, 1, lang), nf(it.top2, 1, lang)]); }); });
      kids.push(tabel(['ID', C.item, C.n, C.mean, C.sd, C.idx, C.top2], butir, [7, 47, 6, 10, 8, 11, 11]));
      kids.push(sp(), h2(R.lowestItems));
      kids.push(tabel([C.item, C.mean, C.idx], st.lowestItems.map(function (it) { return [it.id + ' · ' + nama(it.t), nf(it.mean, 2, lang), nf(it.index, 1, lang)]; }), [70, 15, 15]));
      kids.push(sp(), h2(R.highestItems));
      kids.push(tabel([C.item, C.mean, C.idx], st.highestItems.map(function (it) { return [it.id + ' · ' + nama(it.t), nf(it.mean, 2, lang), nf(it.index, 1, lang)]; }), [70, 15, 15]));

      // ---------- 5 lanjutan ----------
      kids.push(h1(R.s5));
      kids.push(h2(R.t44));
      var rel = st.reliability, relTeks = rel && rel.alpha !== null && rel.alpha !== undefined ? R.reliab.replace('{a}', nf(rel.alpha, 2, lang)).replace('{n}', rel.n).replace('{i}', rel.alpha >= 0.7 ? R.relOk : R.relLow) : R.relNA;
      kids.push(para(relTeks));
      kids.push(tabel([C.dim, 'α', 'n'], st.dims.map(function (d) { return [nama(d.name), d.alpha === null || d.alpha === undefined ? '–' : nf(d.alpha, 2, lang), String(d.alphaN || 0)]; }), [64, 18, 18]));
      kids.push(sp(), h2(R.t51));
      kids.push(tabel([C.dim, C.r, C.p, C.strength], st.drivers.map(function (d) { return [nama(d.name), nf(d.r, 2, lang), pv(d.p, lang), d.strength ? (R.st[d.strength] || d.strength) : '–']; }), [46, 14, 16, 24]));
      [['unit', id ? 'Unit UMB' : 'UMB unit'], ['unitCategory', null], ['country', null], ['instType', null]].forEach(function (sg) {
        var seg = (st.segments[sg[0]] || []); if (seg.length < 2) return;
        kids.push(sp(), h2(R.t52 + ': ' + (sg[1] || R.profile[sg[0]] || sg[0])));
        kids.push(tabel([C.group, C.n, C.comp, C.idx, C.ov, C.nps], seg.slice().sort(function (a, b) { return b.n - a.n; }).slice(0, 15).map(function (g) { return [g.label, String(g.n), nf(g.composite, 2, lang), nf(g.index, 1, lang), nf(g.overall, 2, lang), g.nps === null || g.nps === undefined ? '–' : nf(g.nps, 0, lang)]; }), [38, 8, 14, 14, 14, 12]));
      });
      var an = Object.keys(st.anova || {}); if (an.length) {
        kids.push(sp(), h2(R.t53));
        kids.push(tabel([C.group, 'F', 'df', C.p, 'η²', ''], an.map(function (k) { var a = st.anova[k]; return [R.profile[k] || k, nf(a.F, 2, lang), (a.df1 !== undefined ? a.df1 + ', ' + a.df2 : '–'), pv(a.p, lang), nf(a.eta2 !== undefined ? a.eta2 : a.eta, 3, lang), a.p !== null && a.p < 0.05 ? R.sigYes : R.sigNo]; }), [26, 10, 12, 12, 10, 30]));
      }

      // ---------- 6 masukan terbuka ----------
      kids.push(h1(R.s6));
      kids.push(para(R.comments + ': ' + R.cStrength + ' ' + st.comments.strength + ', ' + R.cImprove + ' ' + st.comments.improve + ', ' + R.cSuggest + ' ' + st.comments.suggest + '.'));
      [['openStrength', R.cStrength], ['openImprove', R.cImprove], ['openSuggest', R.cSuggest]].forEach(function (c) {
        var daftar = data.map(function (r) { return String(r[c[0]] || '').trim(); }).filter(Boolean).slice(0, 60);
        if (!daftar.length) return;
        kids.push(h2(c[1] + ' (' + daftar.length + (data.filter(function (r) { return String(r[c[0]] || '').trim(); }).length > 60 ? '+' : '') + ')'));
        daftar.forEach(function (t) { kids.push(para(t.length > 600 ? t.slice(0, 600) + '…' : t, { bullet: true, after: 60, align: AL.LEFT })); });
      });
      kids.push(para(id ? 'Masukan ditampilkan apa adanya tanpa identitas responden.' : 'Comments are shown verbatim without respondent identities.', { run: { italics: true, size: 19, color: '566074' } }));

      // ---------- 7 kesimpulan ----------
      kids.push(h1(R.s7));
      kids.push(h2(R.strengthsT)); (nar.strengths.length ? nar.strengths : [id ? 'Tidak ada dimensi yang menonjol pada data ini.' : 'No dimension stands out in this data.']).forEach(function (t) { kids.push(para(t, { bullet: true, after: 60, align: AL.LEFT })); });
      kids.push(h2(R.weakT)); (nar.concerns.length ? nar.concerns : [id ? 'Seluruh dimensi memenuhi target mutu.' : 'All dimensions meet the quality target.']).forEach(function (t) { kids.push(para(t, { bullet: true, after: 60, align: AL.LEFT })); });
      kids.push(h2(R.recs));
      var due = { high: id ? '≤ 3 bulan' : '≤ 3 months', medium: id ? '≤ 6 bulan' : '≤ 6 months', low: id ? '≤ 12 bulan' : '≤ 12 months' };
      var pic = sv.unit_nama || 'UMB Global Engagement';
      kids.push(tabel(['#', R.ap.action, R.ap.pic, R.ap.due, R.prio.high.slice(0, 0) + (id ? 'Prioritas' : 'Priority')], nar.recommendations.map(function (r, i) { return [String(i + 1), (r.name ? r.name + ': ' : '') + r.text, pic, due[r.priority] || due.medium, R.prio[r.priority] || ''];}), [5, 55, 18, 11, 11], { angka: false }));
      kids.push(sp(), new P({ keepNext: true, spacing: { before: 400, after: 120 }, children: [txt((id ? 'Bengkulu, ' : 'Bengkulu, ') + tanggal, { size: 22 })] }));
      kids.push(new TB({ width: { size: 100, type: WT.PERCENTAGE }, borders: D.TableBorders ? D.TableBorders.NONE : undefined, rows: [new TRow({ cantSplit: true, children: [
        [R.sign[0], (ctx.penyusun || R.signRole[0])], [R.sign[1], R.signRole[1] + ' — ' + (ctx.kepala || 'Andi Azhar, Ph.D')]].map(function (s) {
        return new TC({ borders: { top: { style: D.BorderStyle.NONE }, bottom: { style: D.BorderStyle.NONE }, left: { style: D.BorderStyle.NONE }, right: { style: D.BorderStyle.NONE } }, width: { size: 50, type: WT.PERCENTAGE },
          children: [new P({ alignment: AL.CENTER, children: [txt(s[0], { size: 21 })] }), new P({ alignment: AL.CENTER, spacing: { before: 900 }, children: [txt(s[1], { bold: true, size: 21 })] })] }); }) })] }));
      return selesaikan();
    });

    function selesaikan() {
      var footer = new D.Footer({ children: [new P({ alignment: AL.CENTER, children: [txt(R.org + ' · UMB Global Engagement · ', { size: 17, color: '7A8599' }), new TR({ children: [D.PageNumber.CURRENT], size: 17, font: 'Calibri', color: '7A8599' })] })] });
      var doc = new D.Document({ creator: 'UMB Global Engagement', title: R.reportTitle + (sv.judul ? ' - ' + sv.judul : ''),
        styles: { default: { document: { run: { font: 'Calibri', size: 22 } } } },
        sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1200, left: 1300, right: 1300 } } }, footers: { default: footer }, children: kids }] });
      return D.Packer.toBlob(doc);
    }
  }

  /* ---------- CSV ---------- */
  function csv(baris) {
    var kol = Object.keys(baris[0] || { ResponseID: '' }).filter(function (k) { return k !== 'survei_id' || true; });
    var e = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[",\n\r;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return '﻿' + [kol.join(',')].concat(baris.map(function (r) { return kol.map(function (k) { return e(r[k]); }).join(','); })).join('\r\n');
  }

  window.LaporanSurvei = { analisis: analisis, buatDocx: buatDocx, csv: csv, nf: nf };
})();
