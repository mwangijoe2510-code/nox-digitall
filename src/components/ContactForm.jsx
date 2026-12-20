import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { brand, services } from '../data.js'
import { Icon } from './ui.jsx'
import RequestDone from './RequestDone.jsx'
import { sendRequest, specs } from '../lib/requests.js'
import { buildPdf, saveBlob, warmPdf } from '../lib/docs.js'
import { sendPdfToWhatsApp } from '../lib/wa.js'

const BUDGETS = ['Not sure yet', 'Small: simple site or design', 'Medium: full website or store', 'Large: custom system or app']
const TIMELINES = ['Flexible', 'As soon as possible', 'Within a month', 'In 2–3 months']

export default function ContactForm() {
  const [params] = useSearchParams()
  const [picked, setPicked] = useState([])
  const [f, setF] = useState({ name: '', contact: '', budget: BUDGETS[0], timeline: TIMELINES[0], message: '' })
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState('')
  const [note, setNote] = useState('')
  const form = useRef(null)

  useEffect(() => {
    const s = services.find((x) => x.slug === params.get('service'))
    if (s) setPicked([s.title])
  }, [params])

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  const toggle = (t) => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]))

  const submit = async (e) => {
    e.preventDefault()
    setBusy('send'); setNote('')
    if (brand.formEndpoint) {
      fetch(brand.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...f, services: picked.join(', ') }) }).catch(() => {})
    }
    setRes(await sendRequest(specs.enquiry(f, picked)))
    setBusy('')
  }

  // Build the PDF first, hand it to WhatsApp straight away (still inside the tap), then file the enquiry.
  const viaWhatsApp = async () => {
    if (form.current && !form.current.reportValidity()) return
    setBusy('wa'); setNote('')
    const spec = specs.enquiry(f, picked)
    try {
      const pdf = await buildPdf(spec)
      const out = await sendPdfToWhatsApp(spec, pdf, saveBlob)
      setNote(out === 'shared' ? 'Pick WhatsApp in the list and choose our chat. The PDF is attached.' : out === 'downloaded' ? 'The PDF was saved and our WhatsApp chat opened. Tap the paperclip, choose Document, and send the PDF.' : '')
      setRes(await sendRequest(spec, pdf))
    } catch { setRes(await sendRequest(spec)) }
    setBusy('')
  }

  if (res) return <RequestDone result={res} title="Enquiry ready" note={note} onAgain={() => setRes(null)} againLabel="Send another" />
  return (
    <form className="form" ref={form} onSubmit={submit} onFocus={warmPdf}>
      <fieldset>
        <legend>I need help with</legend>
        <div className="pick">
          {services.map((s) => (
            <button type="button" key={s.slug} className={picked.includes(s.title) ? 'on' : ''} aria-pressed={picked.includes(s.title)} onClick={() => toggle(s.title)}>
              {s.title}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="form-row">
        <label>
          <span>Your name</span>
          <input required value={f.name} onChange={set('name')} placeholder="Jane Wanjiru" autoComplete="name" />
        </label>
        <label>
          <span>Phone or email</span>
          <input required value={f.contact} onChange={set('contact')} placeholder="+254 7.. or you@company.com" autoComplete="email" />
        </label>
      </div>
      <div className="form-row">
        <label>
          <span>Budget</span>
          <select value={f.budget} onChange={set('budget')}>
            {BUDGETS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Timeline</span>
          <select value={f.timeline} onChange={set('timeline')}>
            {TIMELINES.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        <span>Tell us about it</span>
        <textarea rows="4" value={f.message} onChange={set('message')} placeholder="What are you building? Who is it for? Any examples you like?" />
      </label>
      <div className="form-actions">
        <button type="submit" className="btn btn-light btn-lg" disabled={!!busy}>
          <Icon name="send" size={18} /> {busy === 'send' ? 'Preparing…' : 'Send enquiry'}
        </button>
        <button type="button" className="btn btn-outline-light btn-lg" onClick={viaWhatsApp} disabled={!!busy}>
          <Icon name="whatsapp" size={18} /> {busy === 'wa' ? 'Preparing PDF…' : 'Send PDF on WhatsApp'}
        </button>
      </div>
      <p className="form-sent mono">Your enquiry is turned into a clean black-and-white PDF. WhatsApp gets the PDF, not typed text.</p>
    </form>
  )
}
