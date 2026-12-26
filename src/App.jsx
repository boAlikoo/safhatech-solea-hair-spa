import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, CalendarDays } from 'lucide-react';
import { Header, Contact, Footer } from './components/Layout.jsx';
import { areaLabel, galleryPlaces, serviceSections } from './components/content.js';
import { Barbers, Experiences, HairMenu, Offers, Spa } from './components/Sections.jsx';
import { About, Faq, Space, Why } from './components/Story.jsx';
import { Gallery } from './components/Dialogs.jsx';
import Appointment from './components/Appointment.jsx';
import { useReveal } from './components/motion.js';
import business from './data/business.json';
import serviceData from './data/services.json';
import barberData from './data/barbers.json';
import offerData from './data/offers.json';
import gallery from './data/gallery.json';
import hours from './data/hours.json';
import settings from './data/settings.json';
import theme from './data/theme.json';
import en from './locales/en.json';
import ar from './locales/ar.json';
import { activeOffers, activeOrdered, blankRequest, eligibleBarbers, offerComparisonPrice, priceLabel } from './utils/appointment.js';
import { businessClock, openingStatus, requestTimes, timeLabel } from './utils/schedule.js';

const storageKey = 'safhatech:' + business.id + ':preferences';
const { features, appointment: policy, exchangeRate } = settings;
const services = activeOrdered(serviceData);
const barbers = features.barbers ? activeOrdered(barberData) : [];
const offers = features.offers ? offerData : [];
const sections = serviceSections(services);
const places = galleryPlaces(gallery);
const themeStyle = Object.fromEntries(Object.entries(theme).map(([key, value]) => ['--shop-' + key, value]));

function initialPreferences() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? {};
  } catch {
    return {};
  }
}

export default function App() {
  const [preferences, setPreferences] = useState(initialPreferences);
  const [form, setForm] = useState(blankRequest);
  const [now, setNow] = useState(() => new Date());
  const [dockVisible, setDockVisible] = useState(false);
  const heroBooking = useRef(null);
  const lang = features.language && ['en', 'ar'].includes(preferences.lang) ? preferences.lang : settings.defaultLanguage;
  const currency = features.currency && ['USD', 'LBP'].includes(preferences.currency) ? preferences.currency : settings.defaultCurrency;
  const locale = lang === 'ar' ? 'ar-LB' : 'en-US';
  const t = lang === 'ar' ? ar : en;
  const price = (cents) => priceLabel(cents, currency, locale, exchangeRate);
  const clock = businessClock(now, business.timezone);
  const open = openingStatus(hours, clock);
  const active = activeOffers(offers, services, clock.date).map((offer) => {
    const service = services.find(({ id }) => id === offer.serviceId);
    return { ...offer, duration: service.duration, comparisonPriceCents: offerComparisonPrice(offer, service) };
  });
  const booking = features.appointments && services.length > 0;
  const showGallery = features.gallery && places.portfolio.length > 0;
  const showSpace = features.gallery && places.space.length > 0;
  const firstServices = sections.hair.length ? '#hair' : sections.spa.length ? '#spa' : '#about';
  // Header menu: the main destinations. The footer lists every section.
  const nav = ['home', sections.hair.length && 'hair', sections.spa.length && 'spa', 'about', showGallery && 'gallery', 'contact'].filter(Boolean);
  const footerNav = ['home', 'about', sections.hair.length && 'hair', sections.spa.length && 'spa', sections.experiences.length && 'experiences',
    barbers.length && 'barbers', active.length && 'offers', showGallery && 'gallery', showSpace && 'space', 'why', 'faq', 'contact'].filter(Boolean);

  useReveal();

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = business.name[lang] + ' | ' + business.signature[lang];
    try {
      localStorage.setItem(storageKey, JSON.stringify({ lang, currency }));
    } catch {
      // Preferences remain available in this tab when storage is blocked.
    }
  }, [lang, currency]);

  useEffect(() => {
    const refresh = () => setNow(new Date());
    let timer;
    function tick() {
      refresh();
      timer = setTimeout(tick, 60000 - (Date.now() % 60000));
    }
    tick();
    document.addEventListener('visibilitychange', refresh);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', refresh); };
  }, []);

  // The mobile booking dock appears once the hero button scrolls away
  // and hides again while the appointment form itself is on screen.
  // The top margin ignores the strip hidden under the sticky header.
  useEffect(() => {
    const formSection = document.getElementById('appointment');
    if (!booking || !heroBooking.current || !formSection || !('IntersectionObserver' in window)) return undefined;
    const onScreen = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => onScreen.set(entry.target, entry.isIntersecting));
      setDockVisible(!onScreen.get(heroBooking.current) && !onScreen.get(formSection));
    }, { rootMargin: '-110px 0px 0px 0px' });
    observer.observe(heroBooking.current);
    observer.observe(formSection);
    return () => observer.disconnect();
  }, [booking]);

  function choose(selection) {
    setForm((current) => {
      const next = { ...current, ...selection };
      if (selection.serviceId) {
        next.offerId = selection.offerId ?? '';
        if (!eligibleBarbers(barbers, next.serviceId).some(({ id }) => id === next.barberId)) next.barberId = '';
      } else if (selection.barberId && !eligibleBarbers(barbers, next.serviceId).some(({ id }) => id === selection.barberId)) {
        next.serviceId = '';
        next.offerId = '';
      }
      const duration = services.find(({ id }) => id === next.serviceId)?.duration;
      if (!requestTimes(hours, clock, next.date, duration, policy).includes(next.time)) next.time = '';
      return next;
    });
    const target = document.getElementById('appointment-heading');
    requestAnimationFrame(() => { target?.focus({ preventScroll: true }); target?.scrollIntoView(); });
  }

  return <div className="site" style={themeStyle}>
    <a className="skip" href="#content">{t.skip}</a>
    <Header {...{ business, nav, lang, currency, settings, booking, t }}
      setLang={(value) => setPreferences((current) => ({ ...current, lang: value }))}
      setCurrency={(value) => setPreferences((current) => ({ ...current, currency: value }))} />
    <main id="content">
      <section className="hero" id="home" aria-labelledby="hero-heading">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="hero-kicker"><span className="kicker-line" aria-hidden="true" />{business.signature[lang]}</p>
            <h1 id="hero-heading">{business.hero.title.map((line, index) =>
              <span className="hero-line" key={line.en} style={{ '--i': index }}><span>{line[lang]}</span></span>)}</h1>
            <p className="hero-description">{business.hero.description[lang]}</p>
            <div className="hero-actions">
              {booking ? <a ref={heroBooking} href="#appointment" className="button primary"><CalendarDays size={18} aria-hidden="true" />{t.book}</a> :
                <a href="#contact" className="button primary">{t.contact}</a>}
              {!!services.length && <a href={firstServices} className="button ghost">{t.explore}<ArrowRight className="direction" size={17} aria-hidden="true" /></a>}
            </div>
          </div>
          {/* Layered composition: a rising sun disc, the hero photo and the "hero-…" gallery photo. */}
          <div className="hero-visual">
            <span className="hero-sun" aria-hidden="true" />
            <figure className="hero-photo"><img src={business.hero.image} alt={business.hero.alt[lang]} fetchPriority="high" /></figure>
            {places.hero && <figure className="hero-accent"><img src={places.hero.image} alt={places.hero.alt[lang]} /></figure>}
            <p className="hero-place">{areaLabel(business, lang)}</p>
          </div>
        </div>
        <div className="shell hero-meta">
          {features.status && <p className={'status-pill' + (open ? ' is-open' : '')} role="status">
            <span className="status-dot" aria-hidden="true" />
            <span><strong>{open ? t.open : t.closed}</strong>
              {open && <bdi> · {timeLabel(open.opens, locale)} – {timeLabel(open.closes, locale)}</bdi>}</span>
          </p>}
          <a className="hero-scroll" href="#about">{t.scroll}<ArrowDown size={16} aria-hidden="true" /></a>
        </div>
      </section>
      <About {...{ business, intro: places.intro, lang, t }} />
      {!!sections.hair.length && <HairMenu {...{ services: sections.hair, lang, t, price, choose, booking }} />}
      {!!sections.spa.length && <Spa {...{ services: sections.spa, lang, t, price, choose, booking }} />}
      {!!sections.experiences.length && <Experiences {...{ services: sections.experiences, lang, t, price, choose, booking }} />}
      {!!barbers.length && <Barbers {...{ barbers, lang, t, choose, booking }} />}
      {!!active.length && <Offers {...{ offers: active, lang, t, price, choose, booking }} />}
      {showGallery && <Gallery images={places.portfolio} {...{ lang, t }} />}
      {showSpace && <Space items={places.space} {...{ lang, t }} />}
      <Why t={t} />
      {booking && <Appointment {...{ form, setForm, business, services, barbers, offers, active, hours, clock, policy, open, lang, locale, currency, rate: exchangeRate, price, t }} />}
      <Faq t={t} />
      <Contact {...{ business, hours, settings, lang, locale, open, t }} />
    </main>
    <Footer {...{ business, settings, nav: footerNav, lang, t }} />
    {booking && <div className={'booking-dock' + (dockVisible ? ' visible' : '')} aria-hidden={!dockVisible}>
      <a className="button primary" href="#appointment" tabIndex={dockVisible ? undefined : -1}><CalendarDays size={18} aria-hidden="true" />{t.dockLabel}</a>
    </div>}
  </div>;
}
