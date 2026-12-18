// Branded PDF + Word documents for orders, quotes and enquiries.
// Everything is generated in the browser (libraries load only when needed), so the customer
// can download the file instantly and the same file is emailed to NOX Digital.
import { brand } from '../data.js'

const INK = [42, 31, 77], GOLD = [245, 165, 36], CORAL = [255, 107, 74], CREAM = [255, 243, 226], PAPER = [251, 247, 240], MUTE = [112, 104, 138], LINE = [229, 220, 205]
const hex = (c) => c.map((v) => v.toString(16).padStart(2, '0')).join('')
const money = (n) => 'KES ' + Math.round(Number(n) || 0).toLocaleString('en-KE')
export const fmtDate = (d = new Date()) => new Date(d).toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' })
const slugName = (s) => String(s || '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')

export const KINDS = {
  order: { title: 'Order Form', code: 'ORD', file: 'Order' },
  enquiry: { title: 'Project Enquiry', code: 'ENQ', file: 'Enquiry' },
  quote: { title: 'Quotation Request', code: 'QTE', file: 'Quote-Request' },
  audit: { title: 'Website Audit Request', code: 'AUD', file: 'Audit-Request' },
}
export const newRef = (kind) => `NOX-${KINDS[kind]?.code || 'REQ'}-${Math.random().toString(36).slice(2, 6).toUpperCase()}${Date.now().toString().slice(-3)}`

// ── the logo, drawn on a canvas so it can go inside both documents ──
export async function logoPng(color = '#2a1f4d', accent = '#f5a524') {
  try { await document.fonts?.load('800 120px "Bricolage Grotesque Variable"') } catch { /* fall back */ }
  const c = document.createElement('canvas')
  c.width = 450; c.height = 165
  const x = c.getContext('2d')
  x.scale(0.5, 0.5)
  x.textAlign = 'center'
  x.fillStyle = color
  x.font = '800 230px "Bricolage Grotesque Variable","Arial Black",sans-serif'
  x.fillText('NOX', 450, 215)
  x.fillStyle = accent
  x.fillRect(210, 244, 480, 10)
  x.fillStyle = color
  x.font = '600 46px "Space Mono",monospace'
  if ('letterSpacing' in x) x.letterSpacing = '24px'
  x.fillText('DIGITAL', 462, 312)
  return c.toDataURL('image/png')
}

/* spec = { kind, ref, date, title?, customer:{name,phone,email,location}, meta:[[k,v]], sections:[{heading, rows:[[k,v]]}],
            table:{head:[], rows:[[]], align:['l','c','r','r'], widths:[.5,.1,.2,.2]}, totals:[[k,v,strong]], notes, footnote } */

export async function buildPdf(spec) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true })
  const W = 595.28, H = 841.89, M = 42
  const logo = await logoPng('#ffffff', '#f5a524')
  const logoDark = await logoPng()
  const fill = (c) => doc.setFillColor(...c), ink = (c) => doc.setTextColor(...c), draw = (c) => doc.setDrawColor(...c)
  const k = KINDS[spec.kind] || KINDS.enquiry
  const title = spec.title || k.title

  const header = (first) => {
    fill(INK); doc.rect(0, 0, W, first ? 104 : 54, 'F')
    fill(GOLD); doc.rect(0, first ? 104 : 54, W, 4, 'F')
    if (first) {
      doc.addImage(logo, 'PNG', M, 22, 118, 43)
      ink([255, 255, 255]); doc.setFont('helvetica', 'bold'); doc.setFontSize(21); doc.text(title.toUpperCase(), W - M, 48, { align: 'right' })
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); ink([235, 226, 250])
      doc.text(`Ref ${spec.ref}   |   ${fmtDate(spec.date)}`, W - M, 68, { align: 'right' })
      doc.text('Websites, apps, POS systems, branding and ICT. Eldoret, Kenya.', M, 86)
    } else {
      doc.addImage(logo, 'PNG', M, 12, 70, 26)
      ink([255, 255, 255]); doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text(`${title}  |  ${spec.ref}`, W - M, 30, { align: 'right' })
    }
  }
  header(true)
  let y = 134
  const room = (h) => { if (y + h > H - 78) { doc.addPage(); header(false); y = 84 } }

  // customer + details cards
  const cust = spec.customer || {}
  const left = [['Name', cust.name], ['Phone / WhatsApp', cust.phone], ['Email', cust.email], ['Location', cust.location], ...(cust.extra || [])].filter(([, v]) => v)
  const right = spec.meta || []
  const colW = (W - M * 2 - 14) / 2
  const card = (x, label, rows) => {
    const lines = rows.map(([a, b]) => ({ a, b: doc.splitTextToSize(String(b), colW - 28 - 92) }))
    const h = 34 + lines.reduce((s, l) => s + Math.max(15, l.b.length * 12.5), 0)
    return { x, label, lines, h }
  }
  const cards = [card(M, 'PREPARED FOR', left.length ? left : [['Customer', 'Not provided']]), card(M + colW + 14, 'DETAILS', right.length ? right : [['Status', 'New']])]
  doc.setFont('helvetica', 'normal')
  const ch = Math.max(...cards.map((c) => c.h))
  room(ch)
  cards.forEach((c) => {
    fill(PAPER); draw(LINE); doc.roundedRect(c.x, y, colW, ch, 8, 8, 'FD')
    fill(GOLD); doc.rect(c.x, y + 14, 3, 14, 'F')
    ink(MUTE); doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.text(c.label, c.x + 14, y + 24)
    let yy = y + 44
    c.lines.forEach((l) => {
      ink(MUTE); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.8); doc.text(l.a, c.x + 14, yy)
      ink(INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(9.6); doc.text(l.b, c.x + 14 + 92, yy)
      yy += Math.max(15, l.b.length * 12.5)
    })
  })
  y += ch + 22

  // free-form sections
  for (const s of spec.sections || []) {
    const rows = (s.rows || []).filter(([, v]) => v !== undefined && v !== '')
    if (!rows.length) continue
    room(40)
    fill(INK); doc.roundedRect(M, y, 4, 16, 2, 2, 'F'); ink(INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.text(s.heading, M + 12, y + 12.5)
    y += 26
    rows.forEach(([a, b], i) => {
      const lines = doc.splitTextToSize(String(b), W - M * 2 - 160)
      const h = Math.max(24, lines.length * 12.5 + 12)
      room(h)
      if (i % 2 === 0) { fill(PAPER); doc.rect(M, y, W - M * 2, h, 'F') }
      ink(MUTE); doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text(a, M + 10, y + 15)
      ink(INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(9.8); doc.text(lines, M + 150, y + 15)
      y += h
    })
    y += 18
  }

  // items table
  const T = spec.table
  if (T && T.rows.length) {
    room(70)
    const widths = (T.widths || T.head.map(() => 1 / T.head.length)).map((w) => w * (W - M * 2))
    const al = T.align || T.head.map(() => 'l')
    const xs = widths.reduce((a, w, i) => (a.push((a[i] || M) + w), a), [M])
    const cell = (i, txt, yy, anchor) => { const a = al[i]; const px = a === 'r' ? xs[i + 1] - 8 : a === 'c' ? xs[i] + widths[i] / 2 : xs[i] + 8; doc.text(txt, px, yy, { align: a === 'r' ? 'right' : a === 'c' ? 'center' : 'left' }) }
    fill(INK); doc.roundedRect(M, y, W - M * 2, 26, 6, 6, 'F')
    ink([255, 255, 255]); doc.setFont('helvetica', 'bold'); doc.setFontSize(9)
    T.head.forEach((h, i) => cell(i, h.toUpperCase(), y + 17))
    y += 26
    T.rows.forEach((r, ri) => {
      const wraps = r.map((c, i) => doc.splitTextToSize(String(c), widths[i] - 16))
      const h = Math.max(30, Math.max(...wraps.map((w) => w.length)) * 12.5 + 14)
      room(h)
      if (ri % 2 === 1) { fill(PAPER); doc.rect(M, y, W - M * 2, h, 'F') }
      draw(LINE); doc.line(M, y + h, W - M, y + h)
      r.forEach((c, i) => {
        ink(i === 0 ? INK : [70, 62, 100]); doc.setFont('helvetica', i === 0 || i === r.length - 1 ? 'bold' : 'normal'); doc.setFontSize(9.6)
        const a = al[i]; const px = a === 'r' ? xs[i + 1] - 8 : a === 'c' ? xs[i] + widths[i] / 2 : xs[i] + 8
        doc.text(wraps[i], px, y + 18, { align: a === 'r' ? 'right' : a === 'c' ? 'center' : 'left' })
      })
      y += h
    })
    y += 14
  }

  // totals
  if (spec.totals?.length) {
    const bw = 230, bx = W - M - bw
    room(spec.totals.length * 24 + 12)
    spec.totals.forEach(([a, b, strong]) => {
      if (strong) { fill(GOLD); doc.roundedRect(bx, y, bw, 32, 7, 7, 'F'); ink(INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.text(a.toUpperCase(), bx + 14, y + 20.5); doc.setFontSize(13.5); doc.text(String(b), bx + bw - 14, y + 21, { align: 'right' }); y += 40 }
      else { ink(MUTE); doc.setFont('helvetica', 'normal'); doc.setFontSize(9.6); doc.text(a, bx + 14, y + 12); ink(INK); doc.setFont('helvetica', 'bold'); doc.text(String(b), bx + bw - 14, y + 12, { align: 'right' }); y += 22 }
    })
    y += 8
  }

  // notes
  if (spec.notes) {
    const lines = doc.splitTextToSize(spec.notes, W - M * 2 - 32)
    const h = lines.length * 12.5 + 34
    room(h + 6)
    fill(CREAM); draw(GOLD); doc.setLineWidth(0.8); doc.roundedRect(M, y, W - M * 2, h, 8, 8, 'FD'); doc.setLineWidth(0.5)
    ink(CORAL); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.text('NOTES', M + 16, y + 18)
    ink(INK); doc.setFont('helvetica', 'normal'); doc.setFontSize(9.8); doc.text(lines, M + 16, y + 33)
    y += h + 14
  }
  if (spec.footnote) { room(30); ink(MUTE); doc.setFont('helvetica', 'italic'); doc.setFontSize(9); doc.text(doc.splitTextToSize(spec.footnote, W - M * 2), M, y + 10) }

  // footer on every page
  const n = doc.getNumberOfPages()
  for (let p = 1; p <= n; p++) {
    doc.setPage(p)
    draw(LINE); doc.line(M, H - 62, W - M, H - 62)
    doc.addImage(logoDark, 'PNG', M, H - 54, 52, 19)
    ink(MUTE); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.2)
    doc.text([`${brand.email}   |   ${brand.phone || ''}   |   ${brand.siteUrl || 'noxdigital.co.ke'}`, brand.location || 'Eldoret, Kenya'], M + 62, H - 46)
    doc.text(`Page ${p} of ${n}`, W - M, H - 40, { align: 'right' })
  }
  return doc.output('blob')
}

export async function buildDocx(spec) {
  const D = await import('docx')
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, ImageRun, BorderStyle, Footer, Header, PageNumber } = D
  const k = KINDS[spec.kind] || KINDS.enquiry
  const title = spec.title || k.title
  const logoBuf = await (await fetch(await logoPng('#ffffff', '#f5a524'))).arrayBuffer()
  const logoDark = await (await fetch(await logoPng())).arrayBuffer()
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
  const noB = { top: none, bottom: none, left: none, right: none }
  const thin = { style: BorderStyle.SINGLE, size: 4, color: hex(LINE) }
  const run = (t, o = {}) => new TextRun({ text: String(t ?? ''), font: 'Calibri', size: 20, color: hex(INK), ...o })
  const para = (children, o = {}) => new Paragraph({ children: Array.isArray(children) ? children : [children], spacing: { after: 60 }, ...o })
  const cell = (children, o = {}) => new TableCell({ children: Array.isArray(children) ? children : [children], margins: { top: 90, bottom: 90, left: 140, right: 140 }, ...o })
  const FULL = 9900

  const head = new Table({
    width: { size: FULL, type: WidthType.DXA }, columnWidths: [4000, 5900],
    rows: [new TableRow({ children: [
      cell(para(new ImageRun({ data: logoBuf, type: 'png', transformation: { width: 140, height: 51 } })), { shading: { type: ShadingType.CLEAR, fill: hex(INK) }, borders: noB, margins: { top: 200, bottom: 200, left: 220, right: 100 } }),
      cell([para(run(title.toUpperCase(), { bold: true, size: 38, color: 'FFFFFF' }), { alignment: AlignmentType.RIGHT }), para(run(`Ref ${spec.ref}   |   ${fmtDate(spec.date)}`, { color: 'EBE2FA', size: 19 }), { alignment: AlignmentType.RIGHT })], { shading: { type: ShadingType.CLEAR, fill: hex(INK) }, borders: noB, margins: { top: 200, bottom: 200, left: 100, right: 220 } }),
    ] })],
  })
  const stripe = new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 24, color: hex(GOLD), space: 0 } }, spacing: { after: 220 } })

  const kv = (label, rows) => new TableCell({
    width: { size: 4900, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: hex(PAPER) }, borders: { top: thin, bottom: thin, left: thin, right: thin }, margins: { top: 120, bottom: 120, left: 180, right: 180 },
    children: [para(run(label, { bold: true, size: 16, color: hex(CORAL) })), ...rows.map(([a, b]) => para([run(a + '  ', { color: hex(MUTE), size: 18 }), run(b, { bold: true })]))],
  })
  const cust = spec.customer || {}
  const left = [['Name', cust.name], ['Phone', cust.phone], ['Email', cust.email], ['Location', cust.location], ...(cust.extra || [])].filter(([, v]) => v)
  const info = new Table({ width: { size: FULL, type: WidthType.DXA }, columnWidths: [4950, 4950], borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none }, rows: [new TableRow({ children: [kv('PREPARED FOR', left.length ? left : [['Customer', 'Not provided']]), kv('DETAILS', spec.meta?.length ? spec.meta : [['Status', 'New']])] })] })

  const blocks = [head, stripe, info, para('')]
  for (const s of spec.sections || []) {
    const rows = (s.rows || []).filter(([, v]) => v !== undefined && v !== '')
    if (!rows.length) continue
    blocks.push(para(run(s.heading, { bold: true, size: 24 }), { spacing: { before: 240, after: 100 } }))
    blocks.push(new Table({ width: { size: FULL, type: WidthType.DXA }, columnWidths: [2700, 7200], rows: rows.map(([a, b], i) => new TableRow({ children: [
      cell(para(run(a, { color: hex(MUTE) })), { width: { size: 2700, type: WidthType.DXA }, shading: i % 2 ? undefined : { type: ShadingType.CLEAR, fill: hex(PAPER) }, borders: { top: none, left: none, right: none, bottom: thin } }),
      cell(para(run(b, { bold: true })), { width: { size: 7200, type: WidthType.DXA }, shading: i % 2 ? undefined : { type: ShadingType.CLEAR, fill: hex(PAPER) }, borders: { top: none, left: none, right: none, bottom: thin } }),
    ] })) }))
  }
  const T = spec.table
  if (T && T.rows.length) {
    const ws = (T.widths || T.head.map(() => 1 / T.head.length)).map((w) => Math.round(w * FULL))
    const al = (a) => (a === 'r' ? AlignmentType.RIGHT : a === 'c' ? AlignmentType.CENTER : AlignmentType.LEFT)
    blocks.push(para(''))
    blocks.push(new Table({ width: { size: FULL, type: WidthType.DXA }, columnWidths: ws, rows: [
      new TableRow({ tableHeader: true, children: T.head.map((h, i) => cell(para(run(h.toUpperCase(), { bold: true, size: 17, color: 'FFFFFF' }), { alignment: al(T.align?.[i]) }), { width: { size: ws[i], type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: hex(INK) }, borders: noB })) }),
      ...T.rows.map((r, ri) => new TableRow({ children: r.map((c, i) => cell(para(run(c, { bold: i === 0 || i === r.length - 1 }), { alignment: al(T.align?.[i]) }), { width: { size: ws[i], type: WidthType.DXA }, shading: ri % 2 ? { type: ShadingType.CLEAR, fill: hex(PAPER) } : undefined, borders: { top: none, left: none, right: none, bottom: thin } })) })),
    ] }))
  }
  if (spec.totals?.length) {
    blocks.push(para(''))
    blocks.push(new Table({ width: { size: 4300, type: WidthType.DXA }, alignment: AlignmentType.RIGHT, columnWidths: [2200, 2100], rows: spec.totals.map(([a, b, strong]) => new TableRow({ children: [
      cell(para(run(a, { bold: !!strong, color: strong ? hex(INK) : hex(MUTE), size: strong ? 24 : 19 })), { width: { size: 2200, type: WidthType.DXA }, shading: strong ? { type: ShadingType.CLEAR, fill: hex(GOLD) } : undefined, borders: noB }),
      cell(para(run(b, { bold: true, size: strong ? 26 : 19 }), { alignment: AlignmentType.RIGHT }), { width: { size: 2100, type: WidthType.DXA }, shading: strong ? { type: ShadingType.CLEAR, fill: hex(GOLD) } : undefined, borders: noB }),
    ] })) }))
  }
  if (spec.notes) {
    blocks.push(para(''))
    blocks.push(new Table({ width: { size: FULL, type: WidthType.DXA }, columnWidths: [FULL], rows: [new TableRow({ children: [cell([para(run('NOTES', { bold: true, size: 16, color: hex(CORAL) })), para(run(spec.notes))], { shading: { type: ShadingType.CLEAR, fill: hex(CREAM) }, borders: { top: { style: BorderStyle.SINGLE, size: 6, color: hex(GOLD) }, bottom: { style: BorderStyle.SINGLE, size: 6, color: hex(GOLD) }, left: { style: BorderStyle.SINGLE, size: 6, color: hex(GOLD) }, right: { style: BorderStyle.SINGLE, size: 6, color: hex(GOLD) } }, margins: { top: 140, bottom: 140, left: 200, right: 200 } })] })] }))
  }
  if (spec.footnote) blocks.push(para(run(spec.footnote, { italics: true, color: hex(MUTE), size: 18 }), { spacing: { before: 200 } }))

  const d = new Document({
    creator: 'NOX Digital', title: `${title} ${spec.ref}`,
    sections: [{
      properties: { page: { margin: { top: 500, bottom: 1100, left: 760, right: 760 } } },
      children: blocks,
      footers: { default: new Footer({ children: [
        new Paragraph({ border: { top: { style: BorderStyle.SINGLE, size: 4, color: hex(LINE), space: 6 } }, children: [new ImageRun({ data: logoDark, type: 'png', transformation: { width: 52, height: 19 } }), run(`    ${brand.email}  |  ${brand.phone || ''}  |  ${brand.siteUrl || 'noxdigital.co.ke'}  |  ${brand.location || 'Eldoret, Kenya'}`, { size: 16, color: hex(MUTE) })] }),
        new Paragraph({ alignment: AlignmentType.RIGHT, children: [run('Page ', { size: 16, color: hex(MUTE) }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: hex(MUTE), font: 'Calibri' })] }),
      ] }) },
    }],
  })
  return Packer.toBlob(d)
}

export const blobToBase64 = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(b) })
export function saveBlob(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}
export const fileName = (spec, ext) => `NOX-Digital-${(KINDS[spec.kind] || KINDS.enquiry).file}-${slugName(spec.ref)}.${ext}`
export async function makeDocs(spec, which = ['pdf', 'docx']) {
  const out = {}
  if (which.includes('pdf')) out.pdf = await buildPdf(spec)
  if (which.includes('docx')) out.docx = await buildDocx(spec)
  return out
}
export const downloadDoc = async (spec, ext) => saveBlob(await (ext === 'pdf' ? buildPdf(spec) : buildDocx(spec)), fileName(spec, ext))
export { money }
