/**
 * Web-ODS Page Builder — Figma plugin (main thread).
 *
 * Reads the JSON spec exported by the Design System Web Page Builder and builds
 * the page into the current file, instantiating the real Web-ODS LifeLock Library
 * components and populating them with the authored content.
 *
 * The page is generated at all four Web-ODS breakpoints (XL / LG / MD / SM) and
 * the THEME + PLATFORM modes from the Web-ODS Theme library are applied to each
 * breakpoint frame, so every spacing, radius, colour and type value resolves
 * from the design tokens rather than hard-coded literals.
 *
 * Plain JS (no build step). Load via Plugins → Development → Import plugin from manifest.
 */

// Web-ODS LifeLock Library component keys (from the published library).
var COMPONENT_KEYS = {
  productHeroImage: '6e773b4403b497c442c27656ec9d0b2176dad60b',
  planConfigurator: '5ebfc278bd79015510992a38333dfd20de75d8aa',
};

// Token keys from the Web-ODS Theme library (https://www.figma.com/design/Nshd9ukxIzpeUnzOXiWxUP).
// name -> published variable key. Imported at runtime; bound, never hard-coded.
var TOKEN_KEYS = {
  // Spacing scale (collection "1. Spacing")
  'space/space-3': '2e48bedd071c99e006e04642880a4b49174b0bd6',   // 8
  'space/space-4': '594f78cbfd9a7054907009b98cabaed3c6e589dd',   // 12
  'space/space-5': '4fd40c794a351462abccb5cb25e3049c6c0bfdde',   // 16
  'space/space-6': '10f94af7ffa591e42d49e3c21cd6b80c19ebe16a',   // 20
  'space/space-7': '186c95b88d66ba42a6866a27fdd2a311233821a5',   // 24
  'space/space-8': 'fa2cf03a58a1963ab76a2a9b434e8cc05e825436',   // 32
  'space/space-9': 'c023af67ad8743b741f428421607bcf607e68f4a',   // 40
  'space/space-11': 'c247edc1547c2316483d62a179edfbee95be6f31',  // 48
  'space/space-13': 'c674b6ee336f49bb83e08bffa2815b2ce4e9ab9d',  // 64
  'space/space-15': '1ae588dad8a2b817dd9fada62a68e6fd30f427f9',  // 80
  // Borders (collection "2. Borders")
  'border radius/border-radius-l': '43a5e2e5a660761ef2e87f7fa35ee4b75c426bfa',   // 8
  'border radius/border-radius-xl': 'ff86fd0c6cf6809e231725e26b554a7a1b0701b9',  // 16
  'border width/border-width-xs': '1da27d68719d4c208dc5ec3ee756bc1090724ab9',    // 1
  // Theme colours (collection "THEME" — modes White Label / Norton / LifeLock / AVG)
  'Color/Content/primary': 'daf389e1b37ac2b01ac429f63752ae8ed6fa2b43',
  'Color/Content/secondary': '4b3bee9632e2cdaedc5e9a21e7c71344b68a901d',
  'Color/Content/brand': '77578c7a318754ca3fe9a96823fd796ad0a5c3b0',
  'Color/Background/primary': 'f78799bbf0924ecac5c892498ea2f97f3a010c0d',
  'Color/Background/secondary': 'df3dd82bb77f80256dd06a7a0834af3979182ec8',
  'Color/Background/brand': '158de3062e5b0a5a12a207d4bf408b1fa6da1d09',
  'Color/Border/primary': '7aaac78c0b6e6c78477833f70cd5a4994bcabf10',
  'Color/Signal/success': '2537f7fb1333568c70e0e6ceaeba38cb3c93b894',
  'Color/Canvas/primary': '2f9044f5d0dfd239c66446168378e5cb4515c4b3',
  // Type scale (collection "PLATFORM" — modes <brand> / <Desktop|Tablet|Mobile>)
  'font/size/h1': '03082b78ea3e33d01bcfd26f717c8c8aaab188c5',
  'font/size/h2': 'aa340df3638c808a8c4ed937782e4ca9d43f020b',
  'font/size/body-xl': 'd74a108295f7c0e99da19462b81443b76a0bf2b4',
  'font/size/body-lg': '40d897cc45b4a27dbfdc490a3570db5ad1a760f2',
  'font/size/body-base': 'aa985be562fc716a06468cccfc6d52c3e06675b7',
  'font/size/body-sm': 'bc9d81d4f4cebf9fa8d6941e30a381e9be498e9c',
  'font/line-height/h1': '809fbd8e1b82239176e59e29fdc2210281f9707d',
  'font/line-height/h2': 'ea7aa9b73eb4ed3a1786a279cfe1902786308f31',
  'font/line-height/body-xl': '9e812a4044e48bec3bce1d693dbc9a50d59a80cf',
  'font/line-height/body-lg': 'f3d436d12d8e94daa2578f21cf70f4a24c6a0e08',
  'font/line-height/body-base': '06068324f3c62f2548bb260a7af7ad6fb49ef460',
  'font/line-height/body-sm': 'c893dd91484ce7579a4c17d2c719ab6874393691',
  'font/letter-spacing/h1': '68bf63967cde4955e49e1e5265c4f13819d96990',
  'font/letter-spacing/h2': 'c6aa2d8db30a5e7fef2a5ce337a8dcb203bee9c9',
  'font/letter-spacing/body-xl': '8a590012b9fbc4598146ba2ac5b7050af83cee4a',
  'font/letter-spacing/body-lg': '228f2dabd5a685911c09e77f9cb2adcd6effddd4',
  'font/letter-spacing/body-base': '33d05f302e7c0e3f4036ba23527d1c5cc8132379',
  'font/letter-spacing/body-sm': '7599af51fd41e3ef999ca51b5061140f4350cf01',
};

// Resolved variables (name -> Variable), populated by loadTokens().
var T = {};
var themeColl = null;   // THEME variable collection (brand modes)
var platformColl = null; // PLATFORM variable collection (brand/device modes)
var tokensReady = false;

// Fallback literals (used ONLY if the Theme library can't be imported), keyed by
// token name so behaviour degrades gracefully without inventing new values.
var FALLBACK = {
  'space/space-3': 8, 'space/space-4': 12, 'space/space-5': 16, 'space/space-6': 20,
  'space/space-7': 24, 'space/space-8': 32, 'space/space-9': 40, 'space/space-11': 48,
  'space/space-13': 64, 'space/space-15': 80,
  'border radius/border-radius-l': 8, 'border radius/border-radius-xl': 16,
  'border width/border-width-xs': 1,
};
var FALLBACK_COLOR = {
  'Color/Content/primary': { r: 0.13, g: 0.14, b: 0.16 },
  'Color/Content/secondary': { r: 0.32, g: 0.34, b: 0.38 },
  'Color/Content/brand': { r: 0x01 / 255, g: 0x36 / 255, b: 0x38 / 255 },
  'Color/Background/primary': { r: 1, g: 1, b: 1 },
  'Color/Background/secondary': { r: 0.97, g: 0.98, b: 0.98 },
  'Color/Background/brand': { r: 0x01 / 255, g: 0x36 / 255, b: 0x38 / 255 },
  'Color/Border/primary': { r: 0.9, g: 0.92, b: 0.92 },
  'Color/Signal/success': { r: 0, g: 0.7, b: 0.45 },
  'Color/Canvas/primary': { r: 1, g: 1, b: 1 },
};

// Four Web-ODS breakpoints (widths from the "Widths" collection mins). Each maps
// to a PLATFORM device mode and chooses which spacing tokens / hero direction to use.
var BREAKPOINTS = [
  { name: 'XL', width: 1440, device: 'Desktop', padV: 'space/space-13', padH: 'space/space-15', gap: 'space/space-13', heroDir: 'HORIZONTAL', heroGap: 'space/space-11' },
  { name: 'LG', width: 1024, device: 'Desktop', padV: 'space/space-13', padH: 'space/space-13', gap: 'space/space-13', heroDir: 'HORIZONTAL', heroGap: 'space/space-11' },
  { name: 'MD', width: 768,  device: 'Tablet',  padV: 'space/space-11', padH: 'space/space-11', gap: 'space/space-11', heroDir: 'VERTICAL',   heroGap: 'space/space-8' },
  { name: 'SM', width: 360,  device: 'Mobile',  padV: 'space/space-8',  padH: 'space/space-7',  gap: 'space/space-9',  heroDir: 'VERTICAL',   heroGap: 'space/space-7' },
];

// Text roles -> token names + Lexend weight + literal fallbacks.
var ROLE = {
  h1:       { size: 'font/size/h1',        line: 'font/line-height/h1',        letter: 'font/letter-spacing/h1',        weight: 'Bold',     fb: 40, fbl: 48 },
  h2:       { size: 'font/size/h2',        line: 'font/line-height/h2',        letter: 'font/letter-spacing/h2',        weight: 'Bold',     fb: 32, fbl: 40 },
  bodyXl:   { size: 'font/size/body-xl',   line: 'font/line-height/body-xl',   letter: 'font/letter-spacing/body-xl',   weight: 'Regular',  fb: 20, fbl: 28 },
  bodyLg:   { size: 'font/size/body-lg',   line: 'font/line-height/body-lg',   letter: 'font/letter-spacing/body-lg',   weight: 'Regular',  fb: 18, fbl: 26 },
  bodyBase: { size: 'font/size/body-base', line: 'font/line-height/body-base', letter: 'font/letter-spacing/body-base', weight: 'Regular',  fb: 16, fbl: 24 },
  bodySm:   { size: 'font/size/body-sm',   line: 'font/line-height/body-sm',   letter: 'font/letter-spacing/body-sm',   weight: 'Regular',  fb: 14, fbl: 20 },
  label:    { size: 'font/size/body-base', line: 'font/line-height/body-base', letter: 'font/letter-spacing/body-base', weight: 'SemiBold', fb: 16, fbl: 24 },
};

function notify(text, level) {
  figma.ui.postMessage({ type: 'status', text: text, level: level || '' });
}

// ---- token loading & binding ----------------------------------------------

async function loadTokens() {
  var names = Object.keys(TOKEN_KEYS);
  var imported = 0;
  for (var i = 0; i < names.length; i++) {
    try {
      T[names[i]] = await figma.variables.importVariableByKeyAsync(TOKEN_KEYS[names[i]]);
      imported++;
    } catch (e) { /* library may not be enabled */ }
  }
  try { if (T['Color/Background/primary']) themeColl = await figma.variables.getVariableCollectionByIdAsync(T['Color/Background/primary'].variableCollectionId); } catch (e) {}
  try { if (T['font/size/h1']) platformColl = await figma.variables.getVariableCollectionByIdAsync(T['font/size/h1'].variableCollectionId); } catch (e) {}
  tokensReady = imported > 0;
  return imported;
}

function brandFor(themeMode) { return String(themeMode || '').replace(/\s+/g, ''); }

// Apply the THEME (brand) and PLATFORM (brand/device) modes to a frame so all
// descendants resolve tokens for the right theme + breakpoint.
function applyModes(frame, themeMode, device) {
  if (themeColl) {
    var tm = themeColl.modes.filter(function (m) { return m.name === themeMode; })[0];
    if (tm) { try { frame.setExplicitVariableModeForCollection(themeColl, tm.modeId); } catch (e) {} }
  }
  if (platformColl) {
    var brand = brandFor(themeMode);
    var want = brand + ' / ' + device;
    var pm = platformColl.modes.filter(function (m) { return m.name === want; })[0];
    if (pm) { try { frame.setExplicitVariableModeForCollection(platformColl, pm.modeId); } catch (e) {} }
  }
}

// Bind a numeric field to a token, falling back to a literal only if unavailable.
function bindNum(node, field, tokenName, fallback) {
  var v = T[tokenName];
  if (v) { try { node.setBoundVariable(field, v); return; } catch (e) {} }
  var fb = fallback != null ? fallback : FALLBACK[tokenName];
  if (fb != null) { try { node[field] = fb; } catch (e) {} }
}

function bindPadding(node, vToken, hToken) {
  bindNum(node, 'paddingTop', vToken);
  bindNum(node, 'paddingBottom', vToken);
  bindNum(node, 'paddingLeft', hToken);
  bindNum(node, 'paddingRight', hToken);
}

function bindRadius(node, tokenName) {
  ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'].forEach(function (f) {
    bindNum(node, f, tokenName);
  });
}

// Build a SOLID paint bound to a colour token (falls back to a literal colour).
function solid(tokenName) {
  var paint = { type: 'SOLID', color: FALLBACK_COLOR[tokenName] || { r: 0, g: 0, b: 0 } };
  var v = T[tokenName];
  if (v) { try { paint = figma.variables.setBoundVariableForPaint(paint, 'color', v); } catch (e) {} }
  return paint;
}

function fillVar(node, tokenName) { node.fills = [solid(tokenName)]; }

// ---- font helpers ---------------------------------------------------------

async function loadLexend() {
  var styles = ['Black', 'Bold', 'ExtraBold', 'ExtraLight', 'Light', 'Medium', 'Regular', 'SemiBold', 'Thin'];
  for (var i = 0; i < styles.length; i++) {
    try { await figma.loadFontAsync({ family: 'Lexend', style: styles[i] }); } catch (e) { /* style may not exist */ }
  }
}

// Load every font used by a text node, then set its characters.
async function setText(node, value) {
  if (!node || node.type !== 'TEXT') return false;
  var segs = node.getStyledTextSegments(['fontName']);
  for (var i = 0; i < segs.length; i++) {
    try { await figma.loadFontAsync(segs[i].fontName); } catch (e) { /* ignore */ }
  }
  try { node.characters = value; return true; } catch (e) { return false; }
}

// Create a text node whose size/line-height/letter-spacing/colour are bound to tokens.
function makeText(chars, role, colorToken) {
  var r = ROLE[role] || ROLE.bodyBase;
  var t = figma.createText();
  t.fontName = { family: 'Lexend', style: r.weight };
  t.characters = chars;
  bindNum(t, 'fontSize', r.size, r.fb);
  // line-height / letter-spacing fall back to PIXELS literals when unbound.
  if (T[r.line]) { try { t.setBoundVariable('lineHeight', T[r.line]); } catch (e) { t.lineHeight = { unit: 'PIXELS', value: r.fbl }; } }
  else { try { t.lineHeight = { unit: 'PIXELS', value: r.fbl }; } catch (e) {} }
  if (T[r.letter]) { try { t.setBoundVariable('letterSpacing', T[r.letter]); } catch (e) {} }
  t.fills = [solid(colorToken || 'Color/Content/primary')];
  return t;
}

// ---- content helpers ------------------------------------------------------

function group(content, id) {
  return (content && content[id]) || {};
}
function repeat(content, id) {
  var v = content && content[id];
  return Array.isArray(v) ? v : [];
}

// Find descendant TEXT nodes by exact name.
function textsNamed(root, name) {
  return root.findAll(function (n) { return n.type === 'TEXT' && n.name === name; });
}

// Detect option/billing cards: nodes that directly contain a 'title' + 'subtitle' text.
function findOptionCards(root) {
  return root.findAll(function (n) {
    if (n.type !== 'INSTANCE' && n.type !== 'FRAME' && n.type !== 'COMPONENT') return false;
    var titles = n.findAll ? n.findAll(function (c) { return c.type === 'TEXT' && c.name === 'title'; }) : [];
    var subs = n.findAll ? n.findAll(function (c) { return c.type === 'TEXT' && c.name === 'subtitle'; }) : [];
    return titles.length === 1 && subs.length >= 1;
  });
}

// ---- Plan Configurator population ----------------------------------------

async function populatePlanConfigurator(plan, content) {
  var overview = group(content, 'configurator-overview');
  var planOptions = repeat(content, 'configurator-plan-options');
  var billing = repeat(content, 'configurator-billing-options');
  var cta = group(content, 'configurator-cta');

  // Visibility props based on how many options/billing rows were authored.
  var props = {};
  var defs = plan.componentProperties || {};
  Object.keys(defs).forEach(function (k) {
    if (k.indexOf('Plan #2') === 0) props[k] = planOptions.length >= 2;
    if (k.indexOf('Plan #3') === 0) props[k] = planOptions.length >= 3;
    if (k.indexOf('Billing #2') === 0) props[k] = billing.length >= 2;
    if (k.indexOf('Billing #3') === 0) props[k] = billing.length >= 3;
    if (k.indexOf('Show caption') === 0) props[k] = !!overview.eyebrow;
    if (k.indexOf('Show title') === 0) props[k] = !!overview.planName;
    if (k.indexOf('Show description') === 0) props[k] = !!overview.planDescription;
    if (k.indexOf('Show badge') === 0) props[k] = !!overview.badgeText;
    if (k.indexOf('Show rating teaser') === 0) props[k] = !!(overview.ratingValue || overview.reviewCount);
    if (k.indexOf('Show legal text') === 0) props[k] = !!cta.legalText;
  });
  try { plan.setProperties(props); } catch (e) { /* some keys may be invalid for this variant */ }

  // Main overview fields (unique names).
  var caption = textsNamed(plan, 'caption')[0];
  if (caption && overview.eyebrow) await setText(caption, overview.eyebrow);
  if (overview.planName) {
    var titles = textsNamed(plan, 'title');
    if (titles[0]) await setText(titles[0], overview.planName); // first 'title' = plan name
  }
  var desc = textsNamed(plan, 'description')[0];
  if (desc && overview.planDescription) await setText(desc, overview.planDescription);
  var badge = textsNamed(plan, 'NEW')[0];
  if (badge && overview.badgeText) await setText(badge, overview.badgeText);
  if (overview.ratingValue) {
    var score = plan.findAll(function (n) { return n.type === 'TEXT' && n.name.indexOf('score') === 0; })[0];
    if (score) await setText(score, String(overview.ratingValue));
  }
  if (overview.reviewCount) {
    var rlabel = plan.findAll(function (n) { return n.type === 'TEXT' && n.name === 'label' && /\(/.test(n.characters); })[0];
    if (rlabel) await setText(rlabel, '(' + overview.reviewCount + ')');
  }

  // Locate section labels to split option cards into plan vs billing by Y position.
  var sectionLabels = textsNamed(plan, 'section-label');
  var billingLabelY = null;
  for (var i = 0; i < sectionLabels.length; i++) {
    var c = sectionLabels[i].characters.toLowerCase();
    var abs = sectionLabels[i].absoluteTransform[1][2];
    if (c.indexOf('billing') >= 0) billingLabelY = abs;
  }

  var cards = findOptionCards(plan);
  cards.forEach(function (card) { card.__y = card.absoluteTransform[1][2]; });
  cards.sort(function (a, b) { return a.__y - b.__y; });

  var planCards = [], billingCards = [];
  cards.forEach(function (card) {
    if (billingLabelY != null && card.__y >= billingLabelY) billingCards.push(card);
    else planCards.push(card);
  });

  for (var p = 0; p < planOptions.length && p < planCards.length; p++) {
    var po = planOptions[p];
    var t = textsNamed(planCards[p], 'title')[0];
    var s = textsNamed(planCards[p], 'subtitle')[0];
    if (t && po.optionTitle) await setText(t, po.optionTitle);
    if (s && po.optionDescription) await setText(s, po.optionDescription);
  }

  for (var bi = 0; bi < billing.length && bi < billingCards.length; bi++) {
    var bo = billing[bi];
    var bt = textsNamed(billingCards[bi], 'title')[0];
    if (bt && bo.billingTitle) await setText(bt, bo.billingTitle);
    var badgeNode = textsNamed(billingCards[bi], 'NEW')[0];
    if (badgeNode && bo.billingBadge) await setText(badgeNode, bo.billingBadge);
    var priceNode = billingCards[bi].findAll(function (n) { return n.type === 'TEXT' && /\d/.test(n.name) && n.name.indexOf('.') >= 0; })[0];
    if (priceNode && bo.price) await setText(priceNode, String(bo.price).replace(/^[^0-9]*/, ''));
    var periodNode = billingCards[bi].findAll(function (n) { return n.type === 'TEXT' && n.name.indexOf('/') === 0; })[0];
    if (periodNode && bo.period) await setText(periodNode, bo.period);
  }

  if (billing[0]) {
    var pn = textsNamed(plan, 'price')[0];
    var pd = textsNamed(plan, 'period')[0];
    if (pn && billing[0].price) await setText(pn, String(billing[0].price).replace(/^[^0-9]*/, ''));
    if (pd && billing[0].period) await setText(pd, billing[0].period);
  }

  if (cta.ctaLabel) {
    var btn = textsNamed(plan, 'Button Label')[0];
    if (btn) await setText(btn, cta.ctaLabel);
  }
  if (cta.legalText) {
    var legal = textsNamed(plan, 'legal-text')[0];
    if (legal) await setText(legal, cta.legalText);
  }
}

// ---- Block renderers ------------------------------------------------------

async function renderProductHero(pageFrame, content, bp) {
  var hero = figma.createFrame();
  hero.name = 'Product Hero';
  hero.layoutMode = bp.heroDir;
  bindNum(hero, 'itemSpacing', bp.heroGap);
  hero.fills = [];
  pageFrame.appendChild(hero);
  hero.layoutSizingHorizontal = 'FILL';
  hero.primaryAxisSizingMode = (bp.heroDir === 'HORIZONTAL') ? 'FIXED' : 'AUTO';
  hero.counterAxisSizingMode = 'AUTO';

  // LEFT column
  var left = figma.createFrame();
  left.name = 'Hero left';
  left.layoutMode = 'VERTICAL';
  bindNum(left, 'itemSpacing', 'space/space-7');
  left.fills = [];
  hero.appendChild(left);
  left.layoutSizingHorizontal = 'FILL';
  left.counterAxisSizingMode = 'FIXED';
  left.primaryAxisSizingMode = 'AUTO';

  // Product summary — always directly under the hero image area, top of the column.
  var summary = group(content, 'hero-summary');
  var summaryWrap = figma.createFrame();
  summaryWrap.layoutMode = 'VERTICAL';
  bindNum(summaryWrap, 'itemSpacing', 'space/space-4');
  summaryWrap.fills = [];
  summaryWrap.name = 'Product summary';
  left.appendChild(summaryWrap);
  summaryWrap.layoutSizingHorizontal = 'FILL';
  if (summary.title) {
    var nameT = makeText(summary.title, 'h1', 'Color/Content/brand');
    summaryWrap.appendChild(nameT);
    nameT.layoutSizingHorizontal = 'FILL';
    nameT.textAutoResize = 'HEIGHT';
  }
  if (summary.body) {
    var bodyT = makeText(summary.body, 'bodyLg', 'Color/Content/secondary');
    summaryWrap.appendChild(bodyT);
    bodyT.layoutSizingHorizontal = 'FILL';
    bodyT.textAutoResize = 'HEIGHT';
  }

  // Product Hero Image (real Web-ODS component)
  try {
    var heroCS = await figma.importComponentSetByKeyAsync(COMPONENT_KEYS.productHeroImage);
    var heroComp = heroCS.children.filter(function (c) { return c.name.indexOf('lg') >= 0; })[0] || heroCS.defaultVariant || heroCS.children[0];
    var heroImg = heroComp.createInstance();
    heroImg.name = 'Product Hero Image';
    left.appendChild(heroImg);
    heroImg.layoutSizingHorizontal = 'FILL';
  } catch (e) {
    notify('Could not import Product Hero Image component (is the Web-ODS library enabled?)', 'err');
  }

  // Key features
  var features = repeat(content, 'hero-key-features');
  if (features.length) {
    var featWrap = figma.createFrame();
    featWrap.layoutMode = 'VERTICAL';
    bindNum(featWrap, 'itemSpacing', 'space/space-4');
    featWrap.fills = [];
    featWrap.name = 'Key features';
    left.appendChild(featWrap);
    featWrap.layoutSizingHorizontal = 'FILL';
    for (var i = 0; i < features.length; i++) {
      var row = figma.createFrame();
      row.layoutMode = 'HORIZONTAL';
      bindNum(row, 'itemSpacing', 'space/space-4');
      row.fills = [];
      row.counterAxisAlignItems = 'CENTER';
      featWrap.appendChild(row);
      row.layoutSizingHorizontal = 'FILL';
      var chip = figma.createEllipse();
      chip.resize(28, 28);
      fillVar(chip, 'Color/Background/brand');
      row.appendChild(chip);
      var lbl = makeText(features[i].featureLabel || '', 'label', 'Color/Content/primary');
      row.appendChild(lbl);
      lbl.layoutSizingHorizontal = 'FILL';
      lbl.textAutoResize = 'HEIGHT';
    }
  }

  // RIGHT column: Plan Configurator (real Web-ODS component)
  try {
    var planCS = await figma.importComponentSetByKeyAsync(COMPONENT_KEYS.planConfigurator);
    var planComp = planCS.defaultVariant || planCS.children[0];
    var plan = planComp.createInstance();
    plan.name = 'Plan Configurator';
    hero.appendChild(plan);
    if (bp.heroDir === 'VERTICAL') { try { plan.layoutSizingHorizontal = 'FILL'; } catch (e) {} }
    await populatePlanConfigurator(plan, content);
  } catch (e) {
    notify('Could not import / populate Plan Configurator: ' + e.message, 'err');
  }
}

async function renderTrustpilot(pageFrame, content) {
  var header = group(content, 'trustpilot-header');
  var source = group(content, 'trustpilot-source');

  var tp = figma.createFrame();
  tp.name = 'Trustpilot';
  tp.layoutMode = 'VERTICAL';
  bindNum(tp, 'itemSpacing', 'space/space-7');
  tp.fills = [];
  tp.counterAxisAlignItems = 'CENTER';
  pageFrame.appendChild(tp);
  tp.layoutSizingHorizontal = 'FILL';

  if (header.heading) {
    var h = makeText(header.heading, 'h2', 'Color/Content/primary');
    h.textAlignHorizontal = 'CENTER';
    tp.appendChild(h);
  }
  var teaser = makeText('★★★★½   Live rating & review count from Trustpilot', 'bodyLg', 'Color/Signal/success');
  tp.appendChild(teaser);

  var note = makeText(
    'Rating, review count and review cards are fetched live from the Trustpilot API at publish time' +
    (source.businessUnitId ? ' (business unit ' + source.businessUnitId + ').' : '.'),
    'bodySm', 'Color/Content/secondary'
  );
  note.textAlignHorizontal = 'CENTER';
  tp.appendChild(note);
  note.layoutSizingHorizontal = 'FILL';
  note.textAutoResize = 'HEIGHT';

  var grid = figma.createFrame();
  grid.layoutMode = 'HORIZONTAL';
  bindNum(grid, 'itemSpacing', 'space/space-7');
  grid.fills = [];
  grid.name = 'Reviews';
  tp.appendChild(grid);
  grid.layoutSizingHorizontal = 'FILL';

  var samples = [
    'Quick alerts and great support. Caught a fraudulent application within minutes.',
    'Easy to set up and the million-dollar protection gives real peace of mind.',
    'Restoration team handled everything for me. Worth every penny.',
  ];
  for (var i = 0; i < samples.length; i++) {
    var card = figma.createFrame();
    card.layoutMode = 'VERTICAL';
    bindNum(card, 'itemSpacing', 'space/space-3');
    bindPadding(card, 'space/space-6', 'space/space-6');
    bindRadius(card, 'border radius/border-radius-xl');
    fillVar(card, 'Color/Background/secondary');
    card.strokes = [solid('Color/Border/primary')];
    bindNum(card, 'strokeWeight', 'border width/border-width-xs', 1);
    grid.appendChild(card);
    card.layoutSizingHorizontal = 'FILL';
    card.appendChild(makeText('★★★★★', 'label', 'Color/Signal/success'));
    var b = makeText(samples[i], 'bodySm', 'Color/Content/secondary');
    card.appendChild(b);
    b.layoutSizingHorizontal = 'FILL';
    b.textAutoResize = 'HEIGHT';
    card.appendChild(makeText('Verified customer', 'bodySm', 'Color/Content/brand'));
  }
}

// Build the full page into one breakpoint frame.
async function buildBreakpoint(spec, bp, themeMode) {
  var pageFrame = figma.createFrame();
  pageFrame.name = bp.name + ' · ' + bp.width + 'px';
  pageFrame.layoutMode = 'VERTICAL';
  bindNum(pageFrame, 'itemSpacing', bp.gap);
  bindPadding(pageFrame, bp.padV, bp.padH);
  fillVar(pageFrame, 'Color/Background/primary');
  pageFrame.primaryAxisSizingMode = 'AUTO';
  pageFrame.counterAxisSizingMode = 'FIXED';
  pageFrame.resize(bp.width, pageFrame.height);

  // Apply theme + platform(device) modes so tokens resolve for this breakpoint.
  applyModes(pageFrame, themeMode, bp.device);

  for (var b = 0; b < spec.blocks.length; b++) {
    var block = spec.blocks[b];
    try {
      if (block.blockId === 'product-hero') {
        await renderProductHero(pageFrame, block.content || {}, bp);
      } else if (block.blockId === 'trustpilot') {
        await renderTrustpilot(pageFrame, block.content || {});
      } else {
        var ph = makeText('[' + (block.figmaComponentName || block.blockId) + ' — not yet supported by plugin]', 'bodySm', 'Color/Content/secondary');
        pageFrame.appendChild(ph);
        ph.layoutSizingHorizontal = 'FILL';
        ph.textAutoResize = 'HEIGHT';
      }
    } catch (e) {
      notify('Error building ' + block.blockId + ' @ ' + bp.name + ': ' + e.message, 'err');
    }
  }
  return pageFrame;
}

// ---- main -----------------------------------------------------------------

async function generate(spec) {
  if (!spec || !Array.isArray(spec.blocks)) {
    notify('Spec has no "blocks" array.', 'err');
    return;
  }

  notify('Loading fonts…');
  await loadLexend();

  notify('Importing Web-ODS Theme tokens…');
  var imported = await loadTokens();
  if (!tokensReady) {
    notify('Theme tokens unavailable — enable the Web-ODS Theme library for token-bound output. Using fallback values for now.', 'err');
  }

  var meta = spec.metadata || {};
  // Resolve the theme mode name. THEME modes: White Label / Norton / LifeLock / AVG.
  var themeMode = meta.theme || 'LifeLock';
  if (themeColl) {
    var exact = themeColl.modes.filter(function (m) { return m.name === themeMode; })[0];
    if (!exact) {
      var loose = themeColl.modes.filter(function (m) { return m.name.replace(/\s+/g, '').toLowerCase() === String(themeMode).replace(/\s+/g, '').toLowerCase(); })[0];
      if (loose) themeMode = loose.name;
    }
  }

  // Outer container holding all four breakpoints side by side.
  var startX = 0;
  var kids = figma.currentPage.children;
  for (var i = 0; i < kids.length; i++) startX = Math.max(startX, kids[i].x + kids[i].width + 200);

  var root = figma.createFrame();
  root.name = themeMode + ' — ' + (meta.pageType || 'page') + ' (4 breakpoints)';
  root.x = startX; root.y = 0;
  root.layoutMode = 'HORIZONTAL';
  bindNum(root, 'itemSpacing', 'space/space-15', 80);
  bindPadding(root, 'space/space-13', 'space/space-13');
  root.fills = [{ type: 'SOLID', color: { r: 0.93, g: 0.94, b: 0.95 } }];
  root.primaryAxisSizingMode = 'AUTO';
  root.counterAxisSizingMode = 'AUTO';
  root.counterAxisAlignItems = 'MIN';

  var built = [];
  for (var k = 0; k < BREAKPOINTS.length; k++) {
    var bp = BREAKPOINTS[k];
    notify('Building ' + bp.name + ' (' + bp.width + 'px)…');

    var col = figma.createFrame();
    col.name = bp.name;
    col.layoutMode = 'VERTICAL';
    bindNum(col, 'itemSpacing', 'space/space-5');
    col.fills = [];
    root.appendChild(col);
    col.primaryAxisSizingMode = 'AUTO';
    col.counterAxisSizingMode = 'AUTO';

    var caption = makeText(bp.name + ' · ' + bp.width + 'px · ' + themeMode + ' / ' + bp.device, 'label', 'Color/Content/secondary');
    col.appendChild(caption);

    var page = await buildBreakpoint(spec, bp, themeMode);
    col.appendChild(page);
    built.push(bp.name);
  }

  figma.currentPage.selection = [root];
  figma.viewport.scrollAndZoomIntoView([root]);
  notify('Done. Built ' + built.join(' / ') + ' for ' + themeMode + '. ' + imported + ' tokens bound.', 'ok');
}

figma.showUI(__html__, { width: 380, height: 460 });

figma.ui.onmessage = async function (msg) {
  if (msg.type === 'close') { figma.closePlugin(); return; }
  if (msg.type === 'generate') {
    try {
      await generate(msg.spec);
    } catch (e) {
      notify('Unexpected error: ' + e.message, 'err');
    }
  }
};
