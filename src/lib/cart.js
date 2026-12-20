import { useSyncExternalStore } from 'react'
import { products, shop } from '../merch.js'
import { state as contentState, subscribe as onContent } from './content.js'
import { HEAD, thumb } from './merchTypes.js'

const KEY = 'nox-cart'
const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}
let items = read()
let isOpen = false
let snap = null
const subs = new Set()

export const findProduct = (slug) => products.find((p) => p.slug === slug)
export const findColor = (p, id) => p?.colors.find((c) => c.id === id) || p?.colors[0]
export const productImage = (p, colorId, n = 0) => findColor(p, colorId)?.images?.[n] || ''

function compute() {
  const lines = items
    .map((it) => {
      const p = findProduct(it.slug)
      if (!p) return null
      const c = findColor(p, it.color)
      return { ...it, product: p, colorObj: c, name: p.name, type: p.type, price: Number(p.price) || 0, img: thumb(c?.images?.[0] || '') }
    })
    .filter(Boolean)
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
  // "Complete the look": a hoodie + tee + headwear together earns the bundle discount.
  const pick = (types) => lines.filter((l) => types.includes(l.type)).sort((a, b) => a.price - b.price)[0]
  const h = pick(['hoodie', 'sweat', 'zip']), t = pick(['tee', 'polo']), c = pick(HEAD)
  const bundle = h && t && c ? h.price + t.price + c.price : 0
  const discount = Math.round((bundle * (Number(shop.bundleDiscount) || 0)) / 100)
  const count = lines.reduce((s, l) => s + l.qty, 0)
  snap = { items: lines, count, subtotal, discount, total: subtotal - discount, open: isOpen, bundle: !!bundle }
}
const emit = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    /* ignore */
  }
  compute()
  subs.forEach((f) => f())
}
compute()
onContent(() => {
  compute()
  subs.forEach((f) => f())
})

const id = (slug, color, size) => `${slug}|${color}|${size}`
export const cart = {
  add(slug, color, size, qty = 1) {
    const k = id(slug, color, size)
    const ex = items.find((i) => i.id === k)
    if (ex) ex.qty += qty
    else items = [...items, { id: k, slug, color, size, qty }]
    emit()
  },
  setQty(k, q) {
    items = q <= 0 ? items.filter((i) => i.id !== k) : items.map((i) => (i.id === k ? { ...i, qty: Math.min(q, 20) } : i))
    emit()
  },
  remove(k) {
    items = items.filter((i) => i.id !== k)
    emit()
  },
  clear() {
    items = []
    emit()
  },
  open() {
    isOpen = true
    emit()
  },
  close() {
    isOpen = false
    emit()
  },
}
export const useCart = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => snap)

// ── orders ──
export const newOrderId = () => 'NOX-' + Math.random().toString(36).slice(2, 6).toUpperCase() + Date.now().toString().slice(-3)

export function buildOrderText(order) {
  const L = order.items.map((i) => `• ${i.qty}× ${i.name} (${i.colorLabel}${i.size && i.size !== 'One size' ? ', ' + i.size : ''}) — KES ${(i.price * i.qty).toLocaleString('en-KE')}`)
  return [
    `Hi NOX Digital! I'd like to order from the shop (${order.id}):`,
    ...L,
    order.discount ? `Bundle saving: −KES ${order.discount.toLocaleString('en-KE')}` : '',
    `Total: KES ${order.total.toLocaleString('en-KE')}`,
    '',
    order.name ? `Name: ${order.name}` : '',
    order.phone ? `Phone: ${order.phone}` : '',
    order.location ? `Deliver to: ${order.location}` : '',
    order.note ? `Note: ${order.note}` : '',
  ]
    .filter((x) => x !== '')
    .join('\n')
}

export async function placeOrder(form) {
  const s = snap
  const order = {
    id: newOrderId(),
    createdAt: Date.now(),
    status: 'new',
    name: form.name || '',
    phone: form.phone || '',
    location: form.location || '',
    note: form.note || '',
    items: s.items.map((l) => ({ slug: l.slug, name: l.name, colorLabel: l.colorObj?.label || l.color, color: l.color, size: l.size, qty: l.qty, price: l.price, img: l.img })),
    subtotal: s.subtotal,
    discount: s.discount,
    total: s.total,
  }
  // Save to the live API when connected, always keep a local copy too.
  try {
    const loc = JSON.parse(localStorage.getItem('nox-orders-local') || '[]')
    localStorage.setItem('nox-orders-local', JSON.stringify([order, ...loc].slice(0, 200)))
  } catch {
    /* ignore */
  }
  if (contentState.mode === 'remote') {
    try {
      await fetch('/api/orders', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(order) })
    } catch {
      /* WhatsApp still carries the order */
    }
  }
  return order
}
