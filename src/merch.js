// ─────────────────────────────────────────────────────────────
//  NOX merch. Edit prices, names and photos from the admin panel
//  (or here). Images live in /public/merch. A colour with 2+ images
//  becomes a drag-to-spin view on the product page.
//  PRICES ARE PLACEHOLDERS — set your real prices in the admin.
// ─────────────────────────────────────────────────────────────
const img = (name) => [`/merch/${name}.webp`]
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

const BLACK = { id: 'black', label: 'Onyx Black', hex: '#141414' }
const WHITE = { id: 'white', label: 'Chalk White', hex: '#efefef' }
const SKY = { id: 'sky', label: 'Sky Blue', hex: '#8fc4ee' }
const SIZES = ['S', 'M', 'L', 'XL', 'XXL']
const ONE = ['One size']

export const products = [
  {
    slug: 'nox-hoodie',
    name: 'NOX Signature Hoodie',
    type: 'hoodie',
    price: 4200,
    badge: 'Bestseller',
    blurb: 'Heavyweight brushed fleece, double-lined hood and a roomy kangaroo pocket. The NOX Digital mark on the chest and our web address running down the sleeve.',
    details: ['Brushed cotton fleece', 'Double-lined drawcord hood', 'NOX Digital chest print', 'Relaxed unisex fit'],
    sizes: SIZES,
    colors: [
      { ...WHITE, images: img('hoodie-white-1') },
      { ...BLACK, images: img('hoodie-black-1') },
    ],
    featured: true,
    inStock: true,
  },
  {
    slug: 'nox-boxy-hoodie',
    name: 'NOX Boxy Hoodie',
    type: 'hoodie',
    price: 4600,
    badge: 'New',
    blurb: 'A wider, boxier cut in thick black fleece with a deep pocket and a bold NOX Digital print. Our web address runs down the sleeve.',
    details: ['Heavy brushed fleece', 'Boxy oversized fit', 'Deep kangaroo pocket', 'Large chest print'],
    sizes: SIZES,
    colors: [{ ...BLACK, images: img('hoodie-black-2') }],
    featured: true,
    inStock: true,
  },
  {
    slug: 'nox-back-print-hoodie',
    name: 'NOX Back-Print Hoodie',
    type: 'hoodie',
    price: 4800,
    badge: '',
    blurb: 'Keep it clean from the front and let the back do the talking: a large NOX Digital print with our web address underneath. Soft, warm and made to be seen walking away.',
    details: ['Large back print', 'Soft brushed lining', 'Oversized shoulders', 'Unisex fit'],
    sizes: SIZES,
    colors: [{ ...WHITE, images: img('backhoodie-white-1') }],
    featured: false,
    inStock: true,
  },
  {
    slug: 'nox-sweatshirt',
    name: 'NOX Crew Sweatshirt',
    type: 'sweat',
    price: 3600,
    badge: '',
    blurb: 'A soft crew-neck sweatshirt in sky blue with a ribbed collar and cuffs. The NOX Digital print sits centre chest and a small woven label marks the cuff.',
    details: ['Midweight cotton blend', 'Ribbed collar, cuffs and hem', 'Centre chest print', 'Relaxed fit'],
    sizes: SIZES,
    colors: [{ ...SKY, images: img('sweat-sky-1') }],
    featured: false,
    inStock: true,
  },
  {
    slug: 'nox-tee',
    name: 'NOX Studio Tee',
    type: 'tee',
    price: 1800,
    badge: '',
    blurb: 'A soft, structured everyday tee with the NOX Digital print on the chest and a woven label at the hem.',
    details: ['Combed cotton jersey', 'Pre-shrunk, ribbed collar', 'Chest print', 'Unisex cut'],
    sizes: SIZES,
    colors: [
      { ...WHITE, hung: true, images: img('tee-white-1') },
      { ...BLACK, hung: true, images: img('tee-black-1') },
      { ...SKY, images: img('tee-sky-1') },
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
    blurb: 'Six-panel baseball cap with a curved peak and a stitched NOX mark on the front. Fits everyone.',
    details: ['Brushed cotton twill', 'Curved peak', 'Front logo', 'Adjustable strap'],
    sizes: ONE,
    colors: [{ ...BLACK, images: img('cap-black-1') }],
    featured: true,
    inStock: true,
  },
  {
    slug: 'nox-trucker',
    name: 'NOX Trucker Cap',
    type: 'hat',
    price: 1700,
    badge: '',
    blurb: 'A classic foam-front trucker with breathable mesh at the back and a clean NOX Digital print across the front panel. Four colourways.',
    details: ['Foam front panel', 'Breathable mesh back', 'Curved peak', 'Snap closure'],
    sizes: ONE,
    colors: [
      { id: 'black', label: 'Onyx Black', hex: '#141414', images: img('trucker-black-1') },
      { id: 'bw', label: 'Black & White', hex: 'linear-gradient(135deg, #f4f4f4 50%, #141414 50%)', images: img('trucker-bw-1') },
      { id: 'sky', label: 'Sky & White', hex: 'linear-gradient(135deg, #f4f4f4 50%, #8fc4ee 50%)', images: img('trucker-sky-1') },
      { ...WHITE, images: img('trucker-white-1') },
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
    details: ['Soft rib knit', 'Folded cuff', 'Woven NOX label', 'One size'],
    sizes: ONE,
    colors: [{ ...WHITE, images: img('beanie-white-1') }],
    featured: false,
    inStock: true,
  },
  {
    slug: 'nox-bucket-hat',
    name: 'NOX Bucket Hat',
    type: 'bucket',
    price: 1500,
    badge: '',
    blurb: 'A relaxed cotton bucket hat with a stitched brim and the NOX Digital print on the front. Sun-ready for long days out.',
    details: ['Cotton twill', 'Stitched brim', 'Front print', 'One size'],
    sizes: ONE,
    colors: [{ ...WHITE, images: img('bucket-white-1') }],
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
  { id: 'night-shift', name: 'Night Shift', tag: 'Late-night builds', note: 'All black everything. Made for 2am deploys.', items: [{ slug: 'nox-hoodie', color: 'black' }, { slug: 'nox-tee', color: 'black' }, { slug: 'nox-trucker', color: 'black' }] },
  { id: 'chalk-lab', name: 'Chalk Lab', tag: 'Clean & bright', note: 'Fresh whites that make the NOX mark pop.', items: [{ slug: 'nox-hoodie', color: 'white' }, { slug: 'nox-tee', color: 'white' }, { slug: 'nox-bucket-hat', color: 'white' }] },
  { id: 'sky-day', name: 'Sky Day', tag: 'Light & easy', note: 'Soft blues for a good-weather day out.', items: [{ slug: 'nox-sweatshirt', color: 'sky' }, { slug: 'nox-tee', color: 'sky' }, { slug: 'nox-trucker', color: 'sky' }] },
  { id: 'split-screen', name: 'Split Screen', tag: 'Contrast', note: 'Black on top, white underneath, a two-tone trucker to finish.', items: [{ slug: 'nox-boxy-hoodie', color: 'black' }, { slug: 'nox-tee', color: 'white' }, { slug: 'nox-trucker', color: 'bw' }] },
  { id: 'cool-down', name: 'Cool Down', tag: 'Weekend soft', note: 'A white hoodie, a sky tee and a beanie for slow mornings.', items: [{ slug: 'nox-back-print-hoodie', color: 'white' }, { slug: 'nox-tee', color: 'sky' }, { slug: 'nox-beanie', color: 'white' }] },
]
