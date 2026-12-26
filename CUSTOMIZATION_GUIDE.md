# Customize SOLÉA

Routine changes need only JSON and image files. Keep matching entries in English (`en`) and Arabic (`ar`) everywhere. After every change, run `npm run validate`, which reports missing translations, broken references and missing images.

| File | What to edit |
| --- | --- |
| `src/data/business.json` | Studio name, wordmark, signature line, description, address, timezone, hero, studio photo, demo mode and contact details |
| `src/data/services.json` | Hair services, spa treatments and signature experiences: names, descriptions, prices, duration, category, photo and order |
| `src/data/barbers.json` | The team: name, role, biography, portrait, specialties and the services each person offers |
| `src/data/gallery.json` | Hero accent photo, About photo, Hair Gallery and The SOLÉA Space photos, with alt text and captions |
| `src/data/hours.json` | Weekly opening hours and closure dates |
| `src/data/settings.json` | Request window, time steps, default language and feature switches |
| `src/data/theme.json` | Colors |
| `src/locales/en.json` and `ar.json` | All page wording: About, section titles, Space, Why, FAQ, booking steps, form labels, errors and the request message |
| `index.html` and `public/favicon.svg` | Browser title, description, sharing image and tab icon |

> The master product calls staff "barbers" in its file and field names (`barbers.json`, `barberId`). SOLÉA keeps those names so the shared booking logic stays unchanged. On the page they appear as "Team" and "Professional".

## 1. Contact details, WhatsApp and social links (required before launch)

SOLÉA is fictional, so `business.json` has `"demo": true` and blank contact fields. The contact section and footer show "Added at launch" placeholders instead of links. For a real studio:

```json
"demo": false,
"contact": {
  "phone": "9611234567",
  "whatsapp": "96170123456",
  "instagram": "https://www.instagram.com/studio-handle",
  "maps": "https://maps.app.goo.gl/your-link"
}
```

- **Numbers:** phone and WhatsApp numbers use digits only, with the country code and no `+` or spaces. Use numbers the studio has verified.
- **Hiding an action:** leave a field as `""`. The feature switches `phone`, `whatsapp`, `instagram` and `maps` in `settings.json` also hide them.
- **Live requests:** with `demo: false`, appointment requests require a valid WhatsApp number (the validator checks this). The request preview then offers "Continue in WhatsApp".
- **Instagram:** shown in the footer's "Follow" column. The validator accepts only `instagram.com` links.
- **Demo wording:** update it in both locale files:
  - `contactHint`
  - `barberNote` (says the team profiles are illustrative)
  - `demo` (the line under the form and in the preview)
  - `mapNote`

  In live mode, `contactHint` and the `phonePlaceholder` ("Added at launch") are no longer shown.

## 2. Location and Google Maps

- **`address`** (in both languages) is shown on the location card and in the footer. The hero and the card heading show its last two comma-separated parts, so write it as "…, Area, City". For example, "First Floor, Abdel Wahab El Inglizi Street, Achrafieh, Beirut" shows "Achrafieh, Beirut".
- **`contact.maps`** holds the verified Google Maps share link. There are no coordinates to edit and no embedded map. Once the link is set and `demo` is `false`, the location card shows a "Get directions" button. The terracotta circle on the card is decorative.
- **`timezone`** (currently `Asia/Beirut`) controls opening status and request times.

## 3. Name, branding and logo

In `business.json`:

- **`id`:** change it once (for example `"maison-lina"`). It keeps the visitor's language preference separate from other sites.
- **`name`** is used in text and the request message. **`wordmark`** is the logo text in the header and footer. **`signature`** is the small line under the wordmark and above the hero headline.
- **`description`:** the footer text.
- **`hero.description`:** the hero paragraph.
- **`hero.title`:** one bilingual object per headline line. The second line is shown in italic terracotta.

The footer call to action and the closing line are the locale keys `footerTitle` and `tagline`.

The logo has two parts:

- **The mark** (a terracotta half-sun over an olive horizon line) is the `Mark` component at the top of `src/components/Layout.jsx`. Replace its two SVG paths, or swap it for an `<img src="/logo.svg" alt="">` if the studio has its own logo file.
- **The browser tab icon** is `public/favicon.svg`, which draws the same shape. Update the title, description and `og:image` in `index.html` as well.

## 4. Services, spa treatments and signature experiences

All three live in `services.json`, in the master format:

```json
{
  "id": "balayage",
  "name": { "en": "Balayage", "ar": "بالياج" },
  "description": { "en": "Hand-painted color ...", "ar": "..." },
  "priceCents": 15000,
  "duration": 180,
  "category": { "en": "Hair Color", "ar": "صبغ الشعر" },
  "image": "/images/service-balayage.webp",
  "enabled": true,
  "order": 7
}
```

**Where a service appears** depends on the start of its `id`:

| `id` starts with | Section |
| --- | --- |
| `spa-` (e.g. `spa-relaxing-facial`) | The Spa Experience |
| `experience-` (e.g. `experience-glow`) | Signature Experiences |
| anything else | The hair menu |

- **Hair categories:** the hair menu groups services by `category.en`, in the order they appear. To add a fourth category, give services a new category name. It becomes chapter 04 automatically.
- **Spa labels:** in the spa track, `category` is the small label above the name (Face, Body, Hands & Feet).
- **Experiences:** signature experiences are normal bookable services. Describe what is included in the `description` and set the total `duration` and starting price.
- **Renaming an `id`:** keep the prefix. Update the same id in any team member's `serviceIds` and in `offers.json`.

Pricing:

- **`priceCents`** is the starting price in US cents (`3500` = $35). The page shows it as "From $35", and the request message labels it "Starting price". This wording comes from the locale keys `fromPrice` and `price`. Agree prices with the studio.
- **Fixed prices:** if the studio uses fixed prices, do three things. Change `price` to "Price" / "السعر". Update `hairNote`. Remove `{t.fromPrice} ` from `ServiceMeta` near the top of `src/components/Sections.jsx`. Locale values cannot be left empty, because the validator rejects blank translations.
- **`duration`** is the appointment length in minutes. It decides which request times fit before closing.
- **`image`** is the service photo (portrait 4:5, about 800×1000). Every service in this design should have one.
- **`enabled: false`** hides a service without deleting it. **`order`** sets its position.

## 5. The team

Each person in `barbers.json` looks like this:

```json
{
  "id": "rana",
  "name": { "en": "Rana Saliba", "ar": "رنا صليبا" },
  "role": { "en": "Hair Color Specialist", "ar": "اختصاصية صبغ الشعر" },
  "description": { "en": "A short biography...", "ar": "..." },
  "portrait": "/images/team-rana.webp",
  "specialties": [{ "en": "Balayage", "ar": "بالياج" }],
  "serviceIds": ["full-color", "highlights", "balayage", "root-touch-up", "color-consultation", "deep-conditioning", "hair-repair", "wash-blow-dry"],
  "enabled": true,
  "order": 2
}
```

- **`serviceIds`** lists the services this person offers. It uses the master's existing field and logic:
  - If only one enabled person offers a service, she is assigned automatically and the form shows no professional field.
  - If several do, the form shows an optional "Professional" dropdown with "No preference".
  - Leaving `serviceIds` out means the person offers every service.
- **Every service needs someone.** Check that each service id appears in at least one enabled person's list. The tests check this.
- **"Book with {name}"** uses the first word of `name` and preselects that person in the form.
- **`years`** (years of experience) is supported but left out on purpose. Only add real, verified facts, and do not add certificates or titles the person does not hold.
- **Portraits** are 4:5 (900×1125 works well).
- **Section wording** lives in these locale keys:
  - `barbers` (menu label "Team")
  - `barberEyebrow`, `barberTitle` and `barberNote`
  - `withBarber`
  - `barber` (the "Professional" label in the form and message)
- **Arabic gender:** the Arabic text addresses visitors and describes staff in the feminine. Adjust it if the team or audience changes.
- **Hiding the section:** set `settings.features.barbers` to `false`.

## 6. Photos and the gallery

Save photos in `public/images/` with lowercase, hyphenated names and reference them as `/images/name.webp`. Use only photos the studio owns or has permission to use, and update the credits in `README.md`. Write a short, specific `alt` text in both languages for every photo.

`gallery.json` holds all the editorial photos. The start of each `id` decides where it appears:

| `id` starts with | Where | Suggested size |
| --- | --- | --- |
| `hero-` | Small photo overlapping the main hero photo (first match) | 800×1000 portrait |
| `intro-` | Large photo in About SOLÉA (first match) | 900×1125 portrait |
| `space-` | The SOLÉA Space collage, with `caption` under each photo | 1st and 3rd 1500×1000 landscape, others portrait |
| anything else | Hair Gallery and its full-screen viewer, with `caption` | see below |

- **Main hero photo:** `business.hero.image`, 1200×1500 portrait.
- **Smaller About photo:** `business.storefront`, 1000×1250.
- **Hair Gallery layout:** it repeats every eight photos. Tiles 3 and 8 are wide (3:2), so put landscape photos (1500×1000) there and portrait photos (1000×1250) elsewhere. Eight photos fill one full round.
- **Missing photos:** if there is no `hero-` or `intro-` photo, that spot is simply left out. Removing every `space-` photo hides The SOLÉA Space section.

## 7. Opening hours and request window

`hours.weekly` has seven lists starting with **Sunday**. An empty list `[]` means closed (Sunday in this demo). A split day can use two intervals, for example `[{"opens":"10:00","closes":"14:00"},{"opens":"16:00","closes":"20:00"}]`. Add full-day closures such as public holidays to `hours.closures` as `"2027-01-01"`.

The contact section, the hero status and the request times all read these hours. The last FAQ (how to contact SOLÉA) points to the contact section instead of repeating the times, so it stays correct when hours change.

In `settings.json`, `appointment.intervalMinutes` sets the spacing of request times and `appointment.maxAdvanceDays` sets how many days ahead visitors can choose.

## 8. Language content

All section copy lives in `src/locales/en.json` and `src/locales/ar.json`, which must have exactly the same keys. Keep `{business}` and `{name}` placeholders in translated strings.

| Section | Keys |
| --- | --- |
| About | `introEyebrow`, `introText`, `aboutLead`, `aboutBody`, `aboutPoint1`–`aboutPoint3` |
| Hair, Spa, Experiences | `hairEyebrow`/`hairTitle`/`hairNote`, `spaEyebrow`/`spaTitle`/`spaNote`, `experiencesEyebrow`/`experiencesTitle`/`experiencesNote`, `fromPrice`, `bookService` |
| Gallery and Space | `galleryEyebrow`, `galleryTitle`, `galleryNote`, `spaceEyebrow`, `spaceTitle`, `spaceText` |
| Why | `whyEyebrow`, `whyTitle`, `why1Title`/`why1Text` to `why5Title`/`why5Text` |
| Booking steps | `step1Title`/`step1Text` to `step3Title`/`step3Text` |
| FAQ | `faq1Q`/`faq1A` to `faq6Q`/`faq6A` |

- **Accent words:** in `introText`, words in square brackets are shown in italic terracotta, for example `"a contemporary [hair studio] and [quiet spa]"`. The brackets are removed on the page. Use the same idea in Arabic.
- **Numbered lists** (About points, Why, steps, FAQ) are read in order until the first missing number. To add an item, add the next number to **both** files. To remove one, delete the last pair, or renumber so there is no gap.
- **Spa note:** keep `spaNote` clear that the treatments are for relaxation and beauty, not medical care.

## 9. Colors and fonts

`theme.json` keeps the master product's key names:

| Key | SOLÉA use | Value |
| --- | --- | --- |
| `ink` | Espresso: text, the Spa, Space and footer sections, buttons | `#302B28` |
| `bronze` | Terracotta accent: italic words, numbers, the sun shapes | `#B96E50` |
| `surface` | Sand: hair menu, team, booking and contact sections | `#E9D8C8` |
| `canvas` | Warm ivory: page background | `#F7F2EA` |
| `cream` | Warm ivory text on dark sections | `#F7F2EA` |
| `muted` | Muted olive: horizon line, "open" status dot, small details | `#8B9277` |
| `line` | Soft borders on light sections | `#DDCDBD` |
| `white` | Form and request-preview fields | `#FFFFFF` |

Use six-digit hex values. Softer text shades and a darker terracotta for small text are mixed automatically from these colors at the top of `src/styles.css`, so they stay readable when the palette changes.

Fonts are self-hosted in `public/fonts/` and declared at the top of `src/styles.css`:

- Fraunces for headlines, including the italic accents
- Hanken Grotesk for text
- El Messiri for Arabic headlines
- Tajawal for Arabic text

## 10. Features

In `settings.json`, set any of these to `false` to switch it off: `barbers`, `offers`, `gallery`, `appointments`, `currency`, `language`, `status` (open/closed badge), `phone`, `whatsapp`, `instagram`, `maps`.

- **`offers`** is off in this demo. `offers.json` holds one example offer (a weekday blow-dry) that appears if you switch it on.
- **`currency`** is off, so prices show in USD only. Switching it on adds a USD/LBP selector, which uses `exchangeRate`.

## 11. Check before handover

1. Run `npm ci`, `npm run validate`, `npm test`, `npm run lint` and `npm run build`.
2. Run `npm run preview`.
3. Check both languages on a phone and a desktop.
4. Complete a request from:
   - a hair service
   - a spa treatment
   - a signature experience
   - a "Book with …" button
5. Confirm that contact links open the right studio.
