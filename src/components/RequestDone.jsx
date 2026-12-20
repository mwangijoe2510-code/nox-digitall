import { useEffect, useRef, useState } from 'react'
import { buildPdf, downloadDoc, saveBlob } from '../lib/docs.js'
import { canShareFiles, sendPdfToWhatsApp } from '../lib/wa.js'
import { Icon } from './ui.jsx'

// Shown after any form is sent: confirmation + the branded black-and-white PDF, which the customer
// sends to NOX on WhatsApp as a file (share sheet on phones, download + open chat on computers).
export default function RequestDone({ result, title = 'Request sent', onAgain, againLabel = 'Send another', note = '' }) {
  const [busy, setBusy] = useState('')
  const box = useRef(null)
  useEffect(() => { const t = setTimeout(() => box.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80); return () => clearTimeout(t) }, [])
  const [said, setSaid] = useState(note)
  const phone = canShareFiles()
  const blob = async () => result.docs?.pdf || buildPdf(result.spec)
  const wa = async () => {
    setBusy('wa')
    try {
      const out = await sendPdfToWhatsApp(result.spec, await blob(), saveBlob)
      setSaid(out === 'shared' ? 'Pick WhatsApp in the list and choose our chat. The PDF is attached.' : out === 'downloaded' ? 'The PDF was saved and our WhatsApp chat opened. Tap the paperclip, choose Document, and send the PDF.' : '')
    } finally { setBusy('') }
  }
  const dl = async () => { setBusy('dl'); try { await downloadDoc(result.spec) } finally { setBusy('') } }
  return (
    <div className="req-done" role="status" ref={box}>
      <div className="rd-mark"><Icon name="check" size={30} stroke={2.4} /></div>
      <h3>{title}</h3>
      <p className="rd-ref mono">Reference {result.ref}</p>
      <p className="rd-msg">
        {result.emailed ? 'We have it by email and will reply shortly, usually within a few hours.' : 'Your request is saved on this device.'} For the fastest reply, send us your PDF on WhatsApp.
      </p>
      <div className="rd-pdf">
        <div className="rd-pdf-ico" aria-hidden="true"><b>PDF</b></div>
        <div className="rd-pdf-t"><strong>{result.spec.title || 'Your request'}</strong><span className="mono">{result.ref}</span></div>
      </div>
      <div className="rd-actions">
        <button type="button" className="btn btn-dark btn-lg" onClick={wa} disabled={!!busy}><Icon name="whatsapp" size={18} /> {busy === 'wa' ? 'Opening…' : 'Send PDF on WhatsApp'}</button>
        <button type="button" className="btn btn-ghost" onClick={dl} disabled={!!busy}>{busy === 'dl' ? 'Preparing…' : 'Download PDF'}</button>
        {onAgain ? <button type="button" className="btn btn-ghost" onClick={onAgain}>{againLabel}</button> : null}
      </div>
      <p className="rd-hint mono">{said || (phone ? 'Opens your share sheet. Choose WhatsApp, then our chat.' : 'Downloads the PDF and opens our WhatsApp chat so you can attach it.')}</p>
    </div>
  )
}
