import { ChevronDown, Mail, Menu, Phone, Search, X } from 'lucide-react';
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
// Your logo import. Fix the path / extension if your file is named differently, and delete this line if it is already imported elsewhere in the file.
import { NAV_ICONS, type IconKey } from '../components/NavbarIcons';
import sniperLogo from '../assets/sniper-logo-black.png';
import applelogo from '../assets/logo/Apple_business_partner_blk.webp';
import asuslogo from '../assets/logo/asus.svg';
import acerlogo from '../assets/logo/acer.svg';
import adobelogo from '../assets/logo/adobe.svg';
import autodesklogo from '../assets/logo/autodesk.svg';
import awslogo from '../assets/logo/aws.webp';
import azurelogo from '../assets/logo/azure.webp';
import bentleylogo from '../assets/logo/bentley.webp';
import ciscologo from '../assets/logo/cisco.svg';
import delllogo from '../assets/logo/dell.webp';
import fortinetlogo from '../assets/logo/fortinet.svg';
import hpLogo from '../assets/logo/hp.svg'
import hpeLogo from '../assets/logo/HPE.svg';
import jamflogo from '../assets/logo/jamf.svg';
import lenovologo from '../assets/logo/lenovo.svg';
import logitechlogo from '../assets/logo/logitech.svg';
import microsoftlogo from '../assets/logo/microsoft.webp';
import nvidialogo from '../assets/logo/nvidia.webp';
import paloaltologo from '../assets/logo/paloalto.svg';
import samsunglogo from '../assets/logo/samsung.svg';
import unitylogo from '../assets/logo/unity.svg';
import unrealengineLogo from '../assets/logo/unreal_engine.webp';
import yubicologo from '../assets/logo/yubico.webp';
import bentleyPost from '../assets/Navbar/post/bentley.webp';
import imacPost from '../assets/Navbar/post/imac.webp';
import macbookPost from '../assets/Navbar/post/macbook.webp';

/**
 * Sniper India navbar (light mega menu). Icons live in ./navIcons.ts (keep it beside this file).
 *
 * SETUP (3 things, all optional but recommended)
 *  1. Partner logos: imported above from src/assets/logo/ and mapped to brand names in LOGOS below.
 *  2. Navbar images in src/assets/navbar/ (matched by file name, any of svg/png/webp/jpg): red_blob, milestone, logo_cluster.
 *     Carousel pictures: bentley, imac and macbook .webp in src/assets/Navbar/post/ (square).
 *  3. Font: add once in index.html  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
 *     (the old import inside the component re-injected a render-blocking request on every mount).
 *  Needs Vite 5+ for the `query: '?url'` glob option (on Vite 4 use `as: 'url'` instead).
 *
 * No animation: menus open instantly. Hover, focus and pressed states change colour only.
 *
 * SCROLLBARS: the page scrollbar is never hidden, locked or padded around, in the menus or the search dialog.
 */

/* ============================================================================
 * DATA
 * ========================================================================= */

interface NavItem { name: string; href: string; desc: string; icon: IconKey }
interface Group { label: string; items: NavItem[] }
type MenuKey = 'solutions' | 'industries' | 'partners' | 'company';

const solutionGroups: Group[] = [
  {
    label: 'Infrastructure',
    items: [
      { name: 'IT Infrastructure', href: '/solutions/it-infrastructure', desc: 'Servers, storage and compute', icon: 'infra' },
      { name: 'Networking Solutions', href: '/solutions/networking-solutions', desc: 'Enterprise network design', icon: 'network' },
      /* NOTE: "clould" looks like a typo. Kept because it must match your router; fix both together. */
      { name: 'Cloud Solutions', href: '/solutions/clould-solutions', desc: 'Scalable cloud services', icon: 'cloud' },
    ],
  },
  {
    label: 'Managed Services',
    items: [
      { name: 'Managed IT Services', href: '/solutions/managed-it-services', desc: 'End-to-end IT support', icon: 'managed' },
      { name: 'IT Consulting', href: '/solutions/it-consulting', desc: 'Technology strategy and advice', icon: 'consulting' },
      { name: 'Device Deployment & MDM', href: '/solutions/device-deployment-mdm', desc: 'Device lifecycle management', icon: 'device' },
    ],
  },
  {
    label: 'Business Solutions',
    items: [
      { name: 'HR Solutions', href: '/solutions/hr-solutions', desc: 'Simpler HR operations', icon: 'hr' },
      { name: 'Payment Services', href: '/solutions/payment-services', desc: 'Secure payment processing', icon: 'payment' },
    ],
  },
  {
    label: 'Specialty',
    items: [
      { name: 'AV Solutions', href: '/solutions/av-solutions', desc: 'Professional AV systems', icon: 'av' },
      { name: 'IT Asset Disposal', href: '/solutions/it-asset-disposal', desc: 'Secure, responsible disposal', icon: 'disposal' },
    ],
  },
];

const industryGroups: Group[] = [
  {
    label: 'Technology',
    items: [
      { name: 'IT / ITES / Infrastructure', href: '/industries/it-ites-infra', desc: 'Infrastructure management', icon: 'it' },
      { name: 'AR / VR / MR / XR', href: '/industries/ar-vr-mr-xr', desc: 'Extended reality technology', icon: 'xr' },
    ],
  },
  {
    label: 'Creative & Public',
    items: [
      { name: 'Media & Entertainment', href: '/industries/media-and-entertainment', desc: 'Production and broadcast', icon: 'media' },
      { name: 'Government Sector', href: '/industries/government', desc: 'Secure public sector IT', icon: 'govt' },
    ],
  },
  {
    label: 'Industrial',
    items: [
      { name: 'AEC', href: '/industries/aec', desc: 'Design and construction', icon: 'aec' },
      { name: 'Manufacturing & Automotive', href: '/industries/manufacturing-automotive', desc: 'Industrial IT and automation', icon: 'mfg' },
    ],
  },
  {
    label: 'Health & Education',
    items: [
      { name: 'Healthcare & Pharma', href: '/industries/healthcare-pharma', desc: 'Medical tech and compliance', icon: 'health' },
      { name: 'Education', href: '/industries/education', desc: 'Digital learning', icon: 'edu' },
    ],
  },
];

/* Regrouped: Logitech and Nvidia are hardware, not networking. Bentley and Palo Alto are in your design.
   CONFIRM /partners/palo-alto exists. Every other href is built from the name, exactly as before. */
const partnerGroups: { label: string; items: string[] }[] = [
  { label: 'Hardware', items: ['Apple', 'Dell', 'HP', 'HPE', 'Lenovo', 'Asus', 'Acer', 'Samsung', 'Logitech', 'Nvidia'] },
  { label: 'Software & Cloud', items: ['Microsoft', 'Adobe', 'Autodesk', 'Bentley', 'AWS', 'Azure', 'Unity', 'Unreal Engine'] },
  { label: 'Networking & Security', items: ['Cisco', 'Fortinet', 'Palo Alto', 'Yubico', 'JAMF'] },
];
/* Logo cloud for the right rail. Positions are percentages, sizes are pixels. */
const BUBBLES = [
  { n: 'Microsoft', x: 46, y: 4, s: 56 }, { n: 'Cisco', x: 16, y: 24, s: 46 }, { n: 'Adobe', x: 76, y: 22, s: 46 },
  { n: 'Dell', x: 32, y: 50, s: 50 }, { n: 'AWS', x: 60, y: 46, s: 58 }, { n: 'Fortinet', x: 6, y: 56, s: 40 },
  { n: 'Autodesk', x: 84, y: 56, s: 42 }, { n: 'Nvidia', x: 44, y: 82, s: 44 }, { n: 'Apple', x: 72, y: 84, s: 38 },
] as const;

/* TODO: confirm these routes exist in your router. Two columns of three, read top to bottom: company links, then help links. */
const COMPANY_LINKS = [
  { name: 'About us', href: '/about' }, { name: 'Careers', href: '/careers' }, { name: 'Resources', href: '/resources' },
  { name: 'Newsroom', href: '/newsroom' }, { name: 'TCO calculator', href: '/tco-calculator' },
];
const BLOG_URL = 'https://blog.sniperindia.com/';

/* RIGHT-HAND CAROUSEL (Solutions and Industries menus). Edit this list to publish a new card.
   href: a full https:// link opens in a new tab; a path such as /partners/apple opens inside the site.
   image: an imported picture (see the imports at the top).
   For a LinkedIn card, use the post's "Copy link to post" URL. */
interface Highlight { tag: 'LinkedIn post' | 'New product'; title: string; text: string; href: string; image: string; fit: string }
const HIGHLIGHTS: Highlight[] = [
  { tag: 'LinkedIn post', title: 'Bentley Channel Partner', text: 'World-class software for infrastructure teams.', href: 'https://lnkd.in/p/gGZ2yzwj', image: bentleyPost, fit: 'object-cover object-bottom' },
  { tag: 'LinkedIn post', title: 'iMac with the M6 chip', text: 'Fits perfectly in your space.', href: 'https://lnkd.in/p/gVvQZPCh', image: imacPost, fit: 'object-contain bg-[#F5F5F7]' },
  { tag: 'LinkedIn post', title: 'MacBook Pro 14″ with M6', text: 'Pre-book the Pro power now.', href: 'https://lnkd.in/p/gVvQZPCh', image: macbookPost, fit: 'object-contain bg-black' },
];

const CONTACT = { phone: '+91 89393 01100', tel: '+918939301100', email: 'enquiry@sniperindia.com' };

const TOP_LINKS: { key: string; label: string; href: string }[] = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'about', label: 'About us', href: '/about' },
];

/* ============================================================================
 * ASSETS: partner logos are mapped by name, navbar images are matched by file name
 * ========================================================================= */

const baseName = (p: string) => (p.split('/').pop() ?? '').replace(/\.[^.]+$/, '').toLowerCase();
const promoFiles = import.meta.glob<string>('../assets/[Nn]avbar/*.{svg,png,webp,jpg,jpeg}', { eager: true, query: '?url', import: 'default' });
/* Keys are the slugified partner names, so one brand can never show another brand's logo. */
const LOGOS: Record<string, string> = {
  apple: applelogo, dell: delllogo, hp: hpLogo, hpe: hpeLogo, lenovo: lenovologo, asus: asuslogo, acer: acerlogo,
  samsung: samsunglogo, logitech: logitechlogo, nvidia: nvidialogo, microsoft: microsoftlogo, adobe: adobelogo,
  autodesk: autodesklogo, bentley: bentleylogo, aws: awslogo, azure: azurelogo, unity: unitylogo,
  'unreal-engine': unrealengineLogo, cisco: ciscologo, fortinet: fortinetlogo, 'palo-alto': paloaltologo,
  yubico: yubicologo, jamf: jamflogo,
};
const PROMOS: Record<string, string> = Object.fromEntries(Object.entries(promoFiles).map(([p, u]) => [baseName(p), u]));
/* Images used by the Company and Partners menus. If a file is missing the menu quietly uses its CSS fallback. */
const NAV_IMG = { blob: PROMOS['red_blob'], milestone: PROMOS['milestone'], cluster: PROMOS['logo_cluster'] };

const slugify = (name: string) => name.toLowerCase().replace(/\s+/g, '-');
const partnerHref = (name: string) => `/partners/${slugify(name)}`;
const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ');

/* ============================================================================
 * STYLES (one static string: no per-render work, no font @import)
 * ========================================================================= */

/* CHAT WIDGETS. While any menu, the mobile drawer or the search dialog is open, these are hidden so they can never sit on top of the
   navbar (they use huge z-indexes, so stacking order cannot win). The common ones are listed. ADD YOUR OWN BOT'S SELECTOR HERE:
   open the page, right-click the bot, Inspect, and copy the id or class of its outermost element. */
const CHAT_WIDGETS = [
  '#chatbase-bubble-button', '#chatbase-bubble-window', '#tidio-chat', '#tidio-chat-iframe', '#hubspot-messages-iframe-container',
  '#intercom-container', '.intercom-lightweight-app', '.crisp-client', '#drift-widget-container', '#launcher', 'iframe[title*="chat" i]',
  'iframe[title*="messaging" i]', '#bp-web-widget', '#bp-widget', '.bpw-widget-btn', '.vfrc-widget', 'df-messenger', '#tawkchat-container',
  '[class*="chatbot" i]', '[id*="chatbot" i]', '[class*="ai-bot" i]', '[id*="ai-bot" i]', '[data-chat-widget]',
];

const RED = '#D7232A'; // white text on this is about 5:1 (passes WCAG AA)

const hot = (sel: string, decl: string) =>
  `@media (hover:hover){.sn-host:hover ${sel}{${decl}}}.sn-host:focus-visible ${sel}{${decl}}`;

const EASE = 'cubic-bezier(.22,.7,.18,1)';

/** One declaration block on hover (hover devices only), keyboard focus and press. */
const rb = (inner: string, decl: string) =>
  `@media (hover:hover){.sn-rb:hover${inner}{${decl}}}.sn-rb:focus-visible${inner}{${decl}}.sn-rb:active${inner}{${decl}}`;

const NAV_CSS =
  /* Plus Jakarta Sans. Base tracking equals Tailwind tracking-tight (-0.025em); large text uses tracking-tighter. A relative letter-spacing is inherited as a fixed length, so it is set
     on every descendant (with zero specificity, so the utility classes can still override it). */
  `.sn,.sn-top{font-family:'Plus Jakarta Sans','DM Sans',ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased;letter-spacing:-.025em}` +
  `:where(.sn,.sn-top) *{letter-spacing:-.025em}` +
  /* Main bar. Opaque at the top of the page; frosted glass once you scroll (and the page slides underneath).
     It goes solid again while a menu is open so the bar and the mega panel always match. */
  `.sn-bar{background:#FFFFFF;border-bottom:1px solid #EEEEEE;transition:background-color .35s ease,border-color .35s ease,box-shadow .35s ease,backdrop-filter .35s ease,-webkit-backdrop-filter .35s ease}` +
  `.sn-bar[data-scrolled="true"]{box-shadow:0 10px 30px -18px rgba(20,20,20,.35)}` +
  /* Glass = low tint + strong blur + saturation boost + a bright top edge and a faint dark bottom edge (the "lit glass" cue). */
  `.sn-bar[data-glass="true"]{background:rgba(255,255,255,.72);border-bottom-color:rgba(255,255,255,.6);-webkit-backdrop-filter:blur(22px) saturate(1.8);backdrop-filter:blur(22px) saturate(1.8);` +
  `box-shadow:inset 0 1px 0 rgba(255,255,255,.75),inset 0 -1px 0 rgba(20,20,20,.07),0 12px 32px -20px rgba(20,20,20,.45)}` +
  /* Browsers without backdrop-filter get a near-solid bar so text never sits on busy content */
  `@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.sn-bar[data-glass="true"]{background:rgba(255,255,255,.97)}}` +
  /* Users who asked their OS for less transparency, or who use forced colours, get the solid bar */
  `@media (prefers-reduced-transparency:reduce){.sn-bar[data-glass="true"]{background:#FFFFFF;-webkit-backdrop-filter:none;backdrop-filter:none}}` +
  `@media (forced-colors:active){.sn-bar[data-glass="true"]{background:Canvas;-webkit-backdrop-filter:none;backdrop-filter:none}}` +
  /* Roll button, same motion as the Bentley hero buttons: a curved layer rises from the bottom of the pill while the label
     rolls up and a copy rolls in from below. Hover devices use :hover; keyboard focus and touch press use :focus-visible / :active,
     so a tap never leaves it stuck. The red button fills with black, the black one fills with red, so the change always shows. */
  `.sn-rb{--rb-bg:#D7232A;--rb-fill:#202020;position:relative;isolation:isolate;overflow:hidden;cursor:pointer;background-color:var(--rb-bg);color:#fff;white-space:nowrap;-webkit-tap-highlight-color:transparent}` +
  `.sn-rb-dark{--rb-bg:#202020;--rb-fill:#D7232A}` +
  `.sn-rb-fill{position:absolute;z-index:0;left:-10%;top:100%;width:120%;height:190%;border-radius:50%;background:var(--rb-fill);transform:translate3d(0,0,0);transition:transform .8s cubic-bezier(.5,0,.12,1);pointer-events:none;will-change:transform}` +
  `.sn-rb-roll{position:relative;z-index:1;display:inline-block;overflow:hidden;line-height:1.3}` +
  `.sn-rb-t,.sn-rb-t2{display:block;transition:transform .55s ${EASE}}` +
  `.sn-rb-t2{position:absolute;left:0;top:0;transform:translateY(120%);transition-delay:.04s}` +
  rb(' .sn-rb-fill', 'transform:translate3d(0,-85%,0)') + rb(' .sn-rb-t', 'transform:translateY(-120%)') + rb(' .sn-rb-t2', 'transform:translateY(0)') +
  `html[data-sn-nav-open="true"] :is(${CHAT_WIDGETS.join(',')}){display:none!important}` +
  `.sn-top{background-color:#202020;color:#FFFFFF}` +
  `.sn-scroll{scrollbar-width:thin;scrollbar-color:rgba(20,20,20,.45) transparent}` +
  `.sn-ul{padding-bottom:2px;transition:box-shadow .2s ease}` + hot('.sn-ul', `box-shadow:inset 0 -2px ${RED}`) +
  `.sn-ring{border:1px solid #c6c6cb;border-radius:9999px;color:#2b2b2b;transition:color .2s ease,background-color .2s ease,border-color .2s ease}` +
  hot('.sn-ring', `color:#fff;background:${RED};border-color:${RED}`) +
  `.sn-row{transition:background-color .2s ease}.sn-row:focus-visible{background:#F6F6F6}@media (hover:hover){.sn-row:hover{background:#F6F6F6}}` +
  `.sn-go{visibility:hidden}` + hot('.sn-go', 'visibility:visible') +
  /* Mega panel. Only the height (whole pixels) and the opacity change. The old section fades out first,
     then the new one fades in, so two menus are never on screen together. */
  `.sn-mega{position:absolute;left:0;right:0;top:100%;height:0;overflow:hidden;visibility:hidden;background:#FFFFFF;border-bottom:1px solid transparent;` +
  `transition:height .38s ${EASE},visibility 0s linear .38s,border-color .3s ease,box-shadow .3s ease}` +
  `.sn-mega[data-open="true"]{visibility:visible;border-bottom-color:#EEEEEE;box-shadow:0 32px 40px -32px rgba(20,20,20,.4);` +
  `transition:height .38s ${EASE},visibility 0s,border-color .3s ease,box-shadow .3s ease}` +
  `.sn-layer{opacity:0;transition:opacity .12s ease}` +
  `.sn-layer[data-on="true"]{opacity:1;transition:opacity .24s ease .1s}` +
  /* Search dialog: the page behind blurs in while the panel eases down. Rendered in a portal, because a parent with
     backdrop-filter becomes the containing block for fixed children and would trap the overlay inside the bar. */
  `.sn-sback{position:fixed;inset:0;z-index:100;background:rgba(20,20,24,0);-webkit-backdrop-filter:blur(0px);backdrop-filter:blur(0px);` +
  `transition:background-color .35s ease,backdrop-filter .4s ease,-webkit-backdrop-filter .4s ease}` +
  `.sn-sback[data-on="true"]{background:rgba(20,20,24,.4);-webkit-backdrop-filter:blur(14px) saturate(1.2);backdrop-filter:blur(14px) saturate(1.2)}` +
  `.sn-spanel{opacity:0;transform:translateY(-14px) scale(.985);transition:opacity .25s ease,transform .4s ${EASE}}` +
  `.sn-sback[data-on="true"] .sn-spanel{opacity:1;transform:none}` +
  `@media (prefers-reduced-transparency:reduce){.sn-sback[data-on="true"]{background:rgba(20,20,24,.6);-webkit-backdrop-filter:none;backdrop-filter:none}}` +
  `.sn-back{position:fixed;inset:0;z-index:40;background:rgba(20,20,20,.3);opacity:0;visibility:hidden;transition:opacity .3s ease,visibility 0s linear .3s}` +
  `.sn-back[data-open="true"]{opacity:1;visibility:visible;transition:opacity .3s ease,visibility 0s}` +
  `@media (prefers-reduced-motion:reduce){.sn-rb-fill,.sn-rb-t,.sn-rb-t2,.sn-mega,.sn-layer,.sn-back,.sn-ul,.sn-ring,.sn-row,.sn-bar,.sn-sback,.sn-spanel{transition-duration:.01ms!important;transition-delay:0s!important}}`;

/* ============================================================================
 * SMALL PIECES
 * ========================================================================= */

const ArrowRight = () => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 8h10M9 4l4 4-4 4" />
  </svg>
);
const ArrowUpRight = () => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 12L12 4M5.5 4H12v6.5" />
  </svg>
);

/* ---- Button with default, hover, pressed and focus states (no movement) ---- */
type ButtonVariant = 'red' | 'dark';
interface ButtonProps { label: string; to: string; variant?: ButtonVariant; onClick?: () => void; className?: string }
const BUTTON_TONES: Record<ButtonVariant, string> = { red: '', dark: 'sn-rb-dark' };
function Button({ label, to, variant = 'red', onClick, className }: ButtonProps) {
  return (
    <Link to={to} onClick={onClick} className={cx('sn-rb inline-flex min-h-11 items-center justify-center rounded-full px-6 py-2.5 text-[clamp(0.875rem,0.8rem_+_0.2vw,1rem)] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[#D7232A] focus-visible:ring-offset-2', BUTTON_TONES[variant], className)}>
      <span aria-hidden="true" className="sn-rb-fill" />
      <span className="sn-rb-roll">
        <span className="sn-rb-t">{label}</span>
        <span className="sn-rb-t2" aria-hidden="true">{label}</span>
      </span>
    </Link>
  );
}

/* ---- Partner logo with a graceful fallback ---- */
function PartnerLogo({ name, className }: { name: string; className?: string }) {
  const src = LOGOS[slugify(name)];
  return src ? (
    <img src={src} alt="" width={44} height={28} loading="lazy" decoding="async" draggable={false} className={cx('h-full w-full select-none object-contain', className)} />
  ) : (
    <span aria-hidden="true" className="flex h-full w-full items-center justify-center rounded-md bg-[#E4E4E8] text-[11px] font-bold tracking-tight text-[#3d3d42]">
      {name.replace(/[^A-Za-z]/g, '').slice(0, 2)}
    </span>
  );
}

const CONTAINER = 'mx-auto w-full max-w-[106rem] px-[clamp(1rem,0.5rem_+_2.6vw,4rem)]';
const PANEL_PAD = 'py-[clamp(1.75rem,1rem_+_2vw,2.75rem)]';

/* Text styles. Tracking rule: 20px and up = tracking-tighter, everything smaller = tracking-tight.
   Set tracking-tighter on the element that directly holds the text, because the base rule applies to every descendant. */
const TEXT = {
  label: 'text-[16px] font-medium tracking-tight text-[#666666]',
  cardLabel: 'text-[16px] font-medium tracking-tight opacity-70',
  cardTitle: 'text-[clamp(1.5rem,1.05rem_+_0.8vw,2rem)] font-semibold leading-[1.1] tracking-tighter',
  link: 'whitespace-nowrap text-[clamp(1.5rem,1.05rem_+_0.8vw,2rem)] font-semibold leading-[1.2] tracking-tighter text-[#202020]',
};

/* One height for all four desktop menus, so the panel never resizes while you move between them. */
const PANEL_H = 'h-[29rem]';

const ColumnLabel = ({ children }: { children: ReactNode }) => (
  <p className={cx('mb-4', TEXT.label)}>{children}</p>
);

/* Isometric icons, shared by the desktop menus and the mobile drawer. */
function ItemIcon({ k, className = 'h-14 w-14' }: { k: IconKey; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cx('shrink-0', className)} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: NAV_ICONS[k] }} />
  );
}

function MenuRow({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  return (
    <li className="border-b border-[#EEEEEE] py-1 last:border-b-0">
      <Link to={item.href} onClick={onNavigate} className="group flex min-h-[4.5rem] items-center gap-4 rounded-xl px-2 outline-none transition-colors duration-200 hover:bg-[#F6F6F6] focus-visible:bg-[#F6F6F6] focus-visible:ring-2 focus-visible:ring-[#D7232A] motion-reduce:transition-none">
        <ItemIcon k={item.icon} />
        <span className="min-w-0">
          <span className="block text-[16px] font-semibold leading-snug text-[#202020] group-hover:text-[#D7232A]">{item.name}</span>
          <span className="mt-1 block text-[14px] leading-[1.45] text-[#666666]">{item.desc}</span>
        </span>
      </Link>
    </li>
  );
}

/* Column heading with a hairline running to the edge of the column */
const RuleLabel = ({ children }: { children: ReactNode }) => (
  <p className={cx('mb-2 flex items-center gap-4 after:h-px after:flex-1 after:bg-[#EEEEEE]', TEXT.label)}>{children}</p>
);

/* Right rail: cards advance on their own. It pauses on hover or keyboard focus, has a pause button (accessibility rule
   for auto-moving content), and starts paused for people who asked their system to reduce motion. */
const AUTOPLAY_MS = 5000;
const ARROW_BTN = 'flex h-9 w-9 items-center justify-center rounded-full border border-[#EEEEEE] outline-none transition-colors hover:border-[#D7232A] hover:text-[#D7232A] focus-visible:ring-2 focus-visible:ring-[#D7232A]';

function HighlightCarousel({ onNavigate }: { onNavigate: () => void }) {
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const running = !paused && !hover && !focus && HIGHLIGHTS.length > 1;
  const total = HIGHLIGHTS.length;
  const item = HIGHLIGHTS[index];
  const step = (d: number) => setIndex((i) => (i + d + total) % total);

  // Restarts whenever the card changes, so a manual click always gets the full interval.
  useEffect(() => {
    if (!running) return undefined;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % HIGHLIGHTS.length), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [running, index]);

  if (!item) return null;

  const external = /^https?:/.test(item.href);
  const cls = 'group flex min-h-0 flex-1 flex-col rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#D7232A]';
  const card = (
    <>
      <img src={item.image} alt="" loading="lazy" decoding="async" className={cx('min-h-0 w-full flex-1 basis-0 rounded-xl', item.fit)} />
      <span className="mt-3 block text-[16px] font-medium text-[#D7232A]">{item.tag}</span>
      <span className="mt-1 flex items-start justify-between gap-3 text-[#202020] group-hover:text-[#D7232A]">
        <span className="truncate text-[20px] font-semibold leading-[1.2] tracking-tighter">{item.title}</span>
        <span className="mt-1 text-[#D7232A]"><ArrowUpRight /></span>
      </span>
      <span className="mt-1 block truncate text-[16px] text-[#666666]">{item.text}</span>
    </>
  );

  return (
    <div className="flex min-h-0 min-w-0 flex-col" role="group" aria-roledescription="carousel" aria-label="Latest from Sniper"
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHover(true); }}
      onPointerLeave={() => setHover(false)}
      onFocus={(e) => setFocus(e.target.matches(':focus-visible'))}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocus(false); }}>
      <RuleLabel>Latest from Sniper</RuleLabel>
      {external ? (
        <a href={item.href} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className={cls}>{card}</a>
      ) : (
        <Link to={item.href} onClick={onNavigate} className={cls}>{card}</Link>
      )}
      <p className="sr-only" aria-live={running ? 'off' : 'polite'}>{`Card ${index + 1} of ${total}: ${item.title}`}</p>
      <div className="mt-3 flex items-center justify-end gap-3">
        {total > 1 && (
          <div className="flex items-center gap-2">
            <span className="mr-auto flex">
              {HIGHLIGHTS.map((h, i) => (
                <button key={h.image} type="button" aria-label={`Show card ${i + 1}`} aria-current={i === index} onClick={() => setIndex(i)}
                  className="flex h-6 w-6 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#D7232A]">
                  <span className={cx('h-2 rounded-full', i === index ? 'w-4 bg-[#D7232A]' : 'w-2 bg-[#D0D0D4]')} />
                </button>
              ))}
            </span>
            <button type="button" aria-label={paused ? 'Play cards' : 'Pause cards'} onClick={() => setPaused((p) => !p)} className={ARROW_BTN}>
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden="true"><path d={paused ? 'M5 3.5l8 4.5-8 4.5z' : 'M4 3h3v10H4zM9 3h3v10H9z'} /></svg>
            </button>
            <button type="button" aria-label="Previous card" onClick={() => step(-1)} className={ARROW_BTN}><span className="rotate-180"><ArrowRight /></span></button>
            <button type="button" aria-label="Next card" onClick={() => step(1)} className={ARROW_BTN}><ArrowRight /></button>
          </div>
        )}
      </div>
    </div>
  );
}

/* Trust strip along the bottom. Add client logos as src/assets/navbar/client-*; until then simple avatars hold the space. */
const CLIENTS = Object.values(import.meta.glob<string>('../assets/navbar/client-*.{png,jpg,webp,svg}', { eager: true, import: 'default' })).slice(0, 4);

/* People, gadgets and pets, drawn in code so there is nothing to download. */
const AVATARS: { bg: string; art: ReactNode }[] = [
  // person, short hair
  { bg: '#FCE7E8', art: <><path d="M8 48c0-10 7-15 16-15s16 5 16 15z" fill="#D7232A" /><circle cx="24" cy="21" r="9" fill="#E8B08A" /><path d="M15 21c0-13 18-13 18 0-4-1-7-3-9-5-2 2-5 4-9 5z" fill="#202020" /></> },
  // laptop
  { bg: '#F4F4F4', art: <><rect x="12" y="14" width="24" height="17" rx="2" fill="#202020" /><rect x="15" y="17" width="18" height="11" fill="#D7232A" /><path d="M8 33h32l-2 3H10z" fill="#55555C" /></> },
  // cat
  { bg: '#E9E9EC', art: <><path d="M12 12l9 7h6l9-7v17c0 16-24 16-24 0z" fill="#55555C" /><circle cx="19" cy="27" r="2" fill="#fff" /><circle cx="29" cy="27" r="2" fill="#fff" /><path d="M22 32h4l-2 3z" fill="#FCE7E8" /></> },
  // person, long hair
  { bg: '#F4F4F4', art: <><path d="M13 36V21c0-15 22-15 22 0v15z" fill="#4A2C20" /><path d="M9 48c0-9 7-14 15-14s15 5 15 14z" fill="#202020" /><circle cx="24" cy="22" r="8" fill="#C98B63" /></> },
  // headphones
  { bg: '#FCE7E8', art: <><path d="M13 29v-4c0-15 22-15 22 0v4" fill="none" stroke="#202020" strokeWidth="3" /><rect x="10" y="26" width="8" height="13" rx="4" fill="#D7232A" /><rect x="30" y="26" width="8" height="13" rx="4" fill="#D7232A" /></> },
  // dog
  { bg: '#FCE7E8', art: <><ellipse cx="24" cy="26" rx="11" ry="13" fill="#D99A5B" /><ellipse cx="12" cy="23" rx="5" ry="10" fill="#8A5A34" /><ellipse cx="36" cy="23" rx="5" ry="10" fill="#8A5A34" /><circle cx="20" cy="23" r="1.8" fill="#202020" /><circle cx="28" cy="23" r="1.8" fill="#202020" /><ellipse cx="24" cy="31" rx="3.5" ry="2.5" fill="#202020" /></> },
  // phone
  { bg: '#E9E9EC', art: <><rect x="15" y="8" width="18" height="32" rx="4" fill="#202020" /><rect x="17" y="12" width="14" height="23" rx="1" fill="#fff" /><circle cx="24" cy="23" r="4" fill="#D7232A" /></> },
  // bird
  { bg: '#F4F4F4', art: <><circle cx="23" cy="25" r="13" fill="#D7232A" /><path d="M34 21l9 4-9 4z" fill="#E8A13A" /><circle cx="28" cy="21" r="2.2" fill="#fff" /><path d="M13 25q8 12 16 2z" fill="#B81C22" /></> },
];

/* Four circles; every few seconds one of them swaps to an avatar that is not on screen.
   Holds still for people who asked their system to reduce motion. */
function AvatarStack() {
  const [shown, setShown] = useState(() => AVATARS.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 4));
  const slot = useRef(0);
  useEffect(() => {
    if (CLIENTS.length >= 4 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = window.setInterval(() => {
      const at = slot.current;
      slot.current = (at + 1) % 4;
      setShown((now) => {
        const spare = AVATARS.map((_, i) => i).filter((i) => !now.includes(i));
        const next = spare[Math.floor(Math.random() * spare.length)];
        return now.map((v, i) => (i === at ? next : v));
      });
    }, 2500);
    return () => window.clearInterval(t);
  }, []);
  return (
    <span className="flex shrink-0 -space-x-3" aria-hidden="true">
      {shown.map((a, i) => (
        <span key={i} className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full ring-2 ring-[#FFFFFF]" style={{ backgroundColor: CLIENTS[i] ? '#FFFFFF' : AVATARS[a].bg }}>
          {CLIENTS[i] ? (
            <img src={CLIENTS[i]} alt="" className="h-8 w-8 object-contain" />
          ) : (
            <svg viewBox="0 0 48 48" className="h-full w-full">{AVATARS[a].art}</svg>
          )}
        </span>
      ))}
    </span>
  );
}

const STRIP = {
  solutions: { title: 'Not sure which solution fits?', action: 'Get a sales estimate from our team', all: 'View all solutions' },
  industries: { title: 'Need IT built around your industry?', action: 'Talk to our team about your sector', all: 'View all industries' },
};

function TrustStrip({ id, onNavigate }: { id: keyof typeof STRIP; onNavigate: () => void }) {
  const copy = STRIP[id];
  return (
    <div className="flex items-center justify-between gap-6 border-t border-[#EEEEEE] pt-5">
      <Link to="/contact" onClick={onNavigate} className="group flex min-w-0 items-center gap-4 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#D7232A]">
        <AvatarStack />
        <span className="min-w-0">
          <span className="block text-[16px] font-semibold text-[#202020]">{copy.title}</span>
          <span className="sn-ul text-[14px] text-[#666666] group-hover:text-[#D7232A]">{copy.action}</span>
        </span>
      </Link>
      <Link to={`/${id}`} onClick={onNavigate} className="inline-flex shrink-0 items-center gap-2 rounded-sm text-[16px] font-medium text-[#202020] outline-none hover:text-[#D7232A] focus-visible:ring-2 focus-visible:ring-[#D7232A]">
        <span className="underline underline-offset-4">{copy.all}</span>
        <ArrowRight />
      </Link>
    </div>
  );
}

/* ============================================================================
 * PANELS
 * ========================================================================= */

interface PanelProps { onNavigate: () => void }

const GroupsPanel = memo(function GroupsPanel({ id, groups, onNavigate }: PanelProps & { id: 'solutions' | 'industries'; groups: Group[] }) {
  const row = (it: NavItem) => <MenuRow key={it.href} item={it} onNavigate={onNavigate} />;
  /* Solutions: three columns (the two small groups share the last one). Industries: one list of peers. */
  const columns: Group[] = [groups[0], groups[1], { label: 'Business & Specialty', items: groups.slice(2).flatMap((g) => g.items) }];
  return (
    <div className={cx(CONTAINER, PANEL_PAD)}>
      <div className={cx('grid grid-rows-[minmax(0,1fr)] gap-x-[clamp(2rem,1rem_+_2vw,3rem)] xl:grid-cols-[minmax(0,1fr)_clamp(17rem,21vw,23rem)]', PANEL_H)}>
        <div className="flex min-w-0 flex-col justify-between border-b-0">
        {id === 'solutions' ? (
          <div className="grid min-w-0 grid-cols-3 content-start gap-x-8">
            {columns.map((g) => (
              <div key={g.label} className="min-w-0">
                <RuleLabel>{g.label}</RuleLabel>
                <ul>{g.items.map(row)}</ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="min-w-0">
            <RuleLabel>Industries we serve</RuleLabel>
            <div className="grid grid-cols-3 gap-x-8">
              {[0, 3, 6].map((n) => <ul key={n}>{groups.flatMap((g) => g.items).slice(n, n + 3).map(row)}</ul>)}
            </div>
          </div>
        )}
          <TrustStrip id={id} onNavigate={onNavigate} />
        </div>
        <HighlightCarousel onNavigate={onNavigate} />
      </div>
    </div>
  );
});

/* Card colours shared by the Company and Partners menus: dark feature, grey, white and pale brand red. */
type Tone = 'grey' | 'white' | 'tint';
const TONES: Record<Tone, string> = {
  grey: 'border-transparent bg-[#F4F4F4] hover:bg-[#EDEDED] active:bg-[#E5E5E5]',
  white: 'border-[#EEEEEE] bg-white hover:border-[#202020] active:bg-[#EDEDF0]',
  tint: 'border-transparent bg-[#FBE5E6] hover:bg-[#F7D5D7] active:bg-[#F2C4C7]',
};
const CARD = 'flex flex-col overflow-hidden rounded-[20px] border p-5 outline-none transition-colors duration-200 motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-[#D7232A] focus-visible:ring-offset-2';

const CardTop = ({ label }: { label: string }) => (
  <span className="flex items-start justify-between gap-3">
    <span className={TEXT.cardLabel}>{label}</span>
    <span aria-hidden="true" className="shrink-0"><ArrowUpRight /></span>
  </span>
);

/* ---- Partners menu ----
   Three columns of square logo tiles (3 across, same tile size in every column), then the logo cloud rail on the right.
   Every column divider runs the full height of the block and sits in the middle of an equal gutter. */

const GUTTER = 'clamp(0.625rem, -2.5rem + 3.9vw, 2.25rem)';
/* Track widths are tile width T plus the padding each column carries (g, 2g, g), so all nine columns of tiles are identical. */
const PARTNER_COLS = 'calc((100% - 4 * var(--g)) / 3 + var(--g)) calc((100% - 4 * var(--g)) / 3 + 2 * var(--g)) calc((100% - 4 * var(--g)) / 3 + var(--g))';

function PartnerTile({ name, onNavigate }: { name: string; onNavigate: () => void }) {
  const hasLogo = Boolean(LOGOS[slugify(name)]);
  return (
    <Link to={partnerHref(name)} onClick={onNavigate} aria-label={name}
      className={cx(hasLogo ? 'p-[clamp(0.5rem,0.3rem_+_0.5vw,0.875rem)]' : 'p-0.5', 'group relative flex aspect-[6/5] min-w-0 items-center justify-center rounded-xl border border-[#cfcfd4] bg-transparent outline-none transition-colors duration-200 hover:border-[#D7232A] active:border-[#B81C22] focus-visible:border-[#D7232A] focus-visible:ring-2 focus-visible:ring-[#D7232A] motion-reduce:transition-none')}>
      {hasLogo ? (
        <>
          <span className="relative block h-full w-full"><PartnerLogo name={name} className="absolute inset-0" /></span>
          {/* Plain colour screen with the brand name, on hover or keyboard focus */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-[11px] bg-[#D7232A] px-1 text-center text-[13px] font-medium leading-tight text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">{name}</span>
        </>
      ) : (
        <span className="text-center text-[16px] font-medium leading-tight text-[#3d3d42]">{name}</span>
      )}
    </Link>
  );
}

const PartnersPanel = memo(function PartnersPanel({ onNavigate }: PanelProps) {
  const total = partnerGroups.length;
  return (
    <div className={cx(CONTAINER, PANEL_PAD)}>
      <div className={cx('grid grid-rows-[minmax(0,1fr)] gap-x-[clamp(1.5rem,-2rem_+_4vw,4rem)] xl:grid-cols-[minmax(0,1fr)_clamp(12rem,-18rem_+_47vw,26rem)]', PANEL_H)}>
        <div className="min-w-0">
          <div className="grid" style={{ '--g': GUTTER, gridTemplateColumns: PARTNER_COLS } as CSSProperties}>
            {partnerGroups.map((g, gi) => (
              <div key={g.label} className={cx('min-w-0', gi > 0 && 'border-l border-[#EEEEEE] pl-[var(--g)]', gi < total - 1 && 'pr-[var(--g)]')}>
                <p className="mb-[clamp(1rem,0.8rem_+_0.8vw,1.5rem)] text-[16px] font-medium text-[#202020]">{g.label}</p>
                <ul className="grid grid-cols-3 gap-[clamp(0.25rem,-0.75rem_+_1.25vw,0.75rem)]">
                  {g.items.map((name) => (
                    <li key={name} className="min-w-0"><PartnerTile name={name} onNavigate={onNavigate} /></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

        </div>

        {/* Right rail (wide screens): a cloud of real partner logos, then the link to all of them */}
        <div className="hidden min-w-0 flex-col justify-between gap-4 border-l border-[#EEEEEE] pl-[clamp(1.5rem,1rem_+_1.5vw,2.5rem)] xl:flex">
          {NAV_IMG.cluster ? (
            <img src={NAV_IMG.cluster} alt="" loading="lazy" decoding="async" draggable={false} className="mx-auto min-h-0 w-full max-w-[22rem] flex-1 select-none object-contain" />
          ) : (
          <div className="relative mx-auto aspect-[5/4] w-full max-w-[22rem]" aria-hidden="true">
            {BUBBLES.map((b) => (
              <span key={b.n} style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.s * 0.29}%` } as CSSProperties}
                className="absolute flex aspect-square items-center justify-center rounded-full bg-white p-[7%] shadow-[0_8px_18px_-8px_rgba(20,20,20,.3)]">
                <span className="relative block h-full w-full"><PartnerLogo name={b.n} className="absolute inset-0" /></span>
              </span>
            ))}
            {[[10, 12, '#D7232A'], [92, 40, '#202020'], [3, 84, '#9a9aa3'], [30, 96, '#D7232A']].map(([x, y, c], di) => (
              <span key={di} style={{ left: `${x}%`, top: `${y}%`, background: c as string }} className="absolute h-1.5 w-1.5 rounded-full" />
            ))}
          </div>
          )}
          <div>
            <p className="text-balance text-[clamp(1.125rem,0.6rem_+_0.8vw,1.5rem)] font-semibold leading-[1.25] tracking-tighter text-[#202020]">Browse all our business partners</p>
            <Link to="/partners" onClick={onNavigate} className="sn-host mt-3 inline-flex items-center gap-2 text-[16px] font-medium text-[#202020] outline-none focus-visible:ring-2 focus-visible:ring-[#D7232A]">
              <span className="underline decoration-[#202020]/60 underline-offset-4 transition-colors hover:decoration-[#D7232A]">View all partners</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
});

function BentoCard({ tone, label, title, to, href, image, onNavigate, className }: {
  tone: Tone; label: string; title: string; to?: string; href?: string; image?: string; onNavigate: () => void; className?: string;
}) {
  const inner = (
    <>
      {image && (
        <>
          <img src={image} alt="" loading="lazy" decoding="async" draggable={false} className="absolute inset-0 -z-10 h-full w-full select-none object-cover" />
          {/* Darkens the top (for the label) and the bottom (for the title) so white text stays readable on any photo */}
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-black/60 via-black/5 to-black/70" />
        </>
      )}
      <CardTop label={label} />
      <span className={cx(TEXT.cardTitle, 'mt-auto block pt-6')}>{title}</span>
    </>
  );
  const cls = cx(CARD, 'min-h-[10rem]', image ? 'relative isolate border-transparent bg-[#232326] text-white hover:border-[#D7232A]' : cx('text-[#202020]', TONES[tone]), className);
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className={cls}>{inner}</a>
  ) : (
    <Link to={to ?? '/'} onClick={onNavigate} className={cls}>{inner}</Link>
  );
}

const CompanyPanel = memo(function CompanyPanel({ onNavigate }: PanelProps) {
  return (
    <div className={cx(CONTAINER, PANEL_PAD)}>
      <div className={cx('grid grid-rows-[minmax(0,1fr)] gap-10 xl:grid-cols-[minmax(0,1fr)_auto]', PANEL_H)}>
        {/* One CSS grid, so every edge and gap lines up */}
        <div className="grid min-h-0 grid-cols-[1.18fr_1.18fr_1fr] grid-rows-2 gap-3">
          {/* TODO: point this at your case studies route */}
          <Link to="/about" onClick={onNavigate} className={cx(CARD, 'relative isolate row-span-2 border-transparent bg-[#232326] text-white hover:border-[#D7232A]')}>
            <CardTop label="Customer highlights" />
            <span className={cx(TEXT.cardTitle, 'mt-5 block max-w-[17rem] text-balance')}>See how we help businesses</span>
            {NAV_IMG.blob ? (
              <img src={NAV_IMG.blob} alt="" loading="lazy" decoding="async" draggable={false} className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[68%] w-full select-none object-contain object-bottom" />
            ) : (
              <>
              <span aria-hidden="true" className="absolute bottom-0 left-1/2 -z-10 aspect-square w-[62%] -translate-x-1/2 translate-y-[3%] rounded-full" style={{ background: 'radial-gradient(circle at 50% 25%, #ff5a49, #c4160e 55%, #3d0605 100%)' }} />
              <span aria-hidden="true" className="absolute bottom-0 left-1/2 -z-10 aspect-square w-[96%] -translate-x-1/2 translate-y-[53%] rounded-full" style={{ background: 'radial-gradient(circle at 50% 14%, #ff4a3a, #a80d0d 50%, #1a0202 100%)' }} />
              </>
            )}
          </Link>
          <BentoCard tone="white" label="Discover our history" title="Milestones" to="/milestones" image={NAV_IMG.milestone} onNavigate={onNavigate} className="row-span-2" />
          <BentoCard tone="grey" label="IT insights and guides" title="Blog" href={BLOG_URL} onNavigate={onNavigate} />
          <BentoCard tone="tint" label="Meet us at our next event" title="Events" to="/events" onNavigate={onNavigate} />
        </div>

        {/* pt-5 puts "Company" on the same line as the card labels */}
        <div className="min-w-0 border-[#EEEEEE] pt-5 xl:border-l xl:pl-10">
          <ColumnLabel>Company</ColumnLabel>
          <ul className="grid grid-flow-col grid-cols-[auto_auto] grid-rows-3 content-start justify-start justify-items-start gap-x-[clamp(1.25rem,-1rem_+_2.8vw,3.5rem)] gap-y-4">
            {COMPANY_LINKS.map((l) => (
              <li key={l.name}>
                <Link to={l.href} onClick={onNavigate} className={cx('sn-host inline-block outline-none focus-visible:ring-2 focus-visible:ring-[#D7232A]', TEXT.link)}>
                  <span className="sn-ul tracking-tighter">{l.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
});

/* ============================================================================
 * MEGA SHELL: the panel grows to the height of the menu inside it, and menus swap with a short fade
 * ========================================================================= */

function MegaLayer({ k, on, onHeight, children }: { k: MenuKey; on: boolean; onHeight: (k: MenuKey, h: number) => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => onHeight(k, el.offsetHeight); // whole pixels only, so text never sits on a half pixel
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [k, onHeight]);
  // Set imperatively: React 18 wants inert="" and React 19 wants a boolean, and getting it wrong leaves hidden menus focusable.
  useLayoutEffect(() => { ref.current?.toggleAttribute('inert', !on); }, [on]);
  return (
    <div ref={ref} data-on={on} aria-hidden={!on}
      className="sn-layer sn-scroll absolute inset-x-0 top-0 max-h-[calc(100vh-8rem)] overflow-y-auto supports-[height:100dvh]:max-h-[calc(100dvh-8rem)]">
      {children}
    </div>
  );
}

function MegaShell({ open, children }: { open: MenuKey | null; children: (k: MenuKey) => ReactNode }) {
  const [mounted, setMounted] = useState<MenuKey[]>([]); // the menu on screen, plus the one fading out
  const [entered, setEntered] = useState<MenuKey | null>(null);
  const [heights, setHeights] = useState<Partial<Record<MenuKey, number>>>({});
  const lastH = useRef(0);
  const setH = useCallback((k: MenuKey, h: number) => setHeights((p) => (p[k] === h ? p : { ...p, [k]: h })), []);

  useLayoutEffect(() => {
    if (open) { setMounted((m) => (m.includes(open) ? m : [...m.slice(-1), open])); return undefined; }
    const t = window.setTimeout(() => setMounted([]), 450); // after the fade and the collapse
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) { setEntered(null); return undefined; }
    let b = 0;
    const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setEntered(open)); });
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); };
  }, [open]);

  // Until the new menu has been measured, hold the old height, so the panel never dips to zero between two menus.
  const known = open ? heights[open] : undefined;
  if (known !== undefined) lastH.current = known;
  const h = open ? known ?? lastH.current : 0;

  return (
    <div id="mega-panel" role="region" aria-label={open ? `${open} menu` : undefined} aria-hidden={!open} data-open={open !== null}
      style={{ height: h }} className="sn-mega hidden xl:block">
      {mounted.map((k) => <MegaLayer key={k} k={k} on={k === entered} onHeight={setH}>{children(k)}</MegaLayer>)}
    </div>
  );
}

/* ============================================================================
 * MOBILE DRAWER
 * ========================================================================= */

function Accordion({ label, open, onToggle, children }: { label: string; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={onToggle} className="flex w-full items-center justify-between py-4 text-left text-[clamp(1.5rem,1.3rem_+_0.8vw,1.75rem)] font-medium leading-[1.3] tracking-tighter text-[#202020] outline-none focus-visible:ring-2 focus-visible:ring-[#D7232A]">
        {label}
        <ChevronDown aria-hidden="true" className={cx('h-5 w-5', open ? 'rotate-180 text-[#D7232A]' : 'text-[#202020]')} />
      </button>
      {open && <div className="pb-4">{children}</div>}
    </div>
  );
}

function MobileDrawer({ open, section, setSection, onNavigate, search }: {
  open: boolean; section: string | null; setSection: (s: string | null) => void; onNavigate: () => void; search: ReactNode;
}) {
  const toggle = (k: string) => setSection(section === k ? null : k);
  const rowCls = 'flex items-center gap-3 rounded-xl py-2.5 text-[15px] text-[#202020] outline-none focus-visible:ring-2 focus-visible:ring-[#D7232A]';
  const plain = 'block py-4 text-[clamp(1.5rem,1.3rem_+_0.8vw,1.75rem)] font-medium leading-[1.3] tracking-tighter text-[#202020] outline-none focus-visible:ring-2 focus-visible:ring-[#D7232A]';
  /* Phone and email as two rows with a label and the full value. Side-by-side pills cannot fit an address this long, and
     hiding the value behind "Phone" / "Email" makes people tap just to see it. Two columns once there is room (640px and up). */
  const contactRow = 'sn-host group flex min-w-0 items-center gap-3.5 rounded-[1.25rem] border border-[#D7232A]/60 px-3.5 py-3 outline-none transition-colors duration-200 hover:bg-[#F6F6F6] active:bg-[#F6F6F6] focus-visible:bg-[#F6F6F6] focus-visible:ring-2 focus-visible:ring-[#D7232A] motion-reduce:transition-none';
  const groupsBlock = (groups: Group[]) => groups.map((g) => (
    <div key={g.label} className="mt-2">
      <p className="mb-1 text-[16px] font-medium tracking-tight text-[#666666]">{g.label}</p>
      {g.items.map((it) => (
        <Link key={it.href} to={it.href} onClick={onNavigate} className={rowCls}>
          <ItemIcon k={it.icon} className="h-11 w-11" />
          <span className="min-w-0"><span className="block font-medium">{it.name}</span><span className="block text-[14px] text-[#666666]">{it.desc}</span></span>
        </Link>
      ))}
    </div>
  ));
  return (
    <div id="mobile-menu" className={open ? 'absolute inset-x-0 top-full flex h-[calc(100vh-4rem)] flex-col border-b border-[#EEEEEE] bg-[#FFFFFF] supports-[height:100dvh]:h-[calc(100dvh-4rem)] md:h-auto md:max-h-[calc(100vh-4rem)] md:supports-[height:100dvh]:max-h-[calc(100dvh-4rem)] xl:hidden' : 'hidden'}>
      {/* Scrolls on its own, so the Contact Us button below never moves */}
      <div className="sn-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className={cx(CONTAINER, 'pb-6 pt-4')}>
          {search}
          <div className="mt-3">
            {TOP_LINKS.map((l) => <Link key={l.key} to={l.href} onClick={onNavigate} className={plain}>{l.label}</Link>)}
            <Accordion label="Solutions" open={section === 'solutions'} onToggle={() => toggle('solutions')}>{groupsBlock(solutionGroups)}</Accordion>
            <Accordion label="Industries" open={section === 'industries'} onToggle={() => toggle('industries')}>{groupsBlock(industryGroups)}</Accordion>
            <Accordion label="Partners" open={section === 'partners'} onToggle={() => toggle('partners')}>
              {partnerGroups.map((g) => (
                <div key={g.label} className="mt-2">
                  <p className="mb-1 text-[16px] font-medium tracking-tight text-[#666666]">{g.label}</p>
                  <div className="grid grid-cols-2 gap-x-3">
                    {g.items.map((name) => (
                      <Link key={name} to={partnerHref(name)} onClick={onNavigate} className={rowCls}>
                        <span className="flex h-6 w-9 shrink-0 items-center justify-center"><PartnerLogo name={name} /></span>
                        <span className="truncate font-medium">{name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </Accordion>
            <Accordion label="Company" open={section === 'company'} onToggle={() => toggle('company')}>
              {[...COMPANY_LINKS, { name: 'Milestones', href: '/milestones' }, { name: 'Events', href: '/events' }].map((l) => (
                <Link key={l.name} to={l.href} onClick={onNavigate} className={cx(rowCls, 'font-medium')}>{l.name}</Link>
              ))}
              <a href={BLOG_URL} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className={cx(rowCls, 'font-medium')}>Blog</a>
            </Accordion>
            <Link to="/gcc" onClick={onNavigate} className={plain}>GCC</Link>
          </div>

          <section aria-labelledby="mobile-contact" className="mt-7">
            <h2 id="mobile-contact" className="mb-3 text-[13px] font-medium tracking-tight text-[#202020]">
              <span aria-hidden="true" className="font-light">[</span>Contact<span aria-hidden="true" className="font-light">]</span>
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <a href={`tel:${CONTACT.tel}`} className={contactRow}>
                <span className="sn-ring flex h-10 w-10 shrink-0 items-center justify-center !border-[#D7232A]/60"><Phone aria-hidden="true" className="h-[18px] w-[18px]" /></span>
                <span className="min-w-0">
                  <span className="block text-[12px] font-medium leading-4 text-[#666666]">Call us</span>
                  <span className="block text-[16px] font-medium leading-6 tabular-nums text-[#202020]">{CONTACT.phone}</span>
                </span>
              </a>
              <a href={`mailto:${CONTACT.email}`} className={contactRow}>
                <span className="sn-ring flex h-10 w-10 shrink-0 items-center justify-center !border-[#D7232A]/60"><Mail aria-hidden="true" className="h-[18px] w-[18px]" /></span>
                <span className="min-w-0">
                  <span className="block text-[12px] font-medium leading-4 text-[#666666]">Email us</span>
                  <span className="block break-words text-[16px] font-medium leading-6 text-[#202020] [overflow-wrap:anywhere]">{CONTACT.email}</span>
                </span>
              </a>
            </div>
          </section>
        </div>
      </div>

      {/* Pinned to the bottom of the screen on phones; follows the content on tablets */}
      <div className="shrink-0 bg-[#FFFFFF]">
        <div className={CONTAINER}>
          <div className="border-t border-[#c6c6cb] pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
            <Button to="/contact" label="Contact Us" variant="red" onClick={onNavigate} className="min-h-12 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * NAVBAR
 * ========================================================================= */

const TRIGGERS: { key: MenuKey; label: string }[] = [
  { key: 'solutions', label: 'Solutions' },
  { key: 'industries', label: 'Industries' },
  { key: 'partners', label: 'Partners' },
  { key: 'company', label: 'Company' },
];

/* Nav pills. Hover, open and current page each look different; colour is the only thing that changes. */
const NAV_ITEM = 'relative inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-[clamp(0.75rem,0.45rem_+_0.55vw,1.2rem)] text-[clamp(0.875rem,0.8rem_+_0.15vw,0.96875rem)] font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#D7232A] focus-visible:ring-offset-2 motion-reduce:transition-none';
const navTone = (isOpen: boolean) => (isOpen ? 'bg-[#FCE7E8] text-[#B81C22]' : 'text-[#202020] hover:bg-[#FCE7E8] hover:text-[#B81C22]');
/* current page: pale red pill with red text (hover and the open menu use the same colours) */
const NAV_CURRENT = '!bg-[#FCE7E8] !text-[#B81C22] font-semibold';

/* ---- Search: a button in the bar opens a dialog. It also searches the menu content on the client, so it works before /search exists. ---- */
interface SearchRow { name: string; href: string; kind: string; desc?: string }
const SEARCH_INDEX: SearchRow[] = [
  ...solutionGroups.flatMap((g) => g.items.map((i) => ({ name: i.name, href: i.href, kind: 'Solution', desc: i.desc }))),
  ...industryGroups.flatMap((g) => g.items.map((i) => ({ name: i.name, href: i.href, kind: 'Industry', desc: i.desc }))),
  ...partnerGroups.flatMap((g) => g.items.map((n) => ({ name: n, href: partnerHref(n), kind: 'Partner' }))),
  ...COMPANY_LINKS.map((l) => ({ name: l.name, href: l.href, kind: 'Company' })),
  { name: 'GCC', href: '/gcc', kind: 'Page' },
];
const QUICK_LINKS: SearchRow[] = [
  { name: 'All solutions', href: '/solutions', kind: 'Browse', desc: 'Infrastructure, managed services and more' },
  { name: 'All industries', href: '/industries', kind: 'Browse', desc: 'Technology built around your sector' },
  { name: 'Partners', href: '/partners', kind: 'Browse', desc: 'The brands we work with' },
  { name: 'Contact Us', href: '/contact', kind: 'Talk to us', desc: 'Tell us what you need' },
];
/* BUZZ WORDS: what people type -> the partners that answer it. Edit to match what you actually sell. */
const PARTNER_KEYWORDS: Record<string, string> = {
  Apple: 'iphone ipad mac macbook imac airpods ios macos',
  Dell: 'server poweredge laptop latitude desktop workstation storage monitor',
  Lenovo: 'server thinksystem thinkpad laptop desktop workstation',
  HPE: 'server proliant storage aruba',
  HP: 'laptop elitebook desktop workstation printer',
  Asus: 'laptop motherboard',
  Acer: 'laptop monitor projector',
  Samsung: 'galaxy phone mobile tablet monitor ssd',
  Logitech: 'mouse keyboard webcam headset',
  Nvidia: 'gpu graphics rtx ai',
  Microsoft: 'windows office 365 teams surface',
  Adobe: 'photoshop illustrator premiere acrobat pdf',
  Autodesk: 'autocad revit maya cad bim',
  Bentley: 'microstation staad',
  AWS: 'amazon cloud',
  Azure: 'cloud',
  Unity: 'game 3d',
  'Unreal Engine': 'game 3d',
  Cisco: 'router switch wifi networking webex',
  Fortinet: 'firewall fortigate vpn security',
  'Palo Alto': 'firewall security',
  Yubico: 'yubikey mfa 2fa security',
  JAMF: 'mdm mac ipad',
};
/* Same idea for your own pages, by address. */
const PAGE_KEYWORDS: Record<string, string> = {
  '/solutions/it-infrastructure': 'server storage datacenter',
  '/solutions/networking-solutions': 'router switch wifi lan firewall',
  '/solutions/clould-solutions': 'aws azure hosting backup',
  '/solutions/device-deployment-mdm': 'mdm laptop iphone ipad mac',
  '/solutions/av-solutions': 'projector display speaker conference',
  '/solutions/it-asset-disposal': 'ewaste recycle recycling',
  '/solutions/hr-solutions': 'payroll attendance',
};
/* A dedicated page for a word always comes first, so Enter opens it. Add one only once the route exists, e.g.
   server: { name: 'Servers', href: '/solutions/servers', kind: 'Solution' }, */
const DEDICATED_PAGES: Record<string, SearchRow> = {};

const SUGGESTIONS = ['iPhone', 'Laptop', 'Server', 'Firewall', 'Cloud'];

const runSearch = (q: string): SearchRow[] => {
  const t = q.trim().toLowerCase();
  if (!t) return QUICK_LINKS;
  // "servers" and "laptops" count as "server" and "laptop"
  const words = t.split(/\s+/).map((w) => (w.length > 3 && w.endsWith('s') && !['windows', 'macos', 'ios'].includes(w) ? w.slice(0, -1) : w));
  // A word matches a buzz word exactly, or as its beginning once three letters are typed ("iph" -> iphone)
  const score = (keywords = '') => {
    const list = keywords.split(' ');
    return words.filter((w) => list.some((k) => k === w || (w.length >= 3 && k.startsWith(w)))).length;
  };
  const ranked = SEARCH_INDEX.map((r) => {
    const name = r.name.toLowerCase();
    const buzz = score(r.kind === 'Partner' ? PARTNER_KEYWORDS[r.name] : PAGE_KEYWORDS[r.href]);
    const rank = name.startsWith(t) ? 100 : buzz ? 10 * buzz + (r.kind === 'Partner' ? 1 : 0)
      : `${name} ${r.desc ?? ''} ${r.kind}`.toLowerCase().includes(t) ? 1 : 0;
    return { r, rank };
  }).filter((x) => x.rank > 0).sort((a, b) => b.rank - a.rank);
  const dedicated = words.map((w) => DEDICATED_PAGES[w]).filter((r): r is SearchRow => Boolean(r));
  const all = [...dedicated, ...ranked.map((x) => x.r)];
  return all.filter((r, i) => all.findIndex((o) => o.href === r.href) === i).slice(0, 8);
};

function SearchTrigger({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label="Search" aria-haspopup="dialog" title="Search (Ctrl K)"
      className={cx('flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D7232A] bg-[#FCE7E8] text-[#B81C22] outline-none transition-colors duration-200 hover:bg-[#D7232A] hover:text-white focus-visible:ring-2 focus-visible:ring-[#D7232A] focus-visible:ring-offset-2 motion-reduce:transition-none', className)}>
      <Search aria-hidden="true" className="h-5 w-5" strokeWidth={2.25} />
    </button>
  );
}

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [on, setOn] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const rows = useMemo(() => runSearch(q), [q]);

  // Mount first, then flip `on` two frames later, so the CSS transition has a starting state to animate from.
  useEffect(() => {
    if (open) {
      opener.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      let b = 0;
      const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setOn(true)); });
      return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); };
    }
    setOn(false);
    opener.current?.focus?.({ preventScroll: true });
    opener.current = null;
    const t = window.setTimeout(() => { setMounted(false); setQ(''); setActive(0); }, 420);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => { if (mounted && open) inputRef.current?.focus({ preventScroll: true }); }, [mounted, open]);

  /* Freeze the page behind the dialog WITHOUT hiding the scrollbar (hiding it makes the layout jump and removes a cue users rely on).
     So overflow is never touched. Instead: wheel and touch scrolling that starts outside the results list is cancelled, the list
     cannot chain its scroll to the page, and anything else that moves the page (keys, scripts) is snapped back. */
  useEffect(() => {
    if (!mounted) return undefined;
    const html = document.documentElement; const body = document.body;
    const top = { h: html.scrollTop, b: body.scrollTop }; const x = window.scrollX; const y = window.scrollY;

    const insideList = (t: EventTarget | null) => !!listRef.current && t instanceof Node && listRef.current.contains(t);
    const onWheel = (e: WheelEvent) => {
      const list = listRef.current;
      if (list && insideList(e.target) && list.scrollHeight > list.clientHeight) {
        const atTop = list.scrollTop <= 0; const atEnd = list.scrollTop + list.clientHeight >= list.scrollHeight - 1;
        if (!((e.deltaY < 0 && atTop) || (e.deltaY > 0 && atEnd))) return; // the list can still scroll that way: let it
      }
      e.preventDefault();
    };
    const onTouch = (e: TouchEvent) => { if (!insideList(e.target)) e.preventDefault(); };
    const onScroll = (e: Event) => {
      if (e.target instanceof Node && panelRef.current?.contains(e.target)) return; // the results list scrolling is fine
      if (html.scrollTop !== top.h) html.scrollTop = top.h;
      if (body.scrollTop !== top.b) body.scrollTop = top.b;
      if (window.scrollY !== y || window.scrollX !== x) window.scrollTo(x, y);
    };
    window.addEventListener('wheel', onWheel, { passive: false, capture: true });
    window.addEventListener('touchmove', onTouch, { passive: false, capture: true });
    document.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('wheel', onWheel, true);
      window.removeEventListener('touchmove', onTouch, true);
      document.removeEventListener('scroll', onScroll, true);
    };
  }, [mounted]);

  useEffect(() => { document.getElementById(`sn-opt-${active}`)?.scrollIntoView({ block: 'nearest' }); }, [active]);

  const go = (href: string) => { navigate(href); onClose(); };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => (i + 1) % Math.max(rows.length, 1)); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => (i - 1 + rows.length) % Math.max(rows.length, 1)); return; }
    if (e.key === 'Enter' && e.target === inputRef.current) { e.preventDefault(); const r = rows[active] ?? rows[0]; if (r) go(r.href); return; }
    if (e.key === 'Tab') { // keep focus inside the dialog: input <-> close button
      const f = panelRef.current?.querySelectorAll<HTMLElement>('input, button');
      if (!f || f.length === 0) return;
      const first = f[0]; const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };

  if (!mounted || typeof document === 'undefined') return null;
  return createPortal(
    <div className="sn sn-sback flex items-start justify-center px-4 pt-[min(14vh,7rem)]" data-on={on}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panelRef} role="dialog" aria-modal="true" aria-label="Search" onKeyDown={onKeyDown}
        className="sn-spanel w-full max-w-[40rem] overflow-hidden rounded-[28px] border border-white/70 bg-[#FFFFFF]/95 shadow-[0_40px_90px_-24px_rgba(10,10,14,.6)]">
        <div className="flex h-[4.25rem] items-center gap-3 border-b border-[#EEEEEE] px-5">
          <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-[#D7232A]" />
          <input ref={inputRef} type="search" role="combobox" aria-expanded="true" aria-controls="sn-results" aria-autocomplete="list"
            aria-activedescendant={rows.length ? `sn-opt-${active}` : undefined} aria-label="Search" placeholder="Search solutions, industries, partners…"
            value={q} onChange={(e) => { setQ(e.target.value); setActive(0); }} autoComplete="off" spellCheck={false} enterKeyHint="go"
            className="min-w-0 flex-1 bg-transparent text-[17px] text-[#202020] outline-none placeholder:text-[#6b6b72] [&::-webkit-search-cancel-button]:hidden" />
          <button type="button" onClick={onClose} aria-label="Close search" title="Close (Esc)"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d4d4d9] bg-white text-[#4a4a50] outline-none transition-colors hover:border-[#D7232A] hover:text-[#D7232A] focus-visible:ring-2 focus-visible:ring-[#D7232A]">
            <X aria-hidden="true" className="h-[18px] w-[18px]" />
          </button>
        </div>
        <div ref={listRef} className="sn-scroll max-h-[min(55vh,26rem)] overflow-y-auto overscroll-contain p-2">
          {rows.length > 0 ? (
            <p className={cx('px-3 pb-1 pt-2', TEXT.label)}>{q.trim() ? 'Results' : 'Quick links'}</p>
          ) : (
            <div className="px-3 pb-1 pt-3">
              <p className="break-words text-[16px] font-semibold text-[#202020]">No results for “{q.trim()}”</p>
              <p className="mt-1 text-[14px] text-[#666666]">Try one of these, or <Link to="/contact" onClick={onClose} className="text-[#B81C22] underline underline-offset-4">ask our team</Link>.</p>
            </div>
          )}
          <p className="sr-only" aria-live="polite">{rows.length} {rows.length === 1 ? 'result' : 'results'}</p>
          <ul id="sn-results" role="listbox" aria-label="Search results">
            {rows.map((r, i) => (
              <li key={`${r.kind}-${r.href}`} id={`sn-opt-${i}`} role="option" aria-selected={i === active}>
                <Link to={r.href} tabIndex={-1} onClick={onClose} onMouseMove={() => { if (i !== active) setActive(i); }}
                  className={cx('flex items-center justify-between gap-4 rounded-2xl px-3 py-2.5 outline-none transition-colors duration-150 motion-reduce:transition-none', i === active && 'bg-[#F6F6F6]')}>
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] font-medium text-[#202020]">{r.name}</span>
                    {r.desc && <span className="block truncate text-[13px] text-[#666666]">{r.desc}</span>}
                  </span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="text-[11px] font-medium tracking-tight text-[#6b6b72]">{r.kind}</span>
                    <span className={cx('text-[#D7232A]', i === active ? 'visible' : 'invisible')}><ArrowRight /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {(!q.trim() || rows.length === 0) && (
            <div className="px-3 pb-2 pt-3">
              <p className="mb-2 text-[14px] font-medium text-[#666666]">Suggested searches</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((w) => (
                  <button key={w} type="button" onClick={() => { setQ(w); setActive(0); inputRef.current?.focus(); }}
                    className="rounded-full border border-[#D7232A]/40 bg-[#FCE7E8] px-3.5 py-1.5 text-[14px] font-medium text-[#B81C22] outline-none transition-colors hover:bg-[#D7232A] hover:text-white focus-visible:ring-2 focus-visible:ring-[#D7232A]">
                    {w}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-[#EEEEEE] px-5 py-2.5 text-[12px] text-[#666666]">
          <span>↑ ↓ to move &nbsp;·&nbsp; Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export const Navbar = () => {
  const [open, setOpen] = useState<MenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const { pathname } = useLocation();
  const wrap = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(0);
  const pinned = useRef<MenuKey | null>(null);
  const triggers = useRef<Partial<Record<MenuKey, HTMLButtonElement | null>>>({});

  const closeAll = useCallback(() => {
    window.clearTimeout(timer.current);
    pinned.current = null;
    setOpen(null);
    setMobileOpen(false);
  }, []);

  const schedule = useCallback((key: MenuKey | null, delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (key === null && pinned.current) return; // a clicked-open menu stays until Esc, outside click or another item
      if (key !== null) pinned.current = null;
      setOpen(key);
    }, delay);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openSearch = useCallback(() => { closeAll(); setSearchOpen(true); }, [closeAll]);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  // Ctrl/Cmd+K opens search anywhere; "/" does too, unless you are typing in a field.
  useEffect(() => {
    const h = (e: globalThis.KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
      else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); openSearch(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [openSearch]);

  useEffect(() => { closeAll(); setMobileSection(null); }, [pathname, closeAll]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Leaving the desktop width with the drawer open would strand it, so close it.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1280px)');
    const h = () => { if (mq.matches) setMobileOpen(false); };
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Escape') return;
    const was = open;
    closeAll();
    if (was) triggers.current[was]?.focus();
  };

  // Keyboard users: ArrowDown on a menu button opens it and moves focus to its first link, so they do not have to
  // Tab through the rest of the bar to reach the panel (the panel sits after the bar in the page order).
  const focusPanel = useCallback(() => {
    let tries = 0;
    const tick = () => {
      const layer = wrap.current?.querySelector<HTMLElement>('.sn-layer[data-on="true"]');
      const first = layer && !layer.hasAttribute('inert') ? layer.querySelector<HTMLElement>('a[href], button:not([disabled])') : null;
      if (first) { first.focus({ preventScroll: true }); return; }
      if (tries++ < 20) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, []);

  const onTriggerClick = (key: MenuKey) => {
    window.clearTimeout(timer.current);
    if (open === key && pinned.current === key) { pinned.current = null; setOpen(null); return; }
    pinned.current = key;
    setOpen(key);
  };

  const activeKey: string | null =
    pathname === '/' ? 'home' : pathname.startsWith('/about') ? 'about' : pathname.startsWith('/gcc') ? 'gcc'
    : pathname.startsWith('/solutions') ? 'solutions' : pathname.startsWith('/industries') ? 'industries'
    : pathname.startsWith('/partners') ? 'partners' : /^\/(careers|newsroom|resources|milestones|events|faqs|support|contact)/.test(pathname) ? 'company' : null;
  const current = (k: string) => activeKey === k;

  /* Glass only while scrolled AND no menu is open */
  const glass = scrolled && open === null && !mobileOpen;
  const onNavigate = closeAll;
  const backdropOpen = open !== null || mobileOpen;

  /* Tell the page a navbar layer is open, so the chat widget rule in NAV_CSS can hide the bot (see CHAT_WIDGETS). */
  const navOpen = backdropOpen || searchOpen;
  useEffect(() => {
    const root = document.documentElement;
    if (navOpen) root.setAttribute('data-sn-nav-open', 'true'); else root.removeAttribute('data-sn-nav-open');
    return () => root.removeAttribute('data-sn-nav-open');
  }, [navOpen]);

  return (
    <>
      <style>{NAV_CSS}</style>

      {/* Utility bar. Scrolls away; only the main bar is sticky. */}
      <div className="sn-top hidden text-[13px] font-medium text-white md:block min-[1536px]:text-sm">
        <div className={cx(CONTAINER, 'relative z-[1] flex h-9 items-center justify-between')}>
          <div className="flex items-center gap-[clamp(1.5rem,0.75rem_+_2vw,2.5rem)]">
            <a href={`tel:${CONTACT.tel}`} className="flex min-h-9 items-center gap-2.5 rounded-sm tabular-nums outline-none transition-colors duration-200 hover:text-white hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none">
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
              {CONTACT.phone}
            </a>
            <a href={`mailto:${CONTACT.email}`} className="flex min-h-9 items-center gap-2.5 rounded-sm tabular-nums outline-none transition-colors duration-200 hover:text-white hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none">
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              {CONTACT.email}
            </a>
          </div>
          <p>Trusted IT Partner</p>
        </div>
      </div>

      <div ref={wrap} className="sn sticky top-0 z-50" onKeyDown={onKeyDown}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') schedule(null, 220); }}
        onPointerEnter={() => window.clearTimeout(timer.current)}
        onBlur={(e) => { if (!wrap.current?.contains(e.relatedTarget as Node | null) && !pinned.current) setOpen(null); }}>
        <nav aria-label="Primary" data-scrolled={scrolled} data-glass={glass}
          className="sn-bar relative">
          {/* Three-column grid: logo | centred menu | actions. The menu stays in the middle of the page whatever the sides weigh. */}
          <div className={cx(CONTAINER, 'grid h-16 grid-cols-[1fr_auto] items-center gap-6 xl:h-[4.5rem] xl:grid-cols-[1fr_auto_1fr]')}>
            <Link to="/" onClick={onNavigate} aria-label="Sniper India home" className="flex shrink-0 items-center justify-self-start rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-[#D7232A] focus-visible:ring-offset-4">
              <img src={sniperLogo} alt="Sniper" width={140} height={48} decoding="async" className="h-9 w-auto object-contain xl:h-11" />
            </Link>

            {/* Desktop */}
            <ul className="hidden items-center gap-[clamp(0.125rem,0.5vw-0.25rem,0.5rem)] xl:flex">
              {TOP_LINKS.map((l) => (
                <li key={l.key}>
                  <Link to={l.href} onClick={onNavigate} aria-current={current(l.key) ? 'page' : undefined}
                    onPointerEnter={(e) => { if (e.pointerType === 'mouse') schedule(null, 120); }}
                    className={cx(NAV_ITEM, navTone(false), current(l.key) && NAV_CURRENT)}>
                    {l.label}
                  </Link>
                </li>
              ))}
              {TRIGGERS.map((t) => {
                const isOpen = open === t.key;
                return (
                  <li key={t.key}>
                    <button type="button" ref={(el) => { triggers.current[t.key] = el; }} aria-expanded={isOpen} aria-controls="mega-panel" aria-haspopup="true"
                      onPointerEnter={(e) => { if (e.pointerType === 'mouse') schedule(t.key, open ? 0 : 110); }}
                      onClick={() => onTriggerClick(t.key)}
                      onKeyDown={(e) => {
                        if (e.key !== 'ArrowDown') return;
                        e.preventDefault();
                        if (open !== t.key) { window.clearTimeout(timer.current); pinned.current = t.key; setOpen(t.key); }
                        focusPanel();
                      }}
                      className={cx(NAV_ITEM, navTone(isOpen), !isOpen && current(t.key) && NAV_CURRENT)}>
                      {t.label}
                      <ChevronDown aria-hidden="true" className={cx('h-[15px] w-[15px] transition-transform duration-200 motion-reduce:transition-none', isOpen && 'rotate-180')} />
                    </button>
                  </li>
                );
              })}
              <li>
                <Link to="/gcc" onClick={onNavigate} aria-current={current('gcc') ? 'page' : undefined}
                  onPointerEnter={(e) => { if (e.pointerType === 'mouse') schedule(null, 120); }}
                  className={cx(NAV_ITEM, navTone(false), current('gcc') && NAV_CURRENT)}>
                  GCC
                </Link>
              </li>
            </ul>

            <div className="hidden items-center justify-self-end gap-3 xl:flex">
              <SearchTrigger onClick={openSearch} />
              <Button to="/contact" label="Contact Us" variant="red" onClick={onNavigate} className="!px-7" />
            </div>

            {/* Tablet and phone */}
            <div className="flex items-center justify-self-end gap-2 xl:hidden">
              <SearchTrigger onClick={openSearch} className={mobileOpen ? 'hidden' : undefined} />
              <Button to="/contact" label="Contact" variant="red" onClick={onNavigate} className={mobileOpen ? 'hidden' : 'hidden !px-5 !py-2.5 sm:inline-flex'} />
              <button type="button" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} aria-controls="mobile-menu"
                onClick={() => { setOpen(null); setMobileOpen((v) => !v); }}
                className={cx('flex h-11 w-11 items-center justify-center rounded-full outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#D7232A] motion-reduce:transition-none', mobileOpen ? 'bg-black/[0.07] hover:bg-black/10' : 'hover:bg-black/5')}>
                {mobileOpen ? <X aria-hidden="true" className="h-6 w-6" /> : <Menu aria-hidden="true" className="h-6 w-6" />}
              </button>
            </div>
          </div>

          <MegaShell open={open}>
            {(k) =>
              k === 'solutions' ? (
                <GroupsPanel id="solutions" groups={solutionGroups} onNavigate={onNavigate} />
              ) : k === 'industries' ? (
                <GroupsPanel id="industries" groups={industryGroups} onNavigate={onNavigate} />
              ) : k === 'partners' ? (
                <PartnersPanel onNavigate={onNavigate} />
              ) : (
                <CompanyPanel onNavigate={onNavigate} />
              )
            }
          </MegaShell>

          <MobileDrawer open={mobileOpen} section={mobileSection} setSection={setMobileSection} onNavigate={onNavigate}
            search={
              <button type="button" onClick={openSearch} aria-haspopup="dialog"
                className="flex h-11 w-full items-center gap-2.5 rounded-full border border-[#bdbdc3] bg-transparent px-3.5 text-left text-[14px] font-medium leading-[1.45] text-[#585858] outline-none focus-visible:ring-2 focus-visible:ring-[#D7232A]">
                <Search aria-hidden="true" className="h-[18px] w-[18px] text-[#D7232A]" />Search
              </button>
            } />
        </nav>
      </div>

      {/* Dims the page under the open menu. Clicking it closes the menu. */}
      <div className="sn-back" data-open={backdropOpen} aria-hidden="true" onClick={closeAll} />

      <SearchDialog open={searchOpen} onClose={closeSearch} />
    </>
  );
};

export default Navbar;