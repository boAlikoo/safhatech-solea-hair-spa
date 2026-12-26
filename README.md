# SOLÉA Hair & Spa

SOLÉA is a bilingual (English/Arabic) website for a women's hair studio and spa, built on Safhatech's Service & Appointment product. It is presented as a studio in Achrafieh, Beirut, with a hair stylist, a color specialist and a spa therapist ("Your beauty. Your moment."). The studio, the team, the address and the prices are fictional. All photography is illustrative stock imagery (see [Photo credits](#photo-credits)).

## Run locally

Use Node.js 22 LTS or newer, then run these commands from this directory.

```sh
npm ci
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Node test suite |
| `npm run lint` | Check the React and JavaScript source |
| `npm run validate` | Check JSON content, references, and asset paths |
| `npm run build` | Validate and build the static site into `dist/` |
| `npm run preview` | Serve the production build locally |

The stack is React with JavaScript, Vite, Tailwind CSS, and Lucide React. No server, database, or environment variables are required.

## Sections

- **Header:** Home, Hair, Spa, About, Gallery and Contact, plus the EN/AR switch and a booking button. Phones get a full-screen menu.
- **Hero:** layered photos and the opening status.
- **About SOLÉA:** the brand introduction.
- **The hair menu:** three numbered categories (Haircuts & Styling, Hair Color, Hair Treatments). On desktop the preview photo follows the hovered service.
- **The Spa Experience:** a horizontal track with previous/next buttons.
- **Signature Experiences:** The Refresh, The Glow and The Full Escape, each bookable.
- **Meet the team:** three profiles, each with a "Book with …" button.
- **Hair Gallery:** opens a full-screen viewer.
- **The SOLÉA Space**, **Why SOLÉA**, **Appointment request** and **FAQ**.
- **Contact & location**, then the **footer**.

On phones, a booking bar appears once the hero button scrolls away and hides while the form is on screen.

## Structure

- `src/App.jsx` composes the single page and manages the language preference and appointment data.
- `src/components/Layout.jsx` holds the logo mark (a sun over a horizon line), header, contact section (with the location card) and footer.
- `src/components/content.js` holds small helpers:
  - numbered locale entries and the short area label
  - the `[accent]` word marker
  - the rules that place services and photos into sections (see below)
- `src/components/Sections.jsx` holds the hair menu, the spa track, the signature experiences, the team and the optional offers section.
- `src/components/Story.jsx` holds the About, Space, Why and FAQ sections.
- `src/components/Appointment.jsx` and `Dialogs.jsx` hold the request form, request preview, gallery and gallery viewer.
- `src/components/motion.js` adds scroll reveals and the Space section's scroll progress. Both are skipped when the visitor prefers reduced motion.
- `src/utils/` holds the schedule, appointment, currency and configuration rules, unchanged from the master product.
- `src/data/` and `src/locales/` hold editable JSON content. See the [Customization Guide](CUSTOMIZATION_GUIDE.md).
- `public/images/` holds 40 local WebP photos.
- `public/fonts/` holds the self-hosted fonts and their licences:
  - Fraunces for headlines
  - Hanken Grotesk for text
  - El Messiri for Arabic headlines
  - Tajawal for Arabic text
- `tests/` and `scripts/` hold tests and local validation.

## Shared data architecture

This demo keeps the master product's data files, field names, validator and `src/utils/` logic. No schema fields were added. Only the design (components and styles) is new. The extra page copy (About, Space, Why, FAQ, booking steps) lives in the existing locale files as numbered keys, so the configuration validator checks it in both languages. The theme keys keep the master names (`bronze` holds the terracotta, for example).

### Where services and photos appear

Every service lives in the master's `services.json`, and every editorial photo lives in `gallery.json`. The start of each `id` decides which section shows it. This is a page convention, not a new field.

| `id` starts with | Service appears in |
| --- | --- |
| `spa-` | The Spa Experience |
| `experience-` | Signature Experiences |
| anything else | The hair menu, grouped by `category` |

| `id` starts with | Photo appears in |
| --- | --- |
| `hero-` | Beside the main hero photo (the first match is used) |
| `intro-` | About SOLÉA (the first match is used) |
| `space-` | The SOLÉA Space |
| anything else | The Hair Gallery and its viewer |

All services, including the signature experiences, are booked through the same master form. The experiences are ordinary services with a longer duration and their own starting price.

### The team and professional choice

The three profiles in `barbers.json` use the master's existing `serviceIds` field to list what each person offers. The shared `eligibleBarbers` and `validateRequest` functions (unchanged) do the rest:

- If one professional offers the chosen service (for example, Balayage is offered by the color specialist only), she is assigned automatically and no choice is shown.
- If several do (for example, Deep Conditioning), the form shows the master's optional "Professional" dropdown with "No preference".
- "Book with Maya / Rana / Lea" preselects that person. If the visitor then picks a service that person does not offer, the choice is cleared and the eligible professionals apply. The shared validation rejects any remaining mismatch.

No custom staff-selection logic was added. The master's field and message key are still called `barber`; the visible label is "Professional" / "الاختصاصية".

### Location and map

There is no embedded map, no coordinates and no map API, just as in the master product. Location data uses the master's fields in `business.json` only:

- `address` is shown on the location card, in the footer and in the hero. The hero and the card show its last two parts ("Achrafieh, Beirut"), so the location is edited in one place.
- `contact.maps` is the studio's verified Google Maps link, validated by the master's rules. When it is set, `settings.features.maps` is on and `demo` is `false`, the card shows a "Get directions" button.

One behavior differs at the component level, as in the other Service & Appointment demos: the phone number is required, so the studio can call back. The shared validation utility is unchanged.

## Prices

Prices are in US dollars and shown as starting prices ("From $35"), because hair services depend on length, thickness and condition. The section note and the request message ("Starting price") say so. Color Consultation is a short, low-priced appointment recommended before major color work.

## Appointment rules

The form lists preferred times using the Beirut timezone, weekly hours, closures and service length. Past times, closed days (Sunday) and dates beyond the 30-day request window are excluded, and the request is checked again before preview. A request always needs manual confirmation by the studio, and every screen and message says so.

- **Demo mode (`business.demo: true`, current):** nothing is sent. The visitor sees the request in a preview and can copy it. Contact links stay hidden and the contact section shows placeholders.
- **Live mode:** after the studio's verified WhatsApp number is configured and `demo` is set to `false`, the preview adds a button that opens a WhatsApp draft. The visitor sends it, and the studio confirms separately.

Only the language preference is saved in browser storage. Names, phone numbers and messages stay in the form until the visitor copies them or opens a WhatsApp draft. The app does not know existing bookings or the team's calendars.

## Honesty notes

- There are no testimonials, ratings, review counts, awards, certificates, years of experience or statistics.
- The team section says the profiles are illustrative.
- The spa section describes relaxation and beauty treatments and says they are not medical care.

## Before going live

The phone, WhatsApp, Instagram and map fields in `src/data/business.json` are intentionally blank. Before launch:

1. Replace them with the studio's verified details, including the Google Maps link.
2. Replace the fictional team, address, prices and photos.
3. Update the "fictional" notes in the locale files.

See the [Customization Guide](CUSTOMIZATION_GUIDE.md).

## Deploy

Import this folder as the root of a standalone Vercel project. Use these settings:

- the Vite preset
- Node.js 22.x or newer
- install command `npm ci`
- build command `npm run build`
- output directory `dist`

Navigation uses anchors on a single page, so no route rewrite is needed. Set an absolute HTTPS `og:image` URL in `index.html` once the domain is known.

## Photo credits

All photos are from [Pexels](https://www.pexels.com/license/) (free to use). They were cropped and converted to WebP.

| File | Pexels photo |
| --- | --- |
| `hero-portrait.webp` | https://www.pexels.com/photo/32055831/ |
| `hero-balayage.webp` | https://www.pexels.com/photo/23384615/ |
| `intro-texture.webp` | https://www.pexels.com/photo/30263445/ |
| `salon-mirrors.webp` | https://www.pexels.com/photo/1654834/ |
| `service-womens-haircut.webp` | https://www.pexels.com/photo/7755226/ |
| `service-wash-blow-dry.webp` | https://www.pexels.com/photo/14615063/ |
| `service-signature-styling.webp` | https://www.pexels.com/photo/3065209/ |
| `service-occasion-hair.webp` | https://www.pexels.com/photo/16976882/ |
| `service-full-color.webp` | https://www.pexels.com/photo/3993312/ |
| `service-highlights.webp` | https://www.pexels.com/photo/8468126/ |
| `service-balayage.webp` | https://www.pexels.com/photo/2799605/ |
| `service-root-touch-up.webp` | https://www.pexels.com/photo/3993323/ |
| `service-color-consultation.webp` | https://www.pexels.com/photo/3992861/ |
| `service-deep-conditioning.webp` | https://www.pexels.com/photo/23349891/ |
| `service-hair-repair.webp` | https://www.pexels.com/photo/7020319/ |
| `service-scalp-care.webp` | https://www.pexels.com/photo/28994388/ |
| `service-nourishing-ritual.webp` | https://www.pexels.com/photo/6628688/ |
| `spa-relaxing-facial.webp` | https://www.pexels.com/photo/37229301/ |
| `spa-deep-cleansing.webp` | https://www.pexels.com/photo/15866050/ |
| `spa-relaxing-massage.webp` | https://www.pexels.com/photo/19641818/ |
| `spa-body-ritual.webp` | https://www.pexels.com/photo/19641816/ |
| `spa-hand-foot-care.webp` | https://www.pexels.com/photo/22668317/ |
| `package-refresh.webp` | https://www.pexels.com/photo/5368632/ |
| `package-glow.webp` | https://www.pexels.com/photo/13899863/ |
| `package-full-escape.webp` | https://www.pexels.com/photo/6628689/ |
| `team-maya.webp` | https://www.pexels.com/photo/3993303/ |
| `team-rana.webp` | https://www.pexels.com/photo/8834023/ |
| `team-lea.webp` | https://www.pexels.com/photo/9666726/ |
| `gallery-balayage.webp` | https://www.pexels.com/photo/6391646/ |
| `gallery-soft-balayage.webp` | https://www.pexels.com/photo/14068159/ |
| `gallery-blonde-waves.webp` | https://www.pexels.com/photo/41062003/ |
| `gallery-color.webp` | https://www.pexels.com/photo/13565226/ |
| `gallery-blowout.webp` | https://www.pexels.com/photo/15868761/ |
| `gallery-layered-cut.webp` | https://www.pexels.com/photo/18367694/ |
| `gallery-half-up.webp` | https://www.pexels.com/photo/20903826/ |
| `gallery-floral-updo.webp` | https://www.pexels.com/photo/8881953/ |
| `space-stations.webp` | https://www.pexels.com/photo/7750115/ |
| `space-wash.webp` | https://www.pexels.com/photo/7755460/ |
| `space-spa-room.webp` | https://www.pexels.com/photo/35884502/ |
| `space-detail.webp` | https://www.pexels.com/photo/3992874/ |

The people in these photos are not SOLÉA staff or clients. For a real studio, replace them with the studio's own photography, with the permission of everyone shown.
