import { Layout } from '@/components/Layout';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

/**
 * Sniper Resources.   Route: /company/resources
 *
 * Glass folders > dialog of thumbnails > preview (PDFs open inside the dialog). State lives in the address
 * (?folder=tools&file=0), so every file can be shared and the Back button works.
 *
 * TO ADD A PDF: put it in /public/downloads/ and add one line to any folder in FOLDERS:
 *   { name: 'Company profile', text: 'Who we are and what we do', type: 'PDF',
 *     href: '/downloads/company-profile.pdf', thumb: '/downloads/covers/company-profile.webp' },
 * `thumb` (a picture of page one, about 600 x 780) is optional.
 */

/* =============================================================================
 * CONTENT
 * ========================================================================== */

type FileType = 'Page' | 'Guide' | 'Support' | 'Tool' | 'PDF';
interface Resource {
  name: string;
  text: string;
  href: string;
  type: FileType;
  /** Cover image for the thumbnail, e.g. '/downloads/covers/brochure.webp'. Without one, a cover is drawn. */
  thumb?: string;
}
interface Folder {
  id: string;
  title: string;
  text: string;
  files: Resource[];
}

const page = (name: string, href: string, text: string): Resource => ({ name, href, text, type: 'Page' });
const support = (name: string, href: string, text: string): Resource => ({ name, href, text, type: 'Support' });

const FOLDERS: Folder[] = [
  {
    id: 'solutions',
    title: 'Solution guides',
    text: 'What we plan, deploy and manage.',
    files: [
      page('IT infrastructure', '/solutions/it-infrastructure', 'Servers, storage and compute'),
      page('Networking', '/solutions/networking-solutions', 'Enterprise network design'),
      page('Cloud', '/solutions/clould-solutions', 'Scalable cloud services'),
      page('Managed IT services', '/solutions/managed-it-services', 'End-to-end IT support'),
      page('IT consulting', '/solutions/it-consulting', 'Technology strategy and advice'),
      page('Device deployment and MDM', '/solutions/device-deployment-mdm', 'Device lifecycle management'),
      page('HR solutions', '/solutions/hr-solutions', 'Simpler HR operations'),
      page('Payment services', '/solutions/payment-services', 'Secure payment processing'),
      page('AV solutions', '/solutions/av-solutions', 'Professional AV systems'),
      page('IT asset disposal', '/solutions/it-asset-disposal', 'Secure, responsible disposal'),
    ],
  },
  {
    id: 'industries',
    title: 'Industry guides',
    text: 'Technology shaped around your sector.',
    files: [
      page('IT, ITES and infrastructure', '/industries/it-ites-infra', 'Infrastructure management'),
      page('AR, VR, MR and XR', '/industries/ar-vr-mr-xr', 'Extended reality technology'),
      page('Media and entertainment', '/industries/media-and-entertainment', 'Production and broadcast'),
      page('Government', '/industries/government', 'Secure public sector IT'),
      page('AEC', '/industries/aec', 'Design and construction'),
      page('Manufacturing and automotive', '/industries/manufacturing-automotive', 'Industrial IT and automation'),
      page('Healthcare and pharma', '/industries/healthcare-pharma', 'Medical technology and compliance'),
      page('Education', '/industries/education', 'Digital learning'),
    ],
  },
  {
    id: 'partners',
    title: 'Partner products',
    text: 'The brands we work with.',
    files: [
      ...(
        [
          ['Apple', 'apple'], ['Microsoft', 'microsoft'], ['Dell', 'dell'], ['HP', 'hp'], ['Lenovo', 'lenovo'],
          ['Adobe', 'adobe'], ['Autodesk', 'autodesk'], ['Bentley', 'bentley'], ['AWS', 'aws'], ['Azure', 'azure'],
          ['Cisco', 'cisco'], ['Fortinet', 'fortinet'], ['Palo Alto', 'Paloalto'],
        ] as const
      ).map(([name, slug]) => page(name, `/partners/${slug}`, `${name} solutions from Sniper`)),
      page('All partners', '/partners', 'Browse the full list'),
    ],
  },
  {
    id: 'support',
    title: 'Product support',
    text: 'Official help from each maker.',
    files: [
      support('Apple Business User Guide', 'https://support.apple.com/guide/business/', 'Set up and manage Apple devices for work'),
      support('Apple Platform Deployment', 'https://support.apple.com/guide/deployment/welcome/web', 'Deploy iPhone, iPad and Mac'),
      support('Microsoft Learn', 'https://learn.microsoft.com/', 'Documentation and training'),
      support('Dell Support', 'https://www.dell.com/support', 'Drivers, manuals and warranty'),
      support('HP Support', 'https://support.hp.com/', 'Drivers, manuals and warranty'),
      support('Lenovo Support', 'https://support.lenovo.com/', 'Drivers, manuals and warranty'),
      support('Adobe Help Center', 'https://helpx.adobe.com/', 'Product help and tutorials'),
      support('Autodesk Help', 'https://help.autodesk.com/', 'Product documentation'),
      support('Cisco Support', 'https://www.cisco.com/c/en/us/support/index.html', 'Product documentation and downloads'),
      support('Fortinet Document Library', 'https://docs.fortinet.com/', 'Admin guides and release notes'),
    ],
  },
  {
    id: 'updates',
    title: 'News and events',
    text: 'What is new at Sniper.',
    files: [
      { name: 'Blog', href: 'https://blog.sniperindia.com/', text: 'IT insights and guides', type: 'Guide' },
      page('Newsroom', '/company/newsroom', 'Company announcements'),
      page('Events', '/company/events', 'Meet us at our next event'),
      page('Milestones', '/company/milestones', 'Our history'),
    ],
  },
  {
    id: 'tools',
    title: 'Tools and help',
    text: 'Estimate, ask and check the terms.',
    files: [
      { name: 'TCO calculator', href: '/company/tco-calculator', text: 'Estimate total cost of ownership', type: 'Tool' },
      page('Contact our team', '/contact', 'Tell us what you need'),
      page('About Sniper', '/company/about', 'Who we are'),
      page('Careers', '/company/careers', 'Work with us'),
      page('Privacy', '/privacy', 'How we handle your data'),
      page('Terms and conditions', '/terms', 'Terms of use'),
    ],
  },
];

const EMAIL = 'enquiry@sniperindia.com';
const PAGE_TITLE = 'Resources | Sniper Systems';

/* =============================================================================
 * PICTURES AND SEARCH WORDS, looked up by the file's address
 * ========================================================================== */

const img = (p: string) => `https://i.postimg.cc/${p}`;
// Real photos only. A file with no picture gets a plain typographic cover.
const PHOTOS: Record<string, string> = {
  '/solutions/av-solutions': img('kgWL7m9R/av.jpg'),
  '/solutions/clould-solutions': img('8k2SGwW4/cloud.jpg'),
  '/solutions/it-asset-disposal': img('4xwqY1K2/it-diposal.jpg'),
  '/solutions/it-infrastructure': img('KvDsW55G/infra.jpg'),
  '/solutions/it-consulting': img('zvSp9JT1/consult.jpg'),
  '/solutions/managed-it-services': img('qBXLBv6x/manages.jpg'),
  '/solutions/networking-solutions': img('gk2vYqWV/network.jpg'),
  '/solutions/device-deployment-mdm': img('s2YBPvzz/mdm.jpg'),
  '/solutions/hr-solutions': img('X7x65Wm5/15983b38-84f3-496f-9a7e-4b261cc15c48.jpg'),
};

const wiki = (p: string) => `https://upload.wikimedia.org/wikipedia/commons/${p}`;
const BRANDS: Record<string, string> = {
  apple: wiki('f/fa/Apple_logo_black.svg'),
  microsoft: wiki('9/96/Microsoft_logo_%282012%29.svg'),
  dell: wiki('1/18/Dell_logo_2016.svg'),
  hp: wiki('a/ad/HP_logo_2012.svg'),
  lenovo: wiki('c/c9/Lenovo_%282015%29.svg'),
  adobe: wiki('9/90/Adobe_Corporate_wordmark.svg'),
  autodesk: wiki('4/41/Autodesk_Logo_2021.svg'),
  cisco: wiki('0/08/Cisco_logo_blue_2016.svg'),
  aws: wiki('9/93/Amazon_Web_Services_Logo.svg'),
};
/** Partner pages and maker support sites show that brand's logo. */
const logoFor = (href: string) => {
  const key = Object.keys(BRANDS).find((b) => href === `/partners/${b}` || new RegExp(`^https://[^/]*\\b${b}\\.com`).test(href));
  return key ? BRANDS[key] : undefined;
};

// Words people type that are not in the title. Add your own: this is what makes search feel clever.
const KEYWORDS: Record<string, string> = {
  '/solutions/it-infrastructure': 'server storage data center datacenter hardware backup',
  '/solutions/networking-solutions': 'wifi lan wan switch router firewall connectivity',
  '/solutions/clould-solutions': 'aws azure migration hosting saas',
  '/solutions/managed-it-services': 'amc helpdesk outsourcing maintenance monitoring',
  '/solutions/device-deployment-mdm': 'laptop ipad mac mobile enrolment jamf intune onboarding',
  '/solutions/av-solutions': 'meeting room video conference projector display audio',
  '/solutions/it-asset-disposal': 'ewaste e-waste recycling old laptop data wipe',
  '/solutions/payment-services': 'pos checkout billing',
  '/partners/apple': 'mac macbook ipad iphone laptop',
  '/partners/dell': 'laptop desktop server workstation',
  '/partners/hp': 'laptop desktop printer workstation',
  '/partners/lenovo': 'laptop desktop thinkpad server',
  '/partners/microsoft': 'office 365 windows teams licence license',
  '/partners/adobe': 'photoshop creative cloud acrobat pdf design',
  '/partners/autodesk': 'autocad revit maya 3ds cad bim',
  '/partners/bentley': 'geospatial civil infrastructure cad',
  '/partners/cisco': 'network switch router firewall security',
  '/partners/fortinet': 'firewall security cybersecurity vpn',
  '/partners/Paloalto': 'firewall security cybersecurity',
  '/company/tco-calculator': 'cost price budget estimate quote',
  '/contact': 'price quote sales enquiry phone email',
  '/company/careers': 'job jobs hiring vacancy',
  '/privacy': 'data policy cookies gdpr dpdp',
};

interface Hit { folder: Folder; file: Resource; index: number; score: number }
const ALL = FOLDERS.flatMap((folder) => folder.files.map((file, index) => ({ folder, file, index })));
const words = (t: string) => t.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** True when a and b differ by one typo (a wrong, missing, extra or swapped letter). */
const oneTypo = (a: string, b: string) => {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
};

/** Every word typed must match somewhere. Title beats keyword beats description; a single typo is forgiven. */
function search(query: string): Hit[] {
  const terms = words(query);
  if (!terms.length) return [];
  return ALL.flatMap((item) => {
    const fields: [string[], number][] = [
      [words(item.file.name), 8], [words(KEYWORDS[item.file.href] ?? ''), 5],
      [words(item.file.text), 3], [words(`${item.folder.title} ${item.file.type}`), 2],
    ];
    let score = 0;
    for (const term of terms) {
      let best = 0;
      for (const [list, weight] of fields) {
        for (const w of list) {
          const hit = w.startsWith(term) ? weight : term.length > 3 && oneTypo(term, w) ? weight / 2 : 0;
          if (hit > best) best = hit;
        }
      }
      if (!best) return [];
      score += best;
    }
    return [{ ...item, score }];
  }).sort((a, b) => b.score - a.score);
}

/* =============================================================================
 * ART: each folder's artwork is a tiny SVG drawn in code (liquid stripes), so there is nothing to download.
 * ========================================================================== */

const art = (colors: string[], seed: number) => {
  const stripes = Array.from({ length: 12 }, (_, i) =>
    `<rect x="-200" y="${-240 + i * 62}" width="800" height="${26 + ((i * 13 + seed * 5) % 44)}" fill="${colors[(i + seed) % colors.length]}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="320" viewBox="0 0 400 320">` +
    `<filter id="f" x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency=".004 .006" numOctaves="1" seed="${seed}"/>` +
    `<feDisplacementMap in="SourceGraphic" scale="170" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="2.5"/></filter>` +
    `<rect width="400" height="320" fill="${colors[0]}"/><g filter="url(#f)"><g transform="rotate(${20 + seed * 9} 200 160)">${stripes}</g></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

interface Look { art: string; tone: string; dark?: boolean }
const LOOKS: Record<string, Look> = {
  solutions: { tone: '#8E241D', art: art(['#7a1d18', '#dd372b', '#f3d9d4', '#24304a', '#f29b8f'], 3) },
  industries: { tone: '#1F3552', art: art(['#1f3552', '#7f9cc0', '#eef1f6', '#b8433a', '#46668f'], 5) },
  partners: { tone: '#141416', art: art(['#141416', '#dd372b', '#ff9a76', '#1f3b3d', '#5c130f'], 8),  },
  support: { tone: '#4A463F', art: art(['#d9d5cd', '#f6f4f0', '#a9a398', '#ffffff', '#dd372b'], 2) },
  updates: { tone: '#3B2A4D', art: art(['#2a1a3a', '#e8774f', '#f6d7b0', '#6b3f73', '#141416'], 11) },
  tools: { tone: '#173A38', art: art(['#0d1b1e', '#2f6f6a', '#dd372b', '#101012', '#d8e3dd'], 6),  },
};

/* =============================================================================
 * STYLES
 * ========================================================================== */

const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ');
const CONTAINER = 'mx-auto w-full max-w-[96rem] px-[clamp(1rem,0.5rem_+_2.6vw,4rem)]';
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DD372B]';
const EASE = 'cubic-bezier(.22,1,.36,1)';

const BACK = 'M0 .2C0 .16 .03 .125 .07 .125H.43C.5 .125 .5 0 .57 0H.93C.97 0 1 .035 1 .08V.92C1 .965 .97 1 .93 1H.07C.03 1 0 .965 0 .92Z';
const FRONT = 'M0 .11C0 .05 .03 .002 .07 .002H.35C.43 .002 .43 .165 .51 .165H.93C.97 .165 .998 .21 .998 .27V.89C.998 .95 .97 .998 .93 .998H.07C.03 .998 .002 .95 .002 .89Z';

const CSS =
  `.rs{font-family:'Plus Jakarta Sans',ui-sans-serif,system-ui,sans-serif}` +
  `.rs-dots{background-image:radial-gradient(rgba(20,20,20,.14) 1px,transparent 1.2px);background-size:22px 22px}` +
  `.rs-front{clip-path:url(#rs-front);background:rgba(255,255,255,.72);-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6)}` +
  `.rs-front[data-dark]{background:rgba(16,16,18,.68)}` +
  `@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.rs-front{background:rgba(250,250,250,.96)}.rs-front[data-dark]{background:rgba(22,22,24,.96)}}` +
  `.rs-back{clip-path:url(#rs-back)}` +
  `.rs-move{transition:transform .7s ${EASE},opacity .5s ease,box-shadow .5s ease}` +
  `.rs-sheet{transform:translateY(0) rotate(var(--r))}` +
  `.rs-folder:focus-visible .rs-sheet{transform:translate(var(--x),-17%) rotate(calc(var(--r) * 2.2))}` +
  `.rs-folder:focus-visible .rs-lid{transform:perspective(900px) rotateX(-16deg)}` +
  `@media (hover:hover){.rs-folder:hover .rs-sheet{transform:translate(var(--x),-17%) rotate(calc(var(--r) * 2.2))}` +
  `.rs-folder:hover .rs-lid{transform:perspective(900px) rotateX(-16deg)}.rs-folder:hover{transform:translateY(-6px)}}` +
  `.rs-dialog{padding:0;border:0;background:transparent;width:min(64rem,calc(100% - 1.5rem));max-width:none;max-height:none;overflow:visible}` +
  `.rs-dialog::backdrop{background:rgba(14,14,18,.5);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}` +
  `.rs-scroll{scrollbar-width:thin;scrollbar-color:rgba(20,20,20,.4) transparent}` +
  `@media (prefers-reduced-motion:reduce){.rs *{transition-duration:.01ms!important;transition-delay:0s!important}}`;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =============================================================================
 * ICONS AND PICTURES
 * ========================================================================== */

const PATHS = {
  close: 'M6 6l12 12M18 6L6 18',
  open: 'M7 17L17 7M8 7h9v9',
  back: 'M19 12H5m6-6l-6 6 6 6',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm5 12l4 4',
  download: 'M12 4v11m-5-5l5 5 5-5M5 20h14',
};
const Icon = ({ name, className }: { name: keyof typeof PATHS; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cx('h-5 w-5 shrink-0', className)}>
    <path d={PATHS[name]} />
  </svg>
);

/** A real photo or brand logo when there is one; otherwise a quiet flat cover in the folder's colour. */
function Cover({ file, look }: { file: Resource; look: Look }) {
  const [broken, setBroken] = useState(false);
  const photo = file.thumb ?? PHOTOS[file.href];
  const src = photo ?? logoFor(file.href);
  if (src && !broken) {
    return <img src={src} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)}
      className={cx('h-full w-full', photo ? 'object-cover' : 'bg-[#F2F2F4] object-contain p-[18%]')} />;
  }
  return (
    <span aria-hidden="true" className="flex h-full w-full items-center justify-center text-white" style={{ backgroundColor: look.tone }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" className="h-[42%] w-[42%] max-h-24 opacity-90">
        <path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5" />
      </svg>
    </span>
  );
}

/* =============================================================================
 * FOLDER
 * ========================================================================== */

const SHEETS = [
  { left: '8%', r: '-4deg', x: '-6%' },
  { left: '52%', r: '4deg', x: '6%' },
  { left: '30%', r: '0deg', x: '0%' },
];

const Edge = ({ d, stroke }: { d: string; stroke: string }) => (
  <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
    <path d={d} fill="none" stroke={stroke} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
  </svg>
);

function FolderCard({ folder, onOpen }: { folder: Folder; onOpen: (e: MouseEvent<HTMLButtonElement>) => void }) {
  const look = LOOKS[folder.id] ?? LOOKS.solutions;
  return (
    <button type="button" onClick={onOpen} aria-haspopup="dialog" className={cx('rs-folder rs-move relative isolate block aspect-[5/4] w-full rounded-[24px] text-left', FOCUS)}>
      <span aria-hidden="true" className="absolute inset-x-[6%] bottom-0 top-1/2 -z-10 rounded-[24px] shadow-[0_34px_50px_-14px_rgba(20,20,30,.4)]" />
      <span aria-hidden="true" className="rs-back absolute inset-0 bg-cover bg-center" style={{ backgroundImage: look.art }} />
      {folder.files.slice(0, 3).map((f, i) => (
        <span key={f.href} aria-hidden="true" className="rs-sheet rs-move absolute top-[15%] block h-[64%] w-[40%] overflow-hidden rounded-[10px] shadow-[0_8px_20px_-6px_rgba(0,0,0,.4)]"
          style={{ left: SHEETS[i].left, '--r': SHEETS[i].r, '--x': SHEETS[i].x, transitionDelay: `${i * 45}ms` } as CSSProperties}>
          <Cover file={f} look={look} />
        </span>
      ))}
      <span className="rs-lid rs-move absolute inset-x-0 bottom-0 block h-[62%] origin-bottom">
        <span data-dark={look.dark ? '' : undefined} className="rs-front absolute inset-0" />
        <Edge d={FRONT} stroke={look.dark ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.95)'} />
        <span className={cx('absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-[clamp(1rem,.6rem_+_1.2vw,1.75rem)]', look.dark ? 'text-white' : 'text-[#141414]')}>
          <span className="min-w-0">
            <span className="block text-[clamp(1.125rem,.9rem_+_.7vw,1.5rem)] font-semibold leading-tight tracking-tighter">{folder.title}</span>
            <span className={cx('mt-1.5 block text-[.8125rem] font-medium tabular-nums', look.dark ? 'text-white/70' : 'text-black/60')}>{folder.files.length} items</span>
          </span>
          <span aria-hidden="true" className={cx('flex h-[clamp(2.75rem,2rem_+_2vw,3.75rem)] w-[clamp(2.75rem,2rem_+_2vw,3.75rem)] shrink-0 items-center justify-center rounded-full shadow-[0_8px_16px_-8px_rgba(0,0,0,.6)]',
            look.dark ? 'bg-white text-[#141414]' : 'bg-gradient-to-b from-[#333338] to-[#0b0b0c] text-white')}>
            <Icon name="open" />
          </span>
        </span>
      </span>
    </button>
  );
}

/* =============================================================================
 * DIALOG: file list on the left, preview on the right. On phones the preview is a second screen.
 * Native <dialog>: focus is trapped, Esc closes and focus returns. The page scrollbar is never hidden.
 * ========================================================================== */

interface DialogProps {
  folder: Folder;
  fileIndex: number | null;
  onFile: (i: number) => void;
  onList: () => void;
  onClose: () => void;
}

const PILL = cx('inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[.9375rem] font-medium transition-colors', FOCUS);
const ROUND = cx('flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#141414] transition-colors hover:bg-[#141414] hover:text-white', FOCUS);

function Actions({ file }: { file: Resource }) {
  const primary = cx(PILL, 'bg-[#141414] text-white hover:bg-[#DD372B]');
  const external = /^https?:/.test(file.href);
  if (/\.pdf($|\?)/i.test(file.href)) {
    return (
      <>
        <a href={file.href} download className={primary}>Download PDF <Icon name="download" /></a>
        <a href={file.href} target="_blank" rel="noopener noreferrer" className={cx(PILL, 'border border-black/20 hover:border-[#141414]')}>View <Icon name="open" /></a>
      </>
    );
  }
  return external
    ? <a href={file.href} target="_blank" rel="noopener noreferrer" className={primary}>Visit {new URL(file.href).hostname.replace('www.', '')} <Icon name="open" /></a>
    : <Link to={file.href} className={primary}>Open page <Icon name="open" /></Link>;
}

function FolderDialog({ folder, fileIndex, onFile, onList, onClose }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const look = LOOKS[folder.id] ?? LOOKS.solutions;
  const current = fileIndex ?? 0;
  const file = folder.files[current];
  const showPreview = fileIndex !== null; // only matters on phones

  useLayoutEffect(() => {
    const d = ref.current;
    if (!d) return undefined;
    const opener = document.activeElement as HTMLElement | null;
    if (!d.open) d.showModal();
    if (!reducedMotion()) panel.current?.animate?.([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
    return () => { d.close(); opener?.focus({ preventScroll: true }); };
  }, []);

  // Stop the page behind from scrolling without hiding its scrollbar.
  useEffect(() => {
    const block = (e: Event) => {
      for (let el = e.target as HTMLElement | null; el && el !== ref.current; el = el.parentElement) {
        if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return;
      }
      e.preventDefault();
    };
    window.addEventListener('wheel', block, { passive: false });
    window.addEventListener('touchmove', block, { passive: false });
    return () => { window.removeEventListener('wheel', block); window.removeEventListener('touchmove', block); };
  }, []);

  const move = (to: number) => {
    const next = (to + folder.files.length) % folder.files.length;
    onFile(next);
    ref.current?.querySelector<HTMLElement>(`[data-row="${next}"]`)?.focus();
  };

  return (
    <dialog ref={ref} aria-labelledby="rs-dialog-title" className="rs rs-dialog"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDown={(e) => {
        e.stopPropagation(); // keeps navbar shortcuts from firing behind the dialog
        if (e.key === 'Escape') { e.preventDefault(); onClose(); }
        if (e.key === 'ArrowDown') { e.preventDefault(); move(current + 1); }
        if (e.key === 'ArrowUp') { e.preventDefault(); move(current - 1); }
      }}>
      <div ref={panel} className="flex h-[min(44rem,86vh)] flex-col overflow-hidden rounded-[20px] bg-white text-[#141414] shadow-2xl">
        <div className="flex shrink-0 items-center gap-2 border-b border-black/10 py-3 pl-[clamp(1rem,.5rem_+_1.5vw,1.75rem)] pr-3">
          {showPreview && <button type="button" onClick={onList} aria-label="Back to file list" className={cx(ROUND, '-ml-2 md:hidden')}><Icon name="back" /></button>}
          <h2 id="rs-dialog-title" className="min-w-0 flex-1 truncate text-[1.125rem] font-semibold tracking-tight">
            {folder.title}<span className="ml-3 text-[.8125rem] font-normal tabular-nums text-black/55">{folder.files.length} files</span>
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className={ROUND}><Icon name="close" /></button>
        </div>

        <div className="grid min-h-0 flex-1 grid-rows-1 md:grid-cols-[minmax(17rem,2fr)_minmax(0,3fr)]">
          <ul className={cx('rs-scroll min-h-0 overflow-y-auto overscroll-contain p-2 md:block md:border-r md:border-black/10', showPreview && 'hidden')}>
            {folder.files.map((f, i) => (
              <li key={f.href}>
                <button type="button" data-row={i} autoFocus={i === current} aria-current={i === current} onClick={() => onFile(i)}
                  className={cx('flex w-full items-center gap-4 rounded-[12px] p-3 text-left transition-colors', FOCUS, '-outline-offset-2 focus-visible:-outline-offset-2',
                    i === current ? 'md:bg-[#F2F2F4]' : 'hover:bg-[#F7F7F8]')}>
                  <span className="h-12 w-12 shrink-0 overflow-hidden rounded-[8px]"><Cover file={f} look={look} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[.9375rem] font-semibold tracking-tight">{f.name}</span>
                    <span className="mt-0.5 block truncate text-[.8125rem] text-black/55">{f.text}</span>
                  </span>
                  <span aria-hidden="true" className={cx('h-1.5 w-1.5 shrink-0 rounded-full bg-[#DD372B]', i === current ? 'md:opacity-100' : 'opacity-0', 'max-md:opacity-0')} />
                </button>
              </li>
            ))}
          </ul>

          <section aria-live="polite" aria-label="Preview" className={cx('rs-scroll min-h-0 flex-col overflow-y-auto overscroll-contain p-[clamp(1rem,.5rem_+_2vw,2rem)] md:flex', showPreview ? 'flex' : 'hidden')}>
            <div key={file.href} className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[14px] bg-[#F2F2F4]">
              <Cover file={file} look={look} />
            </div>
            <h3 className="mt-6 text-[clamp(1.5rem,1.1rem_+_1.3vw,2.25rem)] font-semibold leading-tight tracking-tighter">{file.name}</h3>
            <p className="mt-2 text-black/65">{file.text}</p>
            <dl className="mt-5 flex gap-10 border-t border-black/10 pt-4 text-[.8125rem]">
              <div><dt className="text-black/50">Type</dt><dd className="mt-0.5 font-medium">{file.type}</dd></div>
              <div><dt className="text-black/50">Folder</dt><dd className="mt-0.5 font-medium">{folder.title}</dd></div>
            </dl>
            <div className="mt-6 flex flex-wrap gap-3"><Actions file={file} /></div>
          </section>
        </div>
      </div>
    </dialog>
  );
}

/* =============================================================================
 * SEARCH: ranked results, typo tolerant, folder filters, suggestions and arrow-key control.
 * ========================================================================== */

const SUGGESTED = ['firewall', 'laptop', 'cloud migration', 'warranty', 'cost estimate', 'old devices'];
const CHIP = cx('min-h-9 rounded-full border px-4 text-[.8125rem] font-medium transition-colors', FOCUS);

/** Bolds the parts of a title that match what was typed. */
function Mark({ text, query }: { text: string; query: string }) {
  const terms = words(query);
  if (!terms.length) return <>{text}</>;
  const parts = text.split(new RegExp(`\\b(${terms.join('|')})`, 'gi'));
  return <>{parts.map((p, i) => (i % 2 ? <mark key={i} className="rounded-sm bg-[#FCE7E8] text-[#B72A20]">{p}</mark> : p))}</>;
}

/* =============================================================================
 * PAGE
 * ========================================================================== */

export default function Resources() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const pushed = useRef(false); // true when we opened the dialog, so closing can simply go Back

  const folder = FOLDERS.find((f) => f.id === params.get('folder'));
  const n = Number(params.get('file') ?? NaN);
  const fileIndex = folder && Number.isInteger(n) && n >= 0 && n < folder.files.length ? n : null;

  useEffect(() => {
    const before = document.title;
    document.title = PAGE_TITLE;
    return () => { document.title = before; };
  }, []);
  useEffect(() => { if (!folder) pushed.current = false; }, [folder]);

  const open = (id: string, file: number | null) => {
    pushed.current = true;
    setParams(file === null ? { folder: id } : { folder: id, file: String(file) });
  };
  const close = () => { if (pushed.current) navigate(-1); else setParams({}, { replace: true }); };

  const term = query.trim();
  const hits = useMemo(() => search(term), [term]);
  const results = scope ? hits.filter((h) => h.folder.id === scope) : hits;
  const type = (v: string) => { setQuery(v); setScope(null); setActive(0); };
  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') { type(''); return; }
    if (!results.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = (active + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
      setActive(next);
      document.getElementById(`rs-hit-${next}`)?.scrollIntoView({ block: 'nearest' });
    }
    if (e.key === 'Enter') { e.preventDefault(); const h = results[active]; if (h) open(h.folder.id, h.index); }
  };

  return (
    <Layout>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <clipPath id="rs-back" clipPathUnits="objectBoundingBox"><path d={BACK} /></clipPath>
          <clipPath id="rs-front" clipPathUnits="objectBoundingBox"><path d={FRONT} /></clipPath>
        </defs>
      </svg>

      <div className="rs bg-[#FAFAFB] text-[#141414] antialiased">
        <div className="rs-dots">
          <header className={cx(CONTAINER, 'pt-[clamp(3rem,1.5rem_+_5vw,7rem)] text-center')}>
            <h1 className="mx-auto max-w-[62rem] text-balance text-[clamp(2.75rem,1rem_+_7vw,7.5rem)] font-semibold leading-[.95] tracking-[-.055em]">
              Open a folder.<br /><span className="text-black/35">Find your answer.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-[34rem] text-[clamp(1rem,.9rem_+_.4vw,1.25rem)] leading-relaxed text-black/65">
              Guides, product support, tools and updates for your IT team, filed by what you are working on.
            </p>
            <div role="search" className="mx-auto mt-8 max-w-[40rem]">
              <div className="flex h-16 items-center gap-3 rounded-full border border-black/15 bg-white pl-6 pr-2 shadow-[0_18px_40px_-22px_rgba(20,20,30,.45)] focus-within:border-[#141414]">
                <Icon name="search" />
                <label htmlFor="rs-search" className="sr-only">Search resources</label>
                <input id="rs-search" type="text" role="combobox" aria-expanded={Boolean(term)} aria-controls="rs-results" aria-autocomplete="list"
                  aria-activedescendant={term && results.length ? `rs-hit-${active}` : undefined}
                  value={query} onChange={(e) => type(e.target.value)} onKeyDown={onSearchKey} autoComplete="off" enterKeyHint="search"
                  placeholder="Try “firewall” or “laptop”" className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-black/50" />
                {query && <button type="button" onClick={() => { type(''); document.getElementById('rs-search')?.focus(); }} aria-label="Clear search" className={ROUND}><Icon name="close" /></button>}
              </div>
              {!term && (
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {SUGGESTED.map((w) => <button key={w} type="button" onClick={() => type(w)} className={cx(CHIP, 'border-black/10 bg-white text-black/70 hover:border-[#141414]')}>{w}</button>)}
                </div>
              )}
            </div>
          </header>

          <section aria-label={term ? 'Search results' : 'Folders'} className={cx(CONTAINER, 'py-[clamp(3rem,2rem_+_4vw,6rem)]')}>
            {term ? (
              <div className="mx-auto max-w-[52rem]">
                <p aria-live="polite" className="sr-only">{results.length} results</p>
                {hits.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {[null, ...FOLDERS.filter((f) => hits.some((h) => h.folder.id === f.id))].map((f) => {
                      const id = f?.id ?? null;
                      return (
                        <button key={id ?? 'all'} type="button" aria-pressed={scope === id} onClick={() => { setScope(id); setActive(0); }}
                          className={cx(CHIP, scope === id ? 'border-[#141414] bg-[#141414] text-white' : 'border-black/10 bg-white text-black/70 hover:border-[#141414]')}>
                          {f?.title ?? 'All'} <span className="tabular-nums opacity-60">{hits.filter((h) => !id || h.folder.id === id).length}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                <ul id="rs-results" role="listbox" aria-label="Search results" className={cx(results.length > 0 && 'overflow-hidden rounded-[20px] border border-black/10 bg-white p-2')}>
                  {results.map((h, i) => (
                    <li key={`${h.folder.id}-${h.file.href}`} id={`rs-hit-${i}`} role="option" aria-selected={i === active}
                      onMouseMove={() => setActive(i)} onClick={() => open(h.folder.id, h.index)}
                      className={cx('flex cursor-pointer items-center gap-4 rounded-[12px] p-3', i === active && 'bg-[#F2F2F4]')}>
                      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-[8px]"><Cover file={h.file} look={LOOKS[h.folder.id] ?? LOOKS.solutions} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[.9375rem] font-semibold tracking-tight"><Mark text={h.file.name} query={term} /></span>
                        <span className="block truncate text-[.8125rem] text-black/55">{h.file.text}</span>
                      </span>
                      <span className="hidden shrink-0 text-[.8125rem] text-black/50 sm:block">{h.folder.title}</span>
                      <Icon name="open" className="text-black/40" />
                    </li>
                  ))}
                </ul>
                {!results.length && (
                  <p className="break-words text-center text-black/70">Nothing matches “{term}”. Try a brand or a task, or email <a href={`mailto:${EMAIL}`} className="font-semibold underline underline-offset-4">{EMAIL}</a>.</p>
                )}
              </div>
            ) : (
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,21rem),1fr))] gap-x-[clamp(1.5rem,.5rem_+_3vw,4rem)] gap-y-[clamp(2.5rem,1.5rem_+_3vw,5rem)]">
                {FOLDERS.map((f) => (
                  <li key={f.id} className="mx-auto w-full max-w-[30rem]">
                    <FolderCard folder={f} onOpen={() => open(f.id, null)} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* A plain index: quick to scan, and search engines can follow every link without opening a dialog. */}
        <nav aria-label="All resources" className="border-t border-black/10 bg-white">
          <div className={cx(CONTAINER, 'py-[clamp(3rem,2rem_+_4vw,6rem)]')}>
            <h2 className="text-[clamp(1.75rem,1.1rem_+_1.8vw,3rem)] font-semibold tracking-tighter">The full index</h2>
            <div className="mt-10 grid grid-cols-[repeat(auto-fill,minmax(min(45%,12rem),1fr))] gap-8">
              {FOLDERS.map((f) => (
                <div key={f.id}>
                  <h3 className="border-t-2 border-[#141414] pt-3 text-[.9375rem] font-semibold">{f.title}</h3>
                  <ul className="mt-3 space-y-2 text-[.875rem] text-black/70">
                    {f.files.map((file) => (
                      <li key={file.href}>
                        {/^https?:|\.pdf$/i.test(file.href)
                          ? <a href={file.href} target="_blank" rel="noopener noreferrer" className={cx('hover:text-[#B72A20]', FOCUS)}>{file.name}</a>
                          : <Link to={file.href} className={cx('hover:text-[#B72A20]', FOCUS)}>{file.name}</Link>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-12 text-black/70">Can’t find it? <Link to="/contact" className="font-semibold text-[#B72A20] underline underline-offset-4">Ask our team</Link>.</p>
          </div>
        </nav>
      </div>

      {folder && <FolderDialog key={folder.id} folder={folder} fileIndex={fileIndex} onClose={close}
        onFile={(i) => setParams({ folder: folder.id, file: String(i) }, { replace: true })}
        onList={() => setParams({ folder: folder.id }, { replace: true })} />}
    </Layout>
  );
}