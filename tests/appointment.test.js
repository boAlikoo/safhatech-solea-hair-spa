import assert from 'node:assert/strict';
import test from 'node:test';
import { activeOffers, activeOrdered, appointmentMessage, blankRequest, eligibleBarbers, offerComparisonPrice, priceLabel, validateRequest, whatsappUrl } from '../src/utils/appointment.js';
import { businessClock, openingStatus, requestTimes, validDate } from '../src/utils/schedule.js';
import { validateConfig } from '../src/utils/config.js';
import { readConfig, assetExists } from '../scripts/validate.js';

const data = readConfig();
const { business, services, barbers, offers, hours, settings, en, ar } = data;
const clock = { date: '2026-12-15', minute: 10 * 60 + 5 };
const policy = settings.appointment;
const context = { services, barbers, offers, hours, clock, policy };
const valid = { ...blankRequest, serviceId: 'wash-blow-dry', offerId: 'weekday-blow-dry', barberId: 'rana', date: clock.date, time: '10:30', name: '  Jana  ' };

test('formats USD cents and LBP consistently', () => {
  assert.equal(priceLabel(1325, 'USD', 'en-US', 90000), '$13.25');
  assert.match(priceLabel(1325, 'LBP', 'en-US', 90000), /1,192,500/);
  assert.match(priceLabel(1300, 'LBP', 'ar-LB', 90000), /١[٬,]١٧٠[٬,]٠٠٠/);
});

test('uses Beirut local time across midnight and summer time', () => {
  assert.deepEqual(businessClock(new Date('2026-12-13T22:30:00Z'), business.timezone), { date: '2026-12-14', minute: 30 });
  assert.deepEqual(businessClock(new Date('2026-07-13T07:30:00Z'), business.timezone), { date: '2026-07-13', minute: 630 });
  assert.equal(openingStatus(hours, { date: clock.date, minute: 599 }), undefined);
  assert.ok(openingStatus(hours, { date: clock.date, minute: 600 }));
  assert.equal(openingStatus(hours, { date: clock.date, minute: 1140 }), undefined);
});

test('rejects closed, past, invalid and far-out dates', () => {
  assert.equal(validDate('2026-02-30'), false);
  for (const date of ['2026-12-14', '2026-12-20', '2027-01-15', '2026-13-14']) {
    assert.deepEqual(requestTimes(hours, clock, date, 30, policy), []);
  }
});

test('respects remaining time, duration, splits and special closures', () => {
  const times = requestTimes(hours, clock, clock.date, 45, policy);
  assert.equal(times[0], '10:30');
  assert.equal(times.at(-1), '18:00');
  assert.deepEqual(requestTimes(hours, { ...clock, minute: 1115 }, clock.date, 30, policy), []);
  const closure = { ...hours, closures: [clock.date] };
  assert.equal(openingStatus(closure, clock), undefined);
  assert.deepEqual(requestTimes(closure, clock, clock.date, 30, policy), []);
  const split = structuredClone(hours);
  split.weekly[2] = [{ opens: '10:00', closes: '11:00' }, { opens: '16:00', closes: '17:00' }];
  assert.deepEqual(requestTimes(split, clock, clock.date, 45, policy), ['16:00']);
});

test('offers are inclusive in business time and require an active linked service', () => {
  const dated = [{ ...offers[0], startsOn: '2026-12-15', endsOn: '2026-12-16' }];
  assert.equal(activeOffers(dated, services, '2026-12-14').length, 0);
  assert.equal(activeOffers(dated, services, '2026-12-15').length, 1);
  assert.equal(activeOffers(dated, services, '2026-12-16').length, 1);
  assert.equal(activeOffers(dated, services, '2026-12-17').length, 0);
  assert.equal(activeOffers(dated, [], clock.date).length, 0);
  assert.equal(activeOffers([{ ...dated[0], enabled: false }], services, clock.date).length, 0);
});

test('supports zero, one, two, three and five active staff and offers', () => {
  for (const size of [0, 1, 2, 3, 5]) {
    const staff = Array.from({ length: size }, (_, n) => ({ ...barbers[0], id: 'staff-' + n, serviceIds: undefined }));
    const promos = Array.from({ length: size }, (_, n) => ({ ...offers[0], id: 'promo-' + n }));
    assert.equal(eligibleBarbers(activeOrdered(staff), valid.serviceId).length, size);
    assert.equal(activeOffers(promos, services, clock.date).length, size);
  }
});

test('barber eligibility validates choice and automatically selects a sole eligible barber', () => {
  const staff = [{ ...barbers[0], serviceIds: ['balayage'] }, { ...barbers[0], id: 'sami', serviceIds: ['wash-blow-dry'] }];
  assert.deepEqual(eligibleBarbers(staff, valid.serviceId).map(({ id }) => id), ['sami']);
  assert.equal(validateRequest({ ...valid, barberId: '' }, { ...context, barbers: staff }).barber.id, 'sami');
  assert.equal(validateRequest({ ...valid, barberId: 'maya' }, { ...context, barbers: staff }).errors.barberId, 'invalidBarber');
});

test('validates and trims appointment data, rejecting stale time and offer', () => {
  const result = validateRequest({ ...valid, phone: ' +961 (1) 234-567 ', notes: '  Please confirm & advise  ' }, context);
  assert.deepEqual(result.errors, {});
  assert.equal(result.name, 'Jana');
  assert.equal(result.phone, '+961 (1) 234-567');
  assert.equal(result.notes, 'Please confirm & advise');
  assert.deepEqual(validateRequest({ ...valid, time: '10:00', name: ' ', phone: 'ABC' }, { ...context, offers: [] }).errors,
    { offerId: 'invalidOffer', time: 'invalidTime', name: 'invalidName', phone: 'invalidPhone' });
});

test('English and Arabic messages contain offer, currency, barber and encoded notes', () => {
  const request = validateRequest({ ...valid, notes: 'Ask & confirm?' }, context);
  const english = appointmentMessage(request, { business, lang: 'en', locale: 'en-US', t: en, currency: 'USD', rate: 90000 });
  const arabic = appointmentMessage(request, { business, lang: 'ar', locale: 'ar-LB', t: ar, currency: 'LBP', rate: 90000 });
  assert.match(english, /Service: Hair Wash & Blow-Dry/);
  assert.match(english, /Offer: Weekday Blow-Dry/);
  assert.match(english, /Starting price: \$20/);
  assert.match(english, /Professional: Rana Saliba/);
  assert.match(english, /Ask & confirm\?/);
  assert.match(arabic, /الخدمة: غسيل وسشوار/);
  assert.match(arabic, /الاختصاصية: رنا صليبا/);
  assert.match(arabic, /LBP/);
  assert.equal(whatsappUrl(business, english), null);
  const fixture = { ...business, demo: false, contact: { whatsapp: '12025550100' } };
  assert.equal(new URL(whatsappUrl(fixture, arabic)).searchParams.get('text'), arabic);
  assert.match(whatsappUrl(fixture, english), /%26/);
});

test('validates demo data and rejects broken identities, references, prices, dates and paths', () => {
  assert.deepEqual(validateConfig(data, assetExists), []);
  const invalid = structuredClone(data);
  invalid.services.push({ ...invalid.services[0], duration: -1 });
  invalid.offers[0].serviceId = 'missing';
  invalid.offers[0].endsOn = '2026-02-30';
  invalid.barbers[0].portrait = '/images/../public.png';
  invalid.business.demo = false;
  const errors = validateConfig(invalid, assetExists).join('\n');
  for (const match of ['unique lowercase ID', 'duration', 'existing service', 'YYYY-MM-DD', 'local image', 'Live appointment']) {
    assert.ok(errors.includes(match));
  }
});

test('offer comparison only uses the linked service’s current regular price', () => {
  const offer = { priceCents: 1300, originalPriceCents: 1500 };
  assert.equal(offerComparisonPrice(offer, { priceCents: 1500 }), 1500);
  assert.equal(offerComparisonPrice(offer, { priceCents: 1300 }), null);
  assert.equal(offerComparisonPrice(offer, { priceCents: 1600 }), null);
  assert.equal(offerComparisonPrice({ priceCents: 1200 }, { priceCents: 1500 }), null);
});

test('SOLÉA demo data stays fictional, complete and bookable', () => {
  assert.equal(business.id, 'solea');
  assert.equal(business.demo, true);
  assert.ok(Object.values(business.contact).every((value) => value === ''), 'demo contacts stay blank so nothing reaches a real person');
  assert.equal(settings.features.offers, false);
  assert.equal(services.length, 21);
  for (const service of services) {
    assert.ok(service.category && service.image, service.id + ' needs a category and an image');
    assert.ok(service.priceCents >= 1000 && service.priceCents <= 20000, service.id + ' keeps a realistic USD starting price');
    assert.ok(service.duration % 5 === 0 && service.duration <= 180, service.id + ' keeps a realistic duration');
  }
  assert.deepEqual(barbers.map(({ id }) => id), ['maya', 'rana', 'lea']);
  assert.ok(barbers.every((barber) => barber.years == null), 'no invented experience claims');
  assert.deepEqual(hours.weekly[0], [], 'closed on Sundays');
});

test('services and photos are placed by their id prefix, without schema changes', async () => {
  const { byCategory, galleryPlaces, serviceSections } = await import('../src/components/content.js');
  const sections = serviceSections(services);
  assert.equal(sections.hair.length, 13);
  assert.deepEqual(byCategory(sections.hair).map(({ category }) => category.en), ['Haircuts & Styling', 'Hair Color', 'Hair Treatments']);
  assert.deepEqual(byCategory(sections.hair).map(({ items }) => items.length), [4, 5, 4]);
  assert.ok(sections.hair.some(({ id }) => id === 'signature-styling'), 'a hair service named "signature" stays in Hair');
  assert.deepEqual(sections.spa.map(({ id }) => id), ['spa-relaxing-facial', 'spa-deep-cleansing', 'spa-relaxing-massage', 'spa-body-ritual', 'spa-hand-foot-care']);
  assert.deepEqual(sections.experiences.map(({ id }) => id), ['experience-refresh', 'experience-glow', 'experience-full-escape']);
  const places = galleryPlaces(data.gallery);
  assert.equal(places.hero.id, 'hero-balayage');
  assert.equal(places.intro.id, 'intro-texture');
  assert.equal(places.space.length, 4);
  assert.equal(places.portfolio.length, 8);
  assert.equal(galleryPlaces([]).hero, undefined);
});

test('each professional only receives the services they offer', () => {
  const ids = (serviceId) => eligibleBarbers(activeOrdered(barbers), serviceId).map(({ id }) => id).sort();
  assert.deepEqual(ids('balayage'), ['rana']);
  assert.deepEqual(ids('deep-conditioning'), ['maya', 'rana']);
  assert.deepEqual(ids('spa-relaxing-massage'), ['lea']);
  assert.deepEqual(ids('experience-full-escape'), ['lea', 'maya']);
  for (const service of services) {
    assert.ok(ids(service.id).length, service.id + ' has at least one professional');
    const times = requestTimes(hours, clock, clock.date, service.duration, policy);
    assert.ok(times.length, service.id + ' has times on an open day');
    const request = validateRequest({ ...valid, serviceId: service.id, offerId: '', barberId: '', time: times[0] }, context);
    assert.deepEqual(request.errors, {}, service.id);
  }
  // A sole eligible professional is assigned automatically; a wrong choice is rejected.
  assert.equal(validateRequest({ ...valid, serviceId: 'balayage', offerId: '', barberId: '' }, context).barber.id, 'rana');
  assert.equal(validateRequest({ ...valid, serviceId: 'balayage', offerId: '', barberId: 'lea' }, context).errors.barberId, 'invalidBarber');
});

test('images are local and never reused, and both locales share every key', () => {
  const images = [business.hero.image, business.storefront.image, ...services.map(({ image }) => image),
    ...barbers.map(({ portrait }) => portrait), ...data.gallery.map(({ image }) => image)];
  assert.equal(images.length, 40);
  assert.equal(new Set(images).size, images.length);
  assert.ok(images.every(assetExists));
  assert.deepEqual(Object.keys(en).sort(), Object.keys(ar).sort());
  for (const key of ['faq6Q', 'faq6A', 'why5Title', 'why5Text', 'step3Title', 'aboutPoint3', 'fromPrice']) assert.ok(en[key] && ar[key], key);
});

test('a request message never claims the appointment is confirmed', () => {
  const request = validateRequest({ ...valid, offerId: '', phone: '+961 70 000 000' }, context);
  assert.deepEqual(request.errors, {});
  for (const [t, lang, locale] of [[en, 'en', 'en-US'], [ar, 'ar', 'ar-LB']]) {
    const message = appointmentMessage(request, { business, lang, locale, t, currency: 'USD', rate: 90000 });
    assert.ok(message.includes(t.messageConfirm));
    assert.ok(message.includes(t.phone + ': +961 70 000 000'));
  }
  assert.doesNotMatch(en.confirm + en.demo, /\bconfirmed\b(?! appointment)/i);
});

test('location labels come from business.address, not separate copy', async () => {
  const { areaLabel } = await import('../src/components/content.js');
  assert.equal(areaLabel(business, 'en'), 'Achrafieh, Beirut');
  assert.equal(areaLabel(business, 'ar').split('، ').length, 2);
  const live = structuredClone(data);
  live.business.contact.maps = 'https://example.com/fake-map';
  assert.ok(validateConfig(live, assetExists).some((issue) => issue.includes('business.contact.maps')));
});

test('copy is SOLÉA-specific, accents parse, and there are no invented reviews or medical claims', async () => {
  const { accentParts } = await import('../src/components/content.js');
  for (const [lang, t] of [['en', en], ['ar', ar]]) {
    const text = Object.values(t).join(' ');
    assert.doesNotMatch(text, /BLACKLINE|بلاكلاين|SMILECRAFT|barber|حلّاق|dentist|عيادة/i, lang + ' has no leftover copy from other demos');
    assert.equal(accentParts(t.introText).filter(({ accent }) => accent).length, 3, lang + ' intro highlights three ideas');
  }
  assert.deepEqual(accentParts('a [b] c'), [{ text: 'a ', accent: false }, { text: 'b', accent: true }, { text: ' c', accent: false }]);
  const english = Object.values(en).join(' ') + JSON.stringify(services) + JSON.stringify(barbers);
  assert.doesNotMatch(english, /★|\b\d(\.\d)? ?stars?\b|rating|testimonial|certified|award|cure|treats? (acne|hair loss)/i);
  assert.match(en.spaNote, /not medical/);
});
