const dateFormatters = new Map();

export function businessClock(date, timezone) {
  if (!dateFormatters.has(timezone)) dateFormatters.set(timezone, new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }));
  const parts = Object.fromEntries(dateFormatters.get(timezone).formatToParts(date).map(({ type, value }) => [type, value]));
  return { date: [parts.year, parts.month, parts.day].join('-'), minute: Number(parts.hour) * 60 + Number(parts.minute) };
}

export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function addDays(value, count) {
  const date = new Date(value + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

export function minutes(value) {
  const [hour, minute] = value.split(':').map(Number);
  return hour * 60 + minute;
}

export function timeValue(total) {
  return [Math.floor(total / 60), total % 60].map((value) => String(value).padStart(2, '0')).join(':');
}

export function intervalsFor(hours, date) {
  if (!validDate(date) || hours.closures.includes(date)) return [];
  return hours.weekly[new Date(date + 'T00:00:00Z').getUTCDay()];
}

export function openingStatus(hours, clock) {
  return intervalsFor(hours, clock.date).find(({ opens, closes }) => minutes(opens) <= clock.minute && clock.minute < minutes(closes));
}

export function requestTimes(hours, clock, date, duration, policy) {
  if (!duration || !validDate(date) || date < clock.date || date > addDays(clock.date, policy.maxAdvanceDays)) return [];
  const times = [];
  for (const { opens, closes } of intervalsFor(hours, date)) {
    for (let start = minutes(opens); start + duration <= minutes(closes); start += policy.intervalMinutes) {
      if (date !== clock.date || start > clock.minute) times.push(timeValue(start));
    }
  }
  return times;
}

export function dateLabel(value, locale) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(value + 'T00:00:00Z'));
}

export function timeLabel(value, locale) {
  const time = minutes(value);
  if (time === 1440) return new Intl.NumberFormat(locale, { useGrouping: false }).format(24) + ':00';
  return new Intl.DateTimeFormat(locale, { timeStyle: 'short', timeZone: 'UTC' }).format(new Date(time * 60000));
}
