import { useRef } from 'react';
import { Plus } from 'lucide-react';
import { SectionTitle } from './Sections.jsx';
import { accentParts, numbered } from './content.js';
import { useScrollProgress } from './motion.js';

// About SOLÉA: an editorial statement (accent words from [brackets] in the locale files)
// beside a layered pair of photos: the "intro-…" gallery photo and business.storefront.
export function About({ business, intro, lang, t }) {
  const points = numbered(t, (n) => ['aboutPoint' + n]);
  return <section className="section about-section" id="about" aria-labelledby="about-heading">
    <div className="shell about-grid">
      <div className="about-text">
        <p className="eyebrow" data-reveal>{t.introEyebrow}</p>
        <h2 id="about-heading" className="statement" data-reveal>{accentParts(t.introText).map((part, index) =>
          part.accent ? <em key={index}>{part.text}</em> : <span key={index}>{part.text}</span>)}</h2>
        <div className="about-columns" data-reveal>
          <p className="about-lead">{t.aboutLead}</p>
          <p>{t.aboutBody}</p>
        </div>
        {!!points.length && <ul className="about-points" data-reveal>
          {points.map(([point]) => <li key={point}>{point}</li>)}
        </ul>}
      </div>
      {/* The reveal is triggered on the wrapper: a fully clipped photo never counts as "in view". */}
      <div className="about-visual" data-reveal>
        <span className="about-sun" aria-hidden="true" />
        {intro && <figure className="about-photo about-photo-main reveal-image">
          <img src={intro.image} alt={intro.alt[lang]} loading="lazy" decoding="async" /></figure>}
        {business.storefront && <figure className="about-photo about-photo-small reveal-image" style={{ '--i': 3 }}>
          <img src={business.storefront.image} alt={business.storefront.alt[lang]} loading="lazy" decoding="async" /></figure>}
      </div>
    </div>
  </section>;
}

// The SOLÉA Space: an asymmetric collage of the "space-…" gallery photos.
// The photos drift slightly at different speeds while scrolling (none with reduced motion).
export function Space({ items, lang, t }) {
  const ref = useRef(null);
  useScrollProgress(ref);
  return <section className="section space-section" id="space" aria-labelledby="space-heading" ref={ref}>
    <div className="shell space-grid">
      <div className="space-intro">
        <SectionTitle eyebrow={t.spaceEyebrow} title={t.spaceTitle} id="space-heading" />
        <p className="space-text" data-reveal>{t.spaceText}</p>
      </div>
      {items.map((item, index) => <figure key={item.id} className={'space-photo space-photo-' + ((index % 4) + 1)} data-reveal>
        <div className="reveal-image"><img src={item.image} alt={item.alt[lang]} loading="lazy" decoding="async" /></div>
        {item.caption && <figcaption>{item.caption[lang]}</figcaption>}
      </figure>)}
    </div>
  </section>;
}

export function Why({ t }) {
  const reasons = numbered(t, (n) => ['why' + n + 'Title', 'why' + n + 'Text']);
  return <section className="section why-section" id="why" aria-labelledby="why-heading">
    <div className="shell why-grid">
      <SectionTitle eyebrow={t.whyEyebrow} title={t.whyTitle} id="why-heading" />
      <ol className="why-list">{reasons.map(([title, text], index) =>
        <li key={title} data-reveal style={{ '--i': index }}>
          <span className="why-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>)}</ol>
    </div>
  </section>;
}

export function Faq({ t }) {
  return <section className="section faq-section" id="faq" aria-labelledby="faq-heading">
    <div className="shell faq-grid">
      <SectionTitle eyebrow={t.faqEyebrow} title={t.faqTitle} id="faq-heading" />
      <div className="faq-list" data-reveal>
        {numbered(t, (n) => ['faq' + n + 'Q', 'faq' + n + 'A']).map(([question, answer]) =>
          <details key={question}>
            <summary>{question}<Plus size={20} aria-hidden="true" /></summary>
            <p>{answer}</p>
          </details>)}
      </div>
    </div>
  </section>;
}
