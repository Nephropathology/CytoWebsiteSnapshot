/* REAL content pulled from cytoled.com (the content floor for the long /d, /i pages).
   Verbatim/close-paraphrase of the live site's own copy + specs; extend, don't fabricate. */

/* #5: every effect card now carries evidence links to the REAL articles and
   interviews already ported verbatim on this site (no bare claims). */
export const BENEFITS = [
  { group: 'Relaxation, sleep & recovery', items: ['Promotes whole-body relaxation', 'Boosts exercise recovery', 'Improves sleep quality'], refs: [{ label: 'Melatonin and evening light', to: '/science/melatonin' }, { label: 'Resistance exercise study review', to: '/science/resistance-exercise' }] },
  { group: 'Cellular function', items: ['Increases mitochondrial energy production', 'Lowers inflammatory mediators', 'Reduces oxidative stress'], refs: [{ label: 'How it works: the mechanisms', to: '/science/what-is-red-light-therapy' }] },
  { group: 'Skin & hair', items: ['Increases the anagen phase of hair follicles', 'Increases collagen production in skin', 'Evens skin pigmentation'], refs: [{ label: 'Skin health: the evidence', to: '/science/red-light-therapy-and-skin-health' }] },
  { group: 'Cognition & circulation', items: ['Supports cognitive performance', 'Improves circulation'], refs: [{ label: 'The research overview, with studies', to: '/science/what-is-red-light-therapy' }] },
];

export const SCIENCE = [
  { h: 'Light is information your cells read', p: 'Red light therapy harnesses red and near-infrared light to influence cellular function. At 660 nm (red) and 850 nm (near-infrared), it produces anti-inflammatory signalling and improved mitochondrial function, the chemistry of recovery, driven by light rather than a pill.' },
  { h: 'Two wavelengths, two depths', p: '660 nm is absorbed more at the surface, skin. 850 nm is invisible near-infrared that penetrates deeper into tissue. Every CytoLED panel, including the Zero, emits both at once in a fixed ratio. The Zero simply has no wavelength selector, so you cannot switch to one band alone.' },
  { h: 'Melanopsin runs your clock', p: 'Melanopsin, the eye’s circadian photopigment, is activated most potently by 480 nm (cyan); its efficacy drops sharply above 550 nm, and red light (620-780 nm) causes practically no activation even at high intensity. That is why red light can be used in the evening without wrecking your sleep, and why blocking the short wavelengths at night protects it.' },
  { h: 'The CytoSleep difference', p: 'The proprietary CytoSleep lens blocks light up to 580 nm and transmits from 610 nm upward, with no significant spikes of transmission at shorter wavelengths, measured on a real spectrometer, not estimated.' },
];

export const RESEARCH = {
  h: 'Roughly 9,000 studies, and counting',
  p: 'The number of red-light / photobiomodulation research publications has grown roughly exponentially from 1990 to 2025, to about 9,000 cumulative articles (database compiled by Vladimir Heiskanen). The strength of evidence varies a lot by application; we point to the measured spectra and irradiance of our own devices and let you judge, rather than making clinical claims.',
  stat: '~9,000', statLabel: 'PBM research articles, 1990-2025',
};

export const HOWTO = [
  { n: '01', h: 'Set your distance', p: 'Closer is stronger, irradiance falls off with the square of distance. Use the measured One Plus curve to pick a distance for the intensity you want; 15-30 cm is a common starting range.' },
  { n: '02', h: 'Keep sessions short', p: 'A typical session is 10-20 minutes on the area you’re treating. Longer isn’t automatically better; the timer (every model except the Zero) makes it hands-off.' },
  { n: '03', h: 'Use it in the evening', p: 'Red and near-infrared don’t suppress melatonin, so the recovery dose belongs close to sleep, not the morning. Many people fold it into a wind-down routine.' },
  { n: '04', h: 'Be consistent', p: 'Most reported benefits come from regular use over weeks, not single long sessions, a small daily ritual rather than a one-off.' },
];

export const TESTIMONIALS = [
  { name: 'Tristan Defeuillet-Vang', role: 'Model', quote: 'Over a year of use, I’ve felt the benefits to my exercise recovery and general wellbeing, with improvements to my skin and hair.' },
  { name: 'William Janssens', role: 'MSc Exercise Physiology', quote: 'It cannot be easier to get the benefits from red light, even from a certain distance, about a metre away. I use it every morning during yoga.' },
  { name: 'elly.body', role: 'Personal trainer', quote: 'Seven-plus months in, my skin, mood, sleep and metabolism have improved, and my knee pain after surgery is down. It’s become a daily self-care moment.' },
  { name: 'Angela O.', role: 'Customer', quote: 'There’s a little warmth but never too much heat. The relaxation helped me fall asleep, and it assisted my exercise recovery.' },
  { name: 'Matthew S.', role: 'Customer', quote: 'Two months of daily use, the quality-to-price ratio is excellent, and the customer service was genuinely thorough.' },
];

export const INTERVIEWS = [
  /* Maurits pass 2026-07-22, item 24: sub-headers are standalone lines on the
     cards - they start with a capital. (Item 25, the content-grounded
     description rewrite, is deferred on Maurits's instruction.) */
  /* Maurits pass item 25 (un-deferred): descriptions grounded in the ACTUAL
     interviews (research/ scrapes) - not generic paraphrase. */
  /* item 26: the REAL in-article images from the live cytoled.com interview
     pages (person with the device), fetched 2026-07-22 into
     ArticlesAndInterviews/live/. Heiskanen's live page carries no in-article
     photo, so his listing portrait stays. */
  { name: 'Ray Peat', note: 'The biologist who wrote about the mitochondrial effects of red light decades early, and started us on this path.', img: '/DownloadedImagesFromCurrentSite/ArticlesAndInterviews/live/PeatInArticle.png', to: '/science/ray-peat-interview' },
  { name: 'Vladimir Heiskanen', note: 'Compiler of the photobiomodulation research database, on the past, present and future of the field.', img: '/DownloadedImagesFromCurrentSite/ArticlesAndInterviews/originals/pf-6fdfc0df--vladhed.png', to: '/science/vladimir-heiskanen-interview' },
  { name: 'Jelle Hoste', note: 'Two-time Belgian CrossFit champion on taking recovery as seriously as training.', img: '/DownloadedImagesFromCurrentSite/ArticlesAndInterviews/live/Jelle1halfsize.png', to: '/science/jelle-hoste-interview' },
  { name: 'FreddyFairhair', note: 'From YouTube to meditation coaching, on routine, confidence, and where the Triplex fits.', img: '/DownloadedImagesFromCurrentSite/ArticlesAndInterviews/live/Fredinlight.jpg', to: '/science/freddyfairhair-interview' },
];

export const FAQ_LONG = [
  { q: 'Is red-light therapy actually backed by research?', a: 'There are roughly 9,000 photobiomodulation papers from 1990-2025. The strength of evidence varies by application; we point to the measured spectra and irradiance of our own devices and let you judge, rather than making clinical claims.' },
  { q: 'What’s the difference between 660 nm and 850 nm?', a: '660 nm (visible red) is absorbed more at the surface, skin. 850 nm (near-infrared, invisible) penetrates deeper. Our panels run both in roughly a 1.3:1 ratio so you get both depths.' },
  { q: 'When should I use it, morning or evening?', a: 'Red and near-infrared don’t suppress melatonin the way blue light does, so they fit the evening wind-down. Consistency over weeks matters more than the exact time of day.' },
  { q: 'How close should I sit, and for how long?', a: 'Closer is stronger (inverse-square). 15-30 cm for 10-20 minutes is a common starting point; the panels’ timers make it hands-off. The panels page has the real measured irradiance so you can match dose to distance.' },
  { q: 'Will the glasses really help me sleep?', a: 'They remove the short-wavelength light (blue/green, flat to 580 nm on our spectrometer) that suppresses melatonin in the evening. That’s the mechanism; individual results vary, and the reviews are real and verbatim.' },
  { q: 'Which panel should I buy?', a: 'It comes down to treatment area and budget, the 43 W Zero for a face or a spot, up to the 506 W Pentaplex for full-body. The panels page has the real per-device specs and measured irradiance.' },
  { q: 'Do the panels get hot?', a: 'You’ll feel a little warmth, but customers describe it as gentle, not excessive heat. Fans keep the LEDs cool.' },
];

// real per-device physical specs from cytoled.com (extends realdata.PANELS with dimensions)
export const PANEL_DIMS = {
  'zero': '24 × 23 × 6.5 cm · 1.8 kg', 'one': '33.5 × 22 × 6.5 cm · 4.0 kg', 'one-plus': '33.5 × 22 × 6.5 cm · 4.1 kg',
  'duplex': '65.5 × 22 × 6.5 cm · 5.8 kg', 'triplex': '97 × 22 × 6.5 cm · 8.2 kg', 'pentaplex': '151 × 22 × 6.5 cm · 13 kg',
};
