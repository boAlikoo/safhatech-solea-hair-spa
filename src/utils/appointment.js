import { dateLabel, requestTimes, timeLabel } from './schedule.js';

export const activeOrdered = (items) => items.filter((item) => item.enabled).sort((a, b) => a.order - b.order);

export function activeOffers(offers, services, date) {
  return activeOrdered(offers).filter((offer) => services.some(({ id }) => id === offer.serviceId) &&
    (!offer.startsOn || offer.startsOn <= date) && (!offer.endsOn || offer.endsOn >= date));
}

export function offerComparisonPrice(offer, service) {
  return offer.originalPriceCents === service.priceCents && service.priceCents > offer.priceCents
    ? service.priceCents : null;
}

export function eligibleBarbers(barbers, serviceId) {
  return barbers.filter(({ serviceIds }) => !serviceId || !serviceIds || serviceIds.includes(serviceId));
}

export function priceLabel(cents, currency, locale, rate) {
  const amount = currency === 'LBP' ? Math.round(cents * rate / 100) : cents / 100;
  return new Intl.NumberFormat(locale, {
    style: 'currency', currency, currencyDisplay: currency === 'LBP' ? 'code' : 'narrowSymbol',
    maximumFractionDigits: currency === 'LBP' ? 0 : 2, minimumFractionDigits: 0,
  }).format(amount);
}

export const blankRequest = { serviceId: '', barberId: '', offerId: '', date: '', time: '', name: '', phone: '', notes: '' };

export function validateRequest(form, { services, barbers, offers, hours, clock, policy }) {
  const service = services.find(({ id }) => id === form.serviceId);
  const offer = offers.find(({ id, serviceId }) => id === form.offerId && serviceId === form.serviceId);
  const eligible = eligibleBarbers(barbers, form.serviceId);
  const barber = eligible.length === 1 ? eligible[0] : eligible.find(({ id }) => id === form.barberId);
  const name = form.name.trim(), phone = form.phone.trim(), notes = form.notes.trim();
  const errors = {};
  if (!service) errors.serviceId = 'invalidService';
  if (form.offerId && !offer) errors.offerId = 'invalidOffer';
  if (form.barberId && !eligible.some(({ id }) => id === form.barberId)) errors.barberId = 'invalidBarber';
  const times = requestTimes(hours, clock, form.date, service?.duration, policy);
  if (!times.length) errors.date = 'invalidDate';
  else if (!times.includes(form.time)) errors.time = 'invalidTime';
  if (!name || name.length > 80) errors.name = 'invalidName';
  const phoneLength = phone.replace(/\D/g, '').length;
  if (phone && (phone.length > 32 || !/^\+?[0-9 ().-]+$/.test(phone) || phoneLength < 6 || phoneLength > 15)) errors.phone = 'invalidPhone';
  if (notes.length > 500) errors.notes = 'invalidNotes';
  return { errors, service, offer, barber, name, phone, notes, date: form.date, time: form.time };
}

export function appointmentMessage(request, { business, lang, locale, t, currency, rate }) {
  const { service, offer, barber, name, phone, notes, date, time } = request;
  return [
    t.greeting.replace('{business}', business.name[lang]), '', t.requestIntro, '',
    t.name + ': ' + name,
    phone ? t.phone + ': ' + phone : null,
    t.service + ': ' + service.name[lang],
    offer && t.offer + ': ' + offer.title[lang],
    t.price + ': ' + priceLabel(offer?.priceCents ?? service.priceCents, currency, locale, rate),
    t.duration + ': ' + service.duration + ' ' + t.minutes,
    t.barber + ': ' + (barber?.name[lang] ?? t.noPreference),
    t.date + ': ' + dateLabel(date, locale),
    t.time + ': ' + timeLabel(time, locale) + ' (' + t.businessTime + ')',
    notes ? t.notes + ': ' + notes : null,
    '', t.messageConfirm, t.thanks,
  ].filter((line) => line != null).join('\n');
}

export const validNumber = (phone) => typeof phone === 'string' && /^[1-9]\d{6,14}$/.test(phone);

export function whatsappUrl(business, message) {
  if (business.demo || !validNumber(business.contact.whatsapp)) return null;
  const url = new URL('https://wa.me/' + business.contact.whatsapp);
  if (message) url.searchParams.set('text', message);
  return url.href;
}
