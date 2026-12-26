import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock3 } from 'lucide-react';
import { byCategory } from './content.js';

export function SectionTitle({ eyebrow, title, id, children }) {
  return <div className="section-title" data-reveal>
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <h2 id={id}>{title}</h2>
    {children}
  </div>;
}

// Duration and "From $X" line shared by every service layout.
function ServiceMeta({ service, t, price }) {
  return <p className="service-meta">
    <span><Clock3 size={15} aria-hidden="true" /><bdi>{service.duration} {t.minutes}</bdi></span>
    <span className="service-price">{t.fromPrice} <bdi dir="ltr">{price(service.priceCents)}</bdi></span>
  </p>;
}

function BookButton({ service, lang, t, choose, className = 'book-link' }) {
  return <button type="button" className={className} aria-label={t.bookService + ': ' + service.name[lang]}
    onClick={() => choose({ serviceId: service.id })}>{t.bookService}<ArrowUpRight className="direction" size={16} aria-hidden="true" /></button>;
}

// One hair category: a numbered chapter whose preview photo follows the service
// being hovered or focused (desktop). Phones show a small photo in each row instead.
function HairChapter({ group, number, lang, t, price, choose, booking }) {
  const [active, setActive] = useState(group.items[0].id);
  return <div className="hair-chapter" data-reveal>
    <div className="chapter-aside">
      <p className="chapter-number" aria-hidden="true">{String(number).padStart(2, '0')}</p>
      <h3 className="chapter-title">{group.category?.[lang]}</h3>
      <div className="chapter-preview" aria-hidden="true">
        {group.items.filter((service) => service.image).map((service) =>
          <img key={service.id} src={service.image} alt="" loading="lazy" decoding="async" className={service.id === active ? 'active' : undefined} />)}
      </div>
    </div>
    <ul className="service-list">{group.items.map((service) =>
      <li key={service.id} className={service.id === active ? 'is-active' : undefined}
        onMouseEnter={() => setActive(service.id)} onFocus={() => setActive(service.id)}>
        {service.image && <img className="row-thumb" src={service.image} alt="" loading="lazy" decoding="async" />}
        <div className="row-main">
          <h4>{service.name[lang]}</h4>
          <p>{service.description[lang]}</p>
        </div>
        <div className="row-side">
          <ServiceMeta {...{ service, t, price }} />
          {booking && <BookButton {...{ service, lang, t, choose }} />}
        </div>
      </li>)}</ul>
  </div>;
}

export function HairMenu({ services, lang, t, price, choose, booking }) {
  return <section className="section hair-section" id="hair" aria-labelledby="hair-heading">
    <div className="shell">
      <div className="section-head split">
        <SectionTitle eyebrow={t.hairEyebrow} title={t.hairTitle} id="hair-heading" />
        <p className="section-note" data-reveal>{t.hairNote}</p>
      </div>
      {byCategory(services).map((group, index) =>
        <HairChapter key={group.key} number={index + 1} {...{ group, lang, t, price, choose, booking }} />)}
    </div>
  </section>;
}

// The spa: a dark, horizontally scrolling row of tall treatment cards.
export function Spa({ services, lang, t, price, choose, booking }) {
  const track = useRef(null);
  function move(direction) {
    const element = track.current;
    const card = element?.querySelector('li');
    if (!element || !card) return;
    const rtl = document.documentElement.dir === 'rtl';
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    element.scrollBy({ left: direction * (card.offsetWidth + 20) * (rtl ? -1 : 1), behavior: reduce ? 'auto' : 'smooth' });
  }
  return <section className="section spa-section" id="spa" aria-labelledby="spa-heading">
    <span className="spa-sun" aria-hidden="true" />
    <div className="shell">
      <div className="section-head split">
        <SectionTitle eyebrow={t.spaEyebrow} title={t.spaTitle} id="spa-heading" />
        <div className="spa-head-side" data-reveal>
          <p className="section-note">{t.spaNote}</p>
          {services.length > 1 && <div className="track-controls">
            <button type="button" className="icon-button" aria-label={t.previous} onClick={() => move(-1)}><ArrowLeft className="direction" size={20} /></button>
            <button type="button" className="icon-button" aria-label={t.next} onClick={() => move(1)}><ArrowRight className="direction" size={20} /></button>
          </div>}
        </div>
      </div>
    </div>
    <ul className="spa-track" ref={track} tabIndex={0} aria-label={t.spaTitle}>{services.map((service, index) =>
      <li key={service.id} className="spa-card" data-reveal style={{ '--i': index }}>
        {service.image && <div className="spa-media"><img src={service.image} alt="" loading="lazy" decoding="async" /></div>}
        <div className="spa-body">
          {service.category && <p className="spa-category">{service.category[lang]}</p>}
          <h3>{service.name[lang]}</h3>
          <p>{service.description[lang]}</p>
          <ServiceMeta {...{ service, t, price }} />
          {booking && <BookButton {...{ service, lang, t, choose }} />}
        </div>
      </li>)}</ul>
  </section>;
}

// Signature experiences: combined services, booked like any other service.
export function Experiences({ services, lang, t, price, choose, booking }) {
  return <section className="section experiences-section" id="experiences" aria-labelledby="experiences-heading">
    <div className="shell">
      <div className="section-head split">
        <SectionTitle eyebrow={t.experiencesEyebrow} title={t.experiencesTitle} id="experiences-heading" />
        <p className="section-note" data-reveal>{t.experiencesNote}</p>
      </div>
      <ol className="experience-list">{services.map((service, index) =>
        <li key={service.id} className="experience" data-reveal style={{ '--i': index }}>
          {service.image && <div className="experience-media reveal-image"><img src={service.image} alt="" loading="lazy" decoding="async" /></div>}
          <div className="experience-body">
            <span className="experience-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <h3>{service.name[lang]}</h3>
            <p>{service.description[lang]}</p>
            <ServiceMeta {...{ service, t, price }} />
            {booking && <BookButton {...{ service, lang, t, choose }} className="button secondary" />}
          </div>
        </li>)}</ol>
    </div>
  </section>;
}

// The team uses the master staff list (barbers.json). Each person's serviceIds decide which
// services they appear for in the booking form.
export function Barbers({ barbers, lang, t, choose, booking }) {
  return <section className="section team-section" id="barbers" aria-labelledby="team-heading">
    <div className="shell">
      <div className="section-head split">
        <SectionTitle eyebrow={t.barberEyebrow} title={t.barberTitle} id="team-heading" />
        <p className="section-note" data-reveal>{t.barberNote}</p>
      </div>
      <ul className="team-grid">{barbers.map((barber, index) =>
        <li key={barber.id} className="team-card" data-reveal style={{ '--i': index }}>
          <div className="team-photo reveal-image"><img src={barber.portrait} alt={barber.name[lang]} loading="lazy" decoding="async" /></div>
          <div className="team-body">
            <p className="team-role">{barber.role[lang]}</p>
            <h3>{barber.name[lang]}</h3>
            {barber.years != null && <p className="team-years">{t.experience.replace('{years}', barber.years)}</p>}
            <p>{barber.description[lang]}</p>
            {!!barber.specialties?.length && <ul className="team-specialties">
              {barber.specialties.map((item) => <li key={item.en}>{item[lang]}</li>)}
            </ul>}
            {booking && <button type="button" className="book-link" onClick={() => choose({ barberId: barber.id })}>
              {t.withBarber.replace('{name}', barber.name[lang].split(' ')[0])}<ArrowUpRight className="direction" size={16} aria-hidden="true" /></button>}
          </div>
        </li>)}</ul>
    </div>
  </section>;
}

export function Offers({ offers, lang, t, price, choose, booking }) {
  return <section className="section offer-section" id="offers" aria-label={t.offers}>
    <div className="shell offer-grid" data-count={offers.length}>{offers.map((offer) => <article className="offer-card" key={offer.id} data-reveal>
      {offer.image && <img src={offer.image} alt="" loading="lazy" />}
      <div>
        <p className="eyebrow">{t.offerEyebrow}</p><h2>{offer.title[lang]}</h2>
        <p className="offer-price"><strong><bdi dir="ltr">{price(offer.priceCents)}</bdi></strong>
          {offer.comparisonPriceCents != null && <del><bdi dir="ltr">{price(offer.comparisonPriceCents)}</bdi></del>}
          <span><bdi>{offer.duration} {t.minutes}</bdi></span></p>
        <p>{offer.description[lang]}</p>
        {booking && <button type="button" className="button primary" onClick={() => choose({ offerId: offer.id, serviceId: offer.serviceId })}>{t.claim}</button>}
      </div>
    </article>)}</div>
  </section>;
}
