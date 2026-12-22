// Generic recursive editor: edits any JSON-shaped content (strings, numbers, booleans, lists, objects).
import { useRef, useState } from 'react'
import { uploadImage } from './adminApi.js'

const IMG_KEY = /(image|img|photo|avatar|logo|cover|thumb|poster|picture)s?$/i
const TITLE_KEYS = ['name', 'title', 'label', 'q', 'headline', 'slug', 'id', 'n', 'year', 'who', 'plate']
const isPrim = (v) => v === null || ['string', 'number', 'boolean'].includes(typeof v)
export const blank = (v) => {
  if (Array.isArray(v)) return []
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)]))
  if (typeof v === 'number') return 0
  if (typeof v === 'boolean') return false
  return ''
}
const clone = (v) => JSON.parse(JSON.stringify(v))
const nice = (k) => String(k).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ').replace(/^./, (c) => c.toUpperCase())
function itemTitle(it, i) {
  if (isPrim(it)) return String(it || '(empty)').slice(0, 60)
  for (const k of TITLE_KEYS) if (typeof it[k] === 'string' && it[k]) return it[k].slice(0, 60)
  for (const v of Object.values(it)) if (typeof v === 'string' && v) return v.slice(0, 60)
  return 'Item ' + (i + 1)
}

export function ImageField({ value, onChange }) {
  const ref = useRef()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const pick = async (f) => {
    if (!f) return
    setBusy(true); setErr('')
    try { onChange((await uploadImage(f)).url) } catch (e) { setErr(e.message) }
    setBusy(false)
  }
  return (
    <div className="ad-img">
      <div className="ad-img-thumb">{value ? <img src={value} alt="" /> : <span>No image</span>}</div>
      <div className="ad-img-ctl">
        <input className="ad-in" value={value?.startsWith('data:') ? '(uploaded image)' : value || ''} readOnly={value?.startsWith('data:')} onChange={(e) => onChange(e.target.value)} placeholder="/work/photo.jpg or https://…" />
        <button type="button" className="ad-btn sm" onClick={() => ref.current.click()} disabled={busy}>{busy ? 'Uploading…' : 'Upload'}</button>
        {value ? <button type="button" className="ad-btn sm ghost" onClick={() => onChange('')}>Clear</button> : null}
        <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files[0]); e.target.value = '' }} />
      </div>
      {err ? <p className="ad-err">{err}</p> : null}
    </div>
  )
}

function Prim({ k, v, onChange }) {
  const key = String(k)
  if (typeof v === 'boolean') {
    return (
      <button type="button" className={'ad-switch' + (v ? ' on' : '')} onClick={() => onChange(!v)} aria-pressed={v}><i /><span>{v ? 'Yes' : 'No'}</span></button>
    )
  }
  if (typeof v === 'number') return <input className="ad-in" type="number" value={v} onChange={(e) => onChange(e.target.value === '' ? 0 : +e.target.value)} />
  const s = v ?? ''
  if (IMG_KEY.test(key) || /^\/?(work|merch|covers|downloads)\//.test(s) || /^data:image|^\/api\/media/.test(s)) return <ImageField value={s} onChange={onChange} />
  if (/^#[0-9a-f]{3,8}$/i.test(s) || /(^|[^a-z])(hex|color|colour)$/i.test(key) && /^#/.test(s)) {
    return (
      <div className="ad-color"><input type="color" value={/^#[0-9a-f]{6}$/i.test(s) ? s : '#888888'} onChange={(e) => onChange(e.target.value)} /><input className="ad-in" value={s} onChange={(e) => onChange(e.target.value)} /></div>
    )
  }
  if (s.length > 70 || s.includes('\n')) return <textarea className="ad-in" rows={Math.min(10, Math.max(3, Math.ceil(s.length / 70)))} value={s} onChange={(e) => onChange(e.target.value)} />
  return <input className="ad-in" value={s} onChange={(e) => onChange(e.target.value)} list={key === 'icon' ? 'ad-icons' : undefined} />
}

function Row({ title, open, setOpen, i, n, onMove, onDup, onDel, children, badge }) {
  return (
    <div className={'ad-item' + (open ? ' open' : '')}>
      <div className="ad-item-h" onClick={() => setOpen(!open)}>
        <span className="ad-chev">{open ? '▾' : '▸'}</span>
        <b>{title}</b>
        {badge ? <em>{badge}</em> : null}
        <span className="ad-item-tools" onClick={(e) => e.stopPropagation()}>
          <button type="button" title="Move up" disabled={i === 0} onClick={() => onMove(-1)}>↑</button>
          <button type="button" title="Move down" disabled={i === n - 1} onClick={() => onMove(1)}>↓</button>
          <button type="button" title="Duplicate" onClick={onDup}>⧉</button>
          <button type="button" title="Delete" className="del" onClick={() => confirm('Delete this item?') && onDel()}>✕</button>
        </span>
      </div>
      {open ? <div className="ad-item-b">{children}</div> : null}
    </div>
  )
}

function ListEditor({ k, v, onChange, depth }) {
  const [open, setOpen] = useState({})
  const prim = v.every(isPrim) && !(v.length === 0 && /(image|img)/i.test(k))
  const isImgList = /(image|img|photo)s?$/i.test(String(k))
  const mk = () => (v.length ? blank(v[0]) : isImgList || prim ? '' : {})
  const move = (i, d) => { const a = v.slice(); const [x] = a.splice(i, 1); a.splice(i + d, 0, x); onChange(a) }
  if (prim) {
    return (
      <div className="ad-list">
        {v.map((x, i) => (
          <div className="ad-prim-row" key={i}>
            <div className="ad-grow">{isImgList ? <ImageField value={x} onChange={(nv) => onChange(v.map((y, j) => (j === i ? nv : y)))} /> : <Prim k={k} v={x} onChange={(nv) => onChange(v.map((y, j) => (j === i ? nv : y)))} />}</div>
            <span className="ad-item-tools">
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
              <button type="button" disabled={i === v.length - 1} onClick={() => move(i, 1)}>↓</button>
              <button type="button" className="del" onClick={() => onChange(v.filter((_, j) => j !== i))}>✕</button>
            </span>
          </div>
        ))}
        <button type="button" className="ad-btn sm" onClick={() => onChange([...v, mk()])}>+ Add {isImgList ? 'image' : 'line'}</button>
      </div>
    )
  }
  return (
    <div className="ad-list">
      {v.map((x, i) => (
        <Row key={i} i={i} n={v.length} title={itemTitle(x, i)} open={!!open[i]} setOpen={(o) => setOpen({ ...open, [i]: o })} onMove={(d) => move(i, d)} onDup={() => onChange([...v.slice(0, i + 1), clone(x), ...v.slice(i + 1)])} onDel={() => onChange(v.filter((_, j) => j !== i))}>
          <Editor value={x} onChange={(nv) => onChange(v.map((y, j) => (j === i ? nv : y)))} depth={depth + 1} />
        </Row>
      ))}
      <button type="button" className="ad-btn sm" onClick={() => { onChange([...v, mk()]); setOpen({ ...open, [v.length]: true }) }}>+ Add item</button>
    </div>
  )
}

export function Editor({ value, onChange, depth = 0, name = '' }) {
  if (Array.isArray(value)) return <ListEditor k={name} v={value} onChange={onChange} depth={depth} />
  if (value && typeof value === 'object') {
    const entries = Object.entries(value)
    const isMap = entries.length > 0 && entries.every(([, x]) => x && typeof x === 'object' && !Array.isArray(x)) && depth === 0
    const set = (k, nv) => onChange({ ...value, [k]: nv })
    return (
      <div className={'ad-obj depth' + Math.min(depth, 3)}>
        {entries.map(([k, x]) => {
          const complex = x && typeof x === 'object'
          return (
            <div className={'ad-field' + (complex ? ' complex' : '')} key={k}>
              <label>{nice(k)}{isMap ? <button type="button" className="ad-x" onClick={() => { if (confirm('Delete "' + k + '"?')) { const c = { ...value }; delete c[k]; onChange(c) } }}>delete</button> : null}</label>
              {complex ? <Editor value={x} onChange={(nv) => set(k, nv)} depth={depth + 1} name={k} /> : <Prim k={k} v={x} onChange={(nv) => set(k, nv)} />}
            </div>
          )
        })}
        {isMap ? <button type="button" className="ad-btn sm" onClick={() => { const key = prompt('Name (e.g. the project slug)?'); if (key && !(key in value)) onChange({ ...value, [key]: blank(entries[0][1]) }) }}>+ Add entry</button> : null}
      </div>
    )
  }
  return <Prim k={name} v={value} onChange={onChange} />
}

export const IconList = () => (
  <datalist id="ad-icons">
    {['code', 'search', 'megaphone', 'pos', 'cart', 'phone', 'palette', 'pen', 'sliders', 'whatsapp', 'mail', 'pin', 'shield', 'bolt', 'users', 'star', 'globe', 'calendar', 'send', 'camera', 'server', 'bag'].map((i) => <option key={i} value={i} />)}
  </datalist>
)
