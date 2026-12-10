/* Hirnholz / Brainwood · Der tägliche Stauner / The Daily Wonder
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

  // Archive: only stories that were read by hand are shown, i.e. those in korrekturen.json
  // plus the ones in `kept` (correct as written). All others stay in sammlung.json, unseen.
  // Set to false to show every story that isn't hidden.
  onlyChecked: true,
  kept: [1, 80, 84, 90, 94, 187, 274, 276, 280, 288, 371, 377, 381, 385, 472, 478],

  // Stories that are hidden from the cycle and the collection.
  // Key = Nr. (position in sammlung.json, starting at 1). Remove a line to bring a story back.
  // aussage = the claim is wrong and has no honest core, or not yet read and rewritten
  // doppelt = the same topic already exists in the collection
  // Wrong sources alone never hide a story: they are corrected in korrekturen.json.
  hidden: {
    13: 'doppelt', 24: 'aussage', 32: 'doppelt', 35: 'doppelt', 41: 'doppelt',
    335: 'doppelt', 450: 'doppelt', 454: 'aussage',
    60: 'aussage', 159: 'doppelt', 252: 'doppelt', 351: 'aussage',
    // read in full, no honest version possible
    74: 'aussage',
    // same topic as a better rewritten story (183 → 145 Khipus, 244 → 17 Hungerwinter)
    183: 'doppelt', 244: 'doppelt',
    // Shown: every Nr. in korrekturen.json plus `kept` (230 in total). The rest is archived via onlyChecked.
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
    disclaimer: 'Mit KI entworfen, danach Geschichte für Geschichte überarbeitet: Erfundene Studien und Zahlen wurden ersetzt, jede Geschichte verweist auf veröffentlichte Forschung. Fehler bleiben möglich, die Quelle hilft beim Nachprüfen.',
    toCollection: 'Zur Sammlung', random: 'Zufällige Geschichte', todayStory: 'Heutige Geschichte',
    fromCollection: 'Aus der Sammlung', readingArchive: 'Du liest eine Geschichte aus der Sammlung.', toToday: 'Zur heutigen →',
    notTranslated: '', loading: 'Wird geladen …', error: 'Die Geschichte konnte nicht geladen werden.',
    collection: 'Die Sammlung', collError: 'Die Sammlung konnte nicht geladen werden.',
    lead: (n, a) => `${n} Geschichten in ${a} Bereichen. Durchsuch sie oder filtere nach Thema.`,
    sortBy: 'Sortieren', sortArea: 'Nach Thema', sortNr: 'Nach Nummer', numbered: 'Alle Geschichten, in der Reihenfolge ihrer Entstehung',
    gapQ: 'Warum fehlen manche Nummern?',
    gapA: (n, total) => `Acht Monate lang schrieb eine KI jeden Morgen für Hirnholz, ${total} Geschichten kamen so zusammen und wurden durchnummeriert. Dann wurde jede geprüft: Was sich belegen oder richtigstellen ließ, blieb. Der Rest flog raus. ${n} sind übrig, und sie behalten ihre ursprüngliche Nummer, damit jeder geteilte Link weiter funktioniert. Die Lücken sind die Geschichten, die nicht stimmten.`,
    gapLink: 'Wie das Lektorat aussah: Re[d]marks →',
    searchPh: 'Suchen, z. B. Schlaf, Pilze, Rom …', searchLabel: 'Geschichten durchsuchen', all: 'Alle',
    stories: n => n === 1 ? '1 Geschichte' : `${n} Geschichten`, none: 'Nichts gefunden. Versuch ein anderes Wort.',
    pillToday: 'Heute', lookHolz: 'Holz', lookNacht: 'Nacht', lookWald: 'Wald',
    texFein: 'Körnung', texAus: 'Glatt',
    // menu
    menu: 'Menü', menuHomeSub: 'Die Startseite mit den Jahresringen', menuDailySub: 'Jeden Tag eine geprüfte Geschichte',
    menuCollSub: 'Alle geprüften Geschichten, durchsuchbar', menuTime: 'Der tägliche Zeitsprung', menuTimeSub: 'Was heute vor Jahren geschah',
    menuRedSub: 'Wie aus 487 KI-Geschichten 230 geprüfte wurden', menuAbout: 'Dahinter', menuContact: 'Kontakt', privacyK: 'Datenschutz',
    // sharing: a shared link always points to the story itself, never to "today"
    share: 'Teilen', shareStory: 'Geschichte teilen', copied: 'Link kopiert. Er zeigt immer genau diese Geschichte.',
    copyFail: 'Kopieren ging nicht. Hier ist der Link:', shownOn: d => `Die Geschichte des Tages vom ${d}.`,
    making: 'Wie diese Geschichten geprüft wurden: 487 KI-Entwürfe, rot korrigiert.',
    makingCase: 'Diese Geschichte hat eine Vorgeschichte. Sieh dir das Original im Lektorat an.'
  },
  en: {
    locale: 'en-US', brand: 'Brainwood', daily: 'The Daily Wonder', dailySub: 'A new story every day.',
    navToday: 'Today', navCollection: 'Collection', navTime: 'Time Leap', nr: 'No.',
    wonderTag: "Today's wonder", didYouKnow: 'Did you know?', source: 'Source', sourceSearch: 'Search on Google Scholar',
    disclaimer: 'Drafted with AI, then revised story by story: invented studies and numbers were replaced, and every story points to published research. Mistakes are still possible, and the source is there so you can check.',
    toCollection: 'Browse the collection', random: 'Random story', todayStory: "Today's story",
    fromCollection: 'From the collection', readingArchive: "You're reading a story from the collection.", toToday: "Today's story →",
    notTranslated: 'This story is only available in German so far.', loading: 'Loading …', error: "The story couldn't be loaded.",
    collection: 'The Collection', collError: "The collection couldn't be loaded.",
    lead: (n, a) => `${n} stories across ${a} areas. Search them or filter by topic.`,
    sortBy: 'Sort', sortArea: 'By topic', sortNr: 'By number', numbered: 'Every story, in the order it was written',
    gapQ: 'Why are some numbers missing?',
    gapA: (n, total) => `For eight months an AI wrote for Brainwood every morning, and ${total} numbered stories piled up. Then each one was checked: whatever could be backed up or put right stayed. The rest went. ${n} are left, and they keep their original numbers so every shared link still works. The gaps are the stories that weren’t true.`,
    gapLink: 'See what the edit looked like: Re[d]marks →',
    searchPh: 'Search, e.g. sleep, fungi, Rome …', searchLabel: 'Search stories', all: 'All',
    stories: n => n === 1 ? '1 story' : `${n} stories`, none: 'Nothing found. Try another word.',
    pillToday: 'Today', lookHolz: 'Wood', lookNacht: 'Night', lookWald: 'Forest',
    texFein: 'Grain', texAus: 'Plain',
    menu: 'Menu', menuHomeSub: 'The front page with the growth rings', menuDailySub: 'One checked story every day',
    menuCollSub: 'Every checked story, searchable', menuTime: 'The Daily Time Leap', menuTimeSub: 'What happened on this day, years ago',
    menuRedSub: 'How 487 AI stories became 230 checked ones', menuAbout: 'Behind it', menuContact: 'Contact', privacyK: 'Privacy',
    share: 'Share', shareStory: 'Share this story', copied: 'Link copied. It always shows exactly this story.',
    copyFail: "Couldn't copy. Here is the link:", shownOn: d => `The story of the day from ${d}.`,
    making: 'How these stories were checked: 487 AI drafts, marked up in red.',
    makingCase: 'This story has a past. See the original on the editor’s desk.'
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
// It never hides a story; it only replaces broken links with the right paper or a search.
async function loadStories() {
  const optional = f => fetch(f).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  const [res, en, checked, fixes] = await Promise.all([fetch('sammlung.json'), optional('sammlung_en.json'), optional('quellen.json'), optional('korrekturen.json')]);
  if (!res.ok) throw new Error('sammlung.json ' + res.status);
  const all = await res.json();
  const stories = [];
  all.forEach((raw, i) => {
    const nr = i + 1;
    // korrekturen.json holds hand-corrected versions; they replace the original text field by field
    const s = raw && { ...raw, ...fixes[nr] };
    if (!s || !s.titel || STAUNER.hidden[nr]) return;
    if (STAUNER.onlyChecked && !fixes[nr] && !STAUNER.kept.includes(nr)) return;
    const fixed = checked[nr] && checked[nr].url;
    // an "en" block in korrekturen.json replaces the DeepL text (for stories corrected after translation)
    const english = (fixes[nr] && fixes[nr].en) || en[nr];
    if (english) english.titel = enTitle(english.titel);
    stories.push({ ...s, nr, quelle_url: fixed || s.quelle_url, area: AREA_OF[s.kategorie] || 'Mensch & Gesellschaft', en: english || null });
  });
  return { stories, total: all.length };
}

// DeepL renders "Die Lüge vom …" in several ways; the English series title is always "The Myth of …"
function enTitle(t) {
  return (t || '').replace(/^The (lies?|deception|illusion|myth) (of|about|that|behind) /i, (m, w, prep) =>
    'The Myth ' + (/that/i.test(prep) ? 'that ' : 'of '));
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

// The last day a story was the story of the day (null if its turn hasn't come yet).
// Lets a shared link say "the story of the day from 8 December" instead of "from the collection".
function shownOn(order, s, date = new Date()) {
  const L = order.length, idx = order.indexOf(s), d = dayIndex(date);
  if (idx < 0 || d < 0) return null;
  const back = ((d % L) - idx + L) % L;
  if (d - back < 0) return null;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - back);
}

// Stories whose original is shown on Re[d]marks (anchor: redmarks/#nr-…)
const REDMARKS_CASES = [446, 248, 1, 341];

/* ---------- sharing ---------- */
// The permanent link of a story. "stauner.html" alone always shows today's story, so it is never shared.
function permalink(s) {
  const u = new URL('stauner.html', location.href);
  u.search = '?nr=' + s.nr + (LANG === 'en' ? '&lang=en' : '');
  u.hash = '';
  return u.href;
}

function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('on'), 3400);
}

// Phones get the system share sheet; everywhere else the link is copied.
async function shareLink(url, title) {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); toast(t('copied')); }
  catch (e) { window.prompt(t('copyFail'), url); }
}

/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Story texts contain a little Markdown (*word*, sometimes **word**). Escape first, then format.
const inline = s => esc(s)
  .replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*([^*\s][^*]*?)\*/g, '<em>$1</em>');
const plain = s => String(s ?? '').replace(/\*+/g, '');

// Search link for a source without a working link: the exact paper title in quotes plus the
// first author. Google only reads the first 32 words, so the full citation is the fallback.
function scholarUrl(q, fallback) {
  q = plain(q);
  const m = q.match(/\((\d{4})[a-z]?\)\s*[:.,–-]?\s*(.+)/);
  const title = m ? m[2].split(/(?<=[.?!])\s+/)[0].replace(/\.$/, '') : '';
  const author = (q.match(/^\s*([A-ZÄÖÜ][\w'’-]+)/) || [])[1] || '';
  const query = title.split(/\s+/).length >= 4
    ? `"${title}" ${author}`.trim()
    : (q || fallback || '').split(/\s+/).slice(0, 32).join(' ');
  return 'https://scholar.google.com/scholar?q=' + encodeURIComponent(query);
}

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

/* ---------- site menu ----------
   One small menu on every page: all pages, what's behind it, contact, language.
   On phones the bar itself only shows the other pages; everything else lives in here.
   It brings its own styles, because the front page doesn't load stauner.css. */
function siteMenu() {
  const bar = document.querySelector('nav.top .bar, header.top .bar');
  if (!bar || document.getElementById('sitemenu')) return;
  const here = location.pathname.split('/').pop() || 'index.html';
  const pages = [
    ['index.html', 'brand', 'menuHomeSub'],
    ['stauner.html', 'daily', 'menuDailySub'],
    ['sammlung.html', 'collection', 'menuCollSub'],
    ['zeitsprung.html', 'menuTime', 'menuTimeSub']
  ];

  const css = document.createElement('style');
  css.textContent = `
  .menu-btn { flex: none; display: inline-flex; flex-direction: column; justify-content: center; align-items: center; gap: 5px; width: 36px; height: 36px;
    border: 0; border-radius: 10px; background: transparent; color: var(--ink); cursor: pointer; transition: background .25s; }
  .menu-btn:hover, .menu-btn.on { background: var(--glass-ink, rgba(128,128,128,.14)); }
  .menu-btn i { display: block; width: 16px; height: 1.5px; border-radius: 1px; background: currentColor; transition: transform .35s var(--ease); }
  .menu-btn.on i:first-child { transform: translateY(3.25px) rotate(45deg); }
  .menu-btn.on i:last-child { transform: translateY(-3.25px) rotate(-45deg); }
  .sitemenu { position: absolute; top: calc(100% + 8px); left: 50%; transform: translateX(-50%); width: min(400px, calc(100vw - 24px)); z-index: 31;
    padding: 8px; border-radius: 18px; background: var(--bg); color: var(--ink); text-align: left;
    box-shadow: 0 24px 60px -20px rgba(0,0,0,.5), 0 0 0 1px var(--line); animation: menuIn .35s var(--ease); }
  .sitemenu[hidden] { display: none; }
  @keyframes menuIn { from { opacity: 0; transform: translate(-50%, -6px); } }
  .sitemenu ul { display: block; list-style: none; margin: 0; padding: 0; }
  .sitemenu li { display: block; }
  .sitemenu li a { display: grid; gap: 3px; padding: 12px 14px; border-radius: 12px; text-decoration: none; color: var(--ink); white-space: normal; transition: background .2s; }
  .sitemenu li a:hover { background: var(--glass-ink, rgba(128,128,128,.1)); }
  .sitemenu li b { font: 700 19px/1.15 var(--serif); letter-spacing: -.015em; }
  .sitemenu li span { font: 400 14px/1.35 var(--sans); color: var(--grey, var(--muted)); }
  .sitemenu li a[aria-current] b::after { content: ""; display: inline-block; width: 6px; height: 6px; margin-left: 9px; border-radius: 50%; vertical-align: middle; background: var(--accent, var(--oak)); }
  .sitemenu li.rm { margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--line); }
  .sitemenu li.rm i { font-style: normal; color: #cf2a1e; }
  .sitemenu .foot { display: flex; align-items: center; gap: 10px 14px; flex-wrap: wrap; margin-top: 6px; padding: 12px 14px 6px; border-top: 1px solid var(--line);
    font: 600 12px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; }
  .sitemenu .foot a { text-decoration: none; color: var(--grey, var(--muted)); transition: color .2s; }
  .sitemenu .foot a:hover { color: var(--ink); }
  .sitemenu .lang { margin-left: auto; display: inline-flex; gap: 2px; padding: 0; background: none; }
  .sitemenu .lang button { font: 600 12px/1 var(--sans); letter-spacing: .08em; border: 0; border-radius: 7px; padding: 8px 9px; cursor: pointer; background: none; color: var(--grey, var(--muted)); }
  .sitemenu .lang button[aria-pressed="true"] { background: var(--ink); color: var(--bg); }
  @media (prefers-reduced-motion: reduce) { .sitemenu { animation: none; } }
  /* wide screens show every page in the bar itself, so the menu is only for phones and small windows */
  @media (min-width: 860px) { .menu-btn, .sitemenu { display: none !important; } }`;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'menu-btn';
  btn.dataset.i18nLabel = 'menu';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'sitemenu');
  btn.innerHTML = '<i></i><i></i>';
  bar.appendChild(btn);

  const panel = document.createElement('div');
  panel.className = 'sitemenu';
  panel.id = 'sitemenu';
  panel.hidden = true;
  panel.innerHTML =
    '<ul>' + pages.map(([href, k, sub]) =>
      `<li><a href="${href}"${href === here ? ' aria-current="page"' : ''}><b data-i18n="${k}"></b><span data-i18n="${sub}"></span></a></li>`).join('') +
    '<li class="rm"><a href="redmarks/"><b>Re<i>[d]</i>marks</b><span data-i18n="menuRedSub"></span></a></li></ul>' +
    '<div class="foot"><a href="index.html#dahinter" data-i18n="menuAbout"></a><a href="index.html#kontakt" data-i18n="menuContact"></a><a href="datenschutz.html" data-i18n="privacyK"></a>' +
    '<div class="lang" role="group" aria-label="Sprache / Language"><button type="button" data-lang="de">DE</button><button type="button" data-lang="en">EN</button></div></div>';
  bar.parentNode.appendChild(panel);

  const open = on => {
    panel.hidden = !on;
    btn.setAttribute('aria-expanded', on);
    btn.classList.toggle('on', on);
  };
  btn.addEventListener('click', e => { e.stopPropagation(); open(panel.hidden); });
  panel.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  document.addEventListener('click', e => { if (!panel.hidden && !panel.contains(e.target)) open(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { open(false); btn.focus(); } });
}
// runs before the page script, so initLang() translates the menu along with everything else
siteMenu();
