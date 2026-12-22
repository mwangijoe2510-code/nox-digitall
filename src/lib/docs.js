// Branded PDF for orders, quotes, enquiries and audit requests, in NOX black & white.
// Generated in the browser (jsPDF loads only when needed) so the customer can download or share it instantly,
// and the same file is emailed to NOX Digital.
import { brand } from '../data.js'

const INK = [10, 10, 10], MUTE = [96, 96, 92], LINE = [204, 204, 200], PAPER = [244, 244, 242], WHITE = [255, 255, 255], SOFT = [190, 190, 186], GHOST = [226, 226, 222]
const money = (n) => 'KES ' + Math.round(Number(n) || 0).toLocaleString('en-KE')
export const fmtDate = (d = new Date()) => new Date(d).toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' })
const shortDate = (d = new Date()) => new Date(d).toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()
const slugName = (s) => String(s || '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')

export const KINDS = {
  order: { title: 'Order Form', code: 'ORD', file: 'Order', stamp: 'ORDER RECEIVED', status: 'Awaiting confirmation', next: 'Confirm on WhatsApp' },
  enquiry: { title: 'Project Enquiry', code: 'ENQ', file: 'Enquiry', stamp: 'RECEIVED', status: 'Received', next: 'Reply within hours' },
  quote: { title: 'Quotation Request', code: 'QTE', file: 'Quote-Request', stamp: 'REQUEST SENT', status: 'Estimate received', next: 'Written quote follows' },
  audit: { title: 'Website Audit Request', code: 'AUD', file: 'Audit-Request', stamp: 'REQUEST SENT', status: 'Review requested', next: 'Expert review follows' },
}
export const newRef = (kind) => `NOX-${KINDS[kind]?.code || 'REQ'}-${Math.random().toString(36).slice(2, 6).toUpperCase()}${Date.now().toString().slice(-3)}`

// What the customer is told, in plain words. Used when a request does not carry its own text.
const INTRO = {
  enquiry: (n, d) => `Thank you${n}, for getting in touch with NOX Digital. This is your copy of the enquiry you sent us on ${d}. It records exactly what you asked for, so nothing is lost between your phone and our team. We have it, and we will reply on WhatsApp or by email.`,
  order: (n, d) => `Thank you${n}, for your order. This document lists what you chose on ${d} and the total at the time of ordering. It is an order request: we confirm stock, delivery and payment with you on WhatsApp before anything is sent out, so you never pay for something we cannot supply.`,
  quote: (n, d) => `Thank you${n}, for using the NOX Digital cost estimator on ${d}. The range below shows what a project like yours usually costs in Kenya shillings. It is a guide to help you plan; a written fixed-price quotation follows once we have talked through the details.`,
  audit: (n, d) => `Thank you${n}, for asking NOX Digital to look at your website. On ${d} you ran our quick self-check; the points below are what it flagged. Send us your website link and we will return a full expert review with clear priorities.`,
}
const STEPS = {
  enquiry: [['We read your brief', 'Your request goes straight to the team the moment you send it.'], ['We reach out', 'A short call or WhatsApp chat to get the details right.'], ['You get a quote', 'A written, fixed price. No surprises, nothing hidden.'], ['We build and launch', 'A clear timeline is agreed before any work starts.']],
  order: [['Order received', 'Your items are held for you while we check stock.'], ['We confirm', 'Availability and delivery cost, sent to you on WhatsApp.'], ['You pay', 'M-Pesa or cash on delivery, whichever suits you.'], ['We deliver', 'Your order is packed and sent to the location you gave.']],
  quote: [['Estimate in hand', 'You now have a realistic range to plan your budget around.'], ['We talk it through', 'A short call to confirm what you really need.'], ['Fixed-price quote', 'A written quotation with exactly what is included.'], ['Start when ready', 'A clear timeline is agreed before any work begins.']],
  audit: [['Self-check done', 'You have a first view of where the site stands today.'], ['Send your link', 'Reply with your website address on WhatsApp or email.'], ['Expert review', 'We go through speed, search, design and trust signals.'], ['Clear next steps', 'A short list of fixes, in the order that matters.']],
}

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

// small product photos for orders: loaded, flattened onto white and turned black & white so they match the page
const thumbCache = {}
async function thumb(url) {
  if (!url) return null
  if (url in thumbCache) return thumbCache[url]
  try {
    const r = await fetch(url)
    if (!r.ok) throw new Error('img')
    const bmp = await createImageBitmap(await r.blob())
    const w = 132, h = Math.round((w * bmp.height) / bmp.width)
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h
    const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(bmp, 0, 0, w, h)
    const d = cx.getImageData(0, 0, w, h), p = d.data
    for (let i = 0; i < p.length; i += 4) { const g = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) | 0; p[i] = p[i + 1] = p[i + 2] = Math.min(255, g + 6) }
    cx.putImageData(d, 0, 0)
    thumbCache[url] = { data: cv.toDataURL('image/jpeg', 0.82), w, h }
  } catch { thumbCache[url] = null }
  return thumbCache[url]
}

async function qrModules(text) {
  try {
    const mod = await import('qrcode-generator')
    const make = mod.default || mod
    const q = make(0, 'M'); q.addData(text); q.make()
    const n = q.getModuleCount()
    return { n, dark: (r, c) => q.isDark(r, c) }
  } catch { return null }
}

export const warmPdf = () => { import('jspdf').catch(() => {}); import('qrcode-generator').catch(() => {}); logo('white'); logo('black') }

/* spec = { kind, ref, date, title?, intro?, status?, customer:{name,phone,email,location,extra}, meta:[[k,v]],
            services:[{title,text,includes:[]}], message:{heading,text}, sections:[{heading, rows:[[k,v]]}],
            table:{head:[], rows:[[]], align:['l','c','r','r'], widths:[.5,.1,.2,.2], imgs:[url]}, totals:[[k,v,strong]],
            steps:[[title,text]], notes, footnote } */

export async function buildPdf(spec) {
  const T = spec.table
  const [{ jsPDF }, logoW, logoB, qr, ...imgs] = await Promise.all([
    import('jspdf'), logo('white'), logo('black'),
    qrModules(`https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(`Hello NOX Digital, I am following up on ${spec.ref}`)}`),
    ...((T && T.imgs) || []).map((u) => thumb(u)),
  ])
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true })
  const k = KINDS[spec.kind] || KINDS.enquiry
  const title = spec.title || k.title
  doc.setProperties({ title: `${title} ${spec.ref}`, subject: `${title} for NOX Digital`, author: 'NOX Digital', creator: 'NOX Digital', keywords: 'NOX Digital, Eldoret, Kenya' })
  const W = 595.28, H = 841.89, M = 42, CW = W - M * 2
  const fill = (c) => doc.setFillColor(...c), ink = (c) => doc.setTextColor(...c), draw = (c) => doc.setDrawColor(...c)
  const font = (s, z) => { doc.setFont('helvetica', s); doc.setFontSize(z) }
  const track = (txt, x, yy, o) => doc.text(txt, x, yy, o)

  const header = (first) => {
    const h = first ? 118 : 54
    fill(INK); doc.rect(0, 0, W, h, 'F')
    if (first) {
      if (logoW) doc.addImage(logoW, 'PNG', M, 22, 104, 47)
      else { ink(WHITE); font('bold', 30); doc.text('NOX', M, 54) }
      font('normal', 8.6); ink(SOFT)
      doc.text('Websites, apps, POS systems, branding and ICT', M, 94)
      doc.text(`${brand.location || 'Eldoret, Kenya'}   |   ${brand.siteUrl || 'noxdigital.co.ke'}`, M, 106)
      ink(SOFT); font('bold', 8); track(k.title.toUpperCase().split('').join(' '), W - M, 36, { align: 'right' })
      ink(WHITE); font('bold', 22); doc.text(spec.ref, W - M, 64, { align: 'right' })
      font('normal', 9); ink(SOFT); doc.text(`Issued ${fmtDate(spec.date)}`, W - M, 82, { align: 'right' })
    } else {
      if (logoW) doc.addImage(logoW, 'PNG', M, 11, 66, 30)
      ink(WHITE); font('normal', 9); doc.text(`${title}   |   ${spec.ref}`, W - M, 31, { align: 'right' })
    }
    // thin white keyline under the band, so the black reads as printed ink
    draw(WHITE); doc.setLineWidth(0.6); doc.line(0, h + 3, W, h + 3)
    doc.setLineWidth(0.5)
  }
  header(true)
  let y = 136
  const room = (h) => { if (y + h > H - 78) { doc.addPage(); header(false); y = 84 } }
  const sectionTitle = (t, sub) => {
    room(40)
    fill(INK); doc.rect(M, y, 5, 16, 'F'); ink(INK); font('bold', 11.5); doc.text(t.toUpperCase(), M + 14, y + 12.5)
    if (sub) { font('normal', 8.8); ink(MUTE); doc.text(sub, W - M, y + 12.5, { align: 'right' }) }
    y += 28
  }

  // summary strip
  {
    const cells = [['REFERENCE', spec.ref], ['ISSUED', shortDate(spec.date)], ['STATUS', spec.status || k.status], ['NEXT STEP', k.next]]
    const cw = CW / 4, h = 44
    fill(PAPER); doc.rect(M, y, CW, h, 'F'); draw(INK); doc.setLineWidth(1); doc.line(M, y, W - M, y); doc.setLineWidth(0.5)
    cells.forEach(([a, b], i) => {
      const x = M + i * cw
      if (i) { draw(LINE); doc.line(x, y + 8, x, y + h - 8) }
      ink(MUTE); font('bold', 7); doc.text(a.split('').join(' '), x + 12, y + 17)
      ink(INK); font('bold', i === 0 ? 8.6 : 9.4); doc.text(doc.splitTextToSize(b, cw - 16)[0], x + 12, y + 33)
    })
    y += h + 22
  }

  // greeting + stamp
  {
    const cust = spec.customer || {}
    const first = String(cust.name || '').trim().split(/\s+/)[0]
    const text = spec.intro || (INTRO[spec.kind] || INTRO.enquiry)(first ? ` ${first}` : '', fmtDate(spec.date))
    const tw = CW - 150
    font('normal', 10.2); ink([40, 40, 38])
    const lines = doc.splitTextToSize(text, tw)
    const h = Math.max(lines.length * 14.2 + 6, 84)
    room(h + 10)
    doc.text(lines, M, y + 10, { lineHeightFactor: 1.38 })
    // rubber-stamp, slightly tilted
    const cx = W - M - 62, cy = y + 38, a = (-8 * Math.PI) / 180
    const pts = (w, hh) => [[-w, -hh], [w, -hh], [w, hh], [-w, hh]].map(([px, py]) => [cx + px * Math.cos(a) - py * Math.sin(a), cy + px * Math.sin(a) + py * Math.cos(a)])
    draw(INK); doc.setLineWidth(1.6)
    const poly = (p) => p.forEach((q, i) => doc.line(q[0], q[1], p[(i + 1) % 4][0], p[(i + 1) % 4][1]))
    poly(pts(62, 31)); doc.setLineWidth(0.6); poly(pts(57, 26))
    ink(INK); font('bold', k.stamp.length > 10 ? 11.5 : 14); doc.text(k.stamp, cx, cy + 1, { align: 'center', angle: 8 })
    font('normal', 7.4); doc.text(shortDate(spec.date), cx + 1, cy + 14, { align: 'center', angle: 8 })
    doc.setLineWidth(0.5)
    y += h + 14
  }

  // customer + details
  const cust = spec.customer || {}
  const left = [['Name', cust.name], ['Phone / WhatsApp', cust.phone], ['Email', cust.email], ['Location', cust.location], ...(cust.extra || [])].filter(([, v]) => v)
  const right = spec.meta || []
  const colW = (W - M * 2 - 14) / 2
  const card = (x, label, rows) => {
    font('bold', 9.6)
    const lines = rows.map(([a, b]) => ({ a, b: doc.splitTextToSize(String(b), colW - 28 - 92) }))
    const h = 36 + lines.reduce((s, l) => s + Math.max(15, l.b.length * 12.5), 0)
    return { x, label, lines, h }
  }
  font('normal', 9)
  const cards = [card(M, 'PREPARED FOR', left.length ? left : [['Customer', 'Not provided']]), card(M + colW + 14, 'DETAILS', right.length ? right : [['Status', 'New']])]
  const ch = Math.max(...cards.map((c) => c.h))
  room(ch)
  cards.forEach((c) => {
    fill(WHITE); draw(INK); doc.setLineWidth(1); doc.rect(c.x, y, colW, ch, 'S'); doc.setLineWidth(0.5)
    fill(INK); doc.rect(c.x, y, colW, 22, 'F')
    ink(WHITE); font('bold', 8.2); doc.text(c.label.split('').join(' '), c.x + 14, y + 14.5)
    let yy = y + 42
    c.lines.forEach((l) => {
      ink(MUTE); font('normal', 8.8); doc.text(l.a, c.x + 14, yy)
      ink(INK); font('bold', 9.6); doc.text(l.b, c.x + 14 + 92, yy)
      yy += Math.max(15, l.b.length * 12.5)
    })
  })
  y += ch + 26

  // score gauge (audit)
  if (spec.gauge) {
    const g = spec.gauge, pct = Math.max(0, Math.min(1, g.value / (g.max || 100)))
    room(84)
    sectionTitle(g.label || 'Score')
    ink(INK); font('bold', 40); doc.text(String(g.value), M, y + 32)
    const nw = doc.getTextWidth(String(g.value))
    font('normal', 12); ink(MUTE); doc.text(`/ ${g.max || 100}`, M + nw + 6, y + 32)
    const bx = M + 150, bw = W - M - bx
    draw(INK); doc.setLineWidth(1); doc.rect(bx, y + 8, bw, 16, 'S'); fill(INK); doc.rect(bx, y + 8, bw * pct, 16, 'F'); doc.setLineWidth(0.5)
    for (let t = 1; t < 10; t++) { draw(t / 10 < pct ? WHITE : LINE); doc.line(bx + (bw * t) / 10, y + 10, bx + (bw * t) / 10, y + 22) }
    if (g.caption) { ink(MUTE); font('normal', 9.2); doc.text(g.caption, bx, y + 40) }
    y += 64
  }

  // services, each with what it covers
  if (spec.services?.length) {
    sectionTitle('Services requested', `${spec.services.length} selected`)
    spec.services.forEach((s, i) => {
      font('normal', 9.2)
      const body = doc.splitTextToSize(String(s.text || ''), CW - 66)
      font('normal', 8.4)
      const inc = s.includes?.length ? doc.splitTextToSize('Typically includes: ' + s.includes.slice(0, 3).join('  /  '), CW - 66) : []
      const h = 18 + 14 + body.length * 12 + (inc.length ? inc.length * 11 + 6 : 0) + 14
      room(h)
      if (i % 2 === 0) { fill(PAPER); doc.rect(M, y, CW, h, 'F') }
      draw(LINE); doc.line(M, y + h, W - M, y + h)
      ink(GHOST); font('bold', 26); doc.text(String(i + 1).padStart(2, '0'), M + 12, y + 33)
      ink(INK); font('bold', 11); doc.text(s.title, M + 56, y + 21)
      ink([60, 60, 58]); font('normal', 9.2); doc.text(body, M + 56, y + 36)
      if (inc.length) { ink(MUTE); font('normal', 8.4); doc.text(inc, M + 56, y + 36 + body.length * 12 + 6) }
      y += h
    })
    y += 22
  }

  // the customer's own words
  if (spec.message?.text) {
    const m = spec.message
    font('normal', 10.4)
    const lines = doc.splitTextToSize(String(m.text), CW - 64)
    const h = lines.length * 15 + 40
    room(h + 36)
    sectionTitle(m.heading || 'Your message')
    fill(INK); doc.rect(M, y, 3, h - 6, 'F')
    ink(GHOST); font('bold', 54); doc.text('"', M + 14, y + 44)
    ink(INK); font('normal', 10.4); doc.text(lines, M + 44, y + 18, { lineHeightFactor: 1.42 })
    y += h + 14
  }

  // free-form sections (spec.sections before the table, spec.after once the totals are shown)
  const renderSections = (list) => { for (const s of list || []) {
    const rows = (s.rows || []).filter(([, v]) => v !== undefined && v !== '')
    if (!rows.length) continue
    sectionTitle(s.heading)
    rows.forEach(([a, b], i) => {
      font('bold', 9.8)
      const lines = doc.splitTextToSize(String(b), CW - 168)
      const h = Math.max(26, lines.length * 12.5 + 14)
      room(h)
      if (i % 2 === 0) { fill(PAPER); doc.rect(M, y, CW, h, 'F') }
      draw(LINE); doc.line(M, y + h, W - M, y + h)
      ink(MUTE); font('normal', 9); doc.text(a, M + 10, y + 16)
      ink(INK); font('bold', 9.8); doc.text(lines, M + 158, y + 16)
      y += h
    })
    y += 20
  } }
  renderSections(spec.sections)

  // items table (photos on orders)
  if (T && T.rows.length) {
    sectionTitle(spec.kind === 'order' ? 'Your items' : 'Estimate breakdown')
    const hasImg = imgs.some(Boolean)
    const base = (T.widths || T.head.map(() => 1 / T.head.length)).map((w) => w * CW)
    const off = hasImg ? 54 : 0
    const widths = base.map((w, i) => (i === 0 ? w - off : w))
    const al = T.align || T.head.map(() => 'l')
    const x0 = M + off
    const xs = widths.reduce((a, w, i) => (a.push((a[i] || x0) + w), a), [x0])
    const px = (i) => (al[i] === 'r' ? xs[i + 1] - 8 : al[i] === 'c' ? xs[i] + widths[i] / 2 : xs[i] + 8)
    const ax = (i) => (al[i] === 'r' ? 'right' : al[i] === 'c' ? 'center' : 'left')
    fill(INK); doc.rect(M, y, CW, 26, 'F')
    ink(WHITE); font('bold', 8.6)
    T.head.forEach((h, i) => doc.text(h.toUpperCase(), px(i), y + 17, { align: ax(i) }))
    y += 26
    T.rows.forEach((r, ri) => {
      font('bold', 9.6)
      const wraps = r.map((c, i) => doc.splitTextToSize(String(c), widths[i] - 16))
      const h = Math.max(hasImg ? 60 : 32, Math.max(...wraps.map((w) => w.length)) * 12.5 + 16)
      room(h)
      if (ri % 2 === 1) { fill(PAPER); doc.rect(M, y, CW, h, 'F') }
      draw(LINE); doc.line(M, y + h, W - M, y + h)
      const im = imgs[ri]
      if (hasImg && im) {
        const ih = Math.min(h - 10, 50), iw = Math.min(40, (ih * im.w) / im.h)
        fill(WHITE); draw(LINE); doc.rect(M + 6, y + (h - ih) / 2 - 1, 44, ih + 2, 'FD')
        doc.addImage(im.data, 'JPEG', M + 8 + (40 - iw) / 2, y + (h - ih) / 2, iw, ih)
      }
      r.forEach((c, i) => {
        ink(i === 0 ? INK : [60, 60, 58]); font(i === 0 || i === r.length - 1 ? 'bold' : 'normal', 9.6)
        doc.text(wraps[i], px(i), y + 19, { align: ax(i) })
      })
      y += h
    })
    draw(INK); doc.setLineWidth(1); doc.line(M, y, W - M, y); doc.setLineWidth(0.5)
    y += 16
  }

  // totals
  if (spec.totals?.length) {
    const bw = 250, bx = W - M - bw
    room(spec.totals.length * 26 + 14)
    spec.totals.forEach(([a, b, strong]) => {
      if (strong) {
        font('bold', 10.5); const aw = doc.getTextWidth(a.toUpperCase()); font('bold', 13.5); const vw = doc.getTextWidth(String(b))
        const stack = aw + vw + 40 > bw
        fill(INK); doc.rect(bx, y, bw, stack ? 54 : 36, 'F'); ink(WHITE)
        if (stack) {
          font('bold', 8.6); doc.text(a.toUpperCase().split('').join(' '), bx + 14, y + 19); font('bold', 15); doc.text(String(b), bx + 14, y + 41); y += 62
        } else {
          font('bold', 10.5); doc.text(a.toUpperCase(), bx + 14, y + 22.5); font('bold', 13.5); doc.text(String(b), bx + bw - 14, y + 23, { align: 'right' }); y += 44
        }
      } else {
        ink(MUTE); font('normal', 9.6); doc.text(a, bx + 14, y + 12)
        ink(INK); font('bold', 9.6); doc.text(String(b), bx + bw - 14, y + 12, { align: 'right' }); y += 22
      }
    })
    y += 14
  }

  renderSections(spec.after)

  // what happens next
  {
    const steps = spec.steps || STEPS[spec.kind] || STEPS.enquiry
    const sw = CW / steps.length
    font('normal', 8.8)
    const bodies = steps.map(([, d]) => doc.splitTextToSize(d, sw - 14))
    const h = 70 + Math.max(...bodies.map((b) => b.length)) * 11.4
    room(h + 36)
    sectionTitle('What happens next')
    draw(INK); doc.setLineWidth(1); doc.line(M, y + 5, W - M, y + 5); doc.setLineWidth(0.5)
    steps.forEach(([t], i) => {
      const x = M + i * sw
      fill(INK); doc.rect(x, y, 10, 10, 'F')
      ink(INK); font('bold', 21); doc.text(String(i + 1).padStart(2, '0'), x, y + 36)
      font('bold', 9.8); doc.text(doc.splitTextToSize(t, sw - 16), x, y + 54)
      ink(MUTE); font('normal', 8.8); doc.text(bodies[i], x, y + 68, { lineHeightFactor: 1.3 })
    })
    y += h + 8
  }

  // notes
  if (spec.notes) {
    font('normal', 9.8)
    const lines = doc.splitTextToSize(spec.notes, CW - 32)
    const h = lines.length * 12.5 + 38
    room(h + 6)
    fill(WHITE); draw(INK); doc.setLineWidth(0.9); doc.setLineDashPattern([3, 2], 0); doc.rect(M, y, CW, h, 'S'); doc.setLineDashPattern([], 0); doc.setLineWidth(0.5)
    ink(INK); font('bold', 8.5); doc.text('N O T E S', M + 16, y + 19)
    font('normal', 9.8); doc.text(lines, M + 16, y + 34)
    y += h + 16
  }

  // contact block: how to reach NOX, with a WhatsApp code
  {
    const h = 96
    room(h + 24)
    fill(INK); doc.rect(M, y, CW, h, 'F')
    ink(WHITE); font('bold', 14); doc.text('Questions? Talk to a person.', M + 20, y + 28)
    font('normal', 9.4); ink(SOFT)
    doc.text(['WhatsApp / call   ' + (brand.phone || ''), 'Email   ' + brand.email, 'Visit   ' + (brand.siteUrl || 'noxdigital.co.ke'), brand.location || 'Eldoret, Kenya'], M + 20, y + 47, { lineHeightFactor: 1.35 })
    if (qr) {
      const q = 72, qx = W - M - 20 - q - 6, qy = y + 12
      fill(WHITE); doc.rect(qx - 5, qy - 5, q + 16, q + 16, 'F')
      const cell = q / (qr.n + 0), ox = qx + 3, oy = qy + 3
      fill(INK)
      for (let r = 0; r < qr.n; r++) for (let c = 0; c < qr.n; c++) if (qr.dark(r, c)) doc.rect(ox + c * (q / qr.n), oy + r * (q / qr.n), cell + 0.15, cell + 0.15, 'F')
      ink(SOFT); font('normal', 7.2); doc.text('SCAN TO CHAT', qx - 12, y + h - 12, { align: 'right' })
    }
    y += h + 14
  }
  if (spec.footnote) { room(30); ink(MUTE); font('italic', 9); doc.text(doc.splitTextToSize(spec.footnote, CW), M, y + 10) }

  // footer on every page
  const n = doc.getNumberOfPages()
  for (let p = 1; p <= n; p++) {
    doc.setPage(p)
    draw(INK); doc.setLineWidth(1); doc.line(M, H - 64, W - M, H - 64); doc.setLineWidth(0.5)
    if (logoB) doc.addImage(logoB, 'PNG', M, H - 56, 52, 24)
    ink(MUTE); font('normal', 8.2)
    doc.text([`${brand.email}   |   ${brand.phone || ''}   |   ${brand.siteUrl || 'noxdigital.co.ke'}`, `${brand.location || 'Eldoret, Kenya'}   |   ${spec.ref}`], M + 66, H - 46)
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
