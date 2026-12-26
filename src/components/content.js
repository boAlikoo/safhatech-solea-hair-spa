// Small content helpers shared by the SOLÉA components (presentation only).

// Collects numbered locale keys (e.g. faq1Q/faq1A, faq2Q/faq2A ...) so editors can add or
// remove entries in en.json and ar.json without touching components. Numbering must be continuous.
export function numbered(t, make) {
  const items = [];
  for (let n = 1; t[make(n)[0]]; n += 1) items.push(make(n).map((key) => t[key]));
  return items;
}

// Short area label for compact places such as the hero tag: the last two parts of
// business.address (e.g. "Achrafieh, Beirut"), so the location is only edited in business.json.
export function areaLabel(business, lang) {
  return business.address[lang].split(/\s*[,،]\s*/).slice(-2).join(lang === 'ar' ? '، ' : ', ');
}

// Splits locale text into plain and accented parts. Words wrapped in [square brackets]
// in en.json / ar.json are highlighted, e.g. "a [hair studio] and [quiet spa]".
export function accentParts(text) {
  return text.split(/(\[[^\]]+\])/).filter(Boolean).map((part) =>
    part.startsWith('[') ? { text: part.slice(1, -1), accent: true } : { text: part, accent: false });
}

// The page places each service by the start of its id (see CUSTOMIZATION_GUIDE.md):
// "spa-…" in The Spa Experience, "experience-…" in Signature Experiences, everything else in Hair.
// All services stay in the master's services.json and book through the same form.
export function serviceSections(services) {
  return {
    hair: services.filter(({ id }) => !id.startsWith('spa-') && !id.startsWith('experience-')),
    spa: services.filter(({ id }) => id.startsWith('spa-')),
    experiences: services.filter(({ id }) => id.startsWith('experience-')),
  };
}

// Groups services by their bilingual category, keeping the order from services.json.
export function byCategory(services) {
  const groups = [];
  for (const service of services) {
    const key = service.category?.en ?? '';
    const group = groups.find((item) => item.key === key);
    if (group) group.items.push(service);
    else groups.push({ key, category: service.category, items: [service] });
  }
  return groups;
}

// gallery.json holds every editorial photo; the start of each id chooses where it appears:
// "hero-…" beside the hero photo, "intro-…" in the About section, "space-…" in The SOLÉA Space,
// and everything else in the Hair Gallery (and its full-screen viewer).
export function galleryPlaces(gallery) {
  const starts = (prefix) => gallery.filter(({ id }) => id.startsWith(prefix));
  return {
    hero: starts('hero-')[0],
    intro: starts('intro-')[0],
    space: starts('space-'),
    portfolio: gallery.filter(({ id }) => !['hero-', 'intro-', 'space-'].some((prefix) => id.startsWith(prefix))),
  };
}
