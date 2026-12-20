// Branded PDF for orders, quotes and enquiries, in NOX black & white.
// Generated in the browser (jsPDF loads only when needed) so the customer can download or share it instantly,
// and the same file is emailed to NOX Digital.
import { brand } from '../data.js'

const INK = [10, 10, 10], MUTE = [96, 96, 92], LINE = [204, 204, 200], PAPER = [244, 244, 242], WHITE = [255, 255, 255], SOFT = [190, 190, 186]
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

// the real NOX brush logo (white on black header, black on the footer), cached after the first load
const logoCache = {}
async function logo(color) {
  if (logoCache[color]) return logoCache[color]
  try {
    const r = await fetch(`/brand/logo-${color}.png`)
    if (!r.ok) throw new Error('logo')
    const b = await r.blob()
    logoCache[color] = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(b) })
  } catch { logoCache[color] = null }
  return logoCache[color]
}

export const warmPdf = () => { import('jspdf').catch(() => {}); logo('white'); logo('black') }

/* spec = { kind, ref, date, title?, customer:{name,phone,email,location}, meta:[[k,v]], sections:[{heading, rows:[[k,v]]}],
            table:{head:[], rows:[[]], align:['l','c','r','r'], widths:[.5,.1,.2,.2]}, totals:[[k,v,strong]], notes, footnote } */

export async function buildPdf(spec) {
  const [{ jsPDF }, logoW, logoB] = await Promise.all([import('jspdf'), logo('white'), logo('black')])
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true })
  doc.setProperties({ title: `${spec.title || KINDS[spec.kind]?.title || 'Request'} ${spec.ref}`, author: 'NOX Digital', creator: 'NOX Digital' })
  const W = 595.28, H = 841.89, M = 42
  const fill = (c) => doc.setFillColor(...c), ink = (c) => doc.setTextColor(...c), draw = (c) => doc.setDrawColor(...c)
  const k = KINDS[spec.kind] || KINDS.enquiry
  const title = spec.title || k.title

  const header = (first) => {
    const h = first ? 108 : 54
    fill(INK); doc.rect(0, 0, W, h, 'F')
    if (first) {
      if (logoW) doc.addImage(logoW, 'PNG', M, 20, 100, 45)
      else { ink(WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(30); doc.text('NOX', M, 52) }
      ink(WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.text(title.toUpperCase(), W - M, 46, { align: 'right' })
      doc.setFont('courier', 'normal'); doc.setFontSize(9); ink(SOFT)
      doc.text(`REF ${spec.ref}   ${fmtDate(spec.date)}`, W - M, 64, { align: 'right' })
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); ink(SOFT)
      doc.text('Websites, apps, POS systems, branding and ICT  |  Eldoret, Kenya', M, 92)
    } else {
      if (logoW) doc.addImage(logoW, 'PNG', M, 11, 66, 30)
      ink(WHITE); doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text(`${title}   |   ${spec.ref}`, W - M, 31, { align: 'right' })
    }
    // thin white keyline under the band, so the black reads as printed ink
    draw(WHITE); doc.setLineWidth(0.6); doc.line(0, h + 3, W, h + 3)
    doc.setLineWidth(0.5)
  }
  header(true)
  let y = 138
  const room = (h) => { if (y + h > H - 78) { doc.addPage(); header(false); y = 84 } }

  // customer + details
  const cust = spec.customer || {}
  const left = [['Name', cust.name], ['Phone / WhatsApp', cust.phone], ['Email', cust.email], ['Location', cust.location], ...(cust.extra || [])].filter(([, v]) => v)
  const right = spec.meta || []
  const colW = (W - M * 2 - 14) / 2
  const card = (x, label, rows) => {
    const lines = rows.map(([a, b]) => ({ a, b: doc.splitTextToSize(String(b), colW - 28 - 92) }))
    const h = 36 + lines.reduce((s, l) => s + Math.max(15, l.b.length * 12.5), 0)
    return { x, label, lines, h }
  }
  doc.setFont('helvetica', 'normal')
  const cards = [card(M, 'PREPARED FOR', left.length ? left : [['Customer', 'Not provided']]), card(M + colW + 14, 'DETAILS', right.length ? right : [['Status', 'New']])]
  const ch = Math.max(...cards.map((c) => c.h))
  room(ch)
  cards.forEach((c) => {
    fill(WHITE); draw(INK); doc.setLineWidth(1); doc.rect(c.x, y, colW, ch, 'S'); doc.setLineWidth(0.5)
    fill(INK); doc.rect(c.x, y, colW, 22, 'F')
    ink(WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.2); doc.text(c.label, c.x + 14, y + 14.5)
    let yy = y + 42
    c.lines.forEach((l) => {
      ink(MUTE); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.8); doc.text(l.a, c.x + 14, yy)
      ink(INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(9.6); doc.text(l.b, c.x + 14 + 92, yy)
      yy += Math.max(15, l.b.length * 12.5)
    })
  })
  y += ch + 24

  // free-form sections
  for (const s of spec.sections || []) {
    const rows = (s.rows || []).filter(([, v]) => v !== undefined && v !== '')
    if (!rows.length) continue
    room(44)
    fill(INK); doc.rect(M, y, 5, 16, 'F'); ink(INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.text(s.heading.toUpperCase(), M + 14, y + 12.5)
    y += 26
    rows.forEach(([a, b], i) => {
      const lines = doc.splitTextToSize(String(b), W - M * 2 - 168)
      const h = Math.max(26, lines.length * 12.5 + 14)
      room(h)
      if (i % 2 === 0) { fill(PAPER); doc.rect(M, y, W - M * 2, h, 'F') }
      draw(LINE); doc.line(M, y + h, W - M, y + h)
      ink(MUTE); doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text(a, M + 10, y + 16)
      ink(INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(9.8); doc.text(lines, M + 158, y + 16)
      y += h
    })
    y += 20
  }

  // items table
  const T = spec.table
  if (T && T.rows.length) {
    room(74)
    const widths = (T.widths || T.head.map(() => 1 / T.head.length)).map((w) => w * (W - M * 2))
    const al = T.align || T.head.map(() => 'l')
    const xs = widths.reduce((a, w, i) => (a.push((a[i] || M) + w), a), [M])
    const px = (i) => (al[i] === 'r' ? xs[i + 1] - 8 : al[i] === 'c' ? xs[i] + widths[i] / 2 : xs[i] + 8)
    const ax = (i) => (al[i] === 'r' ? 'right' : al[i] === 'c' ? 'center' : 'left')
    fill(INK); doc.rect(M, y, W - M * 2, 26, 'F')
    ink(WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.6)
    T.head.forEach((h, i) => doc.text(h.toUpperCase(), px(i), y + 17, { align: ax(i) }))
    y += 26
    T.rows.forEach((r, ri) => {
      const wraps = r.map((c, i) => doc.splitTextToSize(String(c), widths[i] - 16))
      const h = Math.max(32, Math.max(...wraps.map((w) => w.length)) * 12.5 + 16)
      room(h)
      if (ri % 2 === 1) { fill(PAPER); doc.rect(M, y, W - M * 2, h, 'F') }
      draw(LINE); doc.line(M, y + h, W - M, y + h)
      r.forEach((c, i) => {
        ink(i === 0 ? INK : [60, 60, 58]); doc.setFont('helvetica', i === 0 || i === r.length - 1 ? 'bold' : 'normal'); doc.setFontSize(9.6)
        doc.text(wraps[i], px(i), y + 19, { align: ax(i) })
      })
      y += h
    })
    draw(INK); doc.setLineWidth(1); doc.line(M, y, W - M, y); doc.setLineWidth(0.5)
    y += 16
  }

  // totals
  if (spec.totals?.length) {
    const bw = 240, bx = W - M - bw
    room(spec.totals.length * 26 + 14)
    spec.totals.forEach(([a, b, strong]) => {
      if (strong) {
        fill(INK); doc.rect(bx, y, bw, 34, 'F'); ink(WHITE); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5)
        doc.text(a.toUpperCase(), bx + 14, y + 21.5); doc.setFontSize(13.5); doc.text(String(b), bx + bw - 14, y + 22, { align: 'right' }); y += 42
      } else {
        ink(MUTE); doc.setFont('helvetica', 'normal'); doc.setFontSize(9.6); doc.text(a, bx + 14, y + 12)
        ink(INK); doc.setFont('helvetica', 'bold'); doc.text(String(b), bx + bw - 14, y + 12, { align: 'right' }); y += 22
      }
    })
    y += 8
  }

  // notes
  if (spec.notes) {
    const lines = doc.splitTextToSize(spec.notes, W - M * 2 - 32)
    const h = lines.length * 12.5 + 38
    room(h + 6)
    fill(WHITE); draw(INK); doc.setLineWidth(0.9); doc.setLineDashPattern([3, 2], 0); doc.rect(M, y, W - M * 2, h, 'S'); doc.setLineDashPattern([], 0); doc.setLineWidth(0.5)
    ink(INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.text('NOTES', M + 16, y + 19)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.8); doc.text(lines, M + 16, y + 34)
    y += h + 14
  }
  if (spec.footnote) { room(30); ink(MUTE); doc.setFont('helvetica', 'italic'); doc.setFontSize(9); doc.text(doc.splitTextToSize(spec.footnote, W - M * 2), M, y + 10) }

  // footer on every page
  const n = doc.getNumberOfPages()
  for (let p = 1; p <= n; p++) {
    doc.setPage(p)
    draw(INK); doc.setLineWidth(1); doc.line(M, H - 64, W - M, H - 64); doc.setLineWidth(0.5)
    if (logoB) doc.addImage(logoB, 'PNG', M, H - 56, 52, 24)
    ink(MUTE); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.2)
    doc.text([`${brand.email}   |   ${brand.phone || ''}   |   ${brand.siteUrl || 'noxdigital.co.ke'}`, brand.location || 'Eldoret, Kenya'], M + 66, H - 46)
    doc.text(`Page ${p} of ${n}`, W - M, H - 40, { align: 'right' })
  }
  return doc.output('blob')
}

export const blobToBase64 = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(b) })
export function saveBlob(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}
export const fileName = (spec, ext = 'pdf') => `NOX-Digital-${(KINDS[spec.kind] || KINDS.enquiry).file}-${slugName(spec.ref)}.${ext}`
export async function makeDocs(spec) {
  return { pdf: await buildPdf(spec) }
}
export const downloadDoc = async (spec) => saveBlob(await buildPdf(spec), fileName(spec, 'pdf'))
export { money }
