// Turns a form / order into a branded document set, emails it, and remembers it for the admin inbox.
import { brand } from '../data.js'
import { blobToBase64, fileName, fmtDate, makeDocs, money, newRef } from './docs.js'

const LS = 'nox-requests-local'
const readLocal = () => { try { return JSON.parse(localStorage.getItem(LS) || '[]') } catch { return [] } }
export const localRequests = () => readLocal()
export function saveLocalRequest(spec) {
  try { localStorage.setItem(LS, JSON.stringify([{ id: spec.ref, kind: spec.kind, createdAt: Date.now(), status: 'new', spec }, ...readLocal().filter((x) => x.id !== spec.ref)].slice(0, 100))) } catch { /* ignore */ }
}

const base = (kind, ref) => ({ kind, ref: ref || newRef(kind), date: new Date().toISOString() })

export const specs = {
  order(o) {
    return {
      ...base('order', o.id),
      customer: { name: o.name, phone: o.phone, location: o.location },
      meta: [['Order date', fmtDate()], ['Payment', 'On delivery or M-Pesa'], ['Status', 'Awaiting confirmation']],
      table: {
        head: ['Item', 'Qty', 'Unit price', 'Amount'], align: ['l', 'c', 'r', 'r'], widths: [0.46, 0.1, 0.22, 0.22],
        rows: o.items.map((i) => [`${i.name}${i.colorLabel || (i.size && i.size !== 'One size') ? `\n${[i.colorLabel, i.size && i.size !== 'One size' ? 'Size ' + i.size : ''].filter(Boolean).join('  |  ')}` : ''}`, String(i.qty), money(i.price), money(i.price * i.qty)]),
      },
      totals: [['Subtotal', money(o.subtotal)], ...(o.discount ? [['Bundle saving', '- ' + money(o.discount)]] : []), ['Total', money(o.total), true]],
      notes: [o.note, 'We confirm availability, delivery cost and payment with you on WhatsApp before dispatch.'].filter(Boolean).join('\n\n'),
      footnote: 'Thank you for shopping with NOX Digital.',
    }
  },
  enquiry(f, picked) {
    return {
      ...base('enquiry'),
      customer: { name: f.name, phone: /@/.test(f.contact) ? '' : f.contact, email: /@/.test(f.contact) ? f.contact : '' },
      meta: [['Received', fmtDate()], ['Budget', f.budget], ['Timeline', f.timeline]],
      sections: [{ heading: 'Project brief', rows: [['Services needed', picked.length ? picked.join(', ') : 'Not specified yet'], ['About the project', f.message || 'No description given']] }],
      notes: 'We reply on WhatsApp or email within a few hours, usually the same day.',
      footnote: 'This is an enquiry, not a quotation. A written fixed-price quote follows after we discuss the details.',
    }
  },
  quote(q, c) {
    return {
      ...base('quote'),
      customer: { name: c.name, phone: c.phone, email: c.email },
      meta: [['Received', fmtDate()], ['Project type', q.type], ['Timeline', q.timeline]],
      table: { head: ['Included in this estimate', 'Estimate'], align: ['l', 'r'], widths: [0.68, 0.32], rows: q.lines },
      totals: [['Estimated range', `${money(q.low)} - ${money(q.high)}`, true]],
      notes: c.note || 'This range comes from the website cost estimator. We will send a written fixed-price quotation after a short call.',
      footnote: 'Estimates are guides, not final prices. Domain, hosting and photography are quoted separately where needed.',
    }
  },
  audit(a, c) {
    return {
      ...base('audit'),
      customer: { name: c.name, phone: c.phone, email: c.email, extra: c.site ? [['Website', c.site]] : [] },
      meta: [['Received', fmtDate()], ['Self-check score', `${a.score}/100 (${a.grade})`]],
      sections: [{ heading: 'What the self-check found', rows: a.gaps.map((g, i) => [`Fix ${i + 1}`, g]) }],
      notes: 'Reply with your website link and we will send a full expert review.',
    }
  },
}

// Build PDF + Word, email them, keep a copy. Never throws: the customer always gets their files.
export async function sendRequest(spec) {
  saveLocalRequest(spec)
  let docs = {}, emailed = false, stored = false, error = ''
  try {
    docs = await makeDocs(spec)
    const attachments = [
      { filename: fileName(spec, 'pdf'), content: await blobToBase64(docs.pdf) },
      { filename: fileName(spec, 'docx'), content: await blobToBase64(docs.docx) },
    ]
    const r = await fetch('/api/send', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ spec, attachments }) })
    const ct = r.headers.get('content-type') || ''
    const j = ct.includes('json') ? await r.json() : {}
    emailed = !!j.emailed; stored = !!j.stored; error = j.error || ''
  } catch (e) { error = String(e.message || e) }
  return { ref: spec.ref, spec, docs, emailed, stored, error }
}

export const waSummary = (spec) => {
  const lines = [`Hi NOX Digital! I just sent ${spec.kind === 'order' ? 'an order' : spec.kind === 'quote' ? 'a quote request' : spec.kind === 'audit' ? 'an audit request' : 'a project enquiry'} on your website. Ref ${spec.ref}.`]
  if (spec.customer?.name) lines.push(`Name: ${spec.customer.name}`)
  if (spec.totals?.length) lines.push(`${spec.totals[spec.totals.length - 1][0]}: ${spec.totals[spec.totals.length - 1][1]}`)
  return lines.join('\n')
}
export const brandWa = () => brand.whatsapp
