// Readable names + shared rules for each product type (kept out of merch.js so the admin does not list it).
export const typeLabel = { hoodie: 'Hoodie', sweat: 'Sweatshirt', zip: 'Quarter-zip', polo: 'Polo', tee: 'T-shirt', cap: 'Baseball cap', hat: 'Trucker cap', beanie: 'Beanie', bucket: 'Bucket hat' }
export const typeName = (t) => typeLabel[t] || t
// Clothing hangs on the rail (the hanger is part of the photo); headwear sits on the shelf and never gets a hanger.
export const HEAD = ['cap', 'hat', 'beanie', 'bucket']
export const GARMENT = ['hoodie', 'sweat', 'zip', 'polo', 'tee']
export const isHead = (t) => HEAD.includes(t)
// small version of a shop photo for cards and strips
export const thumb = (src) => (typeof src === 'string' && src.startsWith('/merch/') && src.endsWith('.webp') && !src.endsWith('-t.webp') ? src.replace(/\.webp$/, '-t.webp') : src)
export const groupOf = (t) => (isHead(t) ? 'head' : 'wear')
