/* F1 Finance branded Excel report for the engine demos.
   demo.js calls window.F1_XLSX({title, eyebrow, period, inputs:[[label,value]], data}) from the Download button.
   ExcelJS (MIT) is self-hosted in /engines/vendor and loaded only when a visitor asks for the report. */
(function () {
  'use strict';
  const TEAL = '0C3B43', MINT = '5FD0C3', INK = '1F2A2E', GREY = '5F6B6E', LINE = 'D9E2E3', ZEBRA = 'F4F8F8';
  const MONEY = '$#,##0.00;-$#,##0.00;$0.00', PCT = '+0.0%;-0.0%;0.0%', RATE = '0.0%';
  let libP = null, logoP = null;
  const lib = () => libP || (libP = new Promise((ok, no) => {
    if (window.ExcelJS) return ok(window.ExcelJS);
    const s = document.createElement('script'); s.src = '/engines/vendor/exceljs.min.js';
    s.onload = () => ok(window.ExcelJS); s.onerror = () => { libP = null; no(new Error('report library')); }; document.head.appendChild(s);
  }));
  // the F1 Finance lockup, drawn to a PNG at report time (Excel cannot show SVG)
  const logo = () => logoP || (logoP = fetch('/assets/f1_finance_lockup.svg').then(r => r.text()).then(svg => new Promise(ok => {
    const img = new Image(), url = URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'}));
    img.onload = () => { const c = document.createElement('canvas'); c.width = 1090; c.height = 240; const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/png')); };
    img.onerror = () => ok(null); img.src = url;
  })).catch(() => null));

  // "$1,234.56", "−$32,000.00", "+$14,000.00" -> number; "−5.2%" -> -0.052; anything else stays text
  function cell(v) {
    const s = String(v == null ? '' : v).trim();
    let m = s.match(/^([+\-−])?\$([\d,]+(?:\.\d+)?)$/);
    if (m) return {v: (m[1] === '-' || m[1] === '−' ? -1 : 1) * Number(m[2].replace(/,/g, '')), fmt: MONEY};
    m = s.match(/^([+\-−])?([\d.]+)%$/);
    if (m && s.length < 12) return {v: (m[1] === '-' || m[1] === '−' ? -1 : 1) * Number(m[2]) / 100, fmt: m[1] ? PCT : RATE};
    if (/^\d{1,9}$/.test(s)) return {v: Number(s), fmt: '#,##0', int: true};
    return {v: s};
  }

  window.F1_XLSX = async function (r) {
    const [ExcelJS, png] = await Promise.all([lib(), logo()]);
    const d = r.data, wb = new ExcelJS.Workbook();
    wb.creator = 'F1 Finance'; wb.company = 'Sophon Finance Systems LLC'; wb.title = r.title; wb.created = new Date();
    const ws = wb.addWorksheet('Report', {views: [{showGridLines: false}],
      pageSetup: {orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: {left: 0.5, right: 0.5, top: 0.6, bottom: 0.6, header: 0.3, footer: 0.3}},
      headerFooter: {oddFooter: '&L&8Sophon Finance Systems LLC · F1 Finance&C&8Draft for review · fictional demo data&R&8Page &P of &N'}});
    const W = Math.max(d.cols.length, 6);
    const font = (o = {}) => Object.assign({name: 'Calibri', size: 10.5, color: {argb: 'FF' + INK}}, o);
    const fill = c => ({type: 'pattern', pattern: 'solid', fgColor: {argb: 'FF' + c}});
    const hair = {style: 'thin', color: {argb: 'FF' + LINE}};
    const at = (rr, c) => ws.getRow(rr).getCell(c);
    let row;

    // ---- letterhead ----
    ws.getRow(1).height = 46;
    if (png) ws.addImage(wb.addImage({base64: png, extension: 'png'}), {tl: {col: 0.08, row: 0.12}, ext: {width: 205, height: 45}});
    at(1, W).value = 'DRAFT FOR REVIEW';
    at(1, W).font = font({size: 9, bold: true, color: {argb: 'FF' + GREY}}); at(1, W).alignment = {horizontal: 'right', vertical: 'middle'};
    ws.getRow(2).height = 4; for (let c = 1; c <= W; c++) at(2, c).fill = fill(MINT);
    row = 4;
    at(row, 1).value = r.title; at(row, 1).font = font({size: 20, bold: true, color: {argb: 'FF' + TEAL}}); ws.getRow(row).height = 30; row++;
    const when = new Date().toLocaleString('en-US', {dateStyle: 'medium', timeStyle: 'short'});
    at(row, 1).value = r.eyebrow + '  ·  ' + (r.company || 'Demo hardware company') + '  ·  Prepared ' + when; at(row, 1).font = font({color: {argb: 'FF' + GREY}}); row += 2;

    const section = t => { at(row, 1).value = t.toUpperCase(); at(row, 1).font = font({size: 9.5, bold: true, color: {argb: 'FF' + TEAL}});
      for (let c = 1; c <= W; c++) at(row, c).border = {bottom: {style: 'medium', color: {argb: 'FF' + MINT}}}; ws.getRow(row).height = 20; row++; };

    // ---- run parameters ----
    section('Run parameters');
    r.inputs.forEach(([k, v]) => { at(row, 1).value = k; at(row, 1).font = font({color: {argb: 'FF' + GREY}});
      const x = cell(/USD/.test(k) && /^[\d.]+$/.test(String(v)) ? '$' + Number(v).toFixed(2) : v); at(row, 2).value = x.v; if (x.fmt) at(row, 2).numFmt = x.fmt;
      at(row, 2).font = font({bold: true}); at(row, 2).alignment = {horizontal: 'left'}; row++; });
    row++;

    // ---- summary tiles ----
    section('Summary');
    d.labels.forEach((l, i) => { const c = 1 + i * 2, a = at(row, c), b = at(row + 1, c); ws.mergeCells(row, c, row, c + 1); ws.mergeCells(row + 1, c, row + 1, c + 1);
      a.value = l; a.font = font({size: 9, color: {argb: 'FF' + GREY}});
      const x = cell(d.stats[i]); b.value = x.v; if (x.fmt) b.numFmt = x.fmt; b.font = font({size: 16, bold: true, color: {argb: 'FF' + TEAL}}); b.alignment = {horizontal: 'left'}; });
    ws.getRow(row + 1).height = 26; row += 3;

    // ---- prepared output ----
    section('Prepared output');
    d.cols.forEach((h, i) => { const c = at(row, i + 1); c.value = h; c.font = font({bold: true, color: {argb: 'FFFFFFFF'}}); c.fill = fill(TEAL);
      c.alignment = {vertical: 'middle', wrapText: true, horizontal: i ? 'center' : 'left'}; c.border = {top: hair, bottom: hair, left: hair, right: hair}; });
    ws.getRow(row).height = 30; row++;
    const widths = d.cols.map(h => Math.min(18, h.length + 2));
    d.rows.forEach((rw, k) => {
      const total = /^(total|operating income)/i.test(rw[0]) || /^total/i.test(rw[1] || '');
      rw.forEach((v, i) => { const c = at(row, i + 1), x = i === 0 ? {v: String(v)} : cell(v); c.value = x.v; if (x.fmt) c.numFmt = x.fmt;
        const warn = !x.fmt && /\b(awaiting|review|needed|held|exception|unfavorable|mismatch|failed)\b/i.test(String(v));
        c.font = font({bold: total, color: {argb: warn ? 'FF9A5B00' : 'FF' + INK}}); c.alignment = {vertical: 'middle', wrapText: true, horizontal: x.fmt ? 'right' : 'left'};
        c.border = Object.assign({left: hair, right: hair, bottom: hair}, total ? {top: {style: 'thin', color: {argb: 'FF' + TEAL}}} : {});
        if (k % 2) c.fill = fill(ZEBRA);
        widths[i] = Math.max(widths[i] || 10, Math.min(46, String(v).length + 3)); });
      row++; });
    row++;

    // ---- tie-out checks ----
    section('Tie-out and control checks');
    ['Check', 'Left', 'Right', 'Difference', 'Result', 'Note'].forEach((h, i) => { const c = at(row, i + 1); c.value = h; c.font = font({bold: true, color: {argb: 'FFFFFFFF'}}); c.fill = fill(TEAL); c.alignment = {horizontal: i === 4 ? 'center' : i && i < 4 ? 'right' : 'left'}; });
    row++;
    d.checks.forEach(ch => {
      const money = ch.unit === 'USD', put = (i, n) => { const c = at(row, i); c.value = money ? n / 100 : n; c.numFmt = money ? MONEY : '#,##0" ' + String(ch.unit || '').replace(/"/g, '') + '"'; c.alignment = {horizontal: 'right'}; c.font = font(); };
      at(row, 1).value = ch.label; at(row, 1).font = font(); put(2, ch.left); put(3, ch.right); put(4, ch.difference);
      const res = at(row, 5); res.value = ch.pass ? 'Passed' : 'Needs review';
      res.font = font({bold: true, color: {argb: ch.pass ? 'FF12715B' : 'FF9A5B00'}}); res.fill = fill(ch.pass ? 'E3F5EF' : 'FDF1DC'); res.alignment = {horizontal: 'center'};
      at(row, 6).value = [ch.reason, ch.detail].filter(Boolean).join(' '); at(row, 6).alignment = {wrapText: true, vertical: 'top'}; at(row, 6).font = font();
      for (let c = 1; c <= 6; c++) { at(row, c).border = {bottom: hair}; at(row, c).alignment = Object.assign({}, at(row, c).alignment, {vertical: 'top'}); }
      const nl = String(at(row, 6).value || '').length; if (nl > 50) ws.getRow(row).height = Math.ceil(nl / 50) * 15 + 3;
      widths[0] = Math.max(widths[0], Math.min(46, ch.label.length + 3));
      row++; });
    row++;

    // ---- review note and sign-off ----
    section('Review note');
    ws.mergeCells(row, 1, row, W); at(row, 1).value = d.note; at(row, 1).alignment = {wrapText: true, vertical: 'top'}; at(row, 1).font = font();
    ws.getRow(row).height = Math.max(32, Math.ceil(d.note.length / 150) * 15 + 8); row += 2;
    section('Sign-off');
    [['Prepared by', 'F1 Finance machine (automated run)'], ['Reviewed by', ''], ['Approved by', ''], ['Date', '']].forEach(([k, v]) => {
      at(row, 1).value = k; at(row, 1).font = font({color: {argb: 'FF' + GREY}});
      if (v) { at(row, 2).value = v; at(row, 2).font = font({bold: true}); } else { ws.mergeCells(row, 2, row, 3); at(row, 2).border = {bottom: {style: 'thin', color: {argb: 'FF' + GREY}}}; }
      ws.getRow(row).height = 22; row++; });
    row++;
    at(row, 1).value = 'Fictional demo data. A person reviews and approves; nothing is posted or filed by the machine.'; at(row, 1).font = font({size: 9, italic: true, color: {argb: 'FF' + GREY}}); row++;
    at(row, 1).value = 'Sophon Finance Systems LLC © 2026  ·  contact@sophonfinance.com  ·  sophonfinance.com'; at(row, 1).font = font({size: 9, color: {argb: 'FF' + GREY}});

    for (let i = 1; i <= W; i++) ws.getColumn(i).width = Math.max(i === 1 ? 30 : 14, widths[i - 1] || 14);
    ws.getColumn(6).width = Math.max(ws.getColumn(6).width, 46);
    ws.pageSetup.printArea = 'A1:' + String.fromCharCode(64 + W) + row;

    const buf = await wb.xlsx.writeBuffer();
    const name = ('F1-Finance-' + r.title.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + (r.period || '')).replace(/-$/, '') + '.xlsx';
    const url = URL.createObjectURL(new Blob([buf], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    window.F1_LAST_XLSX = buf;
    return name;
  };
})();
