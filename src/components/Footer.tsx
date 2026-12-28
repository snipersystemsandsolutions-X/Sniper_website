import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { FiMail, FiPhone, FiMapPin } from "react-icons/fi";
import { FaLinkedinIn, FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { openCookieSettings } from "@/lib/consent";

// Same width and side padding as Navbar.tsx, so the edges line up.
const CONTAINER = "mx-auto w-full max-w-[106rem] px-[clamp(1rem,0.5rem_+_2.6vw,4rem)]";

// Same roll button motion as Navbar.tsx.
const EASE = "cubic-bezier(.22,.7,.18,1)";
const rb = (inner: string, decl: string) =>
  `@media (hover:hover){.sf-rb:hover${inner}{${decl}}}.sf-rb:focus-visible${inner}{${decl}}.sf-rb:active${inner}{${decl}}`;

const CSS =
  `.sf-rb{position:relative;isolation:isolate;overflow:hidden;cursor:pointer;background-color:#D7232A;color:#fff;white-space:nowrap;-webkit-tap-highlight-color:transparent}` +
  `.sf-rb-fill{position:absolute;z-index:0;left:-10%;top:100%;width:120%;height:190%;border-radius:50%;background:#202020;transform:translate3d(0,0,0);transition:transform .8s cubic-bezier(.5,0,.12,1);pointer-events:none;will-change:transform}` +
  `.sf-rb-roll{position:relative;z-index:1;display:inline-block;overflow:hidden;line-height:1.3}` +
  `.sf-rb-t,.sf-rb-t2{display:block;transition:transform .55s ${EASE}}` +
  `.sf-rb-t2{position:absolute;left:0;top:0;transform:translateY(120%);transition-delay:.04s}` +
  rb(" .sf-rb-fill", "transform:translate3d(0,-85%,0)") + rb(" .sf-rb-t", "transform:translateY(-120%)") + rb(" .sf-rb-t2", "transform:translateY(0)") +
  `@media (prefers-reduced-motion:reduce){.sf-rb-fill,.sf-rb-t,.sf-rb-t2{transition-duration:.01ms!important;transition-delay:0s!important}}`;

interface FooterLink { name: string; href: string; badge?: string }

const quickLinks: FooterLink[] = [
  { name: "Home", href: "/" },
  { name: "About us", href: "/about" },
  { name: "Solutions", href: "/solutions" },
  { name: "Partners", href: "/partners" },
  { name: "Industries", href: "/industries" },
  { name: "Careers", href: "/careers", badge: "We're Hiring" },
  { name: "Resources", href: "/resources" },
  { name: "Newsroom", href: "/newsroom" },
  { name: "Milestones", href: "/milestones" },
  { name: "Events", href: "/events" },
  { name: "TCO calculator", href: "/tco-calculator" },
  { name: "Blog", href: "https://blog.sniperindia.com/" },
  { name: "GCC", href: "/gcc" },
  { name: "Contact Us", href: "/contact" },
  { name: "Privacy Policy", href: "/privacy" },
];

const toLinks = (base: string, rows: string[][]): FooterLink[] =>
  rows.map(([name, slug]) => ({ name, href: `${base}/${slug}` }));

const solutionsLinks = toLinks("/solutions", [
  ["AV Solutions", "av-solutions"], ["Cloud Solutions", "clould-solutions"], ["Device Deployment & MDM", "device-deployment-mdm"],
  ["Gifting Solution", "gifting-solution"], ["IT Asset Disposal", "it-asset-disposal"], ["HR Solutions", "hr-solutions"],
  ["IT Consulting Services", "it-consulting"], ["Managed IT Services", "managed-it-services"], ["Payment Services", "payment-services"],
  ["IT Infrastructure Solutions", "it-infrastructure"], ["Networking Solutions", "networking-solutions"],
]);

const partnersLinks = toLinks("/partners", [
  ["Apple", "apple"], ["Nvidia", "nvidia"], ["Microsoft", "microsoft"], ["Lenovo", "lenovo"], ["Autodesk", "autodesk"],
  ["Adobe", "adobe"], ["Samsung", "samsung"], ["HP", "hp"], ["Unity", "unity"], ["JAMF", "jamf"],
  ["Unreal Engine", "unreal-engine"], ["Logitech", "logitech"], ["Cisco", "cisco"], ["Asus", "asus"], ["Yubico", "yubico"],
  ["Dell", "dell"], ["Acer", "acer"],
]);

const industriesLinks = toLinks("/industries", [
  ["AEC", "aec"], ["Media & Entertainment", "media-and-entertainment"], ["AR / VR / MR / XR", "ar-vr-mr-xr"],
  ["Government Sector", "government"], ["IT / ITES / Infrastructure", "it-ites-infra"], ["Healthcare & Pharma", "healthcare-pharma"],
  ["Manufacturing & Automotive", "manufacturing-automotive"], ["Education", "education"],
]);

const locations = ["Chennai", "Bangalore", "Hyderabad", "Coimbatore", "Kochi", "Gurugram", "Vijayawada"];

const legalLinks: FooterLink[] = [
  { name: "Privacy Policy", href: "/privacy" },
  { name: "Terms of Service", href: "/terms" },
  // /cookie-policy has no route, so point at the Cookies section of the Privacy page
  { name: "Cookie Policy", href: "/privacy#pp-3" },
];

const socials = [
  { name: "LinkedIn", Icon: FaLinkedinIn, hover: "hover:bg-[#0077B5]", href: "https://www.linkedin.com/company/sniper-systems-solutions-pvt-ltd" },
  { name: "Facebook", Icon: FaFacebookF, hover: "hover:bg-[#1877F2]", href: "https://www.facebook.com/snipersystemsandsolution/" },
  { name: "Instagram", Icon: FaInstagram, hover: "hover:bg-gradient-to-br hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF]", href: "https://www.instagram.com/sniperindia/" },
  { name: "X", Icon: FaXTwitter, hover: "hover:bg-black", href: "https://x.com/_sniperindia" },
  { name: "YouTube", Icon: FaYoutube, hover: "hover:bg-[#FF0000]", href: "https://www.youtube.com/@Snipersystemsandsolutions" },
];

/** Site pages use the router; outside links and #anchors use a normal link. */
function SmartLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  if (href.startsWith("http")) return <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
  if (href.includes("#")) return <a href={href} className={className}>{children}</a>;
  return <Link to={href} className={className}>{children}</Link>;
}

const LinkColumn = ({ title, links }: { title: string; links: FooterLink[] }) => (
  <div>
    <h3 className="mb-5 text-base font-medium text-stone-900">{title}</h3>
    <ul>
      {links.map((link) => (
        <li key={link.href} className="mb-3.5">
          <SmartLink href={link.href} className="inline-flex flex-wrap items-center gap-x-2 text-sm text-stone-600 transition-colors hover:text-red-600">
            {link.name}
            {link.badge && <span className="rounded-full bg-red-500 px-2.5 py-1 text-[10px] leading-none text-white">{link.badge}</span>}
          </SmartLink>
        </li>
      ))}
    </ul>
  </div>
);

const ICON_BOX = "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-stone-200 text-lg text-stone-700 transition-colors group-hover:bg-red-500 group-hover:text-white";

const ContactRow = ({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) => (
  <>
    <span className={ICON_BOX}>{icon}</span>
    <span className="min-w-0">
      <span className="block text-sm text-stone-500">{label}</span>
      <span className="block break-words text-[15px] leading-6 text-stone-800">{children}</span>
    </span>
  </>
);

export const Footer = () => (
  <footer className="rounded-t-[32px] border-t border-stone-200 bg-stone-50 text-stone-800 shadow-[0_-12px_30px_-12px_rgba(0,0,0,0.12)]">
    <style dangerouslySetInnerHTML={{ __html: CSS }} />
    <div className={`${CONTAINER} py-14 lg:py-16`}>
      <div className="mb-14 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-[minmax(20rem,1.8fr)_1fr_1.2fr_1fr_1.2fr]">
        <div className="sm:col-span-2 lg:col-span-4 xl:col-span-1">
          <h2 className="mb-4 text-[26px] font-semibold leading-[1.2] tracking-tighter text-stone-900 md:text-[28px] lg:text-[30px]">
            Stay Connected to
            <br />
            the future of Enterprise IT
          </h2>
          <p className="mb-6 max-w-xs text-sm leading-6 tracking-tight text-stone-500">
            Crafted with creativity &amp; passion, let&rsquo;s stay connected and reach out to each other
          </p>
          <Link to="/contact" className="sf-rb inline-flex min-h-11 items-center justify-center rounded-full px-7 py-2.5 text-[clamp(0.875rem,0.8rem_+_0.2vw,1rem)] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[#D7232A] focus-visible:ring-offset-2">
            <span aria-hidden="true" className="sf-rb-fill" />
            <span className="sf-rb-roll">
              <span className="sf-rb-t">Get in Touch</span>
              <span className="sf-rb-t2" aria-hidden="true">Get in Touch</span>
            </span>
          </Link>

          <h3 className="mb-6 mt-14 text-lg font-medium text-stone-900">Contact Us</h3>
          <div className="space-y-5">
            <a href="mailto:enquiry@sniperindia.com" className="group flex items-center gap-4">
              <ContactRow label="Email" icon={<FiMail aria-hidden="true" />}>
                <span className="underline underline-offset-4 group-hover:text-red-600">enquiry@sniperindia.com</span>
              </ContactRow>
            </a>
            <a href="tel:+918939301100" className="group flex items-center gap-4">
              <ContactRow label="Phone" icon={<FiPhone aria-hidden="true" />}>+91 89393 01100</ContactRow>
            </a>
            <div className="group flex max-w-sm items-start gap-4">
              <ContactRow label="Location" icon={<FiMapPin aria-hidden="true" />}>{locations.join(" | ")}</ContactRow>
            </div>
          </div>

          <h3 className="mb-5 mt-10 text-lg font-medium text-stone-900">Follow us on</h3>
          <div className="flex flex-wrap gap-3">
            {socials.map(({ name, Icon, hover, href }) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className={`flex h-11 w-11 items-center justify-center rounded-full bg-stone-200 text-lg text-stone-600 transition-all duration-300 hover:-translate-y-1 hover:text-white ${hover}`}>
                <Icon aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <LinkColumn title="Quick Links" links={quickLinks} />
        <LinkColumn title="Solutions" links={solutionsLinks} />
        <LinkColumn title="Partners" links={partnersLinks} />
        <LinkColumn title="Industries" links={industriesLinks} />
      </div>

      <div className="flex flex-col items-start justify-between gap-6 border-t border-stone-200 pt-6 text-sm text-stone-500 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-x-8 gap-y-2">
          {legalLinks.map((link) => (
            <SmartLink key={link.href} href={link.href} className="transition-colors hover:text-stone-900">{link.name}</SmartLink>
          ))}
          <button type="button" onClick={openCookieSettings} className="transition-colors hover:text-stone-900">Cookie settings</button>
        </div>
        <p className="whitespace-nowrap">© {new Date().getFullYear()} Sniper Systems &amp; Solutions</p>
      </div>
    </div>
  </footer>
);

export default Footer;