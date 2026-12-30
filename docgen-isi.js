/* Isi dokumen kerja sama akademik (Tridharma): MoU, MoA, IA, Berita Acara Kegiatan, Laporan Implementasi. Dua bahasa: id dan en.
   Keluaran: daftar "blok" yang dirender menjadi pratinjau HTML dan DOCX (docgen-render.js).
   Susunan pasal mengacu pada pola nota kesepahaman dan perjanjian kerja sama perguruan tinggi (UGM, Undiksha, Unair). Teks standar dapat diubah pengguna. */
const DocGen = (() => {
  const HARI = { id: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
  const BULAN = { id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };

  const SATUAN = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
  function terbilangId(n) {
    n = Math.floor(n);
    if (n < 12) return SATUAN[n] || 'nol';
    if (n < 20) return terbilangId(n - 10) + ' belas';
    if (n < 100) return terbilangId(Math.floor(n / 10)) + ' puluh' + (n % 10 ? ' ' + terbilangId(n % 10) : '');
    if (n < 200) return 'seratus' + (n % 100 ? ' ' + terbilangId(n % 100) : '');
    if (n < 1000) return terbilangId(Math.floor(n / 100)) + ' ratus' + (n % 100 ? ' ' + terbilangId(n % 100) : '');
    if (n < 2000) return 'seribu' + (n % 1000 ? ' ' + terbilangId(n % 1000) : '');
    if (n < 1000000) return terbilangId(Math.floor(n / 1000)) + ' ribu' + (n % 1000 ? ' ' + terbilangId(n % 1000) : '');
    return String(n);
  }
  const E1 = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const E10 = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function terbilangEn(n) {
    n = Math.floor(n);
    if (n < 20) return E1[n] || 'zero';
    if (n < 100) return E10[Math.floor(n / 10)] + (n % 10 ? '-' + E1[n % 10] : '');
    if (n < 1000) return E1[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + terbilangEn(n % 100) : '');
    return terbilangEn(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + terbilangEn(n % 1000) : '');
  }
  const ORD = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
  function ordinalEn(n) { const w = terbilangEn(n).split(/([ -])/), l = w.pop(); const o = ORD[l] || (l.endsWith('y') ? l.slice(0, -1) + 'ieth' : l + 'th'); return w.join('') + o; }

  /* Tanggal dalam kata, sesuai bahasa. */
  function tanggalKata(iso, lang) {
    const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return { hari: '', kalimat: '', pendek: '', panjang: '', tahun: '' };
    const y = +m[1], mo = +m[2], d = +m[3], dt = new Date(Date.UTC(y, mo - 1, d)), hr = HARI[lang][dt.getUTCDay()];
    const pendek = `${String(d).padStart(2, '0')}-${m[2]}-${y}`;
    if (lang === 'en') return { hari: hr, tahun: String(y), pendek, panjang: `${BULAN.en[mo - 1]} ${d}, ${y}`,
      kalimat: `on ${hr}, the ${ordinalEn(d)} day of ${BULAN.en[mo - 1]} in the year ${terbilangEn(y)} (${pendek})` };
    return { hari: hr, tahun: String(y), pendek, panjang: `${d} ${BULAN.id[mo - 1]} ${y}`,
      kalimat: `${hr}, tanggal ${terbilangId(d)}, bulan ${BULAN.id[mo - 1]}, tahun ${terbilangId(y)} (${pendek})` };
  }
  const tahunKata = (n, lang) => lang === 'en' ? `${terbilangEn(n)} (${n}) ${n === 1 ? 'year' : 'years'}` : `${terbilangId(n)} (${n}) tahun`;

  const JENIS = {
    MoU: { id: 'NOTA KESEPAHAMAN', en: 'MEMORANDUM OF UNDERSTANDING', nm: 'Nota Kesepahaman', nmEn: 'Memorandum of Understanding', ttd: 'rektor' },
    MoA: { id: 'PERJANJIAN KERJA SAMA', en: 'MEMORANDUM OF AGREEMENT', nm: 'Perjanjian Kerja Sama', nmEn: 'Memorandum of Agreement', ttd: 'unit' },
    IA: { id: 'PERJANJIAN PELAKSANAAN KEGIATAN', en: 'IMPLEMENTATION ARRANGEMENT', nm: 'Perjanjian Pelaksanaan Kegiatan', nmEn: 'Implementation Arrangement', ttd: 'prodi' },
    BA: { id: 'BERITA ACARA KEGIATAN', en: 'MINUTES OF ACTIVITY', nm: 'Berita Acara Kegiatan', nmEn: 'Minutes of Activity', ttd: 'prodi' },
    LAP: { id: 'LAPORAN IMPLEMENTASI KERJA SAMA', en: 'COOPERATION IMPLEMENTATION REPORT', nm: 'Laporan Implementasi Kerja Sama', nmEn: 'Cooperation Implementation Report', ttd: 'prodi' }
  };
  const RUANG = {
    pendidikan: { id: 'Pendidikan dan pengajaran, meliputi pertukaran mahasiswa, dosen tamu, pengembangan kurikulum, magang, dan program gelar bersama', en: 'Education and teaching, including student exchange, visiting lecturers, curriculum development, internships, and joint degree programmes' },
    penelitian: { id: 'Penelitian dan pengembangan, meliputi penelitian bersama, penulisan karya ilmiah bersama, serta penyelenggaraan seminar dan konferensi', en: 'Research and development, including joint research, co-authored scholarly work, and the organisation of seminars and conferences' },
    pkm: { id: 'Pengabdian kepada masyarakat', en: 'Community service' },
    sdm: { id: 'Pengembangan sumber daya manusia, meliputi pelatihan, lokakarya, dan sertifikasi kompetensi', en: 'Human resource development, including training, workshops, and competency certification' },
    publikasi: { id: 'Publikasi dan diseminasi hasil kegiatan, termasuk penerbitan buku dan jurnal ilmiah', en: 'Publication and dissemination of results, including books and scholarly journals' },
    fasilitas: { id: 'Pemanfaatan sarana, prasarana, dan sumber daya secara bersama', en: 'Shared use of facilities, infrastructure, and resources' },
    inovasi: { id: 'Inovasi, hilirisasi hasil penelitian, dan kewirausahaan', en: 'Innovation, research commercialisation, and entrepreneurship' },
    aik: { id: 'Pengembangan nilai Al-Islam dan Kemuhammadiyahan', en: 'Development of Islamic and Muhammadiyah values' }
  };
  const FORUM = {
    pn: { id: 'Pengadilan Negeri Bengkulu', en: 'the District Court of Bengkulu' },
    bani: { id: 'Badan Arbitrase Nasional Indonesia (BANI)', en: 'the Indonesian National Board of Arbitration (BANI)' },
    lain: { id: 'forum yang disepakati secara tertulis oleh PARA PIHAK', en: 'a forum agreed in writing by the PARTIES' }
  };

  const T = (lang, id, en) => lang === 'en' ? en : id;
  const lines = s => String(s || '').split(/\n+/).map(x => x.replace(/^\s*(?:[-•*]|\(?\d+[.)]|\(?[a-z][.)])\s+/i, '').trim()).filter(Boolean);
  const kosong = s => !String(s || '').trim();

  const STD = {
    maksud(m, L) {
      const u = m._unit, mi = m.mitra.nama, j = m.judul;
      if (m.jenis === 'MoU') return T(L, `${u} dan ${mi} bermaksud menjalin kerja sama yang saling menguntungkan di bidang Tridharma Perguruan Tinggi${j ? ', khususnya ' + j : ''}, guna meningkatkan mutu pendidikan, penelitian, dan pengabdian kepada masyarakat serta memperluas jejaring akademik kedua belah pihak.`,
        `${u} and ${mi} intend to establish a mutually beneficial cooperation in the Tri Dharma of Higher Education${j ? ', particularly ' + j : ''}, in order to improve the quality of education, research, and community service and to broaden the academic networks of both Parties.`);
      return T(L, `Perjanjian ini dibuat sebagai pelaksanaan kerja sama antara PARA PIHAK untuk mengatur secara rinci hak, kewajiban, dan tata cara kerja sama${j ? ' dalam kegiatan ' + j : ''}.`,
        `This Agreement is made to implement the cooperation between the PARTIES and to set out in detail the rights, obligations, and procedures of the cooperation${j ? ' in respect of ' + j : ''}.`);
    },
    tujuan(m, L) {
      return L === 'en' ? ['To improve the quality and relevance of the Tri Dharma of Higher Education through shared expertise and resources.', 'To strengthen academic and institutional networks at national and international levels.', 'To produce outcomes that benefit both institutions, students, and society.']
        : ['Meningkatkan mutu dan relevansi Tridharma Perguruan Tinggi melalui pemanfaatan keahlian dan sumber daya bersama.', 'Memperkuat jejaring akademik dan kelembagaan di tingkat nasional maupun internasional.', 'Menghasilkan luaran yang bermanfaat bagi kedua institusi, mahasiswa, dan masyarakat.'];
    },
    hak(m, L) {
      const sel = (m.ruang || []).filter(k => RUANG[k]);
      const umum = L === 'en' ? ['Appoint a coordinator responsible for the cooperation.', 'Carry out the agreed activities in good faith and in accordance with the agreed work plan.', 'Provide the information, expertise, and support needed within its capacity.', 'Report the progress and results of the activities to the other Party.', 'Maintain the good name of the other Party.']
        : ['Menunjuk koordinator yang bertanggung jawab atas pelaksanaan kerja sama.', 'Melaksanakan kegiatan yang disepakati dengan itikad baik dan sesuai rencana kerja.', 'Menyediakan informasi, keahlian, dan dukungan yang diperlukan sesuai kemampuan masing-masing.', 'Melaporkan perkembangan dan hasil kegiatan kepada pihak lainnya.', 'Menjaga nama baik pihak lainnya.'];
      const khusus = sel.map(k => (L === 'en' ? 'Support activities in the field of: ' : 'Mendukung pelaksanaan kegiatan di bidang: ') + RUANG[k][L].split(',')[0].toLowerCase() + '.');
      return umum.slice(0, 2).concat(khusus.slice(0, 4), umum.slice(2));
    },
    biaya(m, L) {
      return T(L, 'Biaya yang timbul dari pelaksanaan kerja sama ini dibebankan kepada masing-masing PIHAK sesuai kemampuan dan tanggung jawabnya, atau dibagi menurut kesepakatan tertulis PARA PIHAK untuk setiap kegiatan, dengan tetap memperhatikan peraturan perundang-undangan yang berlaku.',
        'Costs arising from the implementation of this cooperation shall be borne by each PARTY according to its capacity and responsibility, or shared as agreed in writing by the PARTIES for each activity, in accordance with applicable laws and regulations.');
    }
  };
  const val = (m, k, L) => kosong(m[k]) ? STD[k](m, L) : m[k].trim();
  const valLines = (m, k, L) => kosong(m[k]) ? STD.hak(m, L) : lines(m[k]);

  function pihak(m, L, no) {
    if (no === 1) {
      const u = m.umb;
      return T(L, `${u.nama || '...'}, ${u.jabatan || '...'}, bertindak untuk dan atas nama ${m._unit}, berkedudukan di ${m._alamat}, untuk selanjutnya disebut PIHAK PERTAMA.`,
        `${u.nama || '...'}, ${u.jabatan || '...'}, acting for and on behalf of ${m._unit}, domiciled at ${m._alamat}, hereinafter referred to as the FIRST PARTY.`);
    }
    const x = m.mitra, neg = x.negara && x.negara !== 'Indonesia' ? ', ' + x.negara : '';
    return T(L, `${x.wakil_nama || '...'}, ${x.wakil_jabatan || '...'}, bertindak untuk dan atas nama ${x.nama}${x.alamat ? ', berkedudukan di ' + x.alamat : ''}${neg}, untuk selanjutnya disebut PIHAK KEDUA.`,
      `${x.wakil_nama || '...'}, ${x.wakil_jabatan || '...'}, acting for and on behalf of ${x.nama}${x.alamat ? ', domiciled at ' + x.alamat : ''}${neg}, hereinafter referred to as the SECOND PARTY.`);
  }

  function ruangDaftar(m, L) {
    const a = (m.ruang || []).filter(k => RUANG[k]).map(k => RUANG[k][L]);
    lines(m.ruang_lain).forEach(x => a.push(x));
    return a.length ? a : [T(L, 'Kegiatan lain di bidang Tridharma Perguruan Tinggi yang disepakati PARA PIHAK secara tertulis', 'Other activities in the Tri Dharma of Higher Education agreed by THE PARTIES in writing')];
  }

  function umum(m, L, pasal, butir, p, asing, ringkas, set) {
    if (!ringkas) {
      pasal('Kerahasiaan dan Perlindungan Data Pribadi', 'Confidentiality and Personal Data Protection');
      butir(T(L, ['PARA PIHAK wajib menjaga kerahasiaan informasi yang bersifat rahasia yang diperoleh dari pihak lainnya dan tidak mengungkapkannya kepada pihak ketiga tanpa persetujuan tertulis.', 'Pengolahan data pribadi dalam kerja sama ini dilakukan sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.', 'Kewajiban ini tetap berlaku setelah berakhirnya perjanjian.'],
        ['THE PARTIES shall keep confidential any confidential information obtained from the other PARTY and shall not disclose it to third parties without written consent.', 'The processing of personal data in this cooperation shall comply with Law Number 27 of 2022 concerning Personal Data Protection.', 'These obligations survive the termination of the agreement.']));
      pasal('Hak Kekayaan Intelektual', 'Intellectual Property Rights');
      butir(T(L, ['Hak kekayaan intelektual yang telah dimiliki masing-masing PIHAK sebelum kerja sama tetap menjadi milik PIHAK tersebut.', 'Hak kekayaan intelektual yang dihasilkan bersama dalam kerja sama ini dimiliki bersama dan pemanfaatannya diatur dalam kesepakatan tertulis tersendiri.', 'Penggunaan nama, logo, dan lambang masing-masing PIHAK memerlukan persetujuan tertulis dari PIHAK yang bersangkutan.'],
        ['Intellectual property owned by each PARTY prior to the cooperation remains the property of that PARTY.', 'Intellectual property jointly created under this cooperation is jointly owned, and its use shall be governed by a separate written agreement.', 'Use of each PARTY’s name, logo, and emblem requires the written approval of that PARTY.']));
    }
    if (set && set.email_umb) {
      pasal('Penanggung Jawab dan Korespondensi', 'Responsible Person and Correspondence');
      const kt = [set.email_umb ? T(L, 'surel ', 'email ') + set.email_umb : '', set.kontak_hp ? T(L, 'telepon/WhatsApp ', 'phone/WhatsApp ') + set.kontak_hp + (set.kontak_nama ? ' (' + set.kontak_nama + ')' : '') : ''].filter(Boolean).join(', ');
      butir(T(L, [m.jenis === 'MoU' && set.pj_nama ? `Penanggung jawab kerja sama di tingkat universitas bagi PIHAK PERTAMA adalah ${set.pj_nama}, ${set.pj_jabatan_id}.` : 'Masing-masing PIHAK menunjuk penanggung jawab pelaksanaan kerja sama ini.', `Korespondensi PIHAK PERTAMA dialamatkan ke ${kt}.`],
        [m.jenis === 'MoU' && set.pj_nama ? `The person responsible for the cooperation at the university level for the FIRST PARTY is ${set.pj_nama}, ${set.pj_jabatan_en}.` : 'Each PARTY shall appoint a person responsible for implementing this cooperation.', `Correspondence for the FIRST PARTY shall be addressed to ${kt}.`]));
    }
    pasal('Pengakhiran', 'Termination');
    butir(T(L, ['Perjanjian ini berakhir karena berakhirnya jangka waktu, atau atas kesepakatan tertulis PARA PIHAK.', 'Salah satu PIHAK dapat mengakhiri perjanjian ini sebelum waktunya dengan pemberitahuan tertulis paling lambat 3 (tiga) bulan sebelumnya.', 'Pengakhiran tidak membebaskan PARA PIHAK dari kewajiban atas kegiatan yang sedang berjalan.'],
      ['This agreement ends upon expiry of its term, or by written agreement of THE PARTIES.', 'Either PARTY may terminate this agreement early by giving written notice at least 3 (three) months in advance.', 'Termination does not release THE PARTIES from obligations for activities in progress.']));
    pasal('Keadaan Memaksa', 'Force Majeure');
    p(T(L, 'Tidak dipenuhinya kewajiban akibat keadaan memaksa (force majeure), seperti bencana alam, wabah penyakit, kerusuhan, perang, atau kebijakan pemerintah, bukan merupakan pelanggaran perjanjian, dengan syarat PIHAK yang terdampak memberitahukan secara tertulis kepada pihak lainnya paling lambat 14 (empat belas) hari sejak kejadian.',
      'Failure to perform obligations due to force majeure, such as natural disasters, epidemics, riots, war, or government policy, is not a breach of the agreement, provided that the affected PARTY gives written notice to the other PARTY within 14 (fourteen) days of the event.'));
    pasal('Perubahan', 'Amendments'); p(T(L, 'Perubahan atau penambahan atas perjanjian ini hanya sah apabila disepakati secara tertulis dan ditandatangani oleh PARA PIHAK dalam bentuk adendum yang menjadi bagian tidak terpisahkan dari perjanjian ini.', 'Any amendment or addition to this agreement is valid only if agreed in writing and signed by THE PARTIES in an addendum that forms an inseparable part of this agreement.'));
    pasal('Penyelesaian Perselisihan', 'Dispute Settlement');
    const fk = FORUM[m.forum || (asing ? 'bani' : 'pn')] || FORUM.pn;
    butir(T(L, ['Perselisihan yang timbul dari pelaksanaan perjanjian ini diselesaikan secara musyawarah untuk mufakat.', `Apabila musyawarah tidak mencapai kesepakatan dalam 30 (tiga puluh) hari, PARA PIHAK sepakat menyelesaikannya melalui ${fk.id}.`],
      ['Disputes arising from the implementation of this agreement shall be settled amicably through deliberation.', `If no agreement is reached within 30 (thirty) days, THE PARTIES agree to settle the dispute through ${fk.en}.`]));
    if (asing) {
      pasal('Bahasa', 'Language');
      p(T(L, `Perjanjian ini dibuat dalam bahasa Indonesia dan bahasa Inggris. Apabila terdapat perbedaan penafsiran, naskah ${m.bahasa_berlaku === 'en' ? 'bahasa Inggris' : 'bahasa Indonesia'} yang berlaku.`,
        `This agreement is made in the Indonesian and English languages. In the event of any discrepancy in interpretation, the ${m.bahasa_berlaku === 'en' ? 'English' : 'Indonesian'} version shall prevail.`));
    }
    pasal('Penutup', 'Closing');
    p(T(L, `Perjanjian ini dibuat dan ditandatangani oleh PARA PIHAK dalam rangkap 2 (dua), masing-masing ${m.meterai ? 'bermeterai cukup dan ' : ''}mempunyai kekuatan hukum yang sama, satu untuk PIHAK PERTAMA dan satu untuk PIHAK KEDUA.`,
      `This agreement is made and signed by THE PARTIES in 2 (two) originals, each ${m.meterai ? 'duly stamped and ' : ''}having equal legal force, one for the FIRST PARTY and one for the SECOND PARTY.`));
  }

  function susun(m0, set) {
    const m = JSON.parse(JSON.stringify(m0)), L = m.bahasa === 'en' ? 'en' : 'id', J = JENIS[m.jenis], tg = tanggalKata(m.tanggal, L);
    const asing = !!(m.mitra.negara && !/^indonesia$/i.test(m.mitra.negara));
    m._unit = m.umb.unit_nama && !/^universitas muhammadiyah bengkulu/i.test(m.umb.unit_nama) ? `${m.umb.unit_nama} Universitas Muhammadiyah Bengkulu` : 'Universitas Muhammadiyah Bengkulu';
    m._alamat = (set && set.alamat_umb) || '';
    m.mitra.nama = m.mitra.nama || '...';
    const B = [], p = (text, o) => B.push(Object.assign({ t: 'p', text }, o || {})), pasalNo = { n: 0 };
    const pasal = (a, b) => { pasalNo.n++; B.push({ t: 'pasal', no: T(L, 'Pasal ', 'Article ') + pasalNo.n, judul: T(L, a, b) }); };
    const butir = (items, st) => B.push({ t: 'butir', items, st: st || 'angka' });
    const PP = T(L, 'PIHAK PERTAMA', 'THE FIRST PARTY'), PK = T(L, 'PIHAK KEDUA', 'THE SECOND PARTY');
    const nm = L === 'en' ? J.nmEn : J.nm, bukanPerjanjian = m.jenis === 'BA' || m.jenis === 'LAP';
    B.push({ t: 'kop', logoMitra: m.logo || '' });
    B.push({ t: 'judul', a: J[L], b: bukanPerjanjian ? '' : T(L, 'ANTARA', 'BETWEEN'), c: bukanPerjanjian ? [] : [m._unit.toUpperCase(), T(L, 'DAN', 'AND'), m.mitra.nama.toUpperCase()],
      d: m.judul ? T(L, 'TENTANG', 'CONCERNING') : '', e: m.judul ? m.judul.toUpperCase() : '' });
    const no = [];
    if (m.nomor_umb) no.push(T(L, 'Nomor: ', 'Number: ') + m.nomor_umb + (bukanPerjanjian ? '' : T(L, ' (PIHAK PERTAMA)', ' (FIRST PARTY)')));
    if (m.nomor_mitra && !bukanPerjanjian) no.push(T(L, 'Nomor: ', 'Number: ') + m.nomor_mitra + T(L, ' (PIHAK KEDUA)', ' (SECOND PARTY)'));
    if (no.length) B.push({ t: 'nomor', lines: no });
    const di = T(L, 'bertempat di ', 'at ') + (m.tempat || 'Bengkulu');
    const indukTxt = m.induk && m.induk.jenis ? m.induk.jenis + (m.induk.nomor ? T(L, ' Nomor ', ' Number ') + m.induk.nomor : '') : '';

    if (m.jenis === 'MoU' || m.jenis === 'MoA' || m.jenis === 'IA') {
      p(T(L, `Pada hari ini, ${tg.kalimat}, ${di}, yang bertanda tangan di bawah ini:`, `This day, ${tg.kalimat}, ${di}, the undersigned:`));
      butir([pihak(m, L, 1), pihak(m, L, 2)], 'romawi');
      p(T(L, 'PIHAK PERTAMA dan PIHAK KEDUA secara bersama-sama disebut PARA PIHAK dan secara sendiri-sendiri disebut PIHAK. PARA PIHAK terlebih dahulu menerangkan hal-hal sebagai berikut:',
        'The FIRST PARTY and the SECOND PARTY are hereinafter collectively referred to as THE PARTIES and individually as a PARTY. THE PARTIES first state the following:'));
      const mn = [];
      mn.push(T(L, 'bahwa PIHAK PERTAMA adalah perguruan tinggi yang menyelenggarakan Tridharma Perguruan Tinggi, yaitu pendidikan, penelitian, dan pengabdian kepada masyarakat, sebagaimana diatur dalam Undang-Undang Nomor 12 Tahun 2012 tentang Pendidikan Tinggi;',
        'that the FIRST PARTY is a higher education institution that carries out the Tri Dharma of Higher Education, namely education, research, and community service, as regulated in Law Number 12 of 2012 concerning Higher Education;'));
      mn.push(T(L, `bahwa PIHAK KEDUA adalah ${m.mitra.deskripsi || 'institusi yang memiliki kepentingan dan kompetensi di bidang yang berkaitan dengan Tridharma Perguruan Tinggi'};`,
        `that the SECOND PARTY is ${m.mitra.deskripsi || 'an institution with interests and competence in fields related to the Tri Dharma of Higher Education'};`));
      if (m.jenis === 'MoU') mn.push(T(L, 'bahwa PARA PIHAK memandang perlu menjalin kerja sama untuk saling memanfaatkan potensi dan sumber daya yang dimiliki guna mencapai tujuan masing-masing.', 'that THE PARTIES consider it necessary to establish cooperation to make mutual use of their potential and resources in achieving their respective objectives.'));
      else if (indukTxt) mn.push(T(L, `bahwa PARA PIHAK telah menandatangani ${indukTxt}${m.induk.tanggal ? ' tanggal ' + tanggalKata(m.induk.tanggal, 'id').panjang : ''}${m.induk.judul ? ' tentang ' + m.induk.judul : ''}, yang perlu ditindaklanjuti dengan ${m.jenis === 'MoA' ? 'perjanjian kerja sama yang lebih rinci' : 'pelaksanaan kegiatan yang spesifik'}.`,
        `that THE PARTIES have signed the ${indukTxt}${m.induk.tanggal ? ' dated ' + tanggalKata(m.induk.tanggal, 'en').panjang : ''}${m.induk.judul ? ' concerning ' + m.induk.judul : ''}, which needs to be followed up with ${m.jenis === 'MoA' ? 'a more detailed cooperation agreement' : 'specific implementation of activities'}.`));
      else mn.push(T(L, 'bahwa PARA PIHAK sepakat menindaklanjuti kerja sama yang telah dijalin dalam bentuk perjanjian yang lebih rinci.', 'that THE PARTIES agree to follow up the existing cooperation with a more detailed agreement.'));
      butir(mn, 'huruf');
      p(T(L, `Berdasarkan hal tersebut di atas, PARA PIHAK sepakat membuat dan menandatangani ${nm} ini dengan ketentuan sebagai berikut:`, `Based on the above, THE PARTIES agree to make and sign this ${nm} under the following provisions:`));
    }

    if (m.jenis === 'MoU') {
      pasal('Maksud dan Tujuan', 'Purpose and Objectives'); p(val(m, 'maksud', L)); p(T(L, 'Tujuan Nota Kesepahaman ini adalah:', 'The objectives of this Memorandum of Understanding are:')); butir(kosong(m.tujuan) ? STD.tujuan(m, L) : lines(m.tujuan), 'huruf');
      pasal('Ruang Lingkup', 'Scope of Cooperation'); p(T(L, 'Ruang lingkup kerja sama meliputi:', 'The scope of cooperation covers:')); butir(ruangDaftar(m, L), 'huruf');
      pasal('Pelaksanaan', 'Implementation');
      butir(T(L, ['Pelaksanaan kerja sama lebih lanjut akan dituangkan dalam Perjanjian Kerja Sama (MoA) dan/atau Perjanjian Pelaksanaan Kegiatan (IA) yang memuat hak, kewajiban, dan tata cara pelaksanaan.', 'Perjanjian lanjutan sebagaimana dimaksud pada ayat (1) tidak boleh bertentangan dengan Nota Kesepahaman ini.', 'Masing-masing PIHAK menunjuk koordinator atau penanggung jawab untuk mengoordinasikan pelaksanaan kerja sama ini.'],
        ['Further implementation of the cooperation shall be set out in a Memorandum of Agreement (MoA) and/or an Implementation Arrangement (IA) containing rights, obligations, and procedures.', 'The follow-up agreements referred to in paragraph (1) shall not conflict with this Memorandum of Understanding.', 'Each PARTY shall appoint a coordinator or person in charge to coordinate the implementation of this cooperation.']));
      pasal('Pembiayaan', 'Funding'); p(val(m, 'biaya', L));
      pasal('Jangka Waktu', 'Term'); butir(T(L, [`Nota Kesepahaman ini berlaku selama ${tahunKata(m.tahun || 5, L)} terhitung sejak tanggal ditandatangani.`, 'Jangka waktu dapat diperpanjang atas kesepakatan tertulis PARA PIHAK yang diajukan paling lambat 3 (tiga) bulan sebelum berakhir.', 'Berakhirnya Nota Kesepahaman ini tidak menghapus kewajiban PARA PIHAK atas kegiatan yang sedang berjalan sampai kegiatan tersebut selesai.'],
        [`This Memorandum of Understanding is valid for ${tahunKata(m.tahun || 5, L)} from the date of signing.`, 'The term may be extended by written agreement of THE PARTIES submitted no later than 3 (three) months before expiry.', 'The expiry of this Memorandum of Understanding does not relieve THE PARTIES of their obligations for activities still in progress until they are completed.']));
      umum(m, L, pasal, butir, p, asing, false, set);
    }
    if (m.jenis === 'MoA') {
      pasal('Maksud dan Tujuan', 'Purpose and Objectives'); p(val(m, 'maksud', L));
      pasal('Ruang Lingkup', 'Scope'); p(T(L, `Ruang lingkup perjanjian ini adalah pelaksanaan kerja sama${m.judul ? ' dalam kegiatan ' + m.judul : ''}, yang meliputi:`, `The scope of this agreement is the implementation of cooperation${m.judul ? ' in ' + m.judul : ''}, covering:`)); butir(ruangDaftar(m, L), 'huruf');
      pasal('Hak dan Kewajiban', 'Rights and Obligations');
      p(T(L, 'Hak dan kewajiban PIHAK PERTAMA:', 'Rights and obligations of the FIRST PARTY:'), { bold: true }); butir(valLines(m, 'hak_umb', L), 'huruf');
      p(T(L, 'Hak dan kewajiban PIHAK KEDUA:', 'Rights and obligations of the SECOND PARTY:'), { bold: true }); butir(valLines(m, 'hak_mitra', L), 'huruf');
      pasal('Pembiayaan', 'Funding'); p(val(m, 'biaya', L));
      pasal('Luaran', 'Outputs'); p(kosong(m.luaran) ? T(L, 'Luaran kerja sama ini dapat berupa laporan kegiatan, publikasi ilmiah, produk, atau bentuk lain yang disepakati PARA PIHAK, dan dicantumkan dalam laporan pelaksanaan.', 'The outputs of this cooperation may take the form of activity reports, scholarly publications, products, or other forms agreed by THE PARTIES, and shall be stated in the implementation report.') : m.luaran.trim());
      pasal('Pemantauan dan Evaluasi', 'Monitoring and Evaluation'); p(T(L, 'PARA PIHAK melakukan pemantauan dan evaluasi pelaksanaan perjanjian ini sekurang-kurangnya satu kali dalam setahun dan menuangkan hasilnya dalam laporan tertulis.', 'THE PARTIES shall monitor and evaluate the implementation of this agreement at least once a year and record the results in a written report.'));
      pasal('Jangka Waktu', 'Term'); butir(T(L, [`Perjanjian ini berlaku selama ${tahunKata(m.tahun || 5, L)} terhitung sejak tanggal ditandatangani${m.induk && m.induk.jenis ? ' dan tidak melampaui jangka waktu ' + m.induk.jenis + ' yang menjadi dasarnya' : ''}.`, 'Jangka waktu dapat diperpanjang atas kesepakatan tertulis PARA PIHAK yang diajukan paling lambat 3 (tiga) bulan sebelum berakhir.'],
        [`This agreement is valid for ${tahunKata(m.tahun || 5, L)} from the date of signing${m.induk && m.induk.jenis ? ' and shall not exceed the term of the ' + m.induk.jenis + ' on which it is based' : ''}.`, 'The term may be extended by written agreement of THE PARTIES submitted no later than 3 (three) months before expiry.']));
      umum(m, L, pasal, butir, p, asing, false, set);
    }
    if (m.jenis === 'IA') {
      const k = m.kegiatan || {};
      pasal('Dasar Pelaksanaan', 'Basis'); p(T(L, `Perjanjian ini merupakan pelaksanaan dari ${indukTxt || 'kerja sama yang telah disepakati PARA PIHAK'}${m.induk && m.induk.tanggal ? ' tanggal ' + tanggalKata(m.induk.tanggal, 'id').panjang : ''}.`,
        `This arrangement implements the ${indukTxt || 'cooperation agreed by THE PARTIES'}${m.induk && m.induk.tanggal ? ' dated ' + tanggalKata(m.induk.tanggal, 'en').panjang : ''}.`));
      pasal('Kegiatan', 'Activity');
      B.push({ t: 'tabelkv', rows: [[T(L, 'Nama kegiatan', 'Activity'), k.nama || m.judul || ''], [T(L, 'Waktu pelaksanaan', 'Time'), k.waktu || ''], [T(L, 'Tempat', 'Venue'), k.tempat || ''], [T(L, 'Peserta/sasaran', 'Participants'), k.peserta || '']].filter(r => r[1]) });
      if (!kosong(k.uraian)) p(k.uraian.trim());
      pasal('Peran PARA PIHAK', 'Roles of the Parties');
      p(T(L, 'PIHAK PERTAMA:', 'The FIRST PARTY:'), { bold: true }); butir(valLines(m, 'hak_umb', L), 'huruf');
      p(T(L, 'PIHAK KEDUA:', 'The SECOND PARTY:'), { bold: true }); butir(valLines(m, 'hak_mitra', L), 'huruf');
      pasal('Pembiayaan', 'Funding'); p(val(m, 'biaya', L));
      pasal('Luaran dan Pelaporan', 'Outputs and Reporting'); p(kosong(m.luaran) ? T(L, 'Setelah kegiatan selesai, PARA PIHAK menyusun berita acara dan laporan pelaksanaan kegiatan, serta menyimpan dokumentasi yang relevan.', 'After the activity is completed, THE PARTIES shall prepare minutes and an implementation report, and keep relevant documentation.') : m.luaran.trim());
      pasal('Jangka Waktu', 'Term'); p(T(L, `Perjanjian ini berlaku sejak ditandatangani sampai seluruh kegiatan sebagaimana dimaksud dalam Pasal 2 selesai dilaksanakan${m.tahun ? ', paling lama ' + tahunKata(m.tahun, L) : ''}.`, `This arrangement is valid from the date of signing until all activities referred to in Article 2 have been completed${m.tahun ? ', for a maximum of ' + tahunKata(m.tahun, L) : ''}.`));
      umum(m, L, pasal, butir, p, asing, true, set);
    }
    if (m.jenis === 'BA') {
      const k = m.kegiatan || {};
      p(T(L, `Pada hari ini, ${tg.kalimat}, ${di}, telah dilaksanakan kegiatan ${k.nama || m.judul || ''} sebagai tindak lanjut ${indukTxt || 'kerja sama'} antara ${m._unit} dan ${m.mitra.nama}, dengan keterangan sebagai berikut:`,
        `This day, ${tg.kalimat}, ${di}, the activity ${k.nama || m.judul || ''} was carried out as a follow-up to the ${indukTxt || 'cooperation'} between ${m._unit} and ${m.mitra.nama}, with the following details:`));
      B.push({ t: 'tabelkv', rows: [[T(L, 'Kegiatan', 'Activity'), k.nama || m.judul || ''], [T(L, 'Hari/tanggal', 'Day/date'), tg.hari + ', ' + tg.panjang], [T(L, 'Tempat', 'Venue'), k.tempat || m.tempat || ''], [T(L, 'Pihak yang terlibat', 'Parties involved'), m._unit + '; ' + m.mitra.nama], [T(L, 'Peserta', 'Participants'), k.peserta || '']].filter(r => r[1]) });
      if (!kosong(k.uraian)) { p(T(L, 'Uraian pelaksanaan:', 'Description of the activity:'), { bold: true }); p(k.uraian.trim()); }
      if (!kosong(k.hasil)) { p(T(L, 'Hasil dan kesepakatan:', 'Results and agreements:'), { bold: true }); butir(lines(k.hasil), 'angka'); }
      if (!kosong(k.tindak)) { p(T(L, 'Tindak lanjut:', 'Follow-up:'), { bold: true }); butir(lines(k.tindak), 'angka'); }
      p(T(L, 'Demikian berita acara ini dibuat dengan sebenarnya untuk digunakan sebagaimana mestinya.', 'These minutes are made truthfully to be used as appropriate.'));
    }
    if (m.jenis === 'LAP') {
      const l = m.lap || {}, k = m.kegiatan || {};
      B.push({ t: 'tabelkv', rows: [[T(L, 'Kegiatan', 'Activity'), k.nama || m.judul || ''], [T(L, 'Dasar kerja sama', 'Cooperation basis'), indukTxt ? indukTxt + (m.induk.tanggal ? ' (' + tanggalKata(m.induk.tanggal, L).panjang + ')' : '') : ''],
        [T(L, 'Mitra', 'Partner'), m.mitra.nama + (m.mitra.negara ? ', ' + m.mitra.negara : '')], [T(L, 'Unit pelaksana', 'Implementing unit'), m._unit], [T(L, 'Periode', 'Period'), l.periode || ''], [T(L, 'Tempat', 'Venue'), k.tempat || '']].filter(r => r[1]) });
      const bab = (no, id, en, isi, daftar) => { if (kosong(isi)) return; B.push({ t: 'h', text: `${no}. ${T(L, id, en)}` }); if (daftar) butir(lines(isi), 'angka'); else String(isi).split(/\n{2,}/).forEach(x => p(x.trim())); };
      bab('I', 'Latar Belakang', 'Background', l.latar); bab('II', 'Tujuan', 'Objectives', l.tujuan, true); bab('III', 'Pelaksanaan Kegiatan', 'Implementation', l.pelaksanaan || k.uraian);
      bab('IV', 'Hasil dan Capaian', 'Results and Achievements', l.hasil, true); bab('V', 'Kendala', 'Challenges', l.kendala, true); bab('VI', 'Tindak Lanjut', 'Follow-up', l.tindak, true); bab('VII', 'Simpulan', 'Conclusion', l.simpulan);
      p(T(L, 'Demikian laporan ini disusun untuk dipergunakan sebagaimana mestinya.', 'This report is prepared to be used as appropriate.'));
    }

    const ttdTgl = `${m.tempat || 'Bengkulu'}, ${tg.panjang}`;
    if (m.jenis === 'LAP') B.push({ t: 'ttd', tgl: ttdTgl, kolom: [{ peran: T(L, 'Disusun oleh,', 'Prepared by,'), instansi: m._unit, nama: m.umb.nama, jabatan: m.umb.jabatan }] });
    else B.push({ t: 'ttd', tgl: m.jenis === 'BA' ? ttdTgl : '', kolom: [
      { peran: PP, instansi: m._unit, nama: m.umb.nama, jabatan: m.umb.jabatan, meterai: !!m.meterai && ['MoU', 'MoA', 'IA'].includes(m.jenis) },
      { peran: PK, instansi: m.mitra.nama, nama: m.mitra.wakil_nama, jabatan: m.mitra.wakil_jabatan }] });
    if (m.validasi && m.validasi.kode) {
      const v = m.validasi;
      B.push({ t: 'validasi', judul: T(L, 'Divalidasi secara elektronik', 'Electronically validated'), items: (v.items || []).map(x => ({ peran: (L === 'en' && x.peran_en) || x.peran, nama: x.nama, jabatan: (L === 'en' && x.jabatan_en) || x.jabatan, waktu: String(x.waktu || '').slice(0, 10), ket: x.atas_nama ? T(L, 'Persetujuan lisan, dicatat oleh Kepala UGE', 'Verbal approval, recorded by the Head of UGE') : '' })),
        kode: v.kode, url: v.url || '', qr: v.qr || '', ket: T(L, 'Pindai kode QR untuk memeriksa keaslian dokumen ini.', 'Scan the QR code to verify the authenticity of this document.'), kodeLabel: T(L, 'Kode', 'Code') });
    }
    return { blok: B, bahasa: L, judulBerkas: `${m.jenis}-${(m.mitra.nama || 'mitra').replace(/[^\w]+/g, '-').slice(0, 40)}-${L}` };
  }

  function baru(jenis, bahasa) {
    return { jenis, bahasa: bahasa || 'id', nomor_umb: '', nomor_mitra: '', tanggal: new Date().toISOString().slice(0, 10), tempat: 'Bengkulu', judul: '',
      umb: { unit_id: '', unit_nama: '', nama: '', jabatan: '' }, mitra: { id: '', nama: '', alamat: '', negara: '', kota: '', wakil_nama: '', wakil_jabatan: '', deskripsi: '' },
      ruang: ['pendidikan', 'penelitian', 'pkm'], ruang_lain: '', tahun: 5, induk: { id: '', jenis: '', nomor: '', tanggal: '', judul: '' }, maksud: '', tujuan: '', hak_umb: '', hak_mitra: '', biaya: '', luaran: '',
      kegiatan: { nama: '', waktu: '', tempat: '', peserta: '', uraian: '', hasil: '', tindak: '' }, lap: { periode: '', latar: '', tujuan: '', pelaksanaan: '', hasil: '', kendala: '', tindak: '', simpulan: '' },
      meterai: true, forum: '', bahasa_berlaku: 'id', logo: '' };
  }

  return { susun, baru, JENIS, RUANG, FORUM, STD, tanggalKata, terbilangId, terbilangEn };
})();
if (typeof module !== 'undefined') module.exports = DocGen;
