# v16: faster, better PDFs, installable NOX Studio app, journal covers

## What changed
- **Faster loading.** Pages now preload on hover, touch or keyboard focus (skipped on Data Saver and 2G). A first home visit makes about 32 requests instead of 57 (measured). Missing `/work` images are no longer requested. The page-change curtain is shorter (0.6 s), and below-the-fold home sections are painted only when they come near the screen. Cache version `nox-v16`.
- **Contact form.** The line about the PDF under "Start your project" is gone. The PDF still goes out exactly as before.
- **Better PDFs** (`src/lib/docs.js`, `src/lib/requests.js`). Black header band with logo, reference and date, a summary strip, a personal opening paragraph, a rubber stamp (Received / Order received / Request sent), "Prepared for" and "Details" cards, a numbered list of the services asked for with a description and what each usually includes, the client's message, black-and-white product photos on orders, an audit score gauge, a four-step "What happens next" timeline, a notes box, and a contact block with a WhatsApp QR code that opens a chat with the reference filled in. Still PDF only, still black and white.
- **NOX Studio app.** `/shop` now has its own web-app manifest (`public/studio.webmanifest`, icons in `public/studio/`), so it installs separately from NOX Digital with its own icon and name, opens full screen and starts on `/shop`. Chrome, Edge and Android get an Install button in the Studio bar and a one-time card; iPhone gets a short "Share, then Add to Home Screen" guide. `/shop?install=1` opens the card straight away. The main site keeps its own manifest.
- **Wear the Studio** (home page). A lit stage: garments hang from a bar, headwear sits on a plank, the stage lights up behind dark pieces and darkens behind light ones, with a spotlight, a rotating text ring, previous/next, swipe, an index of all 11 pieces and a link to every colourway.
- **Journal pictures.** Every article has a cover (`public/covers/<slug>.webp`, plus an 800 px `-t` copy that phones download). Covers show on the Journal page, on the home page and at the top of each article, with a description for screen readers. In **Admin > Journal**, each article has a cover picture field (upload or paste a path) and a picture description field; clearing the cover removes it. All nine articles were rewritten with intros, headings, checklists, a pull quote and a next step.

## Honest notes
- The covers are drawn illustrations in the NOX black-and-white style, not photographs. Replace any of them in the admin with real photos whenever you have them.
- A web page cannot attach a file to WhatsApp silently. Phones open the share sheet with the PDF attached, and computers download the PDF and open the chat. This is the closest browsers allow.
- Admin sign-in (`MyAdminNox` / `mwangi25`) is only a screen lock until the site is connected to storage (Vercel KV and the `/api` functions). Once connected, the server checks it. Change the password in Settings.
- Deploy the whole folder, including `public/merch`, `public/covers`, `public/studio`, `public/studio.webmanifest`, `vercel.json` and `public/sw.js`. If `covers` is missing, article pictures will be blank.
- Merch prices are placeholders. Tested in Chromium (desktop, 12 phone and tablet profiles, a simulated old browser, blocked storage). Real Safari and Firefox were not available, so tell me the device if something still looks off.

# v15: every merch image visible, clear and working on every device

## What changed
- **Shop images were blank on phones and tablets.** The cause on older devices is CSS they could not read (`aspect-ratio`, `dvh`, `inset`, container-query units), which collapsed the image boxes to nothing. All of it now has a fallback or is rewritten at build time, so images get a size on every browser. The build targets iOS 13+ and Chrome 79+.
- **Every piece is visible.** The Rail is now a grid (4 / 3 / 2 columns), so all 16 garments show with no sideways dragging. The Shelf shows all 13 hats. The home page wall shows all 11 products, each with colour dots that swap the photo, which reaches all 29 colourways.
- **Clearer images.** A studio light sits behind each piece so black items no longer melt into the dark background. Images use `srcset` (360 / 720 px) and retry once on a failed load.
- **Safe storage.** `src/lib/store.js` wraps localStorage and sessionStorage, so private or in-app browsers that block storage no longer crash the page.
- **Safer service worker.** A failed fetch falls back to the network instead of returning nothing (cache `nox-v15`).
- **Fixed.** The invisible "Place order" button in the dark bag drawer, and the nearly invisible fields in the cream bag drawer.

## Honest notes
- Deploy the whole folder, including `public/merch/*.webp` (58 files), `vercel.json` and `public/sw.js`. If the merch folder is missing, the shop shows empty frames.
- Tested in Chromium with 12 phone and tablet profiles, a simulated old browser and blocked storage. Real Safari and Firefox were not available, so if one device still misbehaves, send its model, browser and a screenshot.

# v14: realistic merch, one theme, PDF everywhere, faster

## What changed
- **One theme.** The Golden Hour day theme, the night mode and the pull-cord toggle are gone. The whole site (and the admin panel) is the original NOX look: cream paper, ink black, black sections.
- **Merch rebuilt from your 26 + 15 photos.** Every photo is cut out, cleaned (third-party tags and watermarks removed), branded with the NOX logo (screen print on hoodies, tees and truckers; satin embroidery on caps, beanies, polos and quarter-zips, plus a woven neck label) and given a real shadow. 29 colourways across 11 products. The photos are used as they are, nothing is drawn on top.
- **Hangers only where they belong.** Hoodies, sweatshirts, quarter-zips, polos and tees hang from a chrome hook that wraps the rail exactly (the hook is part of each photo, 4% from the top). Caps, truckers, bucket hats and beanies sit on a shelf and never get a hanger. The fanny pack and the snapback/flat-peak hat are removed everywhere.
- **Studio:** Looks (an outfit on a rail + shelf), The Rail (garments), The Shelf (headwear), Gallery, and a product page with colour swatches. Everything is white/chrome now, no amber.
- **Home page:** the merch teaser is a small wall: three garments on the rail, four hats on two shelves.
- **"Designed for real Kenyan customers"** is now four phone mockups (WhatsApp with a PDF quote, an M-Pesa STK push, a 3G browser, a Maps listing) and the before/after sits inside a phone. Black and white.
- **Forms are readable everywhere.** One stylesheet (`forms.css`) sets field fill, border, text, placeholder and focus for light and dark surfaces. An automated check walks every route.
- **PDF only.** Orders, enquiries, quotes and audits are a black-and-white PDF with the NOX logo. The Word option is removed. On a phone, "Send PDF on WhatsApp" opens the share sheet with the PDF attached (pick WhatsApp). On a computer it downloads the PDF and opens the WhatsApp chat so it can be attached.
- **Speed:** hero paints first (instant page shell, hero + manifesto only), the rest of the home page streams in after; the intro plays once per browser and only on the home page (1 s); fonts that decorate are loaded late; hashed files are cached for a year; a small service worker makes repeat visits instant; off-screen sections are not laid out until they are near.

## Honest notes
- WhatsApp cannot attach a file to a chat from a website without the person tapping. That is why the phone uses the share sheet and the computer uses download + chat.
- Two supplied photos (the sky hoodie and the sand hoodie) are visibly AI-generated, and one back-print photo is a cropped model shot. They are the weakest images; real product photos will look better.
- Merch prices are placeholders. Demo payments are simulated.
- The admin login is a UI gate until a database (Upstash KV) is connected; once it is, the server checks the password.

# v13: real merch photos, prototype library, year-roll fix

## What changed
- **Merch uses your 15 real photos.** Each one was cut out, cleaned of third-party labels and branded with the NOX / DIGITAL mark (ink on light fabric, cream on dark, URL down the sleeves, woven NOX label on tees and the beanie). Files are in `public/merch/*.webp` (960 x 900, transparent). Products and outfits are in `src/merch.js` and editable in the admin. The old fanny pack and snapback were removed because no photos were supplied: send photos and they can be added back.
- **"Let's go back in time" year roll** no longer spills outside its box on phones. The digits are clipped to a soft band and blur slightly while rolling, like an odometer.
- **/prototypes is now a library.** Six point-of-sale demos and five business websites. Each has a live preview in a desktop, tablet or phone frame and its own working Download button (plus "download all" zips).
  - POS demos: Karibu Mart (retail, held sales), Green Acre Agrovet (credit accounts, loose goods by weight), Chapo & Chai Kitchen (tables, kitchen screen, tips), Fade Lab Barbers & Salon (bookings, stylist commission), Afya Plus Chemist (batches, expiry blocking, prescription register, substitutes), Mtaani Threads Boutique (sizes, promo codes, returns).
  - Website demos: Savanna Bakes (WhatsApp ordering), Rift Valley Safari Lodge (live booking price and calendar file), Bright Smile Dental (appointment slots), Nyumba Homes (filters, saved homes, repayment calculator), Iron Savannah Fitness (plans, class booking, downloadable membership card).
- Downloads are single HTML files that work offline by double-clicking. The page downloads them with a fetch + blob, checks the file is the right one, and falls back to opening it if a browser blocks that.

## Where things live
- Catalogue and copy: `src/lib/prototypes.js`. Page: `src/pages/Prototypes.jsx`.
- Files: `public/downloads/*.html` and `nox-pos-demos.zip`, `nox-website-demos.zip`. The `vercel.json` rewrite already skips `/downloads/`.
- The demo files are generated from `prototype-src/` (a small Python builder with one shared POS engine and per-business modules). Run `python3 prototype-src/pos/build.py` and `python3 prototype-src/sites/build_sites.py` to regenerate them, then rebuild the zips with `python3 prototype-src/zips.py`.

## Honest notes
- Payments in the demos (M-Pesa, card, insurance) are simulated. Data stays in the visitor's browser. Product names, people, reviews and prices are samples.
- WhatsApp buttons in the website demos let the visitor type their own number so test messages do not go to the NOX line.

# v12 – Documents, admin, journal, prototypes

- **Branded PDF + Word documents.** Every order, enquiry, quote request and audit request becomes a professional PDF and Word file (NOX logo, theme colours). The customer can download both straight away and the company receives them by email.
- **Email setup (needed for the email part).** Create a free account at resend.com, verify your domain, then in Vercel → Settings → Environment Variables add `RESEND_API_KEY` (and optionally `MAIL_FROM`, `MAIL_TO`) and redeploy. Admin → Settings has a "Send test email" button. Without a key the site still works: customers get their downloads, requests are stored (when KV is connected) and can be sent by WhatsApp. The recipient is server-side only; visitors cannot choose it.
- **Admin in the site theme** (day/night, same palette). New: Requests inbox, Journal manager (write, edit, draft, publish, delete, cover images), PDF/Word/CSV export on orders, setup checklist, Ctrl+K quick jump.
- **Local mode vs live mode.** Without Upstash/KV the admin login is only a screen lock in your own browser and edits are saved in that browser. Connect KV (see above) so the login is checked on the server and edits publish for every visitor. Change the default MyAdminNox / mwangi25 in Settings.
- **Built for Kenya + before/after** redesigned (all NOX Digital, compact, theme aware).
- **/prototypes:** live device-frame previews and downloads of a working POS and a business website (`public/downloads/`).

# v11 – NOX Studio (the new shop)

`/shop` is now its own full-screen world, separate from the website (no site menu; "Exit" returns to the site).
- **Try the look**: outfits to browse (drag, scroll or arrow keys), pick sizes, add the whole look to the bag.
- **The rail**: items hang and sway from a brass rail; tap one, pick a size, drop it in the bag.
- **Gallery**: products float along a diagonal with mouse parallax; click the front one to open it.
- **Product page**: drag to rotate, colours, sizes, "complete the look", product strip with blur transitions.
- Curtain intro (once per visit), spotlight that follows the cursor, paper bag that squishes when items land.
- Edit outfits in Admin → Shop → "Studio outfits (looks)" and the wording in "Studio text".

# v10 – Shop, ICT services, admin panel

## What's new
- **/shop**: "The Rail" merch store (hoodies, tees, caps, trucker caps, beanie, bucket hat) with hanging cards, fly-to-bag animation, a paper-bag cart, bundle discount and WhatsApp checkout. Product pages have a drag-to-rotate 3D view from your renders.
- **Two new services**: CCTV & Security and ICT / IT Support, plus a fifth ICT door on the home page.
- **Phone** changed everywhere to +254 789 716 065.
- **Designed for real Kenyan customers** section is now interactive.
- **Admin panel** at `/admin` (default login `MyAdminNox` / `mwangi25`, change it in Settings).

## Admin panel
Edit visually (click any text or picture), every content section (products, services, projects, pricing, FAQs, brand, contact...), orders, colours for Day and Night, pictures, backup/import.

### Going live (all visitors see your edits)
1. Vercel project → Storage → add **Upstash Redis** (or KV). It adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
2. Redeploy. Settings in the admin shows "Connected". Login is then checked by the server and edits publish instantly.

Without it the admin still works, but edits live only in the browser you edit from. You can export `content.json` from Settings, put it in `public/` and redeploy to publish without a database.

## Placeholders to replace
Merch prices and the story timeline are placeholders. Edit them in the admin.

# NOX Digital — React site

Run locally: `npm install && npm run dev`  ·  Build: `npm run build` (upload the `dist/` folder to your hosting)

## Things you'll want to personalise
- **All text, services, projects, FAQs, contact details** → `src/data.js`
- **Your photo** → save as `public/founder.jpg` (shown in the hero chip and Founder section, auto B&W)
- **Real project screenshots** → save as `public/work/trailblaze360.jpg`, `public/work/manesports.jpg`, `public/work/brighthill.jpg` (16:10 works best). They replace the built-in mockups automatically.
- **Add a project** → copy a block in `projects` inside `src/data.js` (set a unique `slug`, `kind` can be `trail`, `mane`, `bright` or `nox` for the mockup style).
- **Your surname** → `founder.name` in `src/data.js`.

## v5 additions
- **/pricing**, **/estimator** (instant range → WhatsApp), **/audit** (10-question self-audit), **/demo** (live Agrovet POS).
- Edit prices in `src/data.js` → `pricing` and `estimator` (they are EXAMPLE figures).
- `brand.bookingUrl` (Calendly/Cal.com) powers "Book a call"; empty = opens WhatsApp.
- `brand.formEndpoint` (Formspree URL) saves every contact-form enquiry; empty = WhatsApp/email only.
- English/Kiswahili switch (nav, CTAs, footer) in `src/lib/i18n.jsx`.
- Pages are lazy-loaded; `public/sitemap.xml` + `robots.txt` use the placeholder domain www.noxdigital.co.ke — change it.

## v6 additions
- Every project now shows on an iMac + MacBook + iPad + iPhone (inline SVG devices): `src/components/Devices.jsx`.
- Real screenshots auto-replace the mock screens: `/public/work/<slug>.jpg` (desktop), `<slug>-1.jpg` (laptop), `<slug>-m.jpg` (phone + tablet).
- Work list shows the device image instead of the arrow; "How fast we reply" lives in `brand.replyTimes` (data.js).

## v7 additions
- **Cursor**: custom cursor removed; the normal browser cursor is used everywhere.
- **POS demo** (`/demo`): 30-second guided tour, cash/M-Pesa payment, receipts (print/download), stock editing, reports + CSV export, and a downloadable offline copy at `public/downloads/nox-agrovet-pos-demo.html`.
- **Case studies**: richer detail per project in `src/cases.js` (goals, challenge→solution, key decisions, before/after, lesson). Add REAL `metrics`, `quote`, `duration`, `stack` there and they appear automatically.
- **Pricing**: 6 categories (websites, stores, POS, branding, SEO & marketing, care plans), bundles, add-ons, payment terms — all in `src/data.js` (`pricingGroups`, `bundles`, `addons`, `payTerms`). Prices are EXAMPLES: set your real rates.

## v8 additions (signature layer)
- **Pull cord**: gold cord at the top right switches the whole site to **night mode** and back. Click, drag or press Enter. Remembered per visitor. Code: `src/components/ThemeCord.jsx`; night-mode colours are in `src/signature.css` (top of file).
- **New hero**: `src/components/HeroX.jsx`. Spiral-notepad "We build…" tag (edit `ROLES`), live Eldoret clock, and a 3D stage that tilts with the mouse and shows your featured projects (flagged `featured: true` in `data.js`). The old hero is still in `Hero.jsx`.
- **Doors**: `src/components/ServiceDoors.jsx`. Your nine services grouped behind four doors (edit `DOORS` at the top). Scroll to walk past them, click a door to open it and jump to those services. Service text comes straight from `data.js`.
- **Our story**: `src/components/StoryRoll.jsx` + `src/story.js`. A year counter that rolls back through time with a timeline beside it. **The chapters in `story.js` are drafts. Replace the years and wording with NOX's real milestones.**
- `vercel.json` makes deep links (like /pricing) work on Vercel after a refresh.
- Local build note: if you copy this folder from Windows, delete `node_modules` and run `npm install` again.

## v9 additions
- **Golden Hour day theme** (`src/day.css`): warm cream pages, indigo sunset-sky sections, coral/gold/teal accents. Default mode. Night mode is unchanged (`src/signature.css`). Pull the cord to switch; the choice is remembered.
- **Live clock bar** (`src/components/TopClock.jsx`): date + time in the visitor's timezone, top right. Height is `--bar-h` in `signature.css`.
- **Smoother scrolling**: `src/lib/scene.js` is a shared scroll-scene engine (cached layout, no per-frame layout reads, runs only while a scene is on screen). Doors section is shorter and has jump dots; blur filters, backdrop blur and the grain overlay were removed from the scroll path.
- **Responsive safety net**: grids use `minmax(0, 1fr)` so nothing overflows down to 320px; checked across 18 routes x 14 viewport sizes in both modes.
