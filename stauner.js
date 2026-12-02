/* Hirnholz / BrainGrain · Der tägliche Stauner / The Daily Wonder
   Shows one story from sammlung.json per day and cycles through all of them.
   English texts come from sammlung_en.json (same Nr. as key). No API, no workflow. */

const STAUNER = {
  // Day 1 of the cycle. Everyone sees the same story on the same day.
  start: '2026-12-02',
  // Step through the collection in jumps of 97, so neighbouring days mix topics.
  // Works because 487 (the number of entries) is prime; keep the stride coprime to it.
  stride: 97,
  // Language for first-time visitors. Switch to 'en' once every story is translated.
  defaultLang: 'de',

  // Stories that are hidden from the cycle and the collection.
  // Key = Nr. (position in sammlung.json, starting at 1). Remove a line to bring a story back.
  // quelle = no real source: institute homepage, an invented paper, or a source that says something else
  // aussage = the claim is wrong, misleading or contradicts its own source
  // doppelt = the same topic already exists in the collection
  hidden: {
    3: 'quelle', 4: 'quelle', 5: 'quelle', 6: 'quelle', 7: 'quelle', 8: 'quelle', 9: 'quelle',
    12: 'quelle', 13: 'quelle', 17: 'quelle', 19: 'quelle', 20: 'quelle', 22: 'quelle', 23: 'quelle',
    24: 'quelle', 25: 'quelle', 27: 'quelle', 28: 'quelle', 29: 'quelle', 31: 'quelle', 32: 'quelle',
    34: 'quelle', 35: 'quelle', 37: 'quelle', 39: 'quelle', 40: 'quelle', 41: 'quelle', 42: 'quelle',
    43: 'quelle', 44: 'quelle', 46: 'quelle', 48: 'quelle', 50: 'quelle', 53: 'quelle', 54: 'quelle',
    55: 'quelle', 56: 'quelle', 191: 'quelle', 387: 'quelle', 482: 'quelle',

    72: 'aussage', 76: 'aussage', 79: 'aussage', 92: 'aussage', 96: 'aussage', 98: 'aussage',
    112: 'aussage', 116: 'aussage', 134: 'aussage', 149: 'aussage', 158: 'aussage', 193: 'aussage',
    195: 'aussage', 219: 'aussage', 223: 'aussage', 229: 'aussage', 234: 'aussage', 239: 'aussage',
    271: 'aussage', 290: 'aussage', 292: 'aussage', 300: 'aussage', 335: 'aussage', 372: 'aussage',
    379: 'aussage', 389: 'aussage', 413: 'aussage', 426: 'aussage', 433: 'aussage', 437: 'aussage',
    438: 'aussage', 450: 'aussage', 454: 'aussage', 467: 'aussage', 470: 'aussage', 471: 'aussage',
    485: 'aussage', 486: 'aussage', 487: 'aussage',

    143: 'doppelt', 153: 'doppelt', 242: 'doppelt', 293: 'doppelt', 306: 'doppelt', 310: 'doppelt',
    316: 'doppelt', 322: 'doppelt', 348: 'doppelt', 349: 'doppelt', 365: 'doppelt', 418: 'doppelt',
    419: 'doppelt', 429: 'doppelt', 430: 'doppelt', 443: 'doppelt', 444: 'doppelt', 452: 'doppelt',
    457: 'doppelt', 474: 'doppelt', 481: 'doppelt', 484: 'doppelt'
  },

  // 30 sub-topics folded into 8 areas. The sub-topic stays visible as a second label.
  areas: {
    'Gehirn & Psyche': ['Neurologie', 'Neurowissenschaft', 'Neurobiologie', 'Psychologie'],
    'Mensch & Gesellschaft': ['Soziologie', 'Anthropologie', 'Linguistik', 'Verhaltensökonomie', 'Spieltheorie'],
    'Geschichte': ['Geschichte', 'Archäologie', 'Archäologie & Anthropologie', 'Technologiegeschichte', 'Medizingeschichte'],
    'Leben': ['Evolutionsbiologie', 'Epigenetik', 'Mikrobiologie', 'Botanik'],
    'Meer': ['Meeresbiologie', 'Ozeanographie'],
    'Erde & Klima': ['Klimaforschung', 'Ökologie', 'Forstwirtschaft'],
    'Physik & Kosmos': ['Physik', 'Quantenphysik', 'Astronomie'],
    'Stoff & Zahl': ['Chemie', 'Materialwissenschaft', 'Mathematik']
  }
};

const NAMES_EN = {
  'Gehirn & Psyche': 'Mind & Brain', 'Mensch & Gesellschaft': 'People & Society', 'Geschichte': 'History',
  'Leben': 'Life', 'Meer': 'Ocean', 'Erde & Klima': 'Earth & Climate', 'Physik & Kosmos': 'Physics & Cosmos',
  'Stoff & Zahl': 'Matter & Numbers',
  'Neurologie': 'Neurology', 'Neurowissenschaft': 'Neuroscience', 'Neurobiologie': 'Neurobiology', 'Psychologie': 'Psychology',
  'Soziologie': 'Sociology', 'Anthropologie': 'Anthropology', 'Linguistik': 'Linguistics',
  'Verhaltensökonomie': 'Behavioral economics', 'Spieltheorie': 'Game theory',
  'Archäologie': 'Archaeology', 'Archäologie & Anthropologie': 'Archaeology & anthropology',
  'Technologiegeschichte': 'History of technology', 'Medizingeschichte': 'History of medicine',
  'Evolutionsbiologie': 'Evolutionary biology', 'Epigenetik': 'Epigenetics', 'Mikrobiologie': 'Microbiology', 'Botanik': 'Botany',
  'Meeresbiologie': 'Marine biology', 'Ozeanographie': 'Oceanography',
  'Klimaforschung': 'Climate science', 'Ökologie': 'Ecology', 'Forstwirtschaft': 'Forestry',
  'Physik': 'Physics', 'Quantenphysik': 'Quantum physics', 'Astronomie': 'Astronomy',
  'Chemie': 'Chemistry', 'Materialwissenschaft': 'Materials science', 'Mathematik': 'Mathematics'
};

const I18N = {
  de: {
    locale: 'de-DE', brand: 'Hirnholz', daily: 'Der tägliche Stauner', dailySub: 'Jeden Tag eine neue Geschichte.',
    navToday: 'Heute', navCollection: 'Sammlung', navTime: 'Zeitsprung', nr: 'Nr.',
    wonderTag: 'Das Staunen des Tages', didYouKnow: 'Schon gewusst?', source: 'Quelle', sourceSearch: 'Auf Google Scholar suchen',
    disclaimer: 'KI-generiert und ausgewählt, nicht redaktionell geprüft. Fakten können Fehler enthalten. Prüf die Quelle, bevor du es weitererzählst.',
    toCollection: 'Zur Sammlung', random: 'Zufällige Geschichte', todayStory: 'Heutige Geschichte',
    fromCollection: 'Aus der Sammlung', readingArchive: 'Du liest eine Geschichte aus der Sammlung.', toToday: 'Zur heutigen →',
    notTranslated: '', loading: 'Wird geladen …', error: 'Die Geschichte konnte nicht geladen werden.',
    collection: 'Die Sammlung', collError: 'Die Sammlung konnte nicht geladen werden.',
    lead: (n, a) => `${n} Geschichten in ${a} Bereichen. Durchsuch sie oder filtere nach Thema.`,
    searchPh: 'Suchen, z. B. Schlaf, Pilze, Rom …', searchLabel: 'Geschichten durchsuchen', all: 'Alle',
    stories: n => n === 1 ? '1 Geschichte' : `${n} Geschichten`, none: 'Nichts gefunden. Versuch ein anderes Wort.',
    pillToday: 'Heute', lookHolz: 'Holz', lookNacht: 'Nacht', lookWald: 'Wald',
    texFein: 'Körnung', texAus: 'Glatt'
  },
  en: {
    locale: 'en-US', brand: 'BrainGrain', daily: 'The Daily Wonder', dailySub: 'A new story every day.',
    navToday: 'Today', navCollection: 'Collection', navTime: 'Time Leap', nr: 'No.',
    wonderTag: "Today's wonder", didYouKnow: 'Did you know?', source: 'Source', sourceSearch: 'Search on Google Scholar',
    disclaimer: 'Generated and selected with AI, not professionally fact-checked. Facts may contain errors, so check the source before you pass it on.',
    toCollection: 'Browse the collection', random: 'Random story', todayStory: "Today's story",
    fromCollection: 'From the collection', readingArchive: "You're reading a story from the collection.", toToday: "Today's story →",
    notTranslated: 'This story is only available in German so far.', loading: 'Loading …', error: "The story couldn't be loaded.",
    collection: 'The Collection', collError: "The collection couldn't be loaded.",
    lead: (n, a) => `${n} stories across ${a} areas. Search them or filter by topic.`,
    searchPh: 'Search, e.g. sleep, fungi, Rome …', searchLabel: 'Search stories', all: 'All',
    stories: n => n === 1 ? '1 story' : `${n} stories`, none: 'Nothing found. Try another word.',
    pillToday: 'Today', lookHolz: 'Wood', lookNacht: 'Night', lookWald: 'Forest',
    texFein: 'Grain', texAus: 'Plain'
  }
};

const AREA_OF = {};
Object.entries(STAUNER.areas).forEach(([a, subs]) => subs.forEach(s => { AREA_OF[s] = a; }));

/* ---------- language ---------- */
let LANG = STAUNER.defaultLang;
const t = (k, ...a) => { const v = I18N[LANG][k] ?? I18N.de[k]; return typeof v === 'function' ? v(...a) : v; };
const nameOf = k => (LANG === 'en' && NAMES_EN[k]) || k;

// ?lang=en in a link wins, then the visitor's last choice, then the default
function initLang(onChange) {
  const ok = l => l === 'de' || l === 'en';
  const fromUrl = new URLSearchParams(location.search).get('lang');
  let saved = null;
  try { saved = localStorage.getItem('hirnholz-lang'); } catch (e) {}
  LANG = [fromUrl, saved, STAUNER.defaultLang].find(ok);
  if (ok(fromUrl)) try { localStorage.setItem('hirnholz-lang', LANG); } catch (e) {}

  const apply = () => {
    document.documentElement.lang = LANG;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    document.querySelectorAll('[data-i18n-label]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nLabel)); });
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === LANG));
  };
  document.querySelectorAll('.lang').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.dataset.lang === LANG) return;
    LANG = b.dataset.lang;
    try { localStorage.setItem('hirnholz-lang', LANG); } catch (e) {}
    apply();
    if (onChange) onChange();
  }));
  apply();
}

/* ---------- data ---------- */
// quellen.json comes from the one-time source check (see einmalig.yml).
// Stories whose DOI doesn't exist or points to a different paper are hidden too.
const SOURCE_HIDES = ['fehlt', 'abweichend'];

async function loadStories() {
  const optional = f => fetch(f).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  const [res, en, checked] = await Promise.all([fetch('sammlung.json'), optional('sammlung_en.json'), optional('quellen.json')]);
  if (!res.ok) throw new Error('sammlung.json ' + res.status);
  const all = await res.json();
  const stories = [];
  all.forEach((s, i) => {
    const nr = i + 1;
    if (!s || !s.titel || STAUNER.hidden[nr]) return;
    if (checked[nr] && SOURCE_HIDES.includes(checked[nr].status)) return;
    stories.push({ ...s, nr, area: AREA_OF[s.kategorie] || 'Mensch & Gesellschaft', en: en[nr] || null });
  });
  return { stories, total: all.length };
}

// The story in the current language. fallback = English was asked for but isn't there yet.
function view(s) {
  if (LANG === 'en' && s.en) return { ...s, ...s.en, fallback: false };
  return { ...s, fallback: LANG === 'en' };
}

// Day p shows Nr. (p × stride mod total) + 1, skipping hidden ones.
// Hiding one more story later only shifts the stories after it by one day.
function cycleOrder(stories, total) {
  const byNr = new Map(stories.map(s => [s.nr, s]));
  const order = [];
  for (let p = 0; p < total; p++) {
    const nr = (p * STAUNER.stride) % total + 1;
    if (byNr.has(nr)) order.push(byNr.get(nr));
  }
  return order;
}

function dayIndex(date = new Date()) {
  const [y, m, d] = STAUNER.start.split('-').map(Number);
  const start = Date.UTC(y, m - 1, d);
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((today - start) / 864e5);
}

function todayPosition(length) {
  return ((dayIndex() % length) + length) % length;
}

/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Story texts contain a little Markdown (*word*, sometimes **word**). Escape first, then format.
const inline = s => esc(s)
  .replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*([^*\s][^*]*?)\*/g, '<em>$1</em>');
const plain = s => String(s ?? '').replace(/\*+/g, '');

// "Die Lüge der X: Warum …" → main line + rest
function splitTitle(t) {
  const i = t.indexOf(':');
  if (i > 8 && i < t.length - 8) return [t.slice(0, i).trim(), t.slice(i + 1).trim()];
  return [t, ''];
}

function revealAll() {
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: .1 });
  document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
}

/* ---------- looks ---------- */
// First visit follows the system setting: light → Holz, dark → Nacht.
// The second group picks the texture: very soft grain, or none.
function lookSwitcher() {
  const looks = { holz: '#efe9df', nacht: '#000', wald: '#0f1a15' };
  const textures = ['fein', 'aus'];
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const first = matchMedia('(prefers-color-scheme: dark)').matches ? 'nacht' : 'holz';
  const bar = document.createElement('div');
  bar.className = 'lookbar';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Look');
  bar.innerHTML =
    Object.entries(looks).map(([k, c]) =>
      `<button type="button" data-l="${k}"><i style="background:${c}"></i><span data-i18n="look${k[0].toUpperCase() + k.slice(1)}"></span></button>`).join('') +
    '<span class="sep"></span>' +
    textures.map(k => `<button type="button" data-x="${k}" data-i18n="tex${k[0].toUpperCase() + k.slice(1)}"></button>`).join('');
  const setLook = l => {
    document.documentElement.dataset.look = l;
    bar.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  };
  const setTex = x => {
    document.documentElement.dataset.texture = x;
    bar.querySelectorAll('[data-x]').forEach(b => b.setAttribute('aria-pressed', b.dataset.x === x));
  };
  bar.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.l) { setLook(b.dataset.l); put('hirnholz-look', b.dataset.l); }
    if (b.dataset.x) { setTex(b.dataset.x); put('hirnholz-texture', b.dataset.x); }
  };
  document.body.appendChild(bar);
  const savedLook = get('hirnholz-look'), savedTex = get('hirnholz-texture');
  setLook(looks[savedLook] ? savedLook : first);
  setTex(textures.includes(savedTex) ? savedTex : 'fein');
}
