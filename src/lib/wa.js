// Sends the enquiry / order to NOX on WhatsApp as a PDF file (never as typed text).
// Phones: the system share sheet opens with the PDF attached, the customer taps WhatsApp.
// Computers: the PDF downloads and the NOX WhatsApp chat opens, ready for the customer to attach it.
import { brand } from '../data.js'
import { fileName } from './docs.js'

export const waChat = () => `https://wa.me/${brand.whatsapp}`
export const pdfFile = (spec, blob) => new File([blob], fileName(spec, 'pdf'), { type: 'application/pdf' })

export function canShareFiles() {
  try {
    if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) return false
    return navigator.canShare({ files: [new File([new Blob(['x'], { type: 'application/pdf' })], 'a.pdf', { type: 'application/pdf' })] })
  } catch { return false }
}

/** Call from a click handler with a ready PDF blob. Returns 'shared' | 'cancelled' | 'downloaded'. */
export async function sendPdfToWhatsApp(spec, blob, saveBlob) {
  const file = pdfFile(spec, blob)
  if (canShareFiles()) {
    try {
      await navigator.share({ files: [file], title: `NOX Digital ${file.name}` })
      return 'shared'
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelled'
      // sharing refused (e.g. gesture expired): fall through to download + chat
    }
  }
  saveBlob(blob, file.name)
  window.open(waChat(), '_blank', 'noopener')
  return 'downloaded'
}
