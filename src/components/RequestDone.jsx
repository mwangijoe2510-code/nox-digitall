import { useState } from 'react'
import { brand } from '../data.js'
import { downloadDoc } from '../lib/docs.js'
import { waSummary } from '../lib/requests.js'
import { Icon } from './ui.jsx'

// Shown after any form is sent: confirmation + the branded PDF / Word copy for the customer to keep.
export default function RequestDone({ result, title = 'Request sent', onAgain, againLabel = 'Send another' }) {
  const [busy, setBusy] = useState('')
  const get = async (ext) => { setBusy(ext); try { await downloadDoc(result.spec, ext) } finally { setBusy('') } }
  const wa = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(waSummary(result.spec))}`
  return (
    <div className="req-done" role="status">
      <div className="rd-mark"><Icon name="check" size={30} stroke={2.4} /></div>
      <h3>{title}</h3>
      <p className="rd-ref mono">Reference {result.ref}</p>
      <p className="rd-msg">
        {result.emailed ? 'We have received it by email and will reply shortly, usually within a few hours.' : 'Your request is saved. To make sure we see it quickly, send it to us on WhatsApp too.'} Your own copy is ready to download:
      </p>
      <div className="rd-docs">
        <button type="button" className="rd-doc" onClick={() => get('pdf')} disabled={!!busy}><b>PDF</b><span>{busy === 'pdf' ? 'Preparing…' : 'Download'}</span></button>
        <button type="button" className="rd-doc" onClick={() => get('docx')} disabled={!!busy}><b>Word</b><span>{busy === 'docx' ? 'Preparing…' : 'Download'}</span></button>
      </div>
      <div className="rd-actions">
        <a className="btn btn-dark btn-lg" href={wa} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> Message us on WhatsApp</a>
        {onAgain ? <button type="button" className="btn btn-ghost" onClick={onAgain}>{againLabel}</button> : null}
      </div>
    </div>
  )
}
