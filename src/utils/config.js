import { minutes, validDate } from './schedule.js';
import { validNumber } from './appointment.js';

export function validateConfig(data, assetExists) {
  const { business, services, barbers, offers, gallery, hours, settings, theme, en, ar } = data;
  const issues = [];
  const check = (condition, label) => { if (!condition) issues.push(label); };
  const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;
  const bilingual = (value, label) => check(nonempty(value?.en) && nonempty(value?.ar), label + ' needs en and ar text');
  const idFormat = (id) => typeof id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
  const price = (value) => Number.isSafeInteger(value) && value >= 0 && value <= 100000000;
  const asset = (value, label) => check(typeof value === 'string' &&
    /^\/images\/(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpe?g|avif|svg)$/i.test(value) && assetExists(value), label + ' must reference a local image');
  const list = (value, label, callback, ordered = true) => {
    if (!Array.isArray(value)) { issues.push(label + ' must be an array'); return new Set(); }
    const ids = new Set();
    value.forEach((item, index) => {
      const field = label + '[' + index + ']';
      if (!item || typeof item !== 'object' || Array.isArray(item)) { issues.push(field + ' must be an object'); return; }
      check(idFormat(item.id) && !ids.has(item.id), field + ' needs a unique lowercase ID');
      ids.add(item.id);
      if (ordered) check(typeof item.enabled === 'boolean' && Number.isSafeInteger(item.order), field + ' needs enabled and integer order');
      callback(item, field);
    });
    return ids;
  };
  check(idFormat(business?.id), 'business.id needs a lowercase ID');
  for (const field of ['name', 'wordmark', 'signature', 'description', 'address']) bilingual(business?.[field], 'business.' + field);
  check(typeof business?.demo === 'boolean', 'business.demo must be a boolean');
  try {
    if (!nonempty(business?.timezone)) throw new Error();
    new Intl.DateTimeFormat('en', { timeZone: business.timezone });
  } catch { issues.push('business.timezone needs an IANA timezone'); }
  check(Array.isArray(business?.hero?.title) && business.hero.title.length > 0, 'business.hero.title needs at least one line');
  if (Array.isArray(business?.hero?.title)) business.hero.title.forEach((line) => bilingual(line, 'business.hero.title'));
  bilingual(business?.hero?.description, 'business.hero.description');
  bilingual(business?.hero?.alt, 'business.hero.alt');
  asset(business?.hero?.image, 'business.hero.image');
  if (business?.storefront) {
    asset(business.storefront.image, 'business.storefront.image');
    bilingual(business.storefront.alt, 'business.storefront.alt');
  }
  const contact = business?.contact;
  for (const key of ['phone', 'whatsapp']) check(contact?.[key] === '' || validNumber(contact?.[key]), 'business.contact.' + key + ' needs international digits or an empty string');
  for (const [key, hosts] of [['instagram', ['instagram.com', 'www.instagram.com']], ['maps', ['maps.google.com', 'maps.app.goo.gl', 'www.google.com', 'google.com']]]) {
    const value = contact?.[key];
    if (value !== '') {
      try {
        const url = new URL(value);
        check(url.protocol === 'https:' && !url.username && !url.password && hosts.includes(url.hostname) &&
          (key !== 'maps' || !['www.google.com', 'google.com'].includes(url.hostname) || url.pathname.startsWith('/maps')),
        'business.contact.' + key + ' needs a verified service URL');
      } catch { issues.push('business.contact.' + key + ' needs a valid HTTPS URL or an empty string'); }
    }
  }
  if (business?.demo === false && settings?.features?.appointments) check(validNumber(contact?.whatsapp), 'Live appointment requests need a WhatsApp number');

  const serviceIds = list(services, 'services', (item, label) => {
    bilingual(item.name, label + '.name'); bilingual(item.description, label + '.description');
    check(price(item.priceCents), label + '.priceCents must be a nonnegative integer');
    check(Number.isInteger(item.duration) && item.duration >= 1 && item.duration <= 1440, label + '.duration must be 1–1440 minutes');
    if (item.image != null) asset(item.image, label + '.image');
    if (item.category != null) bilingual(item.category, label + '.category');
  });
  list(barbers, 'barbers', (item, label) => {
    for (const field of ['name', 'role', 'description']) bilingual(item[field], label + '.' + field);
    asset(item.portrait, label + '.portrait');
    if (item.years != null) check(Number.isInteger(item.years) && item.years >= 0, label + '.years must be a nonnegative integer');
    if (item.serviceIds != null) check(Array.isArray(item.serviceIds) && new Set(item.serviceIds).size === item.serviceIds.length &&
      item.serviceIds.every((id) => serviceIds.has(id)), label + '.serviceIds must contain distinct existing service IDs');
    if (item.specialties != null) {
      check(Array.isArray(item.specialties), label + '.specialties must be an array');
      if (Array.isArray(item.specialties)) item.specialties.forEach((value) => bilingual(value, label + '.specialties'));
    }
  });
  list(offers, 'offers', (item, label) => {
    bilingual(item.title, label + '.title'); bilingual(item.description, label + '.description');
    check(serviceIds.has(item.serviceId), label + '.serviceId must reference an existing service');
    check(price(item.priceCents), label + '.priceCents must be a nonnegative integer');
    if (item.originalPriceCents != null) check(price(item.originalPriceCents) && item.originalPriceCents > item.priceCents, label + '.originalPriceCents must exceed the offer price');
    if (item.image != null) asset(item.image, label + '.image');
    if (item.startsOn != null) check(validDate(item.startsOn), label + '.startsOn needs YYYY-MM-DD');
    if (item.endsOn != null) check(validDate(item.endsOn), label + '.endsOn needs YYYY-MM-DD');
    if (item.startsOn && item.endsOn) check(item.startsOn <= item.endsOn, label + ' ends before it starts');
  });
  list(gallery, 'gallery', (item, label) => {
    asset(item.image, label + '.image'); bilingual(item.alt, label + '.alt');
    if (item.caption != null) bilingual(item.caption, label + '.caption');
  }, false);

  check(Array.isArray(hours?.weekly) && hours.weekly.length === 7, 'hours.weekly must have seven days');
  const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  if (Array.isArray(hours?.weekly)) hours.weekly.forEach((intervals, index) => {
    if (!Array.isArray(intervals)) { issues.push('hours.weekly[' + index + '] must be an array'); return; }
    let lastClose = 0;
    for (const interval of intervals) {
      if (!timePattern.test(interval?.opens) || !(timePattern.test(interval?.closes) || interval?.closes === '24:00')) {
        issues.push('hours.weekly[' + index + '] must use HH:MM times'); continue;
      }
      check(minutes(interval.opens) >= lastClose && minutes(interval.opens) < minutes(interval.closes), 'hours.weekly[' + index + '] intervals must be ordered, non-overlapping and within one day');
      lastClose = minutes(interval.closes);
    }
  });
  check(Array.isArray(hours?.closures) && hours.closures.every(validDate) && new Set(hours.closures).size === hours.closures.length, 'hours.closures must contain distinct YYYY-MM-DD dates');
  check(['en', 'ar'].includes(settings?.defaultLanguage), 'settings.defaultLanguage must be en or ar');
  check(['USD', 'LBP'].includes(settings?.defaultCurrency), 'settings.defaultCurrency must be USD or LBP');
  check(Number.isSafeInteger(settings?.exchangeRate) && settings.exchangeRate > 0 && settings.exchangeRate <= 10000000, 'settings.exchangeRate must be a positive integer up to 10,000,000');
  const { intervalMinutes, maxAdvanceDays } = settings?.appointment ?? {};
  check(Number.isInteger(intervalMinutes) && intervalMinutes >= 5 && intervalMinutes <= 120, 'settings.appointment.intervalMinutes must be 5–120');
  check(Number.isInteger(maxAdvanceDays) && maxAdvanceDays >= 0 && maxAdvanceDays <= 365, 'settings.appointment.maxAdvanceDays must be 0–365');
  for (const key of ['barbers', 'offers', 'gallery', 'appointments', 'currency', 'language', 'status', 'phone', 'whatsapp', 'instagram', 'maps']) {
    check(typeof settings?.features?.[key] === 'boolean', 'settings.features.' + key + ' must be a boolean');
  }
  for (const key of ['canvas', 'surface', 'bronze', 'cream', 'white', 'muted', 'line', 'ink']) check(/^#[\da-f]{6}$/i.test(theme?.[key]), 'theme.' + key + ' must be a six-digit hex color');
  for (const key of new Set([...Object.keys(en ?? {}), ...Object.keys(ar ?? {})])) bilingual({ en: en?.[key], ar: ar?.[key] }, 'locales.' + key);
  return issues;
}
