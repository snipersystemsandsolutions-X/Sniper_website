import Preloader from "@/components/Preloader";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import type { LenisOptions } from "lenis";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { AnimatePresence, motion } from "motion/react";
import type { Variants } from "motion/react";
import React, { Suspense, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import CookieConsent from "./components/CookieConsent";

/* =============================================================================
 * PAGES: every page is its own file in the build (route-level code splitting).
 *
 * How it works: `React.lazy(() => import("./pages/X"))` tells the bundler to put page X, and the code only that page uses,
 * in a separate file. The browser downloads that file the first time someone opens the route, not on the first visit to
 * the site. Before this change only 4 pages were lazy; the other ~45 were imported at the top of this file, so all of
 * them (plus gsap, lucide icons and so on) were packed into the first download, whichever page the visitor opened.
 *
 * Only what every page needs stays here: React, the router, the toasters, the preloader and the cookie banner.
 * ========================================================================== */

// Pages that are worth fetching in the background once the site is idle (see PREFETCH_ON_IDLE below)
const loadSolutions = () => import("./pages/solutions/Solutions");
const loadPartners = () => import("./pages/partners/Partners");
const loadIndustries = () => import("./pages/industries/Industries");

const Index = React.lazy(() => import("./pages/Index"));
const About = React.lazy(() => import("./pages/About"));
// const Blog = React.lazy(() => import("./pages/Blog"));
const Contact = React.lazy(() => import("./pages/Contact"));
const Careers = React.lazy(() => import("./pages/company/Careers"));
const Privacy = React.lazy(() => import("./pages/privacy"));
const TermsAndConditions = React.lazy(() => import("./pages/TermsAndConditions"));
const NotFound = React.lazy(() => import("./pages/NotFound"));
const Gcc = React.lazy(() => import("./pages/partners/Gcc"));

// Solutions
const Solutions = React.lazy(loadSolutions);
const AVSolutions = React.lazy(() => import("./pages/solutions/AVSolutions"));
const CloudSolutions = React.lazy(() => import("./pages/solutions/CloudSolutions"));
const DeviceDeploymentMDM = React.lazy(() => import("./pages/solutions/DeviceDeploymentMDM"));
const HRSolutions = React.lazy(() => import("./pages/solutions/HRSolutions"));
const ITAssetDisposal = React.lazy(() => import("./pages/solutions/ITAssetDisposal"));
const ITConsulting = React.lazy(() => import("./pages/solutions/ITConsulting"));
const ITInfrastructure = React.lazy(() => import("./pages/solutions/ITInfrastructure"));
const ManagedITServices = React.lazy(() => import("./pages/solutions/ManagedITServices"));
const NetworkingSolutions = React.lazy(() => import("./pages/solutions/NetworkingSolutions"));
const PaymentServices = React.lazy(() => import("./pages/solutions/PaymentServices"));

// Partners
const Partners = React.lazy(loadPartners);
const Acer = React.lazy(() => import("./pages/partners/Acer"));
const Adobe = React.lazy(() => import("./pages/partners/Adobe"));
const Apple = React.lazy(() => import("./pages/partners/Apple"));
const Asus = React.lazy(() => import("./pages/partners/Asus"));
const Autodesk = React.lazy(() => import("./pages/partners/Autodesk"));
const AWS = React.lazy(() => import("./pages/partners/AWS"));
const Azure = React.lazy(() => import("./pages/partners/Azure"));
const Bentley = React.lazy(() => import("./pages/partners/Bentley"));
const Cisco = React.lazy(() => import("./pages/partners/Cisco"));
const Dell = React.lazy(() => import("./pages/partners/Dell"));
const Fortinet = React.lazy(() => import("./pages/partners/Fortinet"));
const Paloalto = React.lazy(() => import("./pages/partners/Paloalto"));
const HP = React.lazy(() => import("./pages/partners/HP"));
const JAMF = React.lazy(() => import("./pages/partners/JAMF"));
const Lenovo = React.lazy(() => import("./pages/partners/Lenovo"));
const Logitech = React.lazy(() => import("./pages/partners/Logitech"));
const Microsoft = React.lazy(() => import("./pages/partners/Microsoft"));
const Nvidia = React.lazy(() => import("./pages/partners/Nvidia"));
const Samsung = React.lazy(() => import("./pages/partners/Samsung"));
const Unity = React.lazy(() => import("./pages/partners/Unity"));
const UnrealEngine = React.lazy(() => import("./pages/partners/UnrealEngine"));
const Yubico = React.lazy(() => import("./pages/partners/Yubico"));

// Industries
const Industries = React.lazy(loadIndustries);
const AEC = React.lazy(() => import("./pages/industries/AEC"));
const ARVRMRXR = React.lazy(() => import("./pages/industries/ARVRMRXR"));
const Education = React.lazy(() => import("./pages/industries/Education"));
const Government = React.lazy(() => import("./pages/industries/Government"));
const HealthcarePharma = React.lazy(() => import("./pages/industries/HealthcarePharma"));
const ITITESInfra = React.lazy(() => import("./pages/industries/ITITESInfra"));
const ManufacturingAutomotive = React.lazy(() => import("./pages/industries/ManufacturingAutomotive"));
const MediaEntertainment = React.lazy(() => import("./pages/industries/MediaEntertainment"));

// Company
const Resources = React.lazy(() => import("./pages/company/Resources"));
const Calculator = React.lazy(() => import("./pages/company/Calculator"));
const Newsroom = React.lazy(() => import("./pages/company/Newsroom"));
const Milestones = React.lazy(() => import("./pages/company/Milestones"));
const Events = React.lazy(() => import("./pages/company/Events"));



/* Pages fetched quietly after the site has loaded and gone idle, so the main menu destinations open instantly.
   Everything else is fetched only when a visitor opens it. Set this to [] to fetch nothing in advance. It is skipped
   automatically for visitors on Data Saver or a 2G connection. */
const PREFETCH_ON_IDLE: Array<() => Promise<unknown>> = [loadSolutions, loadPartners, loadIndustries];

// ── Page transition variants ─────────────────────────────────────────────────
const pageVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.18, ease: "easeIn" },
  },
};

/**
 * Wraps every route's content with a fade+slide transition.
 * Must live inside <BrowserRouter> so it can call useLocation().
 *
 * With `future={{ v7_startTransition: true }}` on the router (see App), a navigation to a page that is still downloading
 * keeps the CURRENT page on screen until the new one is ready. Only then does `location` change, so the exit and enter
 * animations play on real content instead of an empty screen.
 */
const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        className="page-transition"
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        {/* Only visible on the very first load (and in browsers without transitions). Holds the page height so the footer
            does not jump while the first page downloads. */}
        <Suspense fallback={<div className="min-h-screen" aria-hidden="true" />}>

          <Routes location={location}>
            <Route path="/" element={<Index />} />

            {/* Main pages */}
            <Route path="/about" element={<About />} />
            <Route path="/about-us" element={<Navigate to="/about" replace />} />



            <Route
              path="/blog"
              element={
                <Navigate
                  to="https://blog.sniperindia.com/"
                  replace
                />
              }
            />




            <Route path="/contact" element={<Contact />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/gcc" element={<Gcc />} />
            <Route path="/terms" element={<TermsAndConditions />} />

            {/* Solutions */}
            <Route path="/solutions" element={<Solutions />} />
            <Route path="/solutions/av-solutions" element={<AVSolutions />} />
            <Route path="/solutions/device-deployment-mdm" element={<DeviceDeploymentMDM />} />
            <Route path="/solutions/it-asset-disposal" element={<ITAssetDisposal />} />
            <Route path="/solutions/hr-solutions" element={<HRSolutions />} />
            <Route path="/solutions/it-consulting" element={<ITConsulting />} />
            <Route path="/solutions/managed-it-services" element={<ManagedITServices />} />
            <Route path="/solutions/payment-services" element={<PaymentServices />} />
            <Route path="/solutions/it-infrastructure" element={<ITInfrastructure />} />
            <Route path="/solutions/networking-solutions" element={<NetworkingSolutions />} />
            <Route path="/solutions/clould-solutions" element={<CloudSolutions />} />

            {/* Partners */}
            <Route path="/partners" element={<Partners />} />
            <Route path="/partners/apple/*" element={<Apple />} />
            <Route
              path="/apple/"
              element={<Navigate to="/partners/apple/index.html" replace />}
            />
            <Route path="/partners/nvidia" element={<Nvidia />} />
            <Route path="/partners/microsoft" element={<Microsoft />} />
            <Route path="/partners/lenovo" element={<Lenovo />} />
            <Route path="/partners/autodesk" element={<Autodesk />} />
            <Route path="/partners/adobe" element={<Adobe />} />
            <Route path="/partners/samsung" element={<Samsung />} />
            <Route path="/partners/hp" element={<HP />} />
            <Route path="/partners/unity" element={<Unity />} />
            <Route path="/partners/jamf" element={<JAMF />} />
            <Route path="/partners/unreal-engine" element={<UnrealEngine />} />
            <Route path="/partners/logitech" element={<Logitech />} />
            <Route path="/partners/cisco" element={<Cisco />} />
            <Route path="/partners/asus" element={<Asus />} />
            <Route path="/partners/yubico" element={<Yubico />} />
            <Route path="/partners/dell" element={<Dell />} />
            <Route path="/partners/acer" element={<Acer />} />
            <Route path="/partners/aws" element={<AWS />} />
            <Route path="/partners/azure" element={<Azure />} />
            <Route path="/partners/fortinet" element={<Fortinet />} />
             <Route path="/partners/Paloalto" element={<Paloalto />} />
            {/* The new navbar links to /partners/bentley (built from the brand name). The old address keeps working. */}
            <Route path="/partners/bentley" element={<Bentley />} />
            <Route path="/partners/bentley_systems" element={<Bentley />} />

            {/* Industries */}
            <Route path="/industries" element={<Industries />} />
            <Route path="/industries/aec" element={<AEC />} />
            <Route path="/industries/media-and-entertainment" element={<MediaEntertainment />} />
            <Route path="/industries/ar-vr-mr-xr" element={<ARVRMRXR />} />
            <Route path="/industries/government" element={<Government />} />
            <Route path="/industries/it-ites-infra" element={<ITITESInfra />} />
            <Route path="/industries/healthcare-pharma" element={<HealthcarePharma />} />
            <Route path="/industries/manufacturing-automotive" element={<ManufacturingAutomotive />} />
            <Route path="/industries/education" element={<Education />} />

            {/* Company */}
            <Route path="/company/about" element={<About />} />
            <Route path="/company/careers" element={<Careers />} />
            <Route path="/company/resources" element={<Resources />} />
            <Route path="/company/newsroom" element={<Newsroom />} />
            <Route path="/company/tco-calculator" element={<Calculator />} />
            <Route path="/company/milestones" element={<Milestones />} />
            <Route path="/company/events" element={<Events />} />
            <Route path="/company/contact" element={<Contact />} />

            {/* Old addresses forward to the new ones */}
            <Route path="/about" element={<Navigate to="/company/about" replace />} />
            <Route path="/about-us" element={<Navigate to="/company/about" replace />} />
            <Route path="/careers" element={<Navigate to="/company/careers" replace />} />
            <Route path="/resources" element={<Navigate to="/company/resources" replace />} />
            <Route path="/newsroom" element={<Navigate to="/company/newsroom" replace />} />
            <Route path="/tco-calculator" element={<Navigate to="/company/tco-calculator" replace />} />
            <Route path="/milestones" element={<Navigate to="/company/milestones" replace />} />
            <Route path="/events" element={<Navigate to="/company/events" replace />} />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
};

// ── Smooth scrolling (Lenis) ─────────────────────────────────────────────────
// Defined outside the component so the Lenis instance is not rebuilt on every render.
const LENIS_OPTIONS: LenisOptions = {
  autoRaf: true, // Lenis runs its own animation loop
  lerp: 0.1, // lower = smoother and slower to settle, higher = snappier
  anchors: true, // smooth scroll for #section links
  allowNestedScroll: true, // menus, drawers, tables with their own scrollbar keep scrolling
  stopInertiaOnNavigate: true, // a link click stops leftover momentum on the next page
  // Leave the wheel alone while a dialog or menu has locked the page
  virtualScroll: () =>
    !document.body.hasAttribute("data-scroll-locked") && document.body.style.overflow !== "hidden",
};

// ── Root app ─────────────────────────────────────────────────────────────────
const queryClient = new QueryClient();

type NetworkInfo = { saveData?: boolean; effectiveType?: string };

const App = () => {
  const [preloaderDone, setPreloaderDone] = useState(
    () => typeof window !== "undefined" && sessionStorage.getItem("preloaderSeen") === "1"
  );

  // Once the preloader is gone and the browser is idle, quietly fetch the main hub pages (see PREFETCH_ON_IDLE).
  useEffect(() => {
    if (!preloaderDone || PREFETCH_ON_IDLE.length === 0) return undefined;
    const net = (navigator as Navigator & { connection?: NetworkInfo }).connection;
    if (net?.saveData || /(^|-)2g$/.test(net?.effectiveType ?? "")) return undefined;

    const run = () => PREFETCH_ON_IDLE.forEach((load) => { load().catch(() => undefined); });
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(run, { timeout: 5000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(run, 3000); // Safari has no requestIdleCallback
    return () => window.clearTimeout(id);
  }, [preloaderDone]);

  return (
    <>
      {/*
       * Preloader lives here — outside QueryClientProvider, TooltipProvider,
       * BrowserRouter, and AnimatePresence — so it is NEVER inside a CSS
       * transform stacking context. position:fixed works correctly at this level.
       */}
      {!preloaderDone && (
        <Preloader onComplete={() => { sessionStorage.setItem("preloaderSeen", "1"); setPreloaderDone(true); }} />
      )}

      {/* Starts after the preloader, so the page cannot scroll behind it. Touch scrolling stays native,
          and visitors who prefer reduced motion get no smoothing (Lenis default). */}
      {preloaderDone && <ReactLenis root options={LENIS_OPTIONS} />}

      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          {/* v7_startTransition: keep the current page on screen while the next one downloads (needs react-router 6.13+) */}
          <BrowserRouter future={{ v7_startTransition: true }}>
            <Analytics />
            <SpeedInsights />
            <AnimatedRoutes />
            {/* AppleStyleDock (the island at the bottom) removed. To bring it back: import it and render <AppleStyleDock /> here. */}
            <CookieConsent />
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </>
  );
};

export default App;