import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clipboard, MessageCircle, X } from 'lucide-react';
import { SectionTitle } from './Sections.jsx';

function Modal({ title, t, close, children, fullscreen = false, onKeyDown }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={ref} aria-label={title} className={fullscreen ? 'dialog gallery-dialog' : 'dialog preview-dialog'}
    onCancel={(event) => { event.preventDefault(); close(); }} onKeyDown={onKeyDown}
    onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
    <div className="dialog-inner">
      <header><h2>{title}</h2><button className="icon-button" type="button" aria-label={t.close} onClick={close}><X /></button></header>
      {children}
    </div>
  </dialog>;
}

export function Gallery({ images, lang, t }) {
  const [index, setIndex] = useState(null);
  const selected = index == null ? null : images[index];
  const step = (direction) => setIndex((current) => (current + direction + images.length) % images.length);
  return <section className="section gallery-section" id="gallery" aria-labelledby="gallery-heading"><div className="shell">
    <div className="section-head split">
      <SectionTitle eyebrow={t.galleryEyebrow} title={t.galleryTitle} id="gallery-heading" />
      <p className="section-note" data-reveal>{t.galleryNote}</p>
    </div>
    <div className="gallery-grid" data-count={images.length}>{images.map((item, position) =>
      <figure key={item.id} className="gallery-item" data-reveal style={{ '--i': position % 3 }}>
        <button type="button" className="gallery-tile" onClick={() => setIndex(position)}>
          <img src={item.image} alt={item.alt[lang]} loading="lazy" decoding="async" />
        </button>
        {item.caption && <figcaption><span aria-hidden="true">{String(position + 1).padStart(2, '0')}</span>{item.caption[lang]}</figcaption>}
      </figure>)}</div>
    {selected && <Modal title={t.gallery} t={t} close={() => setIndex(null)} fullscreen onKeyDown={(event) => {
      if (images.length > 1 && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault();
        step((event.key === 'ArrowRight' ? 1 : -1) * (lang === 'ar' ? -1 : 1));
      }
    }}>
      <img className="gallery-large" src={selected.image} alt={selected.alt[lang]} />
      <div className="gallery-controls">
        {images.length > 1 && <button type="button" className="icon-button" aria-label={t.previous} onClick={() => step(-1)}><ChevronLeft className="direction" /></button>}
        <p aria-live="polite">{selected.caption?.[lang] ?? selected.alt[lang]} · {index + 1} / {images.length}</p>
        {images.length > 1 && <button type="button" className="icon-button" aria-label={t.next} onClick={() => step(1)}><ChevronRight className="direction" /></button>}
      </div>
    </Modal>}
  </div></section>;
}

export function RequestPreview({ message, url, demo, t, close }) {
  const [feedback, setFeedback] = useState('');
  const field = useRef(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setFeedback(t.copied);
    } catch {
      if (!field.current) return;
      field.current.focus();
      field.current.select();
      setFeedback(t.copyManually);
    }
  }
  return <Modal title={t.preview} t={t} close={close}>
    <p className="preview-note">{demo ? t.demo : url ? t.confirm : t.whatsappUnavailable}</p>
    {demo && <p className="preview-confirm">{t.confirm}</p>}
    <label className="preview-field">{t.message}<textarea ref={field} rows={10} readOnly value={message} /></label>
    <div className="preview-actions">
      <button className="button primary" type="button" onClick={copy}><Clipboard size={16} aria-hidden="true" />{t.copy}</button>
      {url && <a className="button secondary" href={url} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" />{t.continueWhatsApp}</a>}
    </div>
    <p role="status">{feedback}</p>
  </Modal>;
}
