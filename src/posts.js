import { ls, ss } from './lib/store.js'
// Journal articles. Block types: h (heading), p (paragraph), ul (bullet list), q (pull quote).
// Add a post by copying a block. Newest first.

export const posts = [
  {
    slug: 'how-much-does-a-website-cost-in-kenya',
    title: 'How much does a website cost in Kenya? What really sets the price',
    category: 'Strategy',
    date: '2026-10-27',
    excerpt: 'Prices range from a few thousand shillings to several hundred thousand. Here is what actually drives the difference, so you can budget with confidence.',
    body: [
      { t: 'p', x: 'Ask five developers for a quote and you may get five very different numbers. That is not always because someone is overcharging. A website is not one product; it is a range of work, and the price follows the work.' },
      { t: 'h', x: 'What drives the price' },
      { t: 'ul', x: ['Size: the number of pages and how much content needs to be written or organised', 'Features: online payments, bookings, user accounts, an admin panel to edit content', 'Design: a ready-made template is cheaper than a design made around your brand', 'Integrations: M-Pesa, WhatsApp ordering, stock or accounting systems', 'Timeline: a rush job takes priority over other work and costs more'] },
      { t: 'h', x: 'Template vs custom design' },
      { t: 'p', x: 'A template can get a simple business online quickly and affordably. A custom design takes longer, but it is built around your customers and your brand, so it usually converts better and lasts longer. Neither is wrong; the right choice depends on your goals and budget.' },
      { t: 'q', x: 'A cheap website that nobody trusts costs more than a good one that brings customers.' },
      { t: 'h', x: 'Costs people forget' },
      { t: 'ul', x: ['Domain name and hosting, which renew every year', 'Business email', 'Photography and copywriting', 'Maintenance, backups and security updates after launch'] },
      { t: 'p', x: 'Ask every developer exactly what is included, who owns the website and code afterwards, and what support you get after launch. Use our cost estimator for a quick price range, then ask for a written, fixed quote.' },
    ],
  },
  {
    slug: 'get-found-on-google-in-eldoret',
    title: 'How to get found on Google when customers search near you',
    category: 'SEO',
    date: '2026-10-20',
    excerpt: 'Local searches like “hardware shop near me” or “web designer in Eldoret” are where many small businesses win. Here is how to show up.',
    body: [
      { t: 'p', x: 'When someone searches for a service in their town, Google shows a map and three local businesses first. Getting into that group can bring more customers than any advert you could pay for.' },
      { t: 'h', x: 'Step 1: claim your Google Business Profile' },
      { t: 'p', x: 'It is free. Add your exact name, category, phone number, opening hours, location and photos. Keep the details identical everywhere you appear online.' },
      { t: 'h', x: 'Step 2: make your website say where you are' },
      { t: 'ul', x: ['Put your town and service in page titles, such as “Web design in Eldoret”', 'Add your address and phone number in the footer of every page', 'Create a page for each town or service area you really serve', 'Embed a map on your contact page'] },
      { t: 'h', x: 'Step 3: collect real reviews' },
      { t: 'p', x: 'After a job goes well, send the customer your review link on WhatsApp. Reply to every review, good or bad. Reviews build trust with people and with Google.' },
      { t: 'h', x: 'Step 4: be fast and mobile-friendly' },
      { t: 'p', x: 'Most local searches happen on phones. A slow site loses visitors and ranks lower. Compress your images and keep pages light.' },
    ],
  },
  {
    slug: 'what-is-a-pos-system-for-small-shops',
    title: 'Does your shop need a POS system? A simple guide',
    category: 'POS Systems',
    date: '2026-10-08',
    excerpt: 'If you still count stock on paper, a point-of-sale system can save hours every week and show you exactly where your money goes.',
    body: [
      { t: 'p', x: 'A point-of-sale (POS) system is the software that records every sale, updates your stock and tells you what you earned. For shops like agrovets, hardware stores, pharmacies and supermarkets, it replaces notebooks and guesswork.' },
      { t: 'h', x: 'Signs you are ready for one' },
      { t: 'ul', x: ['You are never quite sure what is in stock', 'End-of-day cash does not match your records', 'You lose time looking up prices or writing receipts', 'You cannot tell which products make you the most money', 'You have staff and want to see who sold what'] },
      { t: 'h', x: 'What a good POS gives you' },
      { t: 'ul', x: ['Fast selling with product search and printed or digital receipts', 'Stock that updates automatically with every sale, with low-stock alerts', 'Daily and monthly reports you can trust', 'Staff accounts with different permissions', 'Support for M-Pesa and cash payments'] },
      { t: 'q', x: 'You cannot grow what you cannot measure.' },
      { t: 'p', x: 'Every shop works differently, so the best system matches how your counter really runs. You can try a working sample on our live POS demo page, then tell us what your shop needs.' },
    ],
  },
  {
    slug: 'sell-online-kenya-mpesa-whatsapp',
    title: 'How to sell online in Kenya with M-Pesa and WhatsApp',
    category: 'E-commerce',
    date: '2026-10-14',
    excerpt: 'You do not need a complicated checkout to sell online. Here is a simple set-up that matches how Kenyan customers actually buy.',
    body: [
      { t: 'p', x: 'Most advice about online stores assumes customers will create accounts, enter card details and wait for a courier. In Kenya, that is rarely how it works. People want to see the product, ask a quick question and pay with M-Pesa or on delivery.' },
      { t: 'h', x: 'Start with how your customers already buy' },
      { t: 'p', x: 'Look at how orders reach you today: WhatsApp messages, phone calls, Instagram DMs. A good online store should remove steps from that flow, not replace it with a stranger’s idea of e-commerce.' },
      { t: 'h', x: 'The simplest set-up that works' },
      { t: 'ul', x: ['A clear product catalogue with photos, prices and categories', 'A cart that needs no account or password', 'Checkout that sends the full order to your WhatsApp as a ready-made message', 'Payment by M-Pesa or cash on delivery, confirmed by you', 'Delivery areas and fees stated up front'] },
      { t: 'q', x: 'The best checkout is the one a customer finishes in under a minute.' },
      { t: 'h', x: 'Common mistakes to avoid' },
      { t: 'ul', x: ['Forcing sign-up before purchase', 'Hiding delivery costs until the last step', 'Slow pages on mobile data', 'Photos that do not show the real product'] },
      { t: 'p', x: 'Get these basics right and a simple store can outperform a feature-heavy one. When you are ready to grow, you can add stock tracking, order dashboards and automated confirmations without changing how customers buy.' },
    ],
  },
  {
    slug: 'website-vs-social-media-page',
    title: 'Website vs social media page: why you need both',
    category: 'Strategy',
    date: '2026-10-02',
    excerpt: 'Social media brings attention. A website turns attention into trust, enquiries and sales. Here is how they work together.',
    body: [
      { t: 'p', x: 'Many small businesses start and end on social media. It is quick, free and your customers are already there. But a social page alone leaves value on the table.' },
      { t: 'h', x: 'What social media is great at' },
      { t: 'ul', x: ['Reaching new people quickly', 'Showing personality and behind-the-scenes content', 'Fast conversations through DMs and comments'] },
      { t: 'h', x: 'What only a website can do' },
      { t: 'ul', x: ['Be found on Google when people search for what you sell', 'Present your services, prices and proof in your own words', 'Work as a permanent home that you own, not a platform that can change its rules', 'Capture enquiries, bookings and orders in an organised way'] },
      { t: 'q', x: 'Social media rents you an audience. Your website lets you own the relationship.' },
      { t: 'h', x: 'How to connect them' },
      { t: 'p', x: 'Use social media to attract attention and send people to your website for the details. Put your WhatsApp and social links on every page, and share your best website content on social. Each strengthens the other.' },
    ],
  },
  {
    slug: 'local-seo-checklist',
    title: 'Local SEO: 7 things to fix first so nearby customers find you',
    category: 'SEO',
    date: '2026-09-22',
    excerpt: 'You do not need a big budget to show up on Google in your town. Start with these seven fixes.',
    body: [
      { t: 'p', x: 'When someone searches for “printing near me” or “website designer in Eldoret”, Google shows the businesses it trusts most for that place and topic. These seven fixes move you in the right direction.' },
      { t: 'h', x: 'The checklist' },
      { t: 'ul', x: ['Claim and complete your Google Business Profile with correct hours, photos and categories', 'Use the same business name, address and phone number everywhere online', 'Write a clear title and description for every page, naming your service and location', 'Make sure your site is fast and works well on mobile', 'Add real reviews and reply to them', 'Create pages for each service you offer, not just one page for everything', 'Publish helpful content that answers the questions customers ask you'] },
      { t: 'h', x: 'Be patient, then compound' },
      { t: 'p', x: 'SEO is not instant, but it compounds. Each improvement makes the next one work harder, and unlike ads, the traffic does not stop the moment you stop paying.' },
    ],
  },
  {
    slug: 'logo-vs-brand-identity',
    title: 'Logo vs brand identity: what your business actually needs',
    category: 'Branding',
    date: '2026-09-10',
    excerpt: 'A logo is one piece of your brand. Here is the difference and how to decide what to invest in first.',
    body: [
      { t: 'p', x: 'People often ask for “a logo” when what they need is a brand. The logo is the signature; the brand identity is the whole personality of your business.' },
      { t: 'h', x: 'A logo is' },
      { t: 'p', x: 'A mark or wordmark that identifies you. Essential, but on its own it does not tell people how to design a flyer or what colours to use.' },
      { t: 'h', x: 'A brand identity adds' },
      { t: 'ul', x: ['A colour palette and typography', 'Rules for layouts, posters and social posts', 'A tone of voice for your words', 'Templates your team can reuse'] },
      { t: 'q', x: 'Consistency is what makes a small business look established.' },
      { t: 'h', x: 'Which should you start with?' },
      { t: 'p', x: 'If you are launching, start with a logo plus a simple identity kit: colours, fonts and a few templates. If you have grown and your materials look mismatched, a proper identity refresh will pay for itself in trust.' },
    ],
  },
  {
    slug: 'website-maintenance-checklist',
    title: 'Website maintenance checklist: keep your site fast, safe and current',
    category: 'Maintenance',
    date: '2026-08-28',
    excerpt: 'Launching is only the start. A few regular habits keep your website secure and working for your customers.',
    body: [
      { t: 'p', x: 'A neglected website quietly loses customers: slow pages, broken forms, outdated information, and security holes. Regular care prevents all of it.' },
      { t: 'h', x: 'Every month' },
      { t: 'ul', x: ['Take and test a backup', 'Update the software, plugins and libraries your site runs on', 'Check that contact forms and WhatsApp links still work', 'Review speed on mobile'] },
      { t: 'h', x: 'Every quarter' },
      { t: 'ul', x: ['Review content for outdated prices, offers and contacts', 'Check for broken links', 'Review your top pages and improve them', 'Renew domain and hosting well before expiry'] },
      { t: 'p', x: 'If that sounds like a lot, that is exactly what a maintenance plan is for: one less thing to worry about while you run your business.' },
    ],
  },
  {
    slug: 'first-business-website-checklist',
    title: 'Planning your first business website: a simple checklist',
    category: 'Web design',
    date: '2026-08-12',
    excerpt: 'Before you talk to a designer, answer these questions. You will get a better site, faster and for less.',
    body: [
      { t: 'p', x: 'The most successful websites start with clear answers, not clever design. Spend an hour on these questions and your project will move twice as smoothly.' },
      { t: 'h', x: 'Questions to answer' },
      { t: 'ul', x: ['What is the one action a visitor should take? (Call, order, book, enquire)', 'Who exactly are your customers and what do they search for?', 'What makes you different from competitors?', 'Which pages do you need to start with?', 'What proof do you have? (Photos, reviews, past work)', 'Which websites do you admire, and why?'] },
      { t: 'h', x: 'Gather your materials' },
      { t: 'p', x: 'Collect your logo, photos, service descriptions and contact details in one folder. Missing content is the number one cause of delays on any website project.' },
      { t: 'q', x: 'A good website is a clear answer to a customer’s question, not a pile of features.' },
      { t: 'p', x: 'Bring your answers to a free conversation and we will turn them into a clear plan, timeline and quote.' },
    ],
  },
]

// Posts that visitors can see (the admin can mark any post as a draft).
export const livePosts = () => posts.filter((p) => p && p.slug && p.title && !p.draft)
export const isAdminPreview = () => {
  try { return !!ss.getItem('nox-admin-token') } catch { return false }
}

export const readTime = (post) => {
  const words = (post.body || [])
    .map((b) => (Array.isArray(b.x) ? b.x.join(' ') : b.x))
    .join(' ')
    .split(/\s+/).length
  return Math.max(2, Math.round(words / 190))
}

export const fmtDate = (d) =>
  new Date((d || new Date().toISOString().slice(0, 10)) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
