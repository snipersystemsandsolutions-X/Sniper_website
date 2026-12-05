import { Layout } from '@/components/Layout';
import { memo, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, FormEvent, KeyboardEvent, ReactNode, RefObject, TouchEvent } from 'react';
import { Link } from 'react-router-dom';
import dottedOverlay from '@/assets/dotted_card.png';
/* Keep the folder name's capitalisation identical in every import below. Windows and macOS ignore case, but Vercel
   (Linux) does not, so "Bentley" in one line and "bentley" in another breaks the production build. */
/* Partnership banner: one finished image (handshake photo with both logos already in it). */
import handshakePhoto from '@/assets/Bentley/bentley_handshake.webp';
/* Photo for the closing call to action (no logos in it). */
import ctaPhoto from '@/assets/Bentley/cta_handshake.webp';
import slideArchitecture from '@/assets/Bentley/bentley_carousel_one.webp';
import slideInfrastructure from '@/assets/Bentley/bentley_carousel_two.webp';
import slideGeospatial from '@/assets/Bentley/bentley_carousel_three.webp';
import slideAssets from '@/assets/Bentley/bentley_carousel_two.webp';
import sectorIndustrial from '@/assets/Bentley/industries.webp';
import sectorWater from '@/assets/Bentley/water_infra.webp';
import sectorEnergy from '@/assets/Bentley/Energy.webp';
import sectorMining from '@/assets/Bentley/mining.webp';
import sectorTransport from '@/assets/Bentley/transportation.webp';
import sectorCities from '@/assets/Bentley/government.webp';
import solutionPipeline from '@/assets/Bentley/solutionPipeline.webp';
import solutionTelecom from '@/assets/Bentley/solutionTelecom.webp';
import solutionGeospatial from '@/assets/Bentley/solutionGeospatial.webp';
/* The runtime import and the type import MUST point at the same file (the filename's case must match exactly). */
import {
  Arrow,
  Breadcrumb,
  PRIVACY_PATH,
  PartnerHero,
  PartnerStyles,
  SITE_CONTAINER,
  SITE_URL,
  SeoHead,
  cx,
  trackEvent,
} from '../../components/PartnerKit';
import type {
  Crumb,
  Faq,
  LinkItem,
  PageMeta,
  ProcessStep,
  TrustPoint,
} from '../../components/PartnerKit';

/**
 * Bentley Systems partner landing page.   Route: /partners/bentley/
 *
 * Built on partnerKit (shared SEO head, breadcrumb, hero, FAQ). This file holds what is unique to Bentley: the content,
 * carousel, partnership, solutions, Sniper figures, sector cards, engagement section and the email-only call to action.
 *
 * PAGE ORDER
 *  Hero (+ carousel) > Sniper x Bentley > Three solutions > Sniper in numbers > Business capabilities >
 *  How the engagement works > FAQ > Call to action
 *
 * BUTTONS: all pill-shaped, all with the same hover (red layer rises, label rolls). See "ROLL BUTTONS".
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * RESPONSIVE SYSTEM (what "dynamic to the viewport" means here)
 *  - Container: 16px side gutter on phones, up to 48px on desktops, content capped near 1600px (wider on 2200px+ screens).
 *  - Type, buttons, section gaps, carousel text and card sizes all use clamp(), so they scale smoothly with the screen
 *    instead of jumping at breakpoints.
 *  - Cards size to their content (min-height, not a fixed height), so larger text, browser zoom or long titles can never
 *    collide with the artwork.
 *  - Scrollbars are never hidden. The phone swipe row keeps a thin visible scrollbar, and the kit reserves the page
 *    scrollbar's space (scrollbar-gutter) so nothing shifts sideways when it appears or disappears.
 *
 * CAROUSEL TEXT
 *  - Best practice: export photos WITHOUT text and let the page draw the headline. It stays sharp, scales per device,
 *    is translatable, and search engines can read it.
 *  - If a photo already has text baked in, set `textInImage: true` on that slide. The page then skips its own headline
 *    (no double text) but still keeps the copy in the page for screen readers and search engines.
 *
 * CAROUSEL
 *  - Auto-advances every AUTOPLAY_MS. It pauses on hover, keyboard focus and when the visitor presses the pause button,
 *    and it never auto-plays for people who ask their device for reduced motion (WCAG 2.2.2).
 *
 * SECTOR CARDS (follow the Figma: 3 columns, 16px gaps, 3:2 cards)
 *  - Idle: warm grey card (#D3CDC3) with a faint dot texture. The art is as wide as the card and sits on the bottom edge.
 *  - Hover / focus / press: a red (#DD372B) layer with your dotted texture wipes up, the art stays on top through
 *    mix-blend-multiply, and the descriptor and arrow appear. White on #DD372B is about 4.5:1.
 *  - Touch screens have no hover, so the descriptor is always visible there and a tap never leaves a card stuck red.
 *  - Art must be black halftone on a WHITE or TRANSPARENT background (multiply needs that).
 *
 * SOLUTIONS (3 cards: Auto pipeline, Telecommunication, Geospatial)
 *  - 1 column on phones, 3 columns from md up. Never 2 columns: with three cards that would orphan the third.
 *
 * MOTION (no extra library: IntersectionObserver + Web Animations API, see "MOTION")
 *  - Content is visible by default. Script only holds back what it is about to reveal, once, and then lets go.
 *  - Reduced-motion users, old browsers and any script error get the plain, fully visible page.
 *
 * BEFORE PUBLISHING
 *  [ ] Title, description, FAQs, process steps and carousel copy are DRAFTS: replace with the SEO person's final copy
 *  [ ] Sector descriptors and carousel claims are approved by Bentley's channel marketing
 *  [ ] Trust figures match the other partner pages and have approvals on file
 *  [ ] OG image exists at META.ogImage
 *  [ ] src/assets/Bentley/cta_handshake.webp exists (replace with a 2x export, about 1420 x 864)
 *  [ ] The catalogue promised in the call to action really exists; send one test enquiry and confirm it arrives
 *  [ ] Layout.tsx renders the single <main> landmark; React >= 18.3 for fetchPriority
 *  [ ] SOLUTIONS, "Why Sniper" and engagement copy are DRAFTS: confirm before publishing
 *  [ ] Page width: tune PAGE_MAX / PAGE_GUTTER once (see "PAGE WIDTH"). Check the Layout header lines up at 1440, 1920 and 2560px
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* =============================================================================
 * CONTENT
 * ========================================================================== */

interface ImageAsset {
  src: string;
  width: number;
  height: number;
}
interface Slide {
  id: string;
  title: string;
  text: string;
  image: ImageAsset;
  /** True when the photo already has its headline baked in. The page then skips its own text overlay. */
  textInImage?: boolean;
}
interface Solution {
  id: string;
  title: string;
  text: string;
  image: ImageAsset;
}
interface TextPart {
  text: string;
  /** Dark, full-strength text. Parts without it are muted. */
  strong?: boolean;
}
interface Flow {
  heading: string;
  text: string;
  leftTitle: string;
  left: string[];
  rightTitle: string;
  right: string[];
}
interface Sector {
  id: string;
  title: string;
  text: string;
  image: ImageAsset;
}

/** Set to the real export size of your art, so the browser can reserve the space before the image loads. */
const SECTOR_ART = { width: 1560, height: 1040 } as const;
const SOLUTION_ART = { width: 1560, height: 1040 } as const;
const SLIDE_ART = { width: 1600, height: 650 } as const;

const META: PageMeta = {
  title: 'Bentley Systems Software in India | Sniper Systems',
  shortTitle: 'Bentley Systems Software in India',
  description:
    'Explore Bentley software for infrastructure engineering, geospatial and asset work. Sniper Systems is an Official Bentley Channel Partner in India.',
  path: '/partners/bentley/',
  keywords: [
    'Bentley Systems India',
    'Bentley software India',
    'Official Bentley Channel Partner India',
    'infrastructure engineering software India',
    'civil engineering software India',
    'geospatial software India',
    'reality modelling software',
    'Bentley software licensing India',
  ],
  ogImage: `${SITE_URL}images/bentley-systems-software.jpg`,
  ogImageAlt: 'Bentley Systems software and engineering solutions in India',
};

const BREADCRUMB: Crumb[] = [
  { label: 'Home', href: '/' },
  { label: 'Partners', href: '/partners/' },
  { label: 'Bentley Systems' },
];

const CONTACT = { email: 'enquiry@sniperindia.com', phone: '+91 89393 01100' } as const;

const HERO = {
  h1: 'Bentley Systems software & engineering solutions in India',
  lead: 'Capture reality, model terrain and manage land records on one connected stack. We help infrastructure, utility and government teams put it to work.',
  primaryCta: { label: 'Enquire now', href: '#enquiry' } satisfies LinkItem,
  secondaryCta: { label: 'Explore Bentley solutions', href: '#solutions' } satisfies LinkItem,
};

/** Partnership section copy. `heading` is a list of pieces: `strong: true` pieces are dark, the rest are muted grey. */
const PARTNERSHIP = {
  heading: [
    { text: 'As an Official Channel Partner for ' },
    { text: 'Bentley, Sniper Systems & Solutions ', strong: true },
    { text: 'helps organisations explore Bentley’s engineering software portfolio for their project and business requirements.' },
  ],
  side: 'Connect with our team to discuss Bentley software options, licensing requirements and product availability for your organisation.',
  cta: { label: 'Talk to our team', href: '#enquiry' } satisfies LinkItem,
  imageAlt: 'Bentley and Sniper Systems & Solutions partnership: a handshake between two business partners',
};

/** All four photos now have their own text, so every slide is flagged `textInImage` (the page draws no headline over them,
 *  but keeps the title and text for screen readers and search engines). */
const SLIDES: Slide[] = [
  {
    id: 'architecture',
    title: 'Architectural solutions provided through Bentley',
    text: 'Capture reality, model terrain and manage land records on one connected stack.',
    image: { src: slideArchitecture, ...SLIDE_ART },
    textInImage: true,
  },
  {
    id: 'infrastructure',
    title: 'Civil and infrastructure engineering through Bentley',
    text: 'Design and deliver roads, rail, bridges and utilities with connected project data.',
    image: { src: slideInfrastructure, ...SLIDE_ART },
    textInImage: true,
  },
  {
    id: 'geospatial',
    title: 'Geospatial and reality modelling through Bentley',
    text: 'Turn survey, drone and scan data into accurate terrain and site models.',
    image: { src: slideGeospatial, ...SLIDE_ART },
    textInImage: true,
  },
  {
    id: 'assets',
    title: 'Asset performance and operations through Bentley',
    text: 'Keep infrastructure data connected from design through operations.',
    image: { src: slideAssets, ...SLIDE_ART },
    textInImage: true,
  },
];

/** Names are sentence case and unique (the old set had "Industrial solutions" twice). */
const SECTORS = {
  heading: 'Bentley Systems capabilities for modern businesses',
  items: [
    {
      id: 'industrial',
      title: 'Industrial solutions',
      text: 'Design, model and operate process plants with connected engineering data.',
      image: { src: sectorIndustrial, ...SECTOR_ART },
    },
    {
      id: 'water',
      title: 'Water infrastructure',
      text: 'Plan, model and maintain water networks, dams and treatment facilities.',
      image: { src: sectorWater, ...SECTOR_ART },
    },
    {
      id: 'energy',
      title: 'Energy and utilities',
      text: 'Engineer grids, generation and renewable assets with connected project data.',
      image: { src: sectorEnergy, ...SECTOR_ART },
    },
    {
      id: 'mining',
      title: 'Mining and geotechnical engineering',
      text: 'Model subsurface conditions for safer, better-planned excavation.',
      image: { src: sectorMining, ...SECTOR_ART },
    },
    {
      id: 'transport',
      title: 'Transportation',
      text: 'Design and manage roads, rail, bridges and transit from concept to upkeep.',
      image: { src: sectorTransport, ...SECTOR_ART },
    },
    {
      id: 'cities',
      title: 'Cities and government',
      text: 'Support planning, public works and land records with digital twins.',
      image: { src: sectorCities, ...SECTOR_ART },
    },
  ] satisfies Sector[],
};

/** DRAFT copy: confirm with Bentley channel marketing. Photos are 3:2. */
const SOLUTIONS: { heading: string; items: Solution[] } = {
  heading: 'Engineering software for infrastructure, design and construction',
  items: [
    {
      id: 'pipeline',
      title: 'Auto pipeline solutions',
      text: 'Design, model and document piping and process plant layouts with connected engineering data.',
      image: { src: solutionPipeline, ...SOLUTION_ART },
    },
    {
      id: 'telecom',
      title: 'Telecommunication solutions',
      text: 'Plan, map and maintain telecom and fibre networks across cities and corridors.',
      image: { src: solutionTelecom, ...SOLUTION_ART },
    },
    {
      id: 'geospatial',
      title: 'Geospatial solutions',
      text: 'Turn survey, drone and scan data into accurate terrain, reality models and site dashboards.',
      image: { src: solutionGeospatial, ...SOLUTION_ART },
    },
  ],
};

/** "Why choose Sniper": this section is about Sniper. The figures are the same ones used on the other partner pages. */
const WHY: {
  heading: string;
  statement: TextPart[];
  stats: TrustPoint[];
  card: { title: string; text: string; cta: LinkItem };
} = {
  heading: 'Why choose Sniper Systems',
  statement: [
    { text: 'Sniper Systems & Solutions ', strong: true },
    { text: 'plans, deploys and supports technology for organisations across India, ' },
    { text: 'with one team to call ', strong: true },
    { text: 'from the first conversation onwards.' },
  ],
  stats: [
    { value: '2600', suffix: '+', label: 'Happy clients in India', text: 'Infrastructure, security and networking customers supported across the country.' },
    { value: '17', suffix: '+', label: 'Years of proven track record', text: 'Planning, deploying and supporting reliable technology for organisations in India.' },
    { value: '99', suffix: '%', label: 'Uptime partner', text: 'Dependable service availability across supported environments.' },
  ],
  card: {
    title: 'Talk to the Sniper team',
    text: 'Share your work email and our team will follow up about your requirements and next steps.',
    cta: { label: 'Get in touch', href: '#enquiry' },
  },
};

/** DRAFT copy: replace with the final workflow. */
const PROCESS: { heading: string; steps: ProcessStep[]; flow: Flow } = {
  heading: 'How the engagement works',
  steps: [
    { title: 'Understand', text: 'Review your engineering workflows and project needs.' },
    { title: 'Match', text: 'Map those needs to suitable Bentley software.' },
    { title: 'License', text: 'Align licensing and commercial terms.' },
    { title: 'Onboard', text: 'Plan deployment and training, where offered.' },
    { title: 'Support', text: 'Plan ongoing support and renewals, where offered.' },
  ],
  flow: {
    heading: 'From requirement to a suitable solution',
    text: 'Many inputs, one clear path. We narrow your project, software and commercial requirements into options you can act on.',
    leftTitle: 'What you bring',
    left: ['Project types', 'Team size', 'Current tools'],
    rightTitle: 'What you get',
    right: ['Shortlisted software', 'Licensing clarity', 'A plan for next steps'],
  },
};

/** DRAFT FAQs: replace with the final copy. The FAQPage JSON-LD is built from this list automatically. */
const FAQS: { heading: string; accents: string[]; items: Faq[] } = {
  heading: 'Bentley software FAQs',
  accents: ['Bentley'],
  items: [
    {
      q: 'What is Bentley Systems software used for?',
      a: 'Bentley Systems provides software for designing, building and operating infrastructure, from roads, rail and bridges to utilities, plants and mines. The right products depend on your discipline and project type.',
    },
    {
      q: 'Is Sniper Systems an authorised Bentley partner?',
      a: 'Yes. Sniper Systems is an Official Bentley Channel Partner in India.',
    },
    {
      q: 'Which industries can use Bentley software?',
      a: 'This page covers industrial plants, water infrastructure, energy and utilities, mining and geotechnical engineering, transportation, and cities and government.',
    },
    {
      q: 'How is Bentley software licensed?',
      a: 'Licensing and subscription terms vary by product, number of users and usage. Confirm the applicable terms for your configuration before purchasing.',
    },
    {
      q: 'How can I request a quotation?',
      a: 'Enter your work email in the form at the end of this page, and our team will follow up.',
    },
  ],
};

const CTA = {
  heading: 'Bentley engineering software with Sniper Systems',
  text: 'Get the yearly catalogue with every Bentley geospatial product, what it does and where it fits.',
  submitLabel: 'Request catalogue',
  imageAlt: 'Two business partners shaking hands in an office',
};

/* =============================================================================
 * PAGE WIDTH: ONE SOURCE OF TRUTH
 * Every section on this page (the ones in this file AND the partnerKit ones: breadcrumb, hero, FAQ) sits in SITE_CONTAINER. PageWidth below sets that container's width ONCE, so left and right edges line up
 * everywhere. Change PAGE_MAX / PAGE_GUTTER here and the whole page follows.
 *  - PAGE_MAX    = widest the CONTENT may get (1600px, the same as the kit's old 1600px). Beyond that the page centres.
 *  - PAGE_GUTTER = side space, fluid: 16px on phones up to 64px on big screens. It is the same --gutter the swipe row uses.
 * No section uses 100vw, so the page never gets a sideways scrollbar and the vertical one is never covered.
 * (The site header lives in Layout.tsx and has its own container: give it the same max-width to line it up as well.)
 * ========================================================================== */

const PAGE_MAX = '100rem';
const PAGE_GUTTER = 'clamp(1rem, 0.5rem + 2.6vw, 4rem)';
const WIDE = SITE_CONTAINER;

/* Turns "!max-w-[120rem]" style Tailwind classes into a safe CSS class selector. */
const escapeClass = (c: string) => c.replace(/[^a-zA-Z0-9_-]/g, '\\$&');
const CONTAINER_SELECTOR = SITE_CONTAINER.split(/\s+/).filter(Boolean).map((c) => '.' + escapeClass(c)).join('');
/* The container's whole box is defined here (not just max-width), so the result does not depend on how the kit built it:
   border-box, full width up to the cap, centred, with the gutter as side padding. */
const PAGE_WIDTH_CSS =
  `.sv-root.sv-root,${CONTAINER_SELECTOR}{--gutter:${PAGE_GUTTER}}` +
  `${CONTAINER_SELECTOR}{box-sizing:border-box !important;width:100% !important;margin-left:auto !important;margin-right:auto !important;` +
  `padding-left:var(--gutter) !important;padding-right:var(--gutter) !important;max-width:calc(${PAGE_MAX} + 2 * var(--gutter)) !important}` +
  /* The kit's FAQ brings its own vertical padding. Removed here, so the gap above and below it matches the page rhythm. */
  `.sv-kit ${CONTAINER_SELECTOR}{padding-top:0 !important;padding-bottom:0 !important}`;

function PageWidth() {
  return <style dangerouslySetInnerHTML={{ __html: PAGE_WIDTH_CSS }} />;
}

/** ONE weight for every heading and title on the page. Set it to match the h1 inside PartnerHero. */
const HEADING_WEIGHT = 'font-semibold';
/* One vertical rhythm for the whole page: 56px on phones up to 128px on big screens. */
const SECTION_PAD = 'py-[clamp(3.5rem,1.75rem_+_5vw,8rem)]';
/* Space between a section heading and its content. */
const BLOCK_GAP = 'mt-[clamp(2rem,1.25rem_+_2.6vw,4.5rem)]';
const H2_WIDE = cx('text-balance text-[clamp(1.75rem,1.1rem_+_1.8vw,3rem)] leading-[1.06] tracking-tighter text-[#141414]', HEADING_WEIGHT);
const GRID_GAP = 'gap-[clamp(0.75rem,0.5rem_+_0.6vw,1.25rem)]';

/* =============================================================================
 * MOTION
 * Mark an element with data-m="..." and it is revealed once, when it scrolls into view.
 *   lines  headline: each line rises out of its own mask (needs <Words />)
 *   label  eyebrow: soft fade, always first
 *   text   paragraph: fade with a very small rise
 *   follow buttons, links, form: fade only, after the text
 *   media  photo or panel: top-to-bottom wipe while the picture settles from 1.04
 *   card   cards: short rise, staggered by whichever arrive together
 *   group  a whole row: its children come in one after another
 *   step   process step: badge, connector line, then copy
 *   stat   figure: number rises out of a mask, then its description
 * data-md="120" adds a delay in ms, which is how each section is sequenced.
 * Only opacity, transform and clip-path move (plus one text colour change), so nothing shifts the layout.
 * ========================================================================== */

const EASE = 'cubic-bezier(.22,.7,.18,1)';
const CLIP_OPEN = 'inset(-0.15em -0.12em -0.22em -0.12em)';

/** Wraps each word so that words sharing a visual line can move together. The text stays real, selectable text. */
function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((w, i) =>
        w.trim() ? (
          <span key={i} data-w="" className="inline-block">
            <span className="inline-block">{w}</span>
          </span>
        ) : (
          w
        ),
      )}
    </>
  );
}

function play(el: Element | null | undefined, frames: Keyframe[], delay: number, duration: number): Animation | undefined {
  // fill "backwards" holds the first frame during the delay, then releases the element so hover styles keep working.
  return el?.animate(frames, { delay, duration, easing: EASE, fill: 'backwards' });
}

const fade = (el: Element | null | undefined, delay: number, y = 0, duration = 700) =>
  play(el, [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'translateY(0)' }], delay, duration);

/** For headings that come from PartnerKit and cannot be split into lines: one masked rise. */
const maskRise = (el: Element | null | undefined, delay: number) =>
  play(
    el,
    [
      { clipPath: 'inset(0 0 100% 0)', transform: 'translateY(0.35em)' },
      { clipPath: 'inset(-10% -2% -15% -2%)', transform: 'translateY(0)' },
    ],
    delay,
    950,
  );

function reveal(el: HTMLElement, kind: string, delay: number) {
  switch (kind) {
    case 'lines': {
      // Measured now, not on load, so web fonts and the current screen width are already settled.
      const words = Array.from(el.querySelectorAll<HTMLElement>('[data-w]'));
      const tops = Array.from(new Set(words.map((w) => w.offsetTop))).sort((a, b) => a - b);
      words.forEach((w) => {
        const at = delay + Math.min(tops.indexOf(w.offsetTop), 5) * 90;
        play(w, [{ clipPath: CLIP_OPEN }, { clipPath: CLIP_OPEN }], at, 950);
        play(w.firstElementChild, [{ transform: 'translateY(115%)' }, { transform: 'translateY(0)' }], at, 950);
      });
      // Highlighted phrases start muted like their neighbours, then come up to full strength.
      el.querySelectorAll<HTMLElement>('[data-em]').forEach((em, i) => {
        play(em, [{ color: em.dataset.em }, { color: getComputedStyle(em).color }], delay + 550 + i * 220, 900);
      });
      break;
    }
    case 'label':
      fade(el, delay, 0, 600);
      break;
    case 'text':
      fade(el, delay, 12, 800);
      break;
    case 'follow':
      fade(el, delay, 0, 600);
      break;
    case 'media': {
      const radius = getComputedStyle(el).borderTopLeftRadius;
      const isImage = el.tagName === 'IMG';
      play(
        el,
        [
          { clipPath: `inset(0 0 100% 0 round ${radius})`, ...(isImage && { transform: 'scale(1.04)' }) },
          { clipPath: `inset(0 0 0% 0 round ${radius})`, ...(isImage && { transform: 'scale(1)' }) },
        ],
        delay,
        1200,
      );
      break;
    }
    case 'card':
      fade(el, delay, 24, 850);
      break;
    case 'group':
      Array.from(el.children).forEach((child, i) => fade(child, delay + i * 70, 20, 800));
      break;
    case 'step': {
      fade(el.querySelector('[data-badge]'), delay, 0, 500);
      fade(el.querySelector('[data-copy]'), delay + 160, 10, 700);
      el.querySelectorAll<HTMLElement>('[data-rule]').forEach((rule) => {
        const axis = rule.dataset.rule === 'y' ? 'scaleY' : 'scaleX';
        play(rule, [{ transform: `${axis}(0)` }, { transform: `${axis}(1)` }], delay + 220, 700);
      });
      break;
    }
    case 'stat': {
      play(
        el.querySelector('[data-figure]'),
        [
          { clipPath: 'inset(0 0 100% 0)', transform: 'translateY(40%)' },
          { clipPath: 'inset(-15% -5% -15% -5%)', transform: 'translateY(0)' },
        ],
        delay,
        1000,
      );
      el.querySelectorAll('[data-detail]').forEach((d, i) => fade(d, delay + 220 + i * 90, 8, 700));
      break;
    }
    case 'hero':
      // PartnerHero lives in the kit, so its parts are found by tag.
      maskRise(el.querySelector('h1'), delay);
      el.querySelectorAll('p').forEach((p) => fade(p, delay + 220, 10, 800));
      el.querySelectorAll('a').forEach((a, i) => fade(a, delay + 380 + i * 70, 0, 600));
      break;
    case 'faq':
      maskRise(el.querySelector('h2'), delay);
      el.querySelectorAll('[data-faq-item]').forEach((d, i) => fade(d, delay + 180 + Math.min(i, 5) * 60, 0, 650));
      break;
  }
}

function useEditorialMotion(root: RefObject<HTMLDivElement | null>) {
  // Layout effect: held elements are set before the first paint of a client-side render, so nothing flashes.
  useLayoutEffect(() => {
    const host = root.current;
    if (!host || typeof IntersectionObserver === 'undefined' || typeof host.animate !== 'function') return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return undefined;

    const held = new Map<Element, Animation>();
    const release = (el: Element) => {
      held.get(el)?.cancel();
      held.delete(el);
      observer.unobserve(el);
    };
    const releaseAll = () => Array.from(held.keys()).forEach(release);

    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        entries
          .filter((en) => en.isIntersecting || en.boundingClientRect.bottom < 0)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
          .forEach((en) => {
            const el = en.target as HTMLElement;
            release(el);
            if (!en.isIntersecting) return; // already scrolled past: just show it
            const kind = el.dataset.m ?? 'text';
            const stagger = kind === 'card' || kind === 'step' || kind === 'stat' ? order++ * 130 : 0;
            try {
              reveal(el, kind, Number(el.dataset.md ?? 0) + stagger);
            } catch {
              /* the element has already been released, so it simply stays visible */
            }
          });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.01 },
    );

    // Holding with opacity keeps every box in place, so positions can still be observed and nothing shifts.
    host.querySelectorAll<HTMLElement>('[data-m]').forEach((el) => {
      const hold = el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: 'both' });
      hold.pause();
      held.set(el, hold);
      observer.observe(el);
    });

    // Never hide something a keyboard user has reached, or anything on a printed page.
    const onFocus = (ev: FocusEvent) =>
      held.forEach((_, el) => {
        if (el.contains(ev.target as Node)) release(el);
      });
    host.addEventListener('focusin', onFocus);
    window.addEventListener('beforeprint', releaseAll);
    reduced.addEventListener?.('change', releaseAll);

    return () => {
      releaseAll();
      observer.disconnect();
      host.removeEventListener('focusin', onFocus);
      window.removeEventListener('beforeprint', releaseAll);
      reduced.removeEventListener?.('change', releaseAll);
    };
  }, [root]);
}

/* =============================================================================
 * ROLL BUTTONS (every button on this page)
 * Same motion as the reference: on hover a red layer with a curved top edge rises from the bottom of the pill while the
 * label rolls up and a copy of it rolls in from below. Leaving reverses it. Pure CSS, no library.
 *  - Pill shape everywhere (fully rounded).
 *  - Hover devices use :hover. Keyboard focus and touch press use :focus-visible / :active, so touch never gets stuck.
 *  - Reduced motion: the colour change stays, the movement is removed.
 *  - The label is real text once (the rolling copy is aria-hidden), so screen readers and search engines read it once.
 * Variants: dark (black pill) | line (red outline, for light backgrounds) | line-dark (for black panels) | glass (round icon button).
 * <RollButton> builds the markup. The partnerKit hero buttons cannot be edited from this file, so upgradeHeroButtons()
 * wraps them in the same markup once, on mount (see "PAGE").
 * ========================================================================== */

const RB_EASE = 'cubic-bezier(.22,.7,.18,1)';
const RB_RED = '#DD372B';

/** Applies one declaration block on hover (hover devices only), keyboard focus and press. */
const rbHot = (inner: string, decl: string) =>
  `@media (hover:hover){.rb:not(:disabled):hover${inner}{${decl}}}` +
  `.rb:not(:disabled):focus-visible${inner}{${decl}}.rb:not(:disabled):active${inner}{${decl}}`;

const ROLL_CSS =
  `.rb{--rb-bg:#141414;--rb-fg:#fff;--rb-line:#141414;--rb-hov:#fff;position:relative;isolation:isolate;overflow:hidden;cursor:pointer;` +
  `border-radius:9999px!important;border:1px solid var(--rb-line)!important;background-color:var(--rb-bg)!important;color:var(--rb-fg)!important;` +
  `text-decoration:none;white-space:nowrap;-webkit-tap-highlight-color:transparent;transition:border-color .5s ${RB_EASE},color .4s ease}` +
  `.rb-dark{--rb-bg:#141414;--rb-fg:#fff;--rb-line:#141414}` +
  `.rb-line{--rb-bg:transparent;--rb-fg:#141414;--rb-line:${RB_RED}}` +
  `.rb-line-dark{--rb-bg:transparent;--rb-fg:#FF5A4D;--rb-line:#FF5A4D}` +
  `.rb-glass{--rb-bg:rgba(255,255,255,.9);--rb-fg:#141414;--rb-line:transparent}` +
  `.rb:disabled{opacity:.7;cursor:not-allowed}` +
  `.rb:focus-visible{outline:2px solid #DC3327;outline-offset:3px}` +
  `.rb-line-dark:focus-visible{outline-color:#fff}` +
  /* The red layer: a wide ellipse parked just below the pill. Moving it up 85% of its own height covers the corners too. */
  `.rb-fill{position:absolute;z-index:0;left:-10%;top:100%;width:120%;height:190%;border-radius:50%;background:${RB_RED};` +
  `transform:translate3d(0,0,0);transition:transform .8s cubic-bezier(.5,0,.12,1);pointer-events:none;will-change:transform}` +
  `.rb-roll{position:relative;z-index:1;display:inline-block;overflow:hidden;line-height:1.3}` +
  `.rb-t,.rb-t2{display:block;transition:transform .55s ${RB_EASE}}` +
  `.rb-t2{position:absolute;left:0;top:0;transform:translateY(120%);transition-delay:.04s}` +
  `.rb-icon{position:relative;z-index:1;transition:transform .5s ${RB_EASE},color .4s ease}` +
  rbHot('', `color:var(--rb-hov)!important;border-color:${RB_RED}!important`) +
  rbHot(' .rb-fill', 'transform:translate3d(0,-85%,0)') +
  rbHot(' .rb-t', 'transform:translateY(-120%)') +
  rbHot(' .rb-t2', 'transform:translateY(0)') +
  rbHot(' .rb-icon', `color:${RB_RED}!important;transform:translateX(2px)`) +
  `@media (prefers-reduced-motion:reduce){.rb,.rb-fill,.rb-t,.rb-t2,.rb-icon{transition-duration:.01ms!important;transition-delay:0s!important}}`;

function RollStyles() {
  return <style dangerouslySetInnerHTML={{ __html: ROLL_CSS }} />;
}

type RollVariant = 'dark' | 'line' | 'line-dark';

interface RollButtonProps {
  label: string;
  variant?: RollVariant;
  /** A white circle with an arrow, on the left or the right of the label. */
  icon?: 'left' | 'right';
  /** With href it renders a link, without it a button. */
  href?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  busy?: boolean;
  onClick?: () => void;
  className?: string;
}

function RollButton({ label, variant = 'dark', icon, href, type = 'button', disabled, busy, onClick, className }: RollButtonProps) {
  const pad = icon === 'right' ? 'py-[5px] pl-5 pr-[5px]' : icon === 'left' ? 'py-[5px] pl-[5px] pr-5' : 'px-5 py-2.5';
  const cls = cx(
    'rb',
    `rb-${variant}`,
    'inline-flex items-center gap-3 text-[clamp(0.875rem,0.8rem_+_0.2vw,1rem)] font-medium',
    pad,
    className,
  );
  const circle = (
    <span aria-hidden="true" className="rb-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#141414]">
      <Arrow />
    </span>
  );
  const body = (
    <>
      <span aria-hidden="true" className="rb-fill" />
      {icon === 'left' && circle}
      <span className="rb-roll">
        <span className="rb-t">{label}</span>
        <span className="rb-t2" aria-hidden="true">
          {label}
        </span>
      </span>
      {icon === 'right' && circle}
    </>
  );
  return href ? (
    <a href={href} onClick={onClick} className={cls}>
      {body}
    </a>
  ) : (
    <button type={type} onClick={onClick} disabled={disabled} aria-busy={busy || undefined} className={cls}>
      {body}
    </button>
  );
}

/** Round icon-only version (carousel arrows, pause). The red layer rises and the icon turns white. */
function RollIconButton({ label, onClick, className, children }: { label: string; onClick: () => void; className?: string; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className={cx('rb rb-glass flex h-9 w-9 shrink-0 items-center justify-center', className)}>
      <span aria-hidden="true" className="rb-fill" />
      <span className="relative z-[1] flex items-center justify-center">{children}</span>
    </button>
  );
}

/**
 * The hero buttons are rendered by PartnerHero (in the kit), so their markup is upgraded here instead: the label is wrapped
 * for the roll, a red layer is added, and any icon gets the arrow nudge. Runs once per link (data-rb) and never throws:
 * on any surprise the link simply stays as the kit made it (it is still a pill, just without the roll).
 * First link = dark pill, the others = red outline.
 */
function upgradeHeroButtons(host: HTMLElement) {
  const hasSvg = (n: Node) => n instanceof Element && (n.tagName.toLowerCase() === 'svg' || n.querySelector('svg') !== null);
  Array.from(host.querySelectorAll<HTMLAnchorElement>('a[href]:not([data-rb])')).forEach((a, i) => {
    try {
      const label = (a.textContent ?? '').replace(/\s+/g, ' ').trim();
      const kids = Array.from(a.childNodes);
      const labelNode = kids.find((n) => (n.textContent ?? '').trim() !== '' && !hasSvg(n));
      if (!label || !labelNode) return;

      const roll = document.createElement('span');
      roll.className = 'rb-roll';
      const t1 = document.createElement('span');
      t1.className = 'rb-t';
      const t2 = document.createElement('span');
      t2.className = 'rb-t2';
      t2.setAttribute('aria-hidden', 'true');
      t2.textContent = label;
      a.insertBefore(roll, labelNode);
      t1.appendChild(labelNode);
      roll.append(t1, t2);

      kids.filter(hasSvg).forEach((n) => (n as Element).classList.add('rb-icon'));
      const fill = document.createElement('span');
      fill.className = 'rb-fill';
      fill.setAttribute('aria-hidden', 'true');
      a.prepend(fill);
      a.classList.add('rb', i === 0 ? 'rb-dark' : 'rb-line');
      a.dataset.rb = '';
    } catch {
      /* leave this link as the kit made it */
    }
  });
}

/* =============================================================================
 * HERO CAROUSEL
 * Accessible: labelled region, one live slide at a time, previous / next / dot buttons, arrow keys, swipe.
 * Autoplay has a pause button and stops on hover, focus and reduced motion (WCAG 2.2.2). Only the first photo is high priority.
 * ========================================================================== */

/** Time each slide stays on screen before the carousel moves on. */
const AUTOPLAY_MS = 5000;

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path d={dir === 'left' ? 'm10 3-5 5 5 5' : 'm6 3 5 5-5 5'} />
    </svg>
  );
}

function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const count = slides.length;
  const [paused, setPaused] = useState(false); // the visitor pressed pause
  const [hold, setHold] = useState(false); // mouse is over the banner, or focus is inside it
  const [reduced, setReduced] = useState(false); // device asks for reduced motion

  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const playing = !paused && !reduced && count > 1;
  // The timer restarts after every slide change (including manual ones), so a click never gets cut short.
  useEffect(() => {
    if (!playing || hold) return;
    const t = window.setTimeout(() => go(index + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [playing, hold, index, go]);

  const onKeyDown = (ev: KeyboardEvent<HTMLElement>) => {
    if (ev.key === 'ArrowRight') go(index + 1);
    else if (ev.key === 'ArrowLeft') go(index - 1);
  };
  const onTouchStart = (ev: TouchEvent<HTMLElement>) => {
    touchStartX.current = ev.touches[0].clientX;
  };
  const onTouchEnd = (ev: TouchEvent<HTMLElement>) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start === null) return;
    const dx = ev.changedTouches[0].clientX - start;
    if (Math.abs(dx) > 48) go(index + (dx < 0 ? 1 : -1));
  };

  return (
    <section aria-roledescription="carousel" aria-label="Bentley solutions highlights">
      <div className={cx(WIDE, 'pt-[clamp(2rem,1.25rem_+_2.4vw,4rem)]')}>
        {/* touch-pan-y: vertical page scrolling keeps working while a horizontal swipe changes the slide.
            max-h: on a short browser window the banner never grows taller than the screen. */}
        <div
          data-m="media"
          data-md="420"
          onKeyDown={onKeyDown}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          onMouseEnter={() => setHold(true)}
          onMouseLeave={() => setHold(false)}
          onFocus={() => setHold(true)}
          onBlur={() => setHold(false)}
          className="relative isolate h-[28rem] max-h-[min(46rem,88vh)] touch-pan-y overflow-hidden rounded-[24px] bg-[#27384A] sm:h-auto sm:aspect-[16/7] lg:aspect-[2.46/1]"
        >
          <div aria-live={playing && !hold ? 'off' : 'polite'}>
            {slides.map((s, i) => {
              const active = i === index;
              // Only the first slide is a real heading, so the page keeps a clean outline for search engines.
              const Title = i === 0 ? 'h2' : 'p';
              return (
                <div
                  key={s.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${count}`}
                  aria-hidden={!active}
                  className={cx(
                    'sv-anim absolute inset-0 transition-opacity duration-[900ms] ease-[cubic-bezier(.22,.7,.18,1)]',
                    active ? 'opacity-100' : 'pointer-events-none opacity-0',
                  )}
                >
                  <img
                    src={s.image.src}
                    width={s.image.width}
                    height={s.image.height}
                    alt=""
                    loading={i === 0 ? 'eager' : 'lazy'}
                    fetchPriority={i === 0 ? 'high' : 'auto'}
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                  />

                  {s.textInImage ? (
                    /* The photo already shows this text: keep it for screen readers and search engines only. */
                    <div className="sr-only">
                      <Title>{s.title}</Title>
                      <p>{s.text}</p>
                    </div>
                  ) : (
                    <>
                      {/* Keeps the white text readable over bright clouds. */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent max-md:from-black/60 max-md:via-black/35"
                      />
                      <div className="relative p-[clamp(1.25rem,0.5rem_+_3vw,4rem)]">
                        <Title className="max-w-[40rem] text-balance text-[clamp(1.5rem,1rem_+_2.2vw,3.25rem)] font-semibold leading-[1.1] tracking-tighter text-white">
                          {s.title}
                        </Title>
                        <p className="mt-3 max-w-[34rem] text-[clamp(0.9375rem,0.85rem_+_0.4vw,1.25rem)] leading-relaxed text-white md:mt-5">
                          {s.text}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 md:bottom-6">
            <RollIconButton label="Previous slide" onClick={() => go(index - 1)}>
              <Chevron dir="left" />
            </RollIconButton>
            <div role="group" aria-label="Choose a slide" className="flex items-center rounded-full bg-white/90 px-2">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === index ? 'true' : undefined}
                  className="flex h-9 w-5 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#DC3327]"
                >
                  <span
                    aria-hidden="true"
                    className={cx(
                      'sv-anim block rounded-full bg-[#141414] transition-all duration-200',
                      i === index ? 'h-2 w-2' : 'h-1.5 w-1.5 opacity-40',
                    )}
                  />
                </button>
              ))}
            </div>
            <RollIconButton label="Next slide" onClick={() => go(index + 1)}>
              <Chevron dir="right" />
            </RollIconButton>
            {/* Pause / play: required for moving content. Hidden when the device already asks for reduced motion. */}
            {!reduced && count > 1 && (
              <RollIconButton
                label={paused ? 'Play slideshow' : 'Pause slideshow'}
                onClick={() => setPaused((v) => !v)}
                className="ml-1"
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                  {paused ? <path d="M4.5 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />}
                </svg>
              </RollIconButton>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =============================================================================
 * PARTNERSHIP SECTION
 * Sits right after the carousel. Left: the statement. Right: a short next-step panel with a button.
 * Below: the finished banner image (logos are part of the image, so there is no overlay and nothing is blurred by code).
 * Desktop and tablet show the image at its natural ratio. On phones it is cropped to 2.4:1 (logos stay fully visible),
 * which makes it taller and easier to see than the natural ratio would.
 * ========================================================================== */

const PartnershipSection = memo(function PartnershipSection() {
  const P = PARTNERSHIP;
  return (
    <section aria-labelledby="partnership-title" id="partnership" className="scroll-mt-24">
      <div className={cx(WIDE, SECTION_PAD)}>
        {/* Type is smaller and looser than before: ~45 characters per line, 1.25 line height, light tracking.
            The muted part is 60% (not 45%) so it passes contrast as large text on the #F5F5F7 background. */}
        <div className="grid items-end gap-[clamp(1.5rem,1rem_+_2vw,3rem)] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-[clamp(3rem,1rem_+_5vw,8rem)]">
          <h2
            data-m="lines"
            id="partnership-title"
            className={cx('max-w-[52rem] text-pretty text-[clamp(1.375rem,1rem_+_1.2vw,2.125rem)] leading-[1.25] tracking-tight', HEADING_WEIGHT)}
          >
            {P.heading.map((part, i) => (
              <span
                key={i}
                data-em={'strong' in part && part.strong ? 'rgba(20,20,20,0.6)' : undefined}
                className={'strong' in part && part.strong ? 'text-[#141414]' : 'text-[#141414]/60'}
              >
                <Words text={part.text} />
              </span>
            ))}
          </h2>

          <div className="flex flex-col items-start gap-6 border-t border-[#141414]/15 pt-6 lg:border-l lg:border-t-0 lg:pb-1 lg:pl-[clamp(1.5rem,1rem_+_2vw,3.5rem)] lg:pt-0">
            <p data-m="text" data-md="220" className="max-w-[30rem] text-[clamp(0.9375rem,0.88rem_+_0.2vw,1.0625rem)] leading-relaxed text-[#141414]/75">{P.side}</p>
            <div data-m="follow" data-md="380">
            <RollButton href={P.cta.href} label={P.cta.label} icon="right" />
            </div>
          </div>
        </div>

        {/* Set width/height to the real pixel size of your exported banner so the page reserves the space (no layout jump). */}
        <img
          data-m="media"
          src={handshakePhoto}
          alt={P.imageAlt}
          width={1592}
          height={464}
          loading="lazy"
          decoding="async"
          className="mt-[clamp(2rem,1.25rem_+_3vw,4.5rem)] block h-auto w-full rounded-[24px] max-sm:aspect-[2.4/1] max-sm:object-cover"
        />
      </div>
    </section>
  );
});

/* =============================================================================
 * SECTOR CARDS
 * ========================================================================== */

/* Full class strings (never built dynamically), so Tailwind keeps them. */
const ON_RED_TEXT = '[@media(hover:hover)]:group-hover:text-white group-focus-visible:text-white group-active:text-white';
const WIPE_IN =
  '[@media(hover:hover)]:group-hover:translate-y-0 group-focus-visible:translate-y-0 group-active:translate-y-0';
const REVEAL_IN =
  '[@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:translate-x-0 [@media(hover:hover)]:group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-active:translate-x-0 group-active:translate-y-0 group-active:opacity-100';
const CARD_PAD = 'clamp(1rem,0.7rem_+_0.9vw,1.75rem)';
/* Faint light dots on the warm grey idle card (the Figma has the same texture). */
const IDLE_DOTS = {
  backgroundImage: 'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1.3px)',
  backgroundSize: '6px 6px',
} as const;

/**
 * Figma card: 3:2, warm grey, title top-left, art as wide as the card and sitting on the bottom edge (it may rise
 * behind the title, like the smoke in the design). The art is absolutely positioned, so it never changes the card size.
 * `min-h` keeps long titles from ever running out of room on narrow phones.
 * `isolate` is also the Safari fix that keeps rounded corners clipping the moving red layer.
 */
const SectorCard = memo(function SectorCard({
  sector,
  onSelect,
}: {
  sector: Sector;
  onSelect: (title: string) => void;
}) {
  return (
    <li className="flex w-[78%] shrink-0 snap-start sm:w-auto">
      <a
        href="#enquiry"
        onClick={() => onSelect(sector.title)}
        className="group relative isolate block aspect-[3/2] min-h-[11.5rem] w-full overflow-hidden rounded-[16px] bg-[#D3CDC3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC3327]"
      >
        {/* Idle dot texture */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={IDLE_DOTS} />

        {/* The red layer (with the dotted texture) wipes up from the bottom. */}
        <span
          aria-hidden="true"
          className={cx(
            'sv-anim pointer-events-none absolute inset-0 -z-10 translate-y-full bg-[#DD372B] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]',
            WIPE_IN,
          )}
        >
          <img src={dottedOverlay} alt="" loading="lazy" decoding="async" className="h-full w-full select-none object-cover" />
        </span>

        {/* Art: full card width, anchored to the bottom. */}
        <img
          src={sector.image.src}
          width={sector.image.width}
          height={sector.image.height}
          alt=""
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute bottom-0 left-0 h-auto w-full select-none mix-blend-multiply"
        />

        {/* Text sits above the art */}
        <span
          className="relative z-10 block pr-10"
          style={{ paddingLeft: CARD_PAD.replace(/_/g, ' '), paddingTop: CARD_PAD.replace(/_/g, ' ') }}
        >
          <span
            className={cx(
              'block text-[clamp(1.0625rem,0.9rem_+_0.6vw,1.5rem)] leading-[1.15] tracking-tight text-[#141414] transition-colors duration-300',
              HEADING_WEIGHT,
              ON_RED_TEXT,
            )}
          >
            <span className="sr-only">Enquire about </span>
            {sector.title}
          </span>
          <span
            className={cx(
              'sv-anim mt-1.5 block max-w-[85%] text-[clamp(0.8125rem,0.76rem_+_0.15vw,0.9375rem)] leading-snug text-[#141414]/75 transition-all duration-300',
              /* hover devices: hidden until the red state; touch devices: always visible in dark text */
              '[@media(hover:hover)]:translate-y-1.5 [@media(hover:hover)]:text-white [@media(hover:hover)]:opacity-0',
              ON_RED_TEXT,
              REVEAL_IN,
            )}
          >
            {sector.text}
          </span>
        </span>

        <span
          aria-hidden="true"
          className={cx(
            'sv-anim absolute bottom-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#141414] text-white transition-all duration-300',
            '[@media(hover:hover)]:-translate-x-1.5 [@media(hover:hover)]:bg-white [@media(hover:hover)]:text-[#DD372B] [@media(hover:hover)]:opacity-0',
            REVEAL_IN,
          )}
        >
          <Arrow />
        </span>
      </a>
    </li>
  );
});

const SectorSection = memo(function SectorSection({
  heading,
  items,
  onSelect,
}: {
  heading: string;
  items: Sector[];
  onSelect: (title: string) => void;
}) {
  return (
    <section id="sectors" aria-labelledby="sectors-title" className="scroll-mt-24">
      <div className={cx(WIDE, SECTION_PAD)}>
        <h2 data-m="lines" id="sectors-title" className={cx(H2_WIDE, 'max-w-[60rem]')}>
          <Words text={heading} />
        </h2>
        {/* Phones: a swipe row that bleeds to the screen edge (using the shared --gutter) with the next card peeking in,
            and a thin VISIBLE scrollbar (never hidden). sm and up: a 2, then 3 column grid. */}
        <ul
          data-m="group"
          data-md="200"
          className={cx(
            BLOCK_GAP,
            '-mx-[var(--gutter)] flex snap-x snap-mandatory scroll-pl-[var(--gutter)] gap-3 overflow-x-auto px-[var(--gutter)] py-1 pb-3 [scrollbar-color:rgba(20,20,20,0.35)_transparent] [scrollbar-width:thin]',
            'sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:py-0 sm:pb-0 lg:grid-cols-3',
            GRID_GAP,
          )}
        >
          {items.map((s) => (
            <SectorCard key={s.id} sector={s} onSelect={onSelect} />
          ))}
        </ul>
      </div>
    </section>
  );
});

/* =============================================================================
 * SOLUTIONS (Figma: "Engineering software for infrastructure, design and construction")
 * 3 cards: 1 column on phones, 3 columns from md up (never 2, which would orphan the third card).
 * The whole card is one link (stretched on the text link, so screen readers hear a single control), the photo zooms
 * gently on hover, and reduced-motion users get no zoom. The link row is pinned to the bottom of every card so the
 * three links line up even when the descriptions wrap to different lengths.
 * ========================================================================== */

const SolutionCard = memo(function SolutionCard({ item, onSelect }: { item: Solution; onSelect: (title: string) => void }) {
  return (
    <li data-m="card" data-md="120" className="group relative flex flex-col rounded-[16px] focus-within:outline focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-[#DC3327]">
      <div className="aspect-[3/2] overflow-hidden rounded-[16px] bg-[#E4E4E8]">
        <img
          src={item.image.src}
          width={item.image.width}
          height={item.image.height}
          alt=""
          loading="lazy"
          decoding="async"
          className="sv-anim h-full w-full object-cover transition-transform duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.04] motion-reduce:transform-none"
        />
      </div>
      <h3 className={cx('mt-5 text-[clamp(1.125rem,0.95rem_+_0.5vw,1.5rem)] leading-tight tracking-tight text-[#141414]', HEADING_WEIGHT)}>
        {item.title}
      </h3>
      <p className="mt-2 max-w-[28rem] text-pretty text-[clamp(0.875rem,0.82rem_+_0.2vw,1rem)] leading-snug text-[#141414]/65">
        {item.text}
      </p>
      <a
        href="#enquiry"
        onClick={() => onSelect(item.title)}
        className="mt-auto inline-flex w-fit items-center gap-2 pt-5 text-[clamp(0.75rem,0.72rem_+_0.15vw,0.875rem)] font-medium uppercase tracking-wide text-[#141414] focus-visible:outline-none after:absolute after:inset-0 after:content-['']"
      >
        <span className="underline decoration-[#141414]/40 underline-offset-4 transition-colors duration-300 group-hover:decoration-[#DD372B]">
          Explore {item.title.toLowerCase()}
        </span>
        <span aria-hidden="true" className="sv-anim transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transform-none">
          <Chevron dir="right" />
        </span>
      </a>
    </li>
  );
});

const SolutionsSection = memo(function SolutionsSection({
  heading,
  items,
  onSelect,
}: {
  heading: string;
  items: Solution[];
  onSelect: (title: string) => void;
}) {
  return (
    <section id="solutions" aria-labelledby="solutions-title" className="scroll-mt-24">
      <div className={cx(WIDE, SECTION_PAD, 'pt-0 sm:pt-0')}>
        <h2 data-m="lines" id="solutions-title" className={cx(H2_WIDE, 'max-w-[52rem]')}>
          <Words text={heading} />
        </h2>
        {/* 1 column on phones, 3 from md up. Never 2 columns: with three cards that leaves one orphaned. */}
        <ul className={cx(BLOCK_GAP, 'grid grid-cols-1 gap-y-[clamp(2.5rem,2rem_+_1.5vw,3.5rem)] md:grid-cols-3', GRID_GAP)}>
          {items.map((it) => (
            <SolutionCard key={it.id} item={it} onSelect={onSelect} />
          ))}
        </ul>
      </div>
    </section>
  );
});

/* =============================================================================
 * WHY CHOOSE SNIPER (Figma: dark statement + staggered figures + catalogue card)
 *  - Figures step down from left to right on desktop (--step). Below desktop they sit in a plain row / stack.
 *  - The dotted dome in the card is pure CSS (no image to load). Masks carry the -webkit- prefix for Safari.
 *  - Red on black: #DD372B is about 4.6:1 for big text, and the small red button text uses the lighter #FF5A4D (about 5.9:1).
 * ========================================================================== */

const STAGGER = ['', 'lg:mt-[var(--step)]', 'lg:mt-[calc(var(--step)*2)]'] as const;

const DOME_DOTS: CSSProperties = {
  backgroundImage: 'radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1.5px)',
  backgroundSize: '9px 9px',
  WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, rgba(0,0,0,0.15) 75%, transparent 100%)',
  maskImage: 'linear-gradient(to bottom, #000 0%, rgba(0,0,0,0.15) 75%, transparent 100%)',
};
const DOME_GLOW: CSSProperties = {
  backgroundImage: 'radial-gradient(70% 90% at 50% 100%, rgba(255,255,255,0.22), transparent 70%)',
};
const STAT_STEP = { '--step': 'clamp(2.5rem,0.5rem_+_5vw,7.5rem)'.replace(/_/g, ' ') } as CSSProperties;

const WhySection = memo(function WhySection() {
  const { heading, statement, stats, card } = WHY;
  return (
    <section id="why-sniper" aria-labelledby="why-title" className="scroll-mt-24 bg-[#0B0B0C] text-white">
      <div className={cx(WIDE, SECTION_PAD)}>
        <h2 data-m="label" id="why-title" className={cx('inline-flex items-center gap-2.5 text-[clamp(0.8125rem,0.75rem_+_0.2vw,1rem)] text-white/80', HEADING_WEIGHT)}>
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#DD372B]" />
          {heading}
        </h2>
        <p data-m="lines" data-md="180" className={cx('mt-6 max-w-[96rem] text-balance text-[clamp(1.375rem,0.9rem_+_1.6vw,2.75rem)] leading-[1.15] tracking-tighter', HEADING_WEIGHT)}>
          {statement.map((part, i) => (
            <span key={i} data-em={part.strong ? 'rgba(255,255,255,0.55)' : undefined} className={part.strong ? 'text-white' : 'text-white/55'}>
              <Words text={part.text} />
            </span>
          ))}
        </p>

        <div className="mt-[clamp(3rem,2rem_+_3.5vw,6rem)] grid gap-12 lg:grid-cols-[minmax(0,1fr)_clamp(17rem,21vw,24rem)] lg:gap-[clamp(2rem,1rem_+_3vw,5rem)]">
          <ul style={STAT_STEP} className="grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-8 lg:items-start lg:gap-[clamp(1.5rem,0.5rem_+_3vw,4.5rem)]">
            {stats.map((st, i) => (
              <li key={st.label} data-m="stat" className={cx('min-w-0', STAGGER[i])}>
                <p data-figure="" className={cx('flex items-baseline gap-[0.12em] text-[clamp(2.75rem,1.6rem_+_2.4vw,4rem)] leading-none tracking-tighter', HEADING_WEIGHT)}>
                  <span>{st.value}</span>
                  <span className="text-[0.62em] text-[#DD372B]">{st.suffix}</span>
                </p>
                <p data-detail="" className="mt-[clamp(0.75rem,0.6rem_+_0.6vw,1.25rem)] text-[clamp(1rem,0.9rem_+_0.3vw,1.25rem)] font-semibold leading-snug">{st.label}</p>
                <p data-detail="" className="mt-2 max-w-[22rem] text-[clamp(0.875rem,0.82rem_+_0.15vw,1rem)] leading-snug text-white/60">{st.text}</p>
              </li>
            ))}
          </ul>

          <div data-m="media" data-md="320" className="relative isolate flex w-full max-w-[34rem] min-h-[clamp(20rem,15rem_+_10vw,30rem)] flex-col overflow-hidden rounded-[10px] lg:max-w-none bg-[#161616] p-[clamp(1.25rem,1rem_+_1vw,2rem)] ring-1 ring-inset ring-white/10">
            <div className="flex items-start justify-between gap-4">
              <h3 className={cx('max-w-[16rem] text-[clamp(1.0625rem,1rem_+_0.25vw,1.25rem)] leading-tight tracking-tight', HEADING_WEIGHT)}>{card.title}</h3>
              <svg viewBox="0 0 40 58" className="h-9 w-auto shrink-0" fill="#DD372B" aria-hidden="true">
                <rect x="0" y="0" width="20" height="20" />
                <rect x="20" y="19" width="20" height="20" />
                <rect x="0" y="38" width="20" height="20" />
              </svg>
            </div>
            <p className="mt-4 max-w-[22rem] text-[clamp(0.8125rem,0.78rem_+_0.15vw,0.9375rem)] leading-snug text-white/70">{card.text}</p>
            <RollButton
              href={card.cta.href}
              label={card.cta.label}
              variant="line-dark"
              className="z-10 mt-6 w-fit !px-4 !py-2 !text-[0.75rem] uppercase tracking-wide"
            />

            {/* Dotted dome (decorative) */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[46%] overflow-hidden">
              <div className="absolute inset-0" style={DOME_GLOW} />
              <div className="absolute inset-x-[-25%] top-[22%] h-[300%] rounded-[50%]" style={DOME_DOTS} />
              <div className="absolute inset-x-[-25%] top-[22%] h-[300%] rounded-[50%] border-t-2 border-white/70 shadow-[0_-10px_36px_rgba(255,255,255,0.35)]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

/* =============================================================================
 * HOW THE ENGAGEMENT WORKS (from the Fortinet page: numbered steps + node-flow panel)
 *  - Below lg: vertical timeline. lg and up: five steps in one row.
 * ========================================================================== */

/**
 * Dotted curves converge from both edges to the centre while small square nodes travel along them.
 * Click or tap to send a ripple. The animation loop is CANCELLED while off-screen (not just skipped), and a single
 * still frame is drawn when the visitor prefers reduced motion. Decorative only (aria-hidden).
 */
function NodeFlow({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    type Path = { isLeft: boolean; startY: number; t: number; speed: number; red: boolean };
    type Ripple = { x: number; y: number; radius: number; life: number };

    let w = 0;
    let h = 0;
    let raf = 0;
    let paths: Path[] = [];
    let ripples: Ripple[] = [];

    const build = () => {
      const n = w < 640 ? 34 : 64;
      paths = Array.from({ length: n }, (_, i) => ({
        isLeft: i % 2 === 0,
        startY: (i / n) * h * 1.4 - h * 0.2,
        t: Math.random(),
        speed: 0.0015 + Math.random() * 0.002,
        red: i % 9 === 0,
      }));
    };

    const bezier = (
      t: number,
      p0: { x: number; y: number },
      p1: { x: number; y: number },
      p2: { x: number; y: number },
      p3: { x: number; y: number },
    ) => {
      const u = 1 - t;
      return {
        x: u ** 3 * p0.x + 3 * u ** 2 * t * p1.x + 3 * u * t ** 2 * p2.x + t ** 3 * p3.x,
        y: u ** 3 * p0.y + 3 * u ** 2 * t * p1.y + 3 * u * t ** 2 * p2.y + t ** 3 * p3.y,
      };
    };

    const draw = (advance: boolean) => {
      ctx.clearRect(0, 0, w, h);
      const cx0 = w / 2;
      const cy0 = h / 2;

      if (advance) {
        ripples.forEach((r) => {
          r.radius += 15;
          r.life -= 0.015;
        });
        ripples = ripples.filter((r) => r.life > 0);
      }

      paths.forEach((path) => {
        const p0 = { x: path.isLeft ? 0 : w, y: path.startY };
        const p1 = { x: path.isLeft ? cx0 * 0.5 : w - cx0 * 0.5, y: path.startY };
        const p2 = { x: path.isLeft ? cx0 * 0.8 : w - cx0 * 0.8, y: cy0 };
        const p3 = { x: cx0, y: cy0 };

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([1, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        if (advance) {
          path.t += path.speed;
          if (path.t > 1) {
            path.t = 0;
            // Clamped so the random walk can never drift far outside the canvas.
            path.startY = Math.min(h * 1.2, Math.max(-h * 0.2, path.startY + (Math.random() - 0.5) * 10));
          }
        }

        const pos = bezier(path.t, p0, p1, p2, p3);
        ripples.forEach((r) => {
          const dx = pos.x - r.x;
          const dy = pos.y - r.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < r.radius + 120 && dist > r.radius - 120) {
            const force = (1 - Math.abs(dist - r.radius) / 120) * r.life;
            pos.x += (dx / dist) * force * 80;
            pos.y += (dy / dist) * force * 80;
          }
        });

        const size = path.red ? 4 : 3;
        ctx.fillStyle = path.red ? '#DC3327' : 'rgba(255, 255, 255, 0.75)';
        ctx.fillRect(pos.x - size / 2, pos.y - size / 2, size, size);
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      draw(false);
    };

    const loop = () => {
      draw(true);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && !reduce) raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const onPointer = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      ripples.push({ x: ev.clientX - rect.left, y: ev.clientY - rect.top, radius: 0, life: 1 });
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    });
    io.observe(canvas);

    if (!reduce) canvas.addEventListener('pointerdown', onPointer);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={cx('block h-full w-full', className)} />;
}

const EngagementSection = memo(function EngagementSection({ heading, steps, flow }: typeof PROCESS) {
  return (
    <section id="process" aria-labelledby="process-title" className="scroll-mt-24">
      <div className={cx(WIDE, SECTION_PAD, 'pt-0 sm:pt-0')}>
      <h2 data-m="lines" id="process-title" className={H2_WIDE}>
        <Words text={heading} />
      </h2>

      {/* Mobile: vertical timeline (badge + dashed connector on the left). md and up: the horizontal row with arrows. */}
      <ol className={cx(BLOCK_GAP, 'grid lg:grid-cols-5')}>
        {steps.map((s, i) => {
          const last = i === steps.length - 1;
          return (
            <li key={s.title} data-m="step" data-md="150" className="flex gap-4 lg:block lg:pr-6">
              <div className="flex flex-col items-center lg:w-full lg:flex-row lg:gap-3">
                <span
                  data-badge=""
                  aria-hidden="true"
                  className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-[12px] bg-[#DC3327] text-[22px] font-medium text-white"
                >
                  {i + 1}
                </span>
                {!last && (
                  <span
                    data-rule="y"
                    aria-hidden="true"
                    className="origin-top my-2 w-0 flex-1 border-l border-dashed border-[#141414]/40 lg:hidden"
                  />
                )}
                {!last && (
                  <span data-rule="x" className="hidden h-px flex-1 origin-left bg-[#141414]/70 lg:block" aria-hidden="true">
                    <svg viewBox="0 0 8 8" className="float-right -mt-[3.5px] h-[8px] w-[8px]" fill="none" stroke="#141414" strokeWidth="1">
                      <path d="M1 1l3 3-3 3" transform="translate(1.5 0)" />
                    </svg>
                  </span>
                )}
              </div>
              <div data-copy="" className={cx('pt-2 lg:pt-0', last ? 'pb-0' : 'pb-8 lg:pb-0')}>
                <h3 className="text-[clamp(1.25rem,1.05rem_+_0.5vw,1.625rem)] font-semibold tracking-tighter lg:mt-5">{s.title}</h3>
                <p className={"mt-2 max-w-[18rem] text-[clamp(0.9375rem,0.88rem_+_0.15vw,1.0625rem)] leading-relaxed text-[#141414]/70"}>{s.text}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div data-m="media" className="relative mt-[clamp(2.5rem,1.5rem_+_3vw,5rem)] overflow-hidden rounded-[24px] bg-black md:min-h-[clamp(30rem,20rem_+_16vw,42rem)]">
        <NodeFlow className="absolute inset-0" />
        {/* Mobile only: darkens the top and bottom so the text stays readable over the moving nodes. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/85 via-black/20 to-black/85 md:hidden"
        />
        <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between gap-14 px-5 py-8 sm:px-8 md:min-h-[clamp(30rem,20rem_+_16vw,42rem)] md:gap-10 md:p-10">
          <div className="max-w-[34rem]">
            <h3 data-m="lines" data-md="250" className={cx(H2_WIDE, '!text-white')}>
              <Words text={flow.heading} />
            </h3>
            <p data-m="text" data-md="450" className="mt-5 text-[15px] leading-relaxed text-white/75 md:text-base">{flow.text}</p>
          </div>

          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end md:gap-6">
            {(
              [
                [flow.leftTitle, flow.left, ''],
                [flow.rightTitle, flow.right, 'md:items-end'],
              ] as const
            ).map(([title, chips, align]) => (
              <div key={title} data-m="follow" data-md={align ? 750 : 600} className={cx('flex flex-col gap-3.5', align)}>
                <p className="text-[13px] font-medium text-white/70">{title}</p>
                <ul className={cx('flex flex-wrap gap-2.5', align && 'md:justify-end')}>
                  {chips.map((c) => (
                    <li
                      key={c}
                      className="rounded-full border border-white/25 bg-black/60 px-3.5 py-1.5 text-[13px] text-white backdrop-blur-sm"
                    >
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </section>
  );
});

/* =============================================================================
 * CALL TO ACTION (follows the Figma: white card, one work-email box, photo on the right)
 *  - Leads go through Web3Forms, the same pipeline as the Fortinet page.
 *  - If the visitor came from a solution or sector card, that name is shown and sent with the email.
 * ========================================================================== */

const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || 'ab9fd6a8-a8de-4f28-ba11-f6d95387e932';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function submitCatalogueRequest(email: string, interest: string): Promise<void> {
  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: `New Bentley catalogue request from ${email}`,
      from_name: 'Bentley partner page',
      email,
      interest: interest || 'Not specified',
      source_page: META.path,
    }),
  });
  const data = (await res.json()) as { success?: boolean };
  if (!res.ok || !data.success) throw new Error(`Request failed with status ${res.status}`);
}

type Status = 'idle' | 'sending' | 'sent' | 'failed';

const CtaSection = memo(function CtaSection({ interest }: { interest: string }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const input = useRef<HTMLInputElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const busy = status === 'sending';

  async function handleSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (busy) return;
    const value = email.trim().toLowerCase();
    if (!value || value.includes('..') || !EMAIL_PATTERN.test(value)) {
      setError(value ? 'Please enter a valid email address.' : 'Please enter your work email.');
      input.current?.focus();
      return;
    }
    // Bots fill the hidden field: pretend it worked, send nothing.
    if (honeypot.current?.value) {
      setStatus('sent');
      setEmail('');
      return;
    }
    setStatus('sending');
    try {
      await submitCatalogueRequest(value, interest);
      setStatus('sent');
      setEmail('');
      trackEvent('enquiry_submit', { vendor: 'bentley', interest: interest || 'unspecified' });
    } catch {
      setStatus('failed');
      trackEvent('enquiry_error', { vendor: 'bentley' });
    }
  }

  return (
    <section id="enquiry" aria-labelledby="enquiry-title" className="scroll-mt-24">
      <div className={cx(WIDE, SECTION_PAD)}>
        <div className="grid items-center gap-[clamp(1.75rem,1rem_+_3vw,5rem)] rounded-[20px] bg-white p-[clamp(1.25rem,0.25rem_+_3.2vw,4rem)] lg:grid-cols-2">
          <div className="min-w-0">
            <h2 data-m="lines" id="enquiry-title" className={cx(H2_WIDE, 'max-w-[44rem]')}>
              <Words text={CTA.heading} />
            </h2>
            <p data-m="text" data-md="220" className="mt-5 max-w-[44rem] text-pretty text-[clamp(1rem,0.9rem_+_0.35vw,1.25rem)] leading-snug text-[#141414]/70">
              {CTA.text}
            </p>

            <form data-m="follow" data-md="380" onSubmit={handleSubmit} noValidate className="mt-[clamp(1.75rem,1.25rem_+_1.8vw,3.25rem)]">
              <label htmlFor="cta-email" className="block text-[clamp(1rem,0.92rem_+_0.3vw,1.25rem)] font-medium text-[#141414]/75">
                Work email<span aria-hidden="true">*</span>
              </label>
              <input
                ref={input}
                id="cta-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={254}
                placeholder="you@company.com"
                value={email}
                onChange={(ev) => {
                  setEmail(ev.target.value.replace(/\s/g, ''));
                  setError('');
                  if (status !== 'sending') setStatus('idle');
                }}
                disabled={busy}
                aria-required="true"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'cta-email-error' : undefined}
                className="mt-3 block w-full max-w-[26rem] rounded-[8px] border border-[#141414]/35 bg-white px-3 py-2.5 text-base text-[#141414] placeholder:text-[#141414]/55 hover:border-[#141414]/60 focus-visible:border-[#DC3327] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#DC3327]/30 aria-[invalid=true]:border-[#B72A20] disabled:opacity-60"
              />
              {error && (
                <p id="cta-email-error" role="alert" className="mt-2 text-sm font-semibold text-[#B72A20]">
                  {error}
                </p>
              )}
              {interest && <p className="mt-2 text-sm text-[#141414]/65">Interested in: {interest}</p>}

              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
              </div>

              <RollButton
                type="submit"
                disabled={busy}
                busy={busy}
                icon="left"
                label={busy ? 'Sending…' : CTA.submitLabel}
                className="mt-[clamp(1.5rem,1.25rem_+_0.8vw,2.25rem)]"
              />

              {/* Persistent live region, so screen readers announce the result. */}
              <p aria-live="polite" className={cx('mt-3 text-sm font-semibold', status === 'failed' ? 'text-[#B72A20]' : 'text-[#141414]')}>
                {status === 'sent' && 'Request sent. We’ll be in touch soon.'}
                {status === 'failed' && `We couldn’t send your request. Please try again or email ${CONTACT.email}.`}
              </p>
              <p className="mt-1 max-w-[26rem] text-[0.8125rem] leading-relaxed text-[#141414]/65">
                We use your email only to respond to this request. See our{' '}
                <Link to={PRIVACY_PATH} className="font-semibold underline underline-offset-2 hover:text-[#B72A20]">
                  privacy notice
                </Link>
                .
              </p>
            </form>
          </div>

          <img
            data-m="media"
            data-md="150"
            src={ctaPhoto}
            alt={CTA.imageAlt}
            width={1418}
            height={862}
            loading="lazy"
            decoding="async"
            className="aspect-[709/431] h-auto w-full rounded-[16px] object-cover"
          />
        </div>
      </div>
    </section>
  );
});

/* =============================================================================
 * FAQ
 * Replaces the kit's <FAQAccordion>, so its look and behaviour are fully controlled from this file.
 *  - One question open at a time; the first starts open. Click the open one to close it.
 *  - Real buttons with aria-expanded / aria-controls (keyboard: Tab, Enter, Space). The panel height animates with
 *    grid-template-rows (no height measuring, no layout jump); closed panels are visibility:hidden so Tab skips them.
 *  - The FAQPage JSON-LD is still built from FAQS by <SeoHead>, so search engines read every answer whatever is open.
 * ========================================================================== */

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const FaqSection = memo(function FaqSection({ heading, accents, items }: { heading: string; accents: string[]; items: Faq[] }) {
  const uid = useId();
  const [open, setOpen] = useState<number | null>(0);
  const parts = accents.length ? heading.split(new RegExp(`(${accents.map(escapeRe).join('|')})`)) : [heading];

  return (
    <section id="faq" aria-labelledby={`${uid}-title`} data-m="faq" className="scroll-mt-24">
      <div className={cx(WIDE, SECTION_PAD)}>
        <div className="grid gap-[clamp(2rem,1rem_+_3vw,5rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)]">
          <h2 id={`${uid}-title`} className={cx(H2_WIDE, 'lg:max-w-[26rem]')}>
            {parts.map((p, i) => (
              <span key={i} className={accents.includes(p) ? 'text-[#DC3327]' : undefined}>
                {p}
              </span>
            ))}
          </h2>

          <ul className="border-t border-[#141414]/15">
            {items.map((f, i) => {
              const isOpen = open === i;
              const buttonId = `${uid}-q${i}`;
              const panelId = `${uid}-a${i}`;
              return (
                <li key={f.q} data-faq-item="" className="border-b border-[#141414]/15">
                  <h3 className="m-0">
                    <button
                      type="button"
                      id={buttonId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="group flex w-full items-center justify-between gap-6 py-[clamp(1.125rem,0.9rem_+_0.9vw,1.75rem)] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DC3327]"
                    >
                      <span
                        className={cx(
                          'text-pretty text-[clamp(1.0625rem,0.95rem_+_0.45vw,1.375rem)] leading-snug tracking-tight text-[#141414] transition-colors duration-300',
                          HEADING_WEIGHT,
                          '[@media(hover:hover)]:group-hover:text-[#B72A20]',
                        )}
                      >
                        {f.q}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cx(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-300',
                          isOpen
                            ? 'border-[#DD372B] bg-[#DD372B] text-white'
                            : 'border-[#141414]/25 text-[#141414] [@media(hover:hover)]:group-hover:border-[#DD372B] [@media(hover:hover)]:group-hover:bg-[#DD372B] [@media(hover:hover)]:group-hover:text-white',
                        )}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          className={cx('h-4 w-4 transition-transform duration-300 ease-out motion-reduce:transition-none', isOpen && 'rotate-45')}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                        >
                          <path d="M8 3v10M3 8h10" />
                        </svg>
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={cx(
                      'grid transition-[grid-template-rows,visibility] duration-[450ms] ease-[cubic-bezier(.22,.7,.18,1)] motion-reduce:transition-none',
                      isOpen ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]',
                    )}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <p className="max-w-[44rem] pb-[clamp(1.25rem,1rem_+_0.8vw,1.75rem)] text-pretty text-[clamp(0.9375rem,0.88rem_+_0.2vw,1.0625rem)] leading-relaxed text-[#141414]/70">
                        {f.a}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
});

/* =============================================================================
 * PAGE
 * ========================================================================== */

export default function Bentley() {
  // A solution or sector card sets this; the call to action shows it and sends it with the email.
  const [interest, setInterest] = useState('');

  const root = useRef<HTMLDivElement>(null);
  useEditorialMotion(root);

  // The hero buttons come from the kit: give them the same roll markup as every other button (once, on mount).
  useLayoutEffect(() => {
    const hero = root.current?.querySelector<HTMLElement>('[data-m="hero"]');
    if (hero) upgradeHeroButtons(hero);
  }, []);

  const selectInterest = useCallback((title: string) => {
    setInterest(title);
    trackEvent('interest_select', { interest: title });
  }, []);

  return (
    <Layout>
      <SeoHead
        meta={META}
        serviceName={HERO.h1}
        serviceType="Infrastructure engineering software"
        audience="Infrastructure, utility, mining and government organisations"
        breadcrumb={BREADCRUMB}
        faqs={FAQS.items}
      />
      <PartnerStyles />
      <PageWidth />
      <RollStyles />

      {/* Root is a <div>, not <main>: the Layout component should own the single <main> landmark. */}
      <div ref={root} className="sv-root bg-[#F5F5F7] text-[#141414] antialiased selection:bg-[#DC3327] selection:text-white">
        <Breadcrumb items={BREADCRUMB} />
        <div data-m="hero">
          <PartnerHero h1={HERO.h1} lead={HERO.lead} primaryCta={HERO.primaryCta} secondaryCta={HERO.secondaryCta} />
        </div>
        <HeroCarousel slides={SLIDES} />
        <PartnershipSection />
        <SolutionsSection heading={SOLUTIONS.heading} items={SOLUTIONS.items} onSelect={selectInterest} />
        <WhySection />
        <SectorSection heading={SECTORS.heading} items={SECTORS.items} onSelect={selectInterest} />
        <EngagementSection {...PROCESS} />
        <FaqSection {...FAQS} />
        <CtaSection interest={interest} />
      </div>
    </Layout>
  );
}