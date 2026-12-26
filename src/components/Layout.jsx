import { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarDays, Clock3, Instagram, MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { timeLabel } from '../utils/schedule.js';
import { whatsappUrl } from '../utils/appointment.js';
import { areaLabel } from './content.js';

// The SOLÉA mark: a terracotta sun rising over an olive horizon line.
export function Mark() {
  return <svg className="mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
    <path className="mark-sun" d="M8 26a12 12 0 0 1 24 0z" />
    <path className="mark-line" d="M3 29.5h34" />
  </svg>;
}

function Wordmark({ business, lang }) {
  return <a href="#home" className="wordmark"><Mark /><span><strong>{business.wordmark[lang]}</strong><small>{business.signature[lang]}</small></span></a>;
}

export function Header({ business, nav, lang, setLang, currency, setCurrency, settings, booking, t }) {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  // Lock page scrolling behind the open mobile menu.
  useEffect(() => {
    document.documentElement.classList.toggle('menu-lock', menu);
    return () => document.documentElement.classList.remove('menu-lock');
  }, [menu]);
  return <header className={'site-header' + (scrolled ? ' scrolled' : '') + (menu ? ' menu-open' : '')} onKeyDown={(event) => {
    if (event.key === 'Escape' && menu) { setMenu(false); document.getElementById('menu-toggle').focus(); }
  }}>
    <div className="shell header-row">
      <Wordmark business={business} lang={lang} />
      <nav id="main-navigation" className={'site-nav' + (menu ? ' expanded' : '')} aria-label={t.menu}>
        {nav.map((id, index) => <a key={id} href={'#' + id} style={{ '--i': index }} onClick={() => setMenu(false)}>{t[id]}</a>)}
        {booking && <a className="button primary nav-book" href="#appointment" onClick={() => setMenu(false)}>
          <CalendarDays size={18} aria-hidden="true" />{t.book}</a>}
      </nav>
      <div className="header-actions">
        {settings.features.language && <button type="button" className="lang-toggle" lang={lang === 'ar' ? 'en' : 'ar'}
          aria-label={t.language + ': ' + (lang === 'ar' ? 'English' : 'العربية')}
          onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'EN' : 'ع'}</button>}
        {settings.features.currency && <select className="currency-select" aria-label={t.currency} value={currency} onChange={(event) => setCurrency(event.target.value)}>
          <option>USD</option><option>LBP</option>
        </select>}
        {booking && <a className="button primary header-book" href="#appointment"><CalendarDays size={17} aria-hidden="true" />{t.book}</a>}
        <button type="button" id="menu-toggle" className="icon-button menu-toggle" aria-label={menu ? t.close : t.menu}
          aria-expanded={menu} aria-controls="main-navigation" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
      </div>
    </div>
    <span className="scroll-progress" aria-hidden="true" />
  </header>;
}

// Same rules as the master product: no links at all while business.demo is true.
function contactLinks(business, features, t) {
  if (business.demo) return [];
  const { phone, maps, instagram } = business.contact;
  return [
    [features.phone && phone && 'tel:+' + phone, t.call, Phone],
    [features.whatsapp && whatsappUrl(business), t.chat, MessageCircle],
    [features.instagram && instagram, t.instagram, Instagram],
    [features.maps && maps, t.maps, MapPin],
  ].filter(([url]) => url);
}

const external = (url) => url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {};

// Groups consecutive days with the same hours, e.g. "Tuesday – Thursday".
function hoursRows(hours, locale, t) {
  const dayName = (day) => new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 7 + day)));
  const days = [];
  for (const index of [1, 2, 3, 4, 5, 6, 0]) {
    const value = hours.weekly[index].map(({ opens, closes }) => timeLabel(opens, locale) + ' – ' + timeLabel(closes, locale)).join(' / ') || t.closedDay;
    const previous = days.at(-1);
    if (previous?.value === value) previous.end = index;
    else days.push({ start: index, end: index, value });
  }
  return days.map(({ start, end, value }) => ({ key: start, label: dayName(start) + (start === end ? '' : ' – ' + dayName(end)), value, closed: value === t.closedDay }));
}

// Location card. All location data comes from the master structure in business.json:
// the name and address, plus the optional verified Google Maps link in contact.maps
// (shown as "Get directions" when settings.features.maps is on and demo mode is off).
// The sun and horizon are decorative only; there is no map, embed or coordinates.
function LocationBoard({ business, directions, lang, t }) {
  return <div className="location-board" data-reveal>
    <span className="board-sun" aria-hidden="true" />
    <p className="board-area">{areaLabel(business, lang)}</p>
    <p className="board-address"><strong>{business.name[lang]}</strong>{business.address[lang]}</p>
    {directions ? <a className="button primary" href={directions} {...external(directions)}><MapPin size={17} aria-hidden="true" />{t.maps}</a>
      : <p className="board-note">{t.mapNote}</p>}
  </div>;
}

export function Contact({ business, hours, settings, lang, locale, open, t }) {
  const all = contactLinks(business, settings.features, t);
  // The directions link lives on the location board; the other actions stay in the list.
  const directions = all.find(([, label]) => label === t.maps)?.[0];
  const links = all.filter(([, label]) => label !== t.maps);
  return <section id="contact" className="section contact-section" aria-labelledby="contact-heading">
    <div className="shell">
      <div className="section-head" data-reveal>
        <p className="eyebrow">{t.visit}</p>
        <h2 id="contact-heading">{t.contactTitle}</h2>
      </div>
      <div className="contact-grid">
        <LocationBoard {...{ business, directions, lang, t }} />
        <div className="contact-details" data-reveal>
          <div className="contact-block">
            <h3><Clock3 size={18} aria-hidden="true" />{t.hours}
              {settings.features.status && <span className={'status-pill' + (open ? ' is-open' : '')}>{open ? t.open : t.closed}</span>}</h3>
            <dl className="hours">{hoursRows(hours, locale, t).map(({ key, label, value, closed }) =>
              <div key={key} className={closed ? 'closed' : undefined}><dt>{label}</dt><dd><bdi>{value}</bdi></dd></div>)}</dl>
          </div>
          <div className="contact-block">
            <h3><Phone size={18} aria-hidden="true" />{t.contact}</h3>
            {links.length ? <div className="contact-actions">{links.map(([url, label, _Icon]) =>
              <a className="button secondary" key={label} href={url} {...external(url)}><_Icon size={16} aria-hidden="true" />{label}</a>)}</div>
              : <dl className="placeholder-list">
                {[t.phone, t.chat, t.instagram].map((label) => <div key={label}><dt>{label}</dt><dd>{t.phonePlaceholder}</dd></div>)}
              </dl>}
            {business.demo && <p className="demo-note">{t.contactHint}</p>}
          </div>
          <a className="button primary contact-book" href="#appointment"><CalendarDays size={17} aria-hidden="true" />{t.book}</a>
        </div>
      </div>
    </div>
  </section>;
}

export function Footer({ business, settings, nav, lang, t }) {
  const links = contactLinks(business, settings.features, t);
  return <footer className="footer">
    <span className="footer-sun" aria-hidden="true" />
    <div className="shell">
      <div className="footer-cta" data-reveal>
        <p>{t.footerTitle}</p>
        <a href="#appointment" className="button primary">{t.book}<ArrowUpRight className="direction" size={20} aria-hidden="true" /></a>
      </div>
      <div className="footer-grid">
        <div className="footer-brand"><Wordmark business={business} lang={lang} /><p>{business.description[lang]}</p></div>
        <nav aria-label={t.menu}><h2>{t.menu}</h2>{nav.map((id) => <a key={id} href={'#' + id}>{t[id]}</a>)}</nav>
        <div><h2>{t.visit}</h2><p>{business.address[lang]}</p>
          {links.filter(([, label]) => label !== t.instagram).map(([url, label]) =>
            <a key={label} href={url} {...external(url)}>{label}<ArrowUpRight size={14} aria-hidden="true" /></a>)}
          {business.demo && <p className="footer-muted">{t.phone}: {t.phonePlaceholder}</p>}
        </div>
        <div><h2>{t.social}</h2>
          {links.filter(([, label]) => label === t.instagram).map(([url, label]) =>
            <a key={label} href={url} {...external(url)}><Instagram size={16} aria-hidden="true" />{label}<ArrowUpRight size={14} aria-hidden="true" /></a>)}
          {business.demo && <p className="footer-muted">{t.instagram}: {t.phonePlaceholder}</p>}
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} {business.name[lang]} · {t.concept}</p>
        <p className="footer-tagline">{t.tagline}</p>
      </div>
    </div>
  </footer>;
}
