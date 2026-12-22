// Turns a form / order into a branded document set, emails it, and remembers it for the admin inbox.
import { brand, services as allServices } from '../data.js'
import { blobToBase64, fileName, fmtDate, makeDocs, money, newRef } from './docs.js'
import { ls } from './store.js'

const LS = 'nox-requests-local'
const readLocal = () => { try { return JSON.parse(ls.getItem(LS) || '[]') } catch { return [] } }
export const localRequests = () => readLocal()
export function saveLocalRequest(spec) {
  try { ls.setItem(LS, JSON.stringify([{ id: spec.ref, kind: spec.kind, createdAt: Date.now(), status: 'new', spec }, ...readLocal().filter((x) => x.id !== spec.ref)].slice(0, 100))) } catch { /* ignore */ }
}

const base = (kind, ref) => ({ kind, ref: ref || newRef(kind), date: new Date().toISOString() })

export const specs = {
  order(o) {
    return {
      ...base('order', o.id),
      customer: { name: o.name, phone: o.phone, location: o.location },
      meta: [['Order date', fmtDate()], ['Items', `${o.items.reduce((n, i) => n + (i.qty || 1), 0)} piece${o.items.reduce((n, i) => n + (i.qty || 1), 0) === 1 ? '' : 's'}`], ['Payment', 'M-Pesa or on delivery'], ['Status', 'Awaiting confirmation']],
      table: {
        head: ['Item', 'Qty', 'Unit price', 'Amount'], align: ['l', 'c', 'r', 'r'], widths: [0.46, 0.1, 0.22, 0.22],
        imgs: o.items.map((i) => (i.img ? String(i.img).replace(/(?<!-t)\.webp$/, '-t.webp') : null)),
        rows: o.items.map((i) => [`${i.name}${i.colorLabel || (i.size && i.size !== 'One size') ? `\n${[i.colorLabel, i.size && i.size !== 'One size' ? 'Size ' + i.size : ''].filter(Boolean).join('  |  ')}` : ''}`, String(i.qty), money(i.price), money(i.price * i.qty)]),
      },
      totals: [['Subtotal', money(o.subtotal)], ...(o.discount ? [['Bundle saving', '- ' + money(o.discount)]] : []), ['Total', money(o.total), true]],
      notes: [o.note && `Your note: ${o.note}`, 'Prices are in Kenya shillings. Delivery cost depends on your location and is confirmed with you on WhatsApp before you pay.'].filter(Boolean).join('\n\n'),
      footnote: 'Thank you for shopping with NOX Digital.',
    }
  },
  enquiry(f, picked) {
    const chosen = picked.map((t) => allServices.find((x) => x.title === t) || { title: t, text: '' })
    return {
      ...base('enquiry'),
      customer: { name: f.name, phone: /@/.test(f.contact) ? '' : f.contact, email: /@/.test(f.contact) ? f.contact : '' },
      meta: [['Received', fmtDate()], ['Budget', f.budget], ['Timeline', f.timeline], ['Services', picked.length ? `${picked.length} selected` : 'To be discussed']],
      services: chosen.map((x) => ({ title: x.title, text: x.text || '', includes: (x.includes || []).slice(0, 3) })),
      message: { heading: 'About your project', text: f.message || 'No description given. We will ask you about the project when we reach out.' },
      notes: 'We reply on WhatsApp or by email within a few hours, usually the same day. If it is urgent, message us on WhatsApp and quote your reference.',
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
      after: [{ heading: 'Good to know', rows: [['A range, not a price', 'Your final price depends on the content, the features and how quickly you need it. The written quote fixes it.'], ['Not included', 'Domain name, hosting and photography are quoted separately where needed.']] }],
      notes: c.note || 'This range comes from the website cost estimator. We will send a written fixed-price quotation after a short call.',
      footnote: 'Estimates are guides, not final prices. Domain, hosting and photography are quoted separately where needed.',
    }
  },
  audit(a, c) {
    return {
      ...base('audit'),
      customer: { name: c.name, phone: c.phone, email: c.email, extra: c.site ? [['Website', c.site]] : [] },
      meta: [['Received', fmtDate()], ['Self-check score', `${a.score}/100 (${a.grade})`]],
      gauge: { label: 'Self-check score', value: a.score, max: 100, caption: `Grade ${a.grade}. ${a.gaps.length ? `${a.gaps.length} thing${a.gaps.length === 1 ? '' : 's'} to improve.` : 'Nothing flagged.'}` },
      sections: [{ heading: 'What the self-check found', rows: a.gaps.map((g, i) => [`Fix ${i + 1}`, g]) }],
      notes: 'Reply with your website link and we will send a full expert review.',
    }
  },
}

// Build the PDF, email it, keep a copy. Never throws: the customer always gets their files.
export async function sendRequest(spec, prebuilt) {
  saveLocalRequest(spec)
  let docs = {}, emailed = false, stored = false, error = ''
  try {
    docs = prebuilt ? { pdf: prebuilt } : await makeDocs(spec)
    const attachments = [{ filename: fileName(spec, 'pdf'), content: await blobToBase64(docs.pdf) }]
    const r = await fetch('/api/send', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ spec, attachments }) })
    const ct = r.headers.get('content-type') || ''
    const j = ct.includes('json') ? await r.json() : {}
    emailed = !!j.emailed; stored = !!j.stored; error = j.error || ''
  } catch (e) { error = String(e.message || e) }
  return { ref: spec.ref, spec, docs, emailed, stored, error }
}

export const brandWa = () => brand.whatsapp
