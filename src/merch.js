// ─────────────────────────────────────────────────────────────
//  NOX merch. Edit prices, names and photos from the admin panel
//  (or here). Images live in /public/merch. A colour with 2+ images
//  becomes a drag-to-spin view on the product page.
//  PRICES ARE PLACEHOLDERS — set your real prices in the admin.
// ─────────────────────────────────────────────────────────────
const set = (type, colour, n = 3) => Array.from({ length: n }, (_, i) => `/merch/${type}-${colour}-${i + 1}.webp`)

export const shop = {
  eyebrow: 'NOX Merch',
  title: 'The Rail.',
  lede: 'Wear the studio. Hoodies, tees, caps and more, made for the people who build things.',
  deliveryNote: 'Delivery across Kenya · Pay on delivery or M-Pesa',
  bundleTitle: 'Complete the look',
  bundleNote: 'Add the hoodie, tee and cap together and save',
  bundleDiscount: 10,
  currency: 'KES',
}

export const products = [
  {
    slug: 'nox-hoodie',
    name: 'NOX Signature Hoodie',
    type: 'hoodie',
    price: 4200,
    badge: 'Bestseller',
    blurb: 'Heavyweight brushed fleece, double-lined hood and a roomy kangaroo pocket. The NOX mark on the chest, our URL down the sleeve.',
    details: ['380gsm brushed cotton fleece', 'Double-lined drawcord hood', 'Embroidered NOX mark', 'Relaxed unisex fit'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { id: 'black', label: 'Onyx Black', hex: '#141414', images: set('hoodie', 'black') },
      { id: 'grey', label: 'Studio Grey', hex: '#9a9aa6', images: set('hoodie', 'grey') },
      { id: 'white', label: 'Chalk White', hex: '#efefef', images: set('hoodie', 'white') },
    ],
    featured: true,
    inStock: true,
  },
  {
    slug: 'nox-tee',
    name: 'NOX Studio Tee',
    type: 'tee',
    price: 1800,
    badge: '',
    blurb: 'A soft, structured everyday tee with the NOX DIGITAL print across the back and a woven label at the hem.',
    details: ['220gsm combed cotton', 'Pre-shrunk, ribbed collar', 'Large back print', 'Unisex cut'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { id: 'black', label: 'Onyx Black', hex: '#141414', images: set('tee', 'black') },
      { id: 'white', label: 'Chalk White', hex: '#efefef', images: set('tee', 'white') },
      { id: 'grey', label: 'Studio Grey', hex: '#9a9aa6', images: set('tee', 'grey') },
    ],
    featured: true,
    inStock: true,
  },
  {
    slug: 'nox-cap',
    name: 'NOX Baseball Cap',
    type: 'cap',
    price: 1600,
    badge: 'New',
    blurb: 'Six-panel baseball cap with a curved peak, stitched NOX mark and adjustable back strap. Fits everyone.',
    details: ['Brushed cotton twill', 'Curved peak', 'Embroidered logo', 'Adjustable strap'],
    sizes: ['One size'],
    colors: [
      { id: 'black', label: 'Onyx Black', hex: '#141414', images: set('cap', 'black') },
      { id: 'grey', label: 'Studio Grey', hex: '#9a9aa6', images: set('cap', 'grey') },
      { id: 'white', label: 'Chalk White', hex: '#efefef', images: set('cap', 'white') },
    ],
    featured: true,
    inStock: true,
  },
  {
    slug: 'nox-snapback',
    name: 'NOX Flat-Peak Hat',
    type: 'hat',
    price: 1700,
    badge: '',
    blurb: 'Flat-peak baseball hat with a structured crown and a clean front mark. Street-ready.',
    details: ['Structured crown', 'Flat peak', 'Embroidered logo', 'Snap closure'],
    sizes: ['One size'],
    colors: [
      { id: 'black', label: 'Onyx Black', hex: '#141414', images: [] },
      { id: 'grey', label: 'Studio Grey', hex: '#9a9aa6', images: [] },
    ],
    featured: false,
    inStock: true,
  },
  {
    slug: 'nox-beanie',
    name: 'NOX Ribbed Beanie',
    type: 'beanie',
    price: 1200,
    badge: '',
    blurb: 'Soft ribbed knit beanie with a folded cuff and a woven NOX label. Warm for Eldoret mornings.',
    details: ['Soft acrylic rib knit', 'Folded cuff', 'Woven label', 'One size'],
    sizes: ['One size'],
    colors: [
      { id: 'black', label: 'Onyx Black', hex: '#141414', images: [] },
      { id: 'grey', label: 'Studio Grey', hex: '#9a9aa6', images: [] },
    ],
    featured: false,
    inStock: true,
  },
  {
    slug: 'nox-fanny-pack',
    name: 'NOX Fanny Pack',
    type: 'fanny',
    price: 2200,
    badge: '',
    blurb: 'A compact cross-body fanny pack with a water-resistant shell, two zip pockets and an adjustable strap.',
    details: ['Water-resistant shell', 'Two zip compartments', 'Adjustable strap', 'Printed NOX mark'],
    sizes: ['One size'],
    colors: [
      { id: 'black', label: 'Onyx Black', hex: '#141414', images: [] },
      { id: 'white', label: 'Chalk White', hex: '#efefef', images: [] },
    ],
    featured: false,
    inStock: true,
  },
]

// ── NOX Studio: the immersive shop. Looks = outfits shown in "Try the look". ──
export const studio = {
  brand: 'NOX Studio',
  introLine: 'Step inside',
  introHint: 'Drag, scroll or use the arrow keys to explore',
  lookTitle: 'Try the Look.',
  lookLede: 'Pick an outfit, choose your sizes, take the whole look home.',
  railTitle: 'The Rail.',
  railLede: 'Pull something off the rail and drop it in your bag.',
  galleryTitle: 'The Gallery.',
  ticker: ['Delivery across Kenya', 'Pay on delivery or M-Pesa', 'Order on WhatsApp', 'Hoodie + tee + cap = 10% off', 'Made for people who build things'],
}

export const looks = [
  { id: 'night-shift', name: 'Night Shift', tag: 'Late-night builds', note: 'All black everything. Made for 2am deploys.', items: [{ slug: 'nox-hoodie', color: 'black' }, { slug: 'nox-tee', color: 'black' }, { slug: 'nox-cap', color: 'black' }] },
  { id: 'chalk-lab', name: 'Chalk Lab', tag: 'Clean & bright', note: 'Fresh whites that make the NOX mark pop.', items: [{ slug: 'nox-hoodie', color: 'white' }, { slug: 'nox-tee', color: 'white' }, { slug: 'nox-cap', color: 'white' }] },
  { id: 'concrete', name: 'Concrete Jungle', tag: 'City grey', note: 'Soft grey layers for long days in town.', items: [{ slug: 'nox-hoodie', color: 'grey' }, { slug: 'nox-tee', color: 'grey' }, { slug: 'nox-cap', color: 'grey' }] },
  { id: 'split-screen', name: 'Split Screen', tag: 'Contrast', note: 'Black on top, white underneath, grey on your head.', items: [{ slug: 'nox-hoodie', color: 'black' }, { slug: 'nox-tee', color: 'white' }, { slug: 'nox-cap', color: 'grey' }] },
  { id: 'street-pack', name: 'Street Pack', tag: 'Out and about', note: 'Hoodie, beanie and the fanny pack for hands-free days.', items: [{ slug: 'nox-hoodie', color: 'grey' }, { slug: 'nox-beanie', color: 'black' }, { slug: 'nox-fanny-pack', color: 'black' }] },
]
