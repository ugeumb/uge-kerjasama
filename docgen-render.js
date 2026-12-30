/* Render blok dokumen (dari DocGen.susun) menjadi pratinjau HTML dan berkas DOCX.
   Format halaman A4, huruf Times New Roman 12 pt, margin 3/3/3/2,5 cm bergaya naskah perjanjian perguruan tinggi. */
const DocRender = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const romawi = n => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] || String(n + 1);
  const label = (st, i) => st === 'huruf' ? String.fromCharCode(97 + i % 26) + '.' : st === 'romawi' ? romawi(i) + '.' : (i + 1) + '.';

  /* ---------------- HTML ---------------- */
  function html(hasil, o) {
    o = o || {};
    const lg = o.logoUmb || 'logo.png';
    const out = [];
    hasil.blok.forEach(b => {
      if (b.t === 'kop') out.push(`<div class="dg-kop"><img src="${esc(lg)}" alt="">${b.logoMitra ? `<img src="${esc(b.logoMitra)}" alt="">` : ''}</div>`);
      else if (b.t === 'judul') out.push(`<div class="dg-judul"><b>${esc(b.a)}</b>${b.b ? `<br>${esc(b.b)}` : ''}${(b.c || []).map(x => `<br><b>${esc(x)}</b>`).join('')}${b.d ? `<br>${esc(b.d)}` : ''}${b.e ? `<br><b>${esc(b.e)}</b>` : ''}</div>`);
      else if (b.t === 'nomor') out.push(`<div class="dg-nomor">${b.lines.map(esc).join('<br>')}</div>`);
      else if (b.t === 'pasal') out.push(`<div class="dg-pasal"><b>${esc(b.no)}</b><br><b>${esc(b.judul.toUpperCase())}</b></div>`);
      else if (b.t === 'h') out.push(`<p class="dg-h"><b>${esc(b.text)}</b></p>`);
      else if (b.t === 'p') out.push(`<p${b.bold ? ' class="dg-b"' : ''}>${esc(b.text)}</p>`);
      else if (b.t === 'butir') out.push(`<ol class="dg-ol">${b.items.map((x, i) => `<li><span>${label(b.st, i)}</span><div>${esc(x)}</div></li>`).join('')}</ol>`);
      else if (b.t === 'tabelkv') out.push(`<table class="dg-kv">${b.rows.map(r => `<tr><td>${esc(r[0])}</td><td>:</td><td>${esc(r[1])}</td></tr>`).join('')}</table>`);
      else if (b.t === 'ttd') out.push(`<div class="dg-ttd">${b.tgl ? `<div class="dg-tgl">${esc(b.tgl)}</div>` : ''}<div class="dg-kol">${b.kolom.map(k => `<div><div>${esc(k.peran)}</div><div><b>${esc(k.instansi)}</b></div><div class="dg-sp">${k.meterai ? '<span class="dg-mat">Meterai</span>' : ''}</div><div><b><u>${esc(k.nama || '(                    )')}</u></b></div><div>${esc(k.jabatan || '')}</div></div>`).join('')}</div></div>`);
      else if (b.t === 'validasi') out.push(`<div class="dg-val"><div class="dg-val-j">${esc(b.judul)}</div><div class="dg-val-r">${b.items.map(x => `<div class="dg-val-k"><b>${esc(x.peran)}</b><span>${esc(x.nama)}</span><span>${esc(x.jabatan || '')}</span>${x.ket ? `<span style="font-style:italic">${esc(x.ket)}</span>` : ''}<span>${esc(x.waktu)}</span></div>`).join('')}<div class="dg-val-q">${b.qr ? `<img src="${esc(b.qr)}" alt="QR">` : ''}<span>${esc(b.kodeLabel)}: ${esc(b.kode)}</span></div></div><div class="dg-val-t">${esc(b.ket)}</div></div>`);
    });
    return `<div class="dg-kertas">${out.join('')}</div>`;
  }

  /* ---------------- DOCX ---------------- */
  function dataUrlKeBytes(u) { const b = atob(String(u).split(',')[1] || ''); const a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function jenisGambar(u) { return /^data:image\/png/.test(u) ? 'png' : /^data:image\/gif/.test(u) ? 'gif' : 'jpg'; }
  async function ambilBytes(src) {
    if (/^data:/.test(src)) return dataUrlKeBytes(src);
    const r = await fetch(src); return new Uint8Array(await r.arrayBuffer());
  }
  function ukuranGambar(bytes) {
    return new Promise(res => { const u = URL.createObjectURL(new Blob([bytes])); const im = new Image(); im.onload = () => { URL.revokeObjectURL(u); res({ w: im.naturalWidth, h: im.naturalHeight }); }; im.onerror = () => { URL.revokeObjectURL(u); res({ w: 1, h: 1 }); }; im.src = u; });
  }

  async function docx(hasil, o) {
    o = o || {};
    const D = window.docx, FONT = 'Times New Roman', SZ = 24;
    const { Document, Packer, Paragraph, TextRun, ImageRun, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle, TabStopType, Footer, PageNumber, VerticalAlign, TableLayoutType } = D;
    const run = (t, x) => new TextRun(Object.assign({ text: String(t == null ? '' : t), font: FONT, size: SZ }, x || {}));
    const par = (kids, x) => new Paragraph(Object.assign({ children: Array.isArray(kids) ? kids : [kids], spacing: { after: 120, line: 276 } }, x || {}));
    const tanpa = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, tanpaSemua = { top: tanpa, bottom: tanpa, left: tanpa, right: tanpa };
    const kids = [];
    const gambar = async (src, tinggi) => {
      try { const by = await ambilBytes(src), uk = await ukuranGambar(by), w = Math.round(tinggi * uk.w / uk.h); return new ImageRun({ data: by, transformation: { width: w, height: tinggi }, type: jenisGambar(src) }); } catch (e) { return null; }
    };
    for (const b of hasil.blok) {
      if (b.t === 'kop') {
        const a = await gambar(o.logoUmb || 'logo.png', 70), c = b.logoMitra ? await gambar(b.logoMitra, 70) : null;
        const sel = (im, al) => new TableCell({ borders: tanpaSemua, width: { size: 4394, type: WidthType.DXA }, children: [new Paragraph({ alignment: al, children: im ? [im] : [] })] });
        kids.push(new Table({ width: { size: 8788, type: WidthType.DXA }, columnWidths: [4394, 4394], layout: TableLayoutType.FIXED, borders: { top: tanpa, bottom: tanpa, left: tanpa, right: tanpa, insideHorizontal: tanpa, insideVertical: tanpa }, rows: [new TableRow({ children: [sel(a, AlignmentType.LEFT), sel(c, AlignmentType.RIGHT)] })] }));
        kids.push(par([], { spacing: { after: 120 } }));
      } else if (b.t === 'judul') {
        const c = AlignmentType.CENTER, ps = [par(run(b.a, { bold: true, size: 28 }), { alignment: c, spacing: { after: 60 } })];
        if (b.b) ps.push(par(run(b.b), { alignment: c, spacing: { after: 60 } }));
        (b.c || []).forEach(x => ps.push(par(run(x, { bold: true }), { alignment: c, spacing: { after: 60 } })));
        if (b.d) ps.push(par(run(b.d), { alignment: c, spacing: { after: 60 } }));
        if (b.e) ps.push(par(run(b.e, { bold: true }), { alignment: c, spacing: { after: 60 } }));
        kids.push(...ps);
      } else if (b.t === 'nomor') {
        b.lines.forEach((x, i) => kids.push(par(run(x), { alignment: AlignmentType.CENTER, spacing: { after: i === b.lines.length - 1 ? 240 : 40 } })));
      } else if (b.t === 'pasal') {
        kids.push(par(run(b.no, { bold: true }), { alignment: AlignmentType.CENTER, spacing: { before: 200, after: 0 }, keepNext: true }));
        kids.push(par(run(b.judul.toUpperCase(), { bold: true }), { alignment: AlignmentType.CENTER, spacing: { after: 120 }, keepNext: true }));
      } else if (b.t === 'h') {
        kids.push(par(run(b.text, { bold: true }), { spacing: { before: 160, after: 80 }, keepNext: true }));
      } else if (b.t === 'p') {
        kids.push(par(run(b.text, { bold: !!b.bold }), { alignment: b.bold ? AlignmentType.LEFT : AlignmentType.JUSTIFIED, keepNext: !!b.bold }));
      } else if (b.t === 'butir') {
        b.items.forEach((x, i) => kids.push(new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 80, line: 276 }, indent: { left: 567, hanging: 567 }, tabStops: [{ type: TabStopType.LEFT, position: 567 }], children: [run(label(b.st, i) + '\t' + x)] })));
      } else if (b.t === 'tabelkv') {
        const cw = [2600, 300, 5888];
        kids.push(new Table({ width: { size: 8788, type: WidthType.DXA }, columnWidths: cw, layout: TableLayoutType.FIXED, borders: { top: tanpa, bottom: tanpa, left: tanpa, right: tanpa, insideHorizontal: tanpa, insideVertical: tanpa },
          rows: b.rows.map(r => new TableRow({ cantSplit: true, children: [r[0], ':', r[1]].map((v, i) => new TableCell({ borders: tanpaSemua, width: { size: cw[i], type: WidthType.DXA }, children: [new Paragraph({ spacing: { after: 60 }, children: [run(v)] })] })) })) }));
        kids.push(par([], { spacing: { after: 80 } }));
      } else if (b.t === 'ttd') {
        if (b.tgl) kids.push(par(run(b.tgl), { alignment: AlignmentType.RIGHT, spacing: { before: 240, after: 120 }, keepNext: true }));
        else kids.push(par([], { spacing: { before: 240, after: 0 }, keepNext: true }));
        const n = b.kolom.length, lebar = n === 1 ? [8788] : [4394, 4394], al = n === 1 ? AlignmentType.RIGHT : AlignmentType.CENTER;
        const baris = (isi, tinggi) => new TableRow({ cantSplit: true, height: tinggi ? { value: tinggi, rule: D.HeightRule.ATLEAST } : undefined, children: b.kolom.map((k, i) => new TableCell({ borders: tanpaSemua, width: { size: lebar[i], type: WidthType.DXA }, verticalAlign: VerticalAlign.TOP, children: isi(k) })) });
        const L = (t, x) => new Paragraph({ alignment: al, spacing: { after: 40 }, keepNext: true, children: [run(t, x)] });
        kids.push(new Table({ width: { size: 8788, type: WidthType.DXA }, columnWidths: lebar, layout: TableLayoutType.FIXED, borders: { top: tanpa, bottom: tanpa, left: tanpa, right: tanpa, insideHorizontal: tanpa, insideVertical: tanpa }, rows: [
          baris(k => [L(k.peran)]), baris(k => [L(k.instansi, { bold: true })]),
          baris(k => [new Paragraph({ alignment: al, spacing: { before: 200 }, children: [run(k.meterai ? 'Meterai' : ' ', { size: 18, color: '888888' })] })], 1500),
          baris(k => [L(k.nama || '(                                        )', { bold: true, underline: {} }), ...(k.jabatan ? [new Paragraph({ alignment: al, children: [run(k.jabatan)] })] : [])])] }));
      } else if (b.t === 'validasi') {
        const gar = { style: BorderStyle.SINGLE, size: 4, color: '888888' }, kotak = { top: gar, bottom: gar, left: gar, right: gar };
        const n = b.items.length, qw = 1700, kw = Math.floor((8788 - qw) / Math.max(1, n)), lebar = b.items.map(() => kw).concat([8788 - kw * n]);
        const kecil = (t, x) => new Paragraph({ spacing: { after: 20 }, children: [run(t, Object.assign({ size: 17 }, x || {}))] });
        const sel = b.items.map((x, i) => new TableCell({ borders: kotak, width: { size: lebar[i], type: WidthType.DXA }, margins: { top: 60, bottom: 60, left: 100, right: 100 }, children: [kecil(x.peran, { bold: true }), kecil(x.nama), ...(x.jabatan ? [kecil(x.jabatan)] : []), ...(x.ket ? [kecil(x.ket, { italics: true })] : []), kecil(x.waktu, { color: '666666' })] }));
        let qrIsi = [kecil(b.kodeLabel + ': ' + b.kode, { bold: true })];
        if (b.qr) { const im = await gambar(b.qr, 70); if (im) qrIsi = [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 20 }, children: [im] }), new Paragraph({ alignment: AlignmentType.CENTER, children: [run(b.kode, { size: 15 })] })]; }
        sel.push(new TableCell({ borders: kotak, width: { size: lebar[n], type: WidthType.DXA }, margins: { top: 60, bottom: 60, left: 60, right: 60 }, verticalAlign: VerticalAlign.CENTER, children: qrIsi }));
        kids.push(par([], { spacing: { before: 200, after: 0 }, keepNext: true }));
        kids.push(new Paragraph({ spacing: { after: 40 }, keepNext: true, children: [run(b.judul, { size: 17, bold: true })] }));
        kids.push(new Table({ width: { size: 8788, type: WidthType.DXA }, columnWidths: lebar, layout: TableLayoutType.FIXED, rows: [new TableRow({ cantSplit: true, children: sel })] }));
        kids.push(new Paragraph({ spacing: { before: 40 }, children: [run(b.ket + (b.url ? ' ' + b.url : ''), { size: 15, color: '666666' })] }));
      }
    }
    const dok = new Document({
      creator: 'LAPKERMA UMB', title: o.judul || 'Dokumen kerja sama',
      styles: { default: { document: { run: { font: FONT, size: SZ } } } },
      sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1701, bottom: 1417, left: 1701, right: 1417 } } },
        footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 20 })] })] }) },
        children: kids }]
    });
    return Packer.toBlob(dok);
  }
  return { html, docx };
})();
if (typeof module !== 'undefined') module.exports = DocRender;
