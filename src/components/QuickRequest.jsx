import { useState } from 'react'
import { sendRequest } from '../lib/requests.js'
import RequestDone from './RequestDone.jsx'
import { Icon } from './ui.jsx'
import { warmPdf } from '../lib/docs.js'

// Small "send this to NOX" form: name + phone/email → branded black-and-white PDF, emailed to NOX, then sent on WhatsApp as a file.
export default function QuickRequest({ build, label = 'Request this quote', title = 'Request sent', site = false, placeholderNote = 'Anything we should know? (optional)' }) {
  const [f, setF] = useState({ name: '', phone: '', email: '', site: '', note: '' })
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState(null)
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  if (res) return <RequestDone result={res} title={title} onAgain={() => setRes(null)} againLabel="Edit and resend" />
  return (
    <form className="qr" onFocus={warmPdf} onSubmit={async (e) => { e.preventDefault(); setBusy(true); setRes(await sendRequest(build(f))); setBusy(false) }}>
      <label><span>Your name</span><input required value={f.name} onChange={set('name')} autoComplete="name" placeholder="Jane Wanjiru" /></label>
      <label><span>Phone / WhatsApp</span><input required value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="07xx xxx xxx" /></label>
      <label><span>Email (optional)</span><input type="email" value={f.email} onChange={set('email')} autoComplete="email" placeholder="you@company.com" /></label>
      {site ? <label><span>Your website (optional)</span><input value={f.site} onChange={set('site')} placeholder="www.yourbusiness.co.ke" /></label> : null}
      <label><span>Note</span><input value={f.note} onChange={set('note')} placeholder={placeholderNote} /></label>
      <button className="btn btn-dark btn-lg" disabled={busy}>{busy ? 'Preparing your documents…' : <><Icon name="send" size={17} /> {label}</>}</button>
      <small className="mono">You get a PDF to send on WhatsApp, and we get the request by email.</small>
    </form>
  )
}
