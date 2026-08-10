/* Real CytoLED data. Transmission + irradiance are the REAL measured datasets
   captured from cytoled.com (Hopoocolor OHSP-350F + Sanwa LP1), copied verbatim
   from the reference build's data files. Specs/prices from CANON §12. Reviews
   verbatim. Assets absolute-from-server-root so they resolve from any subpath. */

const PANEL = 'DownloadedImagesFromCurrentSite/CollectionsPage/originals/';
const PEOPLE = '_archive/website-site-v1-2026-05-31/assets/people/';
const CDN = 'https://cdn.shopify.com/s/files/1/0477/0689/8581/files/';

export const ASSETS = {
  /* Maurits pass 2026-07-22 (media rule): the hero mark video now carries BOTH
     product lines - jordan reading in the glasses crossfading into t-minus
     panel footage (cut STRICTLY from Tminuscut/...chf3.mp4, the designated
     high-fps master; raw shoot clips are banned site-wide). */
  portalVideo: 'forge-assets/video/tminus/hero-mark-mix.mp4',
  /* SNAPSHOT perf: the hero poster is the home LCP element - the 800px
     derivative (~1/3 the bytes at the rendered size) is also preloaded with
     fetchpriority=high from index.html. Keep the two in sync. */
  portalPoster: 'forge-assets/video/real/jordan-real-reading-poster.jpg.w800.jpg',
  recoveryPhoto: 'DownloadedImagesFromCurrentSite/One/originals/OneImage2.jpg',
  manPanels: 'DownloadedImagesFromCurrentSite/CollectionsPage/originals/6-topaz-exposure_76bf989b-0c54-4f76-9a84-926ee3d1605e.jpg',
  jordanReading: PEOPLE + 'jordan-glasses-reading-closeup.jpg',
  glassesProduct: 'DownloadedImagesFromCurrentSite/CytoSleepGlasses/originals/pf-901a7906--Glasses1.jpg',
  glassesPeople: [PEOPLE + 'jordan-glasses-three-quarter.jpg', PEOPLE + 'woman-glasses-selfie.jpg', PEOPLE + 'man-glasses-laughing-1.jpg', PEOPLE + 'jordan-glasses-reading-sofa.jpg'],
};
const PHOTO = { zero: PANEL + 'pf-b7a85eee--ZeroPre.jpg', one: PANEL + 'pf-a85eee50--OnePre.jpg', 'one-plus': PANEL + 'pf-5eee5074--OnePlusPre.jpg', duplex: PANEL + 'pf-ee507476--DuplexPre.jpg', triplex: PANEL + 'pf-507476a8--TriplexPre.jpg', pentaplex: PANEL + 'pf-7476a87c--PentaplexPre.jpg' };

/* REAL people-using-the-lights footage (verified by frames, round 8). webm+poster
   ready. RV = web-ready glasses/lifestyle set; r8/ = newly transcoded panel clips. */
const RV = 'forge-assets/video/real/', R8 = 'forge-assets/video/r8/', TM = 'forge-assets/video/tminus/';
const clip = (base, dir = RV) => ({ mp4: dir + base + '.mp4', webm: dir + base + '.webm', poster: dir + base + '-poster.jpg' });
export const VIDEO = {
  /* D-H2 (2026-07-23): the raw-shoot overnight/ namespace is BANNED. The nine
     unused raw entries are deleted; the jordan glasses clip (allowed footage -
     the shoot has no glasses scenes) moved to /forge-assets/video/jordan/. */
  bedGlasses: { mp4: 'forge-assets/video/jordan/jordan-bed-glasses.mp4', webm: 'forge-assets/video/jordan/jordan-bed-glasses.webm', poster: 'forge-assets/video/jordan/jordan-bed-glasses-poster.jpg' },
  /* Maurits pass 2026-07-22: clips cut from the DESIGNATED t-minus master
     (Tminuscut/...starlight_mini_1_chf3.mp4, 1080p50) - the only permitted
     source for t-minus motion. Scene-clean cuts, 2-5s loops. */
  tmRedProfile: clip('tminus-red-profile', TM),      // man in the red panel light, profile (evening session)
  tmOutdoor: clip('tminus-panel-outdoor', TM),       // the panel out on the deck in morning daylight
  tmLedMacro: clip('tminus-led-macro', TM),          // the lit 660/850 array up close, diagonal chains
  tmWomanProfile: clip('tminus-woman-profile', TM),  // woman in profile at the panel
  tmCouch: clip('tminus-evening-couch', TM),         // couch wind-down in the warm light
  reading: clip('jordan-real-reading'),   // man reading in the red CytoSleep glasses (evening)
  readingScrub: { mp4: R8 + 'reading-scrub.mp4', webm: null, poster: RV + 'jordan-real-reading-poster.jpg' }, // all-intra (every frame a keyframe) → smooth scroll-scrub
  seated: clip('jordan-real-seated'),
  unbox: clip('jordan-real-unbox'),
  glassesA: clip('jordan-real-a'),
  glassesB: clip('jordan-real-b'),
  panelWoman: clip('cytowoman', R8),       // woman in the glowing red panel light
  oneplusDimmer: clip('oneplus-dimmer', R8), // close-up of the One Plus dimmer dial + fan
};
export function gallery(id) { const g = [PHOTO[id], ASSETS.recoveryPhoto, ASSETS.manPanels]; if (id === 'one' || id === 'one-plus') g.splice(1, 0, 'DownloadedImagesFromCurrentSite/One/originals/OneImage3_2.jpg'); return g; }

// REAL per-model product gallery (critique #12a: products need multiple images). These are
// the actual shots from each model's OWN cytoled.com product page — never another model's
// photo (integrity). Front "Pre" shot + that model's own extra images that are on disk.
const DL = 'DownloadedImagesFromCurrentSite/';
export const GALLERY = {
  zero: [PHOTO.zero, DL + 'Zero/originals/Zero2.png', DL + 'Zero/originals/Zero3.png'],
  one: [PHOTO.one, DL + 'One/originals/OneImage2.jpg', DL + 'One/originals/OneImage3_2.jpg'],
  'one-plus': [PHOTO['one-plus'], DL + 'OnePlus/originals/OnePlusImage2.jpg', DL + 'OnePlus/originals/OnePlusImage3.jpg'],
  /* Maurits 2026-08-10: image 2 (1_c90fa3e7) dropped - five thumbs overflowed
     the phone gallery strip */
  duplex: [PHOTO.duplex, DL + 'Duplex/originals/DuplexImage3.jpg', DL + 'Duplex/originals/5.png', DL + 'Duplex/originals/3_a050212b-67e9-46a3-b2eb-245e8cce81bb.png'],
  /* brief 8: Triplex + Pentaplex were one-shot galleries; these are each model's OWN
     product-page shots found on disk (lit front, lit room context, chassis back). */
  triplex: [PHOTO.triplex, DL + 'Triplex/originals/1_307c3f5a-9654-45b3-b22b-9340e958bf9d.png', DL + 'Triplex/originals/TriplexImage3.jpg', DL + 'Triplex/originals/2_4e9ed6e2-98a2-4f9f-b776-3ebad88949c7.png'],
  pentaplex: [PHOTO.pentaplex, DL + 'Pentaplex/originals/1_7ef32fce-e654-41bb-af75-97c5f002566f.png', DL + 'Pentaplex/originals/2_abf74bb3-b58b-4524-bc6e-d5247ec91a26.png', DL + 'Pentaplex/originals/3_5ef7c720-a319-44a1-9a74-9fac9007b20b.png'],
};

/* Maurits pass 2026-07-22, item 13: BOOT STANDS - real data from the LIVE
   cytoled.com Shopify variant JSON (fetched 2026-07-22): bundle variants
   Duplex+stand 819 / Triplex+stand 1069 / Pentaplex+stand 1799; standalone
   Small 120 (metal, 26x26x9 cm, 2 kg, fits Duplex+Triplex) and Large 150
   (plastic, 43x27x21 cm, 2.5 kg, fits Pentaplex), wheels included on both.
   NOTE: the research/ scrape's flat "120" was the Small variant only. */
export const STANDS = {
  small: { id: 'boot-stand-small', name: 'Boot Stand · Small', price_eur: 120, fits: 'Fits the Duplex and Triplex', material: 'Metal', dims: '26 × 26 × 9 cm', weight: '2 kg', img: DL + 'BootStand/originals/MetalStandpro-topaz-exposure-color.png' },
  large: { id: 'boot-stand-large', name: 'Boot Stand · Large', price_eur: 150, fits: 'Fits the Pentaplex', material: 'Plastic', dims: '43 × 27 × 21 cm', weight: '2.5 kg', img: DL + 'BootStand/originals/PlasticstandProfin.png' },
};
export const STAND_BOTH_IMG = DL + 'BootStand/originals/pf-ab0b8156--Bothstands.png';
export const PANEL_STAND = {
  duplex: { bundle_eur: 819, stand: 'small' },
  triplex: { bundle_eur: 1069, stand: 'small' },
  pentaplex: { bundle_eur: 1799, stand: 'large' },
};

/* Maurits pass 2026-07-22, item 14: cart line-item thumbnails - every
   purchasable id maps to its own real product photo. */
export const CART_IMG = (() => {
  const map = {
    cytosleep: ASSETS.glassesProduct,
    'boot-stand-small': STANDS.small.img,
    'boot-stand-large': STANDS.large.img,
  };
  for (const k of Object.keys(PHOTO)) { map['panel-' + k] = PHOTO[k]; map['panel-' + k + '-stand'] = PHOTO[k]; }
  return map;
})();

/* CONTROLS (corrected per Maurits 2026-06-20): Zero = fixed (no controls);
   One/Duplex/Triplex/Pentaplex = timer + wavelength selector; One Plus = timer +
   wavelength selector + dimmer (the dimmer is the ONLY One-Plus-exclusive control).
   Render rule: OMIT a control a product lacks, never show it faded/disabled. */
export const PANELS = [
  { id: 'zero', name: 'Zero', leds: 35, power_W: 43, beam_deg: 60, timer: false, wavelength: false, dimmer: false, price_eur: 299, weight_kg: 1.8, photo: PHOTO.zero },
  { id: 'one', name: 'One', leds: 70, power_W: 106, beam_deg: 30, timer: true, wavelength: true, dimmer: false, price_eur: 479, weight_kg: 4.0, photo: PHOTO.one },
  { id: 'one-plus', name: 'One Plus', leds: 70, power_W: 101, beam_deg: 30, timer: true, wavelength: true, dimmer: true, price_eur: 549, weight_kg: 4.1, photo: PHOTO['one-plus'] },
  { id: 'duplex', name: 'Duplex', leds: 140, power_W: 200, beam_deg: 30, timer: true, wavelength: true, dimmer: false, price_eur: 749, weight_kg: 5.8, photo: PHOTO.duplex },
  { id: 'triplex', name: 'Triplex', leds: 210, power_W: 310, beam_deg: 30, timer: true, wavelength: true, dimmer: false, price_eur: 999, weight_kg: 8.2, photo: PHOTO.triplex },
  { id: 'pentaplex', name: 'Pentaplex', leds: 350, power_W: 506, beam_deg: 60, timer: true, wavelength: true, dimmer: false, price_eur: 1699, weight_kg: 13.0, photo: PHOTO.pentaplex },
];
/* Spec blurbs (real, derived from the data, no invented numbers) */
export const PANEL_BLURB = {
  zero: 'The compact starter. Runs at one fixed setting, 35 LEDs, the lightest in the family at 1.8 kg.',
  one: 'The everyday panel. 70 LEDs, a tighter 30° beam, with a session timer and a 660 / 850 / both wavelength selector.',
  'one-plus': 'The One, plus a dimmer. Same 70-LED head with timer, wavelength selector and four dimmer levels (100 / 70 / 50 / 30%).',
  duplex: 'Two heads, 140 LEDs. Twice the treatment area with timer and wavelength selector.',
  triplex: 'Three heads, 210 LEDs. Stand-distance coverage for the whole torso.',
  pentaplex: 'The largest of the family. Five heads, 350 LEDs, full-body at distance.',
};

// REAL per-model copy from each cytoled.com product page (tagline + full description). Critique
// #15 "MORE CONTENT". Light editorial normalisation only (no em dashes); meaning unchanged.
export const PANEL_COPY = {
  zero: { tag: 'Powerfully portable', desc: 'The Zero is the perfect solution for those looking for a portable light-therapy device that is easy to position wherever you want. Simple, convenient, and it just works: the ideal introduction to red light therapy. Switch it on and enjoy.' },
  one: { tag: 'Convenience meets versatility', desc: 'The One is our long-time flagship. It comes with a stand that angles up and down and a 30 degree beam so it can be used from across the room, plus a control panel for wavelength selection and a session timer.' },
  'one-plus': { tag: 'Precision power, dimmable', desc: 'The One Plus does everything the One does (the angling stand, the across-the-room beam, the wavelength switch and the timer) and adds our first dimmer: a way to accurately mimic the diverse range of doses seen in the scientific literature.' },
  duplex: { tag: 'Doubly capable', desc: 'At twice the size and power of the One, the Duplex irradiates a large area of the body at once for greater full-body benefit, while staying easy to move around. The first of three models aimed at treating a large portion of the body at once.' },
  triplex: { tag: 'Triple brilliance', desc: 'The Triplex has been our flagship for half-body red light therapy for a while now: triple the power of a One, while keeping the narrow beam angle that lets you use it at a distance.' },
  pentaplex: { tag: 'Full-body perfection', desc: 'The Pentaplex is our full-body solution. At five times the size and power of a One, with a wider beam angle, it is large enough to irradiate the entire body at once without being excessively bulky or wide.' },
};

// REAL red-light-therapy science copy from cytoled.com (panels-page science block). Critique #15/#19.
export const RLT_SCIENCE = 'Red light therapy harnesses the power of red and near-infrared light to influence cellular function. It rests on a large body of findings showing that 600 to 1000 nanometer light can act on the irradiated tissue through multiple mechanisms. About nine thousand research articles on the topic have been published, and the volume of new research grows every year.';
export const GLASSES = { name: 'CytoSleep', price_eur: 85, frame: 'Jeffmond', material: 'acetate', lens_mm: 58, bridge_mm: 18, temple_mm: 150, weight_g: 30, block_nm: 580, passband: [610, 630] };

// REAL CytoSleep copy from cytoled.com (description + the melanopsin science). Light editorial
// normalisation only (no em dashes); meaning unchanged, nothing fabricated. Critique #15/#19.
export const GLASSES_DESC = 'The CytoSleep glasses block the wavelengths of light that induce wakefulness. They block a wider range than any blue and green blocking sleep glasses we have tested, with a virtually flat transmission profile all the way up to 580 nm, while keeping high transmission in the 610 to 630 nm range that most monitors emit, so you can keep reading a screen after dark without disrupting sleep.';
export const MELANOPSIN = [
  { h: 'A daytime signal, run by one pigment', p: 'Melanopsin is a photopigment in the retina. When light hits it, it signals the suprachiasmatic nucleus, the master clock in the brain, shifting the release of hormones including melatonin and cortisol. Light reaches that clock almost entirely through this one mechanism.' },
  { h: 'It peaks at 480 nm, and fades toward red', p: 'Melanopsin is activated most potently by 480 nm light, a cyan between blue and green. Above 550 nm the effect falls off sharply; by 600 nm it is practically insignificant, and red light from 620 to 780 nm causes essentially no activation even at high intensity.' },
  { h: 'So the warm band is free', p: 'White light, from screens or the sky, carries both the wakeful wavelengths peaking at 480 nm and the harmless warm ones like 660 nm red. Block flat up to 580 nm and the wakeful signal is gone, while the warm band you read by passes through.' },
];

/* REAL transmission (Hopoocolor OHSP-350F): intensity mW/m^2/nm of an LED lamp through each lens */
export const SPECTRA = {
  grid: [380,385,390,395,400,405,410,415,420,425,430,435,440,445,450,455,460,465,470,475,480,485,490,495,500,505,510,515,520,525,530,535,540,545,550,555,560,565,570,575,580,585,590,595,600,605,610,615,620,625,630,635,640,645,650,655,660,665,670,675,680,685,690,695,700,705,710,715,720,725,730,735,740,745,750,755,760,765,770,775,780],
  baseline: [0.18,0.17,0.18,0.16,0.15,0.15,0.17,0.29,0.58,1.18,2.12,3.35,4.85,6.48,7.85,7.35,5.54,4.39,3.72,3.25,3.2,3.62,4.32,5.25,6.33,7.37,8.36,9.24,10.09,10.88,11.71,12.41,13.01,13.59,14.15,14.72,15.33,15.97,16.66,17.34,18.12,18.92,19.6,20.65,21.58,22.38,23.1,23.62,23.97,24.03,23.86,23.49,22.95,22.16,21.12,19.97,18.73,17.39,16.02,14.62,13.25,11.91,10.66,9.43,8.32,7.28,6.32,5.49,4.73,4.05,3.45,2.91,2.47,2.08,1.75,1.41,1.11,0.89,0.73,0.59,0.52],
  competition: [0.02,0.02,0.02,0.02,0.01,0.02,0.02,0.03,0.01,0.02,0.02,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0,0,0,0,0.01,0.01,0.01,0.02,0.01,0.02,0.02,0.02,0.03,0.26,1.63,4.82,8.21,10.8,12.54,13.8,14.81,15.69,16.49,17.31,17.93,18.93,19.92,20.7,21.44,22,22.36,22.49,22.35,22.08,21.55,20.83,19.87,18.83,17.65,16.43,15.18,13.87,12.57,11.33,10.14,8.96,7.9,6.88,5.97,5.19,4.43,3.76,3.19,2.67,2.25,1.86,1.55,1.2,0.91,0.7,0.54,0.39,0.31],
  cytosleep: [0,0,0,0,0,0,0,0.01,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.01,0.02,0.15,0.85,3.04,6.62,10.75,14.59,17.64,19.91,21.38,22.14,22.43,22.25,21.68,20.79,19.72,18.5,17.22,15.86,14.46,13.08,11.76,10.51,9.26,8.14,7.09,6.14,5.31,4.53,3.85,3.24,2.71,2.26,1.86,1.53,1.18,0.89,0.68,0.52,0.38,0.31],
};
/* REAL per-model irradiance (Sanwa LP1). rows = [distance_cm, 660, 850, mix] (Zero = combined single column) */
export const IRRADIANCE = {
  models: {
    'one-plus': { title: 'One Plus', hasDimmer: true, dimmer: {
      '100': [[1,51.92,39.6,46.64],[5,46.98,37.54,43.79],[10,42.18,31.68,37.96],[20,33.74,26.47,36.67],[30,27.2,21.59,34.98],[40,25.45,19.2,32.91],[50,22.85,15.62,31.74],[60,17.16,12.69,30.06],[70,17.74,11.93,24.88],[80,16,11.5,23.58],[90,13.38,9.76,22.28],[100,11.78,7.27,18.53],[125,7.42,6.73,15.68],[150,6.69,5.1,12.31],[200,3.49,3.36,7.64]],
      '70': [[1,37.58,31.68,37.31],[5,33.74,30.03,35.03],[10,26.99,25.34,30.37],[20,21.76,21.18,29.33],[30,20.36,17.27,27.93],[40,18.27,15.36,26.33],[50,13.73,12.5,25.39],[60,14.19,10.15,24.05],[70,12.8,9.55,19.9],[80,10.7,9.2,18.86],[90,9.42,7.81,17.83],[100,5.93,5.82,14.82],[125,5.35,5.38,12.54],[150,2.79,4.08,9.85],[200,2.79,2.69,6.12]],
      '50': [[1,18.69,14.26,16.79],[5,16.91,13.51,15.76],[10,15.18,11.4,13.67],[20,12.15,9.53,13.2],[30,9.79,7.77,12.59],[40,9.16,6.91,11.85],[50,8.22,5.62,11.43],[60,6.18,4.57,10.82],[70,6.39,4.3,8.96],[80,5.76,4.14,8.49],[90,4.82,3.52,8.02],[100,4.24,2.62,6.67],[125,2.67,2.42,5.64],[150,2.41,1.84,4.43],[200,1.26,1.21,2.75]],
      '30': [[1,4.36,3.33,3.92],[5,3.95,3.15,3.68],[10,3.54,2.66,3.19],[20,2.83,2.22,3.08],[30,2.28,1.81,2.94],[40,2.14,1.61,2.76],[50,1.92,1.31,2.67],[60,1.44,1.07,2.52],[70,1.49,1,2.09],[80,1.34,0.97,1.98],[90,1.12,0.82,1.87],[100,0.99,0.61,1.56],[125,0.62,0.57,1.32],[150,0.56,0.43,1.03],[200,0.29,0.28,0.64]] } },
    zero: { title: 'Zero', combined: true, rows: [[1,48.71],[5,39.26],[10,35.11],[20,30.45],[30,24.88],[40,18.4],[50,14.12],[60,10.62],[70,8.55],[80,7.26],[90,5.7],[100,4.79],[125,3.37],[150,2.46],[200,1.43]] },
    one: { title: 'One', rows: [[1,51.92,39.38,49.23],[5,48,35.48,42.88],[10,42.47,29.29,39],[20,34.32,23.33,38.09],[30,28.65,20.4,36.92],[40,25.45,18.99,34.72],[50,21.96,17.14,32.91],[60,20.07,15.73,31.48],[70,18.03,14,29.15],[80,16,12.04,26.43],[90,14.4,11.17,25.13],[100,12.65,9.98,23.06],[125,8.87,6.83,15.29],[150,6.98,4.88,11.53],[200,4.22,3.47,8.03]] },
    duplex: { title: 'Duplex', rows: [[1,54.98,41.01,48.97],[5,49.45,36.89,45.35],[10,42.18,30.38,41.33],[20,28.07,20.94,37.57],[30,25.16,19.31,36.41],[40,22.69,17.25,34.85],[50,21.38,15.41,33.56],[60,19.63,16.6,31.87],[70,17.89,13.34,30.58],[80,16.29,12.15,29.15],[90,14.25,10.63,26.95],[100,13.53,10.09,25.78],[125,8.87,6.62,20.47],[150,7.56,5.42,15.81],[200,5.53,4.12,11.53]] },
    triplex: { title: 'Triplex', rows: [[1,51.92,38.3,49.23],[5,48.29,34.17,45.09],[10,40.72,24.52,38.87],[20,31.42,20.83,37.96],[30,29.82,20.72,36.92],[40,27.63,19.96,35.63],[50,23.85,18.88,34.2],[60,22.4,17.58,32.78],[70,20.22,16.27,31.87],[80,18.76,15.08,30.58],[90,17.02,13.24,27.08],[100,16,12.48,24.49],[125,12.36,7.59,19.43],[150,10.33,6.83,15.16],[200,8.29,5.97,13.99]] },
    pentaplex: { title: 'Pentaplex', rows: [[1,58.18,42.31,51.82],[5,32.43,24.19,43.4],[10,37.38,27.34,40.29],[20,34.91,26.58,38.35],[30,30.25,21.92,36.28],[40,25.31,18.44,34.07],[50,21.38,15.3,31.22],[60,18.33,13.13,29.15],[70,16.14,12.91,27.08],[80,14.54,10.63,25.39],[90,12.65,9.11,22.8],[100,11.64,8.79,21.12],[125,9.16,6.83,16.58],[150,7.27,5.86,13.09],[200,5.09,3.69,9.33]] },
  },
};

export const REVIEWS = [
  { name: 'Ty Ronning', role: 'Pro Ice Hockey Player', badge: 'Fast evening effect', img: 'PicsAndVidsOfPeople/tronn7_post_10_13_2025_12_56_06_PM3742434380569771101.jpg', cdn: CDN + 'tronn7_post_10_13_2025_12_56_06_PM3742434380569771101.jpg?v=1777250379', quote: 'The glasses are amazing. I didn’t expect them to work so fast. 30 minutes and I feel the effects. It’s insane.' },
  { name: 'Jordan Motyl', role: 'Cameraman', badge: 'Sleep quality before bed', img: 'PicsAndVidsOfPeople/DSC3839_03dfe1d5-3ab2-45b2-b09a-eb52671e9859.png', cdn: CDN + 'DSC3839_03dfe1d5-3ab2-45b2-b09a-eb52671e9859.png?v=1777250576', quote: 'These glasses had a surprising effect. I’ll admit, my first impression was a bit disorienting, but I started noticing the benefits as soon as the next day. I was falling asleep faster, and there was a real sense of calm that, combined with avoiding screens before bed, turned out to be incredibly beneficial for my sleep. After several weeks, my activity tracker shows a genuine improvement in my sleep quality.' },
  { name: 'Tracy Williamson', role: 'Bodybuilder', badge: 'Deeper sleep, wakes refreshed', img: 'PicsAndVidsOfPeople/tracy-williamson-cytosleep.png', cdn: null /* v11 H-02: self-hosted (was the bundle's one live Shopify-CDN embed) */, quote: 'Three weeks in with my red light glasses from @cytoledmedia and the difference is real. I’m sleeping deeper, tossing and turning way less, and waking up refreshed instead of groggy. It’s like my circadian rhythm finally got the memo. Grateful for this game-changing wellness tool. If you’ve been struggling with sleep or sluggish mornings, this might be your sign to give it a try.' },
  { name: 'Antoine Fombonne', role: 'Fitness coach, Bayesian France', badge: 'Evening routine', img: 'PicsAndVidsOfPeople/WhatsApp_Image_2025-11-02_at_20.33.23.jpg', cdn: CDN + 'WhatsApp_Image_2025-11-02_at_20.33.23.jpg?v=1777250385', quote: 'I really like my CytoSleep glasses. Before receiving them I was afraid they would fit a bit too wide on my face, but they actually fit great. They’re perfect for when I’m working late on my computer or smartphone, as I get quite a lot of screen time unfortunately. The frame is minimal and elegant compared to the construction worker designs glasses I used to buy before I discovered CytoLED. Now my wife lets me wear them at home before going to bed, and I can take care of my circadian rhythm.' },
  { name: 'Elisa Senra', role: 'Holistic Health Coach', badge: 'Falls asleep faster', img: 'PicsAndVidsOfPeople/IMG_2551_1.jpg', cdn: CDN + 'IMG_2551_1.jpg?v=1777250384', quote: 'I love my CytoLED red glasses. They’re extremely lightweight and I’ve already gotten very used to wearing them to look at my phone, my computer, or to watch a movie at night. I’ve noticed a huge difference in how quickly I fall asleep. My sleep quality is much better, and my eyes also get less tired if I have to work with screens at night. I truly recommend them.' },
  { name: 'Jara Díaz', role: 'Longevity & biohacking coach', badge: 'Restorative sleep', img: 'PicsAndVidsOfPeople/O7r8Jafu4R7VzB8RikPWm_FkDuzPWm.png', cdn: CDN + 'O7r8Jafu4R7VzB8RikPWm_FkDuzPWm.png?v=1777250384', quote: 'I’ve tried different types of blue light blocking glasses, and the CytoLED red-lens glasses have made the biggest difference in my sleep quality. CytoLED offers a broader spectrum of light blocking. Since using them consistently in the evening, my sleep feels more restorative and I wake up feeling more refreshed. They’re now an essential part of my afternoon-nighttime routine.' },
  { name: 'Charles, Kiné Coach Santé', role: 'Holistic Health Coach', badge: 'Less tired eyes', img: 'PicsAndVidsOfPeople/9.jpg', cdn: CDN + '9.jpg?v=1777250384', quote: 'When I’m working on my laptop at night, I can genuinely feel the difference. My eyes don’t get as tired, and I fall asleep so much more easily, even after finishing work late. On evenings when I’m not working, I naturally feel like heading to bed earlier, without forcing anything. I’m pretty blown away by the effect so far.' },
];

export const MARK = {
  crescent: 'M478.26,956.52C214.12,956.52,0,742.4,0,478.26S214.12,0,478.26,0V208.7c-148.88,0-269.57,120.69-269.57,269.57s120.69,269.57,269.57,269.57v208.7Z',
  halfdisc: 'M478.26,208.7c148.88,0,269.57,120.69,269.57,269.57s-120.69,269.57-269.57,269.57V208.7Z',
};

// a normal day on the dial, used by the home "two lights, one rhythm" timeline
export const DAY_STEPS = [
  { time: '07:30', h: 'Morning: get into daylight', p: 'Bright natural light early sets your clock for the day. No device needed for this part, that one is free.' },
  { time: '13:00', h: 'Midday: you barely think about it', p: 'Daylight is doing its job. Nothing to manage, nothing to optimise. That is the point.' },
  { time: '20:30', h: 'Evening: your panel session', p: 'A session of 660 and 850 nm as you wind down. Red and near-infrared do not suppress melatonin, so the recovery light fits the evening, close to sleep rather than the morning.' },
  { time: '22:30', h: 'Before sleep: the glasses go on', p: 'For the last hour or two, CytoSleep removes the wakeful blue and green your screens still throw, flat to 580 nm, so your melatonin is not fighting your phone. Then: dark.' },
];

// honest FAQ, Carbon Accordion on the home pages
export const FAQ = [
  { q: 'Is red-light therapy actually backed by research?', a: 'There are roughly 9,000 photobiomodulation papers from 1990 to 2025. The strength of evidence varies a lot by application; we point to the measured spectra and irradiance of our own devices and let you judge, rather than making clinical claims.' },
  { q: 'Will the glasses really help me sleep?', a: 'They remove the short-wavelength light (blue/green, flat to 580 nm on our spectrometer) that suppresses melatonin in the evening. That is the mechanism; individual results vary, and the reviews on the glasses page are real and verbatim.' },
  { q: 'What is the difference between 660 nm and 850 nm?', a: '660 nm (visible red) is absorbed more at the surface, the skin. 850 nm (near-infrared, invisible) penetrates deeper. Our panels run both in roughly a 1.3:1 ratio so you get both depths.' },
  { q: 'Which panel should I buy?', a: 'It comes down to treatment area and budget: the 43 W Zero for a face or a spot, up to the 506 W Pentaplex for full-body. The panels page has the real per-device specs and measured irradiance for every model.' },
  { q: 'Do I need to wear the glasses all evening?', a: 'The benefit is in the last one to two hours before bed, when light most affects melatonin. Most people put them on after dinner; reviewers describe naturally wanting to head to bed earlier.' },
];

// GLASSES-ONLY FAQ, sourced from the live cytoled.com CytoSleep page (critique B12: the
// glasses page must NOT carry panel questions). Real copy with minor editorial normalisation
// (e.g. "1-3"→"1 to 3", "can't"→"cannot"); meaning unchanged, nothing fabricated.
export const GLASSES_FAQ = [
  { q: 'How long before sleep should these glasses be worn?', a: 'Most people find that wearing them for the last 1 to 3 hours before sleep works well, kept on until lights-out.' },
  { q: 'Can I wear these during the daytime?', a: 'That is not recommended. Wearing these glasses effectively blunts an important signal to the brain that it is daytime. Wearing them for a few minutes to try them out is not a problem.' },
  { q: 'Can I use these for eye strain?', a: 'No. These are blue, green and yellow blocking glasses to improve sleep by removing inappropriate melanopsin-activating wavelengths close to sleep. They are not intended to treat any eye conditions or reduce eye strain.' },
  { q: 'I am a shift worker, can I use these during the daytime?', a: 'We cannot make any claims of treating shift work disorder. However, these glasses do block the daytime light signal, so you can use them for whatever goals align with that purpose.' },
  { q: 'How will my colour perception be with these glasses on?', a: 'Essentially, everything will be different shades of red and grey, so they are not suitable for colour-sensitive work.' },
];

// how to use a panel, the panels page step layout (honest: real data only, no invented dose/distance)
export const PANEL_STEPS = [
  { h: 'Distance sets intensity', p: 'Irradiance falls off with the square of distance, so closer is stronger. Use the measured One Plus curve on this page to read the real intensity at each distance.' },
  { h: 'Use the timer', p: 'Every model except the Zero has a built-in session timer, so the panel runs hands-off and switches itself off.' },
  { h: 'Be consistent', p: 'Most reported benefits come from regular use over weeks rather than single long sessions.' },
];

/* ============================================================================
   2026-07-06 VARIANT-A EXPANSION CONTENT (critique #15/#19: MORE CONTENT +
   "explain WHY each spec matters", Joovv-style specs-with-explanations). All
   grounded in the real CytoLED copy + the canonical articles; nothing fabricated,
   no invented numbers, no em dashes.
   ============================================================================ */

// Plain-language "what this spec means" for the panel console (critique #19: specs
// need the why, not bare monospace numbers). Keyed to the console gauges.
export const PANEL_SPEC_EXPLAIN = {
  leds: 'The number of individual diodes. More LEDs light a larger area at once, so a bigger head treats more of the body per session.',
  power: 'What the panel draws from the wall. Only about a third of it becomes the red and near-infrared you want; the rest leaves as heat. It is an electrical input figure, not a light-output claim.',
  beam: 'How tightly the light is focused. A narrower beam holds intensity up across the room; a wider beam covers more of the body when you sit close.',
  wavelengths: 'Every panel emits 660 nm visible red and 850 nm near-infrared together, in a fixed 1.3 to 1 ratio, so a surface dose and a deeper dose arrive at the same time.',
  irradiance: 'The measured 660 + 850 nm intensity landing on you at 30 cm, on a Sanwa LP1 - inside the 10 to 50 mW/cm2 band most research uses. Move closer for more, further for less; the full curve is charted just below.',
  weight: 'How easily it moves. The Zero is light enough to reposition one-handed; the larger heads sit on the angling stand.',
  controls: 'What you can set. The timer runs the session hands-off, the wavelength selector picks 660, 850 or both, and the dimmer (One Plus only) sets intensity to match a research dose.',
  dimensions: 'The physical footprint, so you can check the head fits your space and the stand.',
};

// "Who each model is for" (critique #15: real per-model guidance, derived from the
// real product copy + the treatment-area logic, no invented specs).
export const PANEL_FIT = {
  zero: 'A face, a single joint, or one spot. The lightest, simplest way to start.',
  one: 'One area at a time from across the room. The long-time everyday flagship.',
  'one-plus': 'The everyday panel plus a dimmer, to accurately match the range of doses used in the research.',
  duplex: 'A larger area at once, while still light enough to carry between rooms.',
  triplex: 'Half-body coverage at a distance, the whole torso in one session.',
  pentaplex: 'The full body in a single session, without building a wall of panels.',
};

// Honest reassurances shown near the buy CTA (Joovv-style trust row). Every line is
// literally true of CytoLED (measured data, EU pricing, the real ratio), no warranty
// or certification claims we cannot back.
export const PANEL_TRUST = [
  'Measured irradiance, on a real Sanwa LP1',
  '660 + 850 nm in a fixed 1.3 : 1 ratio',
  'Priced in euro, shipped from Europe',
];

// Real dosing guidance, quoted from the CytoLED "At-home versus research dosing"
// article (Michael Hamblin + Vladimir Heiskanen, interviewed for cytoled.com).
export const DOSING = [
  { h: 'Distance sets the dose', src: 'Inverse-square law', p: 'Irradiance falls off with the square of distance, so a few centimetres closer is a large jump in intensity. The measured One Plus curve on this page reads the real value at each distance, so you can pick a spot rather than guess.' },
  { h: 'Most research sits at 10 to 50 mW/cm²', src: 'Vladimir Heiskanen', p: 'Most LED studies use power densities between 10 and 50 mW per square centimetre, with a session usually around ten minutes. Reading the measured curve lets you land in that band by choosing your distance.' },
  { h: 'Dose is total joules over a large area', src: 'Michael Hamblin', p: 'The most important measure of dose is total joules spread over a large area. Full-body use needs a few hundred watts of total power to reach research-level doses, which is exactly why the larger heads in the family exist.' },
  { h: 'Consistency beats one long session', src: 'Practical use', p: 'Most reported benefits come from regular use over weeks rather than a single long exposure. The timer on every model except the Zero keeps each session hands-off.' },
];

// Plain-language spec explanations for the CytoSleep glasses console (critique
// C18/C19: reframe the spec language and explain why each number matters).
export const GLASSES_SPEC_EXPLAIN = {
  block: 'The lens transmits essentially nothing up to this wavelength. That covers the blue and green band your circadian clock reads as daytime, so wearing them at night stops your screens from suppressing melatonin.',
  passband: 'The warm red band the lens keeps open. Most monitors emit here, so text and images stay readable after dark while the wakeful wavelengths are gone.',
  frame: 'A standard acetate frame in a regular size, so they sit like ordinary glasses rather than wrap-around goggles.',
  material: 'Acetate, the same material as most quality eyewear: light, sturdy, and comfortable for an hour or two before bed.',
  lens: 'The lens width in millimetres, a normal optical size that fits most faces.',
  weight: 'Light enough to forget you have them on through a film or an evening of reading.',
};

// Honest reassurances shown near the glasses buy CTA (Joovv-style trust row).
export const GLASSES_TRUST = [
  'Measured on a real spectrometer (Hopoocolor OHSP-350F)',
  'Blocks flat to 580 nm, passes the warm 610 to 630 nm band',
  '30 g acetate frame · €85 · shipped from Europe',
];

// Who the glasses are for (critique #15). Grounded in the real FAQ (evening use,
// not for eye strain, not for daytime), no medical claims.
export const GLASSES_FIT = [
  { h: 'The last hour or two before bed', p: 'Worn from after dinner until lights-out, when light most affects melatonin. Reviewers describe naturally wanting to head to bed earlier.' },
  { h: 'Anyone reading screens after dark', p: 'Late-evening work on a laptop or phone stays possible: the warm 610 to 630 nm band monitors emit passes through, so you can keep reading while the wakeful band is blocked.' },
  { h: 'Not for daytime, not for eye strain', p: 'Wearing them by day blunts an important daytime signal to the brain, and they are not intended to treat eye conditions. They do one job: remove the wakeful wavelengths close to sleep.' },
];
