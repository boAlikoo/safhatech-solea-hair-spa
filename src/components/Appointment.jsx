import { useRef, useState } from 'react';
import { CalendarCheck, Info } from 'lucide-react';
import { SectionTitle } from './Sections.jsx';
import { byCategory, numbered } from './content.js';
import { RequestPreview } from './Dialogs.jsx';
import { activeOffers, appointmentMessage, eligibleBarbers, validateRequest, whatsappUrl } from '../utils/appointment.js';
import { addDays, businessClock, dateLabel, intervalsFor, requestTimes, timeLabel } from '../utils/schedule.js';

export default function Appointment({ form, setForm, business, services, barbers, offers, active, hours, clock, policy, lang, locale, currency, rate, price, t }) {
  const [errors, setErrors] = useState({});
  const [draft, setDraft] = useState(null);
  const formRef = useRef(null);
  const service = services.find(({ id }) => id === form.serviceId);
  const offer = active.find(({ id }) => id === form.offerId);
  const eligible = eligibleBarbers(barbers, form.serviceId);
  const barber = eligible.length === 1 ? eligible[0] : eligible.find(({ id }) => id === form.barberId);
  const dates = Array.from({ length: policy.maxAdvanceDays + 1 }, (_, index) => addDays(clock.date, index))
    .filter((date) => intervalsFor(hours, date).length);
  const date = dates.includes(form.date) ? form.date : '';
  const times = requestTimes(hours, clock, date, service?.duration, policy);
  const time = times.includes(form.time) ? form.time : '';

  function change(event) {
    const { name, value } = event.target;
    setErrors((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
    setForm((current) => {
      const next = { ...current, [name]: value };
      if (name === 'serviceId') {
        next.offerId = '';
        if (!eligibleBarbers(barbers, value).some(({ id }) => id === current.barberId)) next.barberId = '';
      }
      if (name === 'serviceId' || name === 'date') {
        const duration = services.find(({ id }) => id === next.serviceId)?.duration;
        if (!requestTimes(hours, clock, next.date, duration, policy).includes(next.time)) next.time = '';
      }
      return next;
    });
  }

  function submit(event) {
    event.preventDefault();
    const currentClock = businessClock(new Date(), business.timezone);
    const request = validateRequest(form, {
      services, barbers, offers: activeOffers(offers, services, currentClock.date), hours, clock: currentClock, policy,
    });
    // The studio needs a way to call back, so this design makes the shared optional phone field required.
    const found = { ...request.errors };
    if (!request.phone && !found.phone) found.phone = 'invalidPhone';
    // Focus follows the visual field order.
    const order = ['name', 'phone', 'serviceId', 'barberId', 'offerId', 'date', 'time', 'notes'];
    const sorted = Object.fromEntries(order.filter((key) => found[key]).map((key) => [key, found[key]]));
    setErrors(sorted);
    const first = Object.keys(sorted)[0];
    if (first) {
      formRef.current.elements.namedItem(first)?.focus();
      return;
    }
    const message = appointmentMessage(request, { business, lang, locale, t, currency, rate });
    setDraft({ message, url: whatsappUrl(business, message) });
  }

  const field = (name) => ({ id: 'field-' + name, name, onChange: change, 'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? 'error-' + name : undefined });
  const error = (name) => errors[name] && <span className="field-error" id={'error-' + name} role="alert">{t[errors[name]]}</span>;
  const flag = (required) => <span className="field-flag">{required ? t.required : t.optional}</span>;

  return <section id="appointment" className="section appointment-section" aria-labelledby="appointment-title">
    <div className="shell appointment-grid">
      <div className="appointment-intro">
        <div tabIndex={-1} id="appointment-heading"><SectionTitle eyebrow={t.reservation} title={t.request} id="appointment-title" /></div>
        <p className="appointment-lead" data-reveal>{t.requestLead}</p>
        <p className="confirm-note" data-reveal><Info size={18} aria-hidden="true" />{t.confirm}</p>
        <ol className="booking-steps" data-reveal>
          {numbered(t, (n) => ['step' + n + 'Title', 'step' + n + 'Text']).map(([title, text], index) =>
            <li key={title}><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><div><strong>{title}</strong><p>{text}</p></div></li>)}
        </ol>
      </div>
      <form className="appointment-form" ref={formRef} onSubmit={submit} noValidate>
        <div className="form-grid">
          <label htmlFor="field-name"><span className="label-row">{t.name}{flag(true)}</span>
            <input {...field('name')} value={form.name} autoComplete="name" maxLength={80} required />{error('name')}
          </label>
          <label htmlFor="field-phone"><span className="label-row">{t.phone}{flag(true)}</span>
            <input {...field('phone')} type="tel" dir="ltr" inputMode="tel" value={form.phone} autoComplete="tel" maxLength={32} required placeholder="+961 …" />{error('phone')}
          </label>
          <label htmlFor="field-serviceId" className={eligible.length > 1 ? undefined : 'span-form'}><span className="label-row">{t.service}{flag(true)}</span>
            <select {...field('serviceId')} value={form.serviceId} required>
              <option value="">{t.selectService}</option>
              {/* Grouped by service category, in the order of services.json. */}
              {byCategory(services).map(({ key, category, items }) => <optgroup key={key} label={category?.[lang] ?? t.services}>
                {items.map(({ id, name }) => <option key={id} value={id}>{name[lang]}</option>)}
              </optgroup>)}
            </select>{error('serviceId')}
          </label>
          {/* A sole eligible professional is assigned automatically by the shared validateRequest,
              so the picker only appears when several team members offer the chosen service. */}
          {eligible.length > 1 && <label htmlFor="field-barberId"><span className="label-row">{t.barber}{flag(false)}</span>
            <select {...field('barberId')} value={barber?.id ?? ''}><option value="">{t.noPreference}</option>
              {eligible.map(({ id, name }) => <option key={id} value={id}>{name[lang]}</option>)}
            </select>{error('barberId')}
          </label>}
          <label htmlFor="field-date"><span className="label-row">{t.date}{flag(true)}</span>
            <select {...field('date')} value={date} required><option value="">{dates.length ? t.selectDate : t.noDates}</option>
              {dates.map((day) => <option key={day} value={day}>{dateLabel(day, locale)}</option>)}
            </select>{error('date')}
          </label>
          <label htmlFor="field-time"><span className="label-row">{t.time}{flag(true)}</span>
            <select {...field('time')} value={time} required disabled={!times.length}><option value="">{t.selectTime}</option>
              {times.map((slot) => <option key={slot} value={slot}>{timeLabel(slot, locale)}</option>)}
            </select>{date && service && !times.length && <span className="field-hint" role="status">{t.noTimes}</span>}{error('time')}
          </label>
          <label className="span-form" htmlFor="field-notes"><span className="label-row">{t.notes}{flag(false)}</span>
            <textarea {...field('notes')} value={form.notes} rows={3} maxLength={500} placeholder={t.notesHint} />{error('notes')}
          </label>
        </div>
        {form.offerId && <div className="selected-offer"><p>{offer?.title[lang] ?? t.invalidOffer}</p>
          <button name="offerId" type="button" className="button secondary" onClick={() => {
            setErrors({}); setForm((current) => ({ ...current, offerId: '' }));
          }}>{t.clearOffer}</button>
        </div>}
        {service && <div className="summary" aria-live="polite">
          <h3><CalendarCheck size={18} aria-hidden="true" />{t.summary}</h3><dl>
            <div><dt>{t.service}</dt><dd>{service.name[lang]}</dd></div>
            {offer && <div><dt>{t.offer}</dt><dd>{offer.title[lang]}</dd></div>}
            <div><dt>{t.price}</dt><dd><bdi dir="ltr">{price(offer?.priceCents ?? service.priceCents)}</bdi></dd></div>
            <div><dt>{t.duration}</dt><dd><bdi>{service.duration} {t.minutes}</bdi></dd></div>
            <div><dt>{t.barber}</dt><dd>{barber?.name[lang] ?? t.noPreference}</dd></div>
            {date && <div><dt>{t.date}</dt><dd>{dateLabel(date, locale)}</dd></div>}
            {time && <div><dt>{t.time}</dt><dd>{timeLabel(time, locale)} · {t.businessTime}</dd></div>}
          </dl>
        </div>}
        <button type="submit" className="button primary request-button">{t.send}</button>
        <p className="form-foot">{business.demo ? t.demo : t.confirm}</p>
      </form>
    </div>
    {draft && <RequestPreview {...draft} demo={business.demo} t={t} close={() => setDraft(null)} />}
  </section>;
}
