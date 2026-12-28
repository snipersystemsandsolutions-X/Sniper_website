import { Layout } from '@/components/Layout';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

const BUTTON =
  'inline-flex items-center justify-center rounded-[8px] px-6 py-3 text-[15px] font-semibold tracking-[-0.02em] transition-colors ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';

/* Black and yellow hazard stripes along the top and bottom of each tape. */
const STRIPES = 'h-[6px] bg-[repeating-linear-gradient(-45deg,#0A0A0A_0_10px,#FFD900_10px_20px)] sm:h-[9px]';

/** Purely decorative, drawn in CSS: no image file needed. */
function Tape({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute -left-[10%] top-1/2 w-[120%] -translate-y-1/2 shadow-[0_14px_28px_rgba(0,0,0,0.65)] ${className}`}
    >
      <div className={STRIPES} />
      <div className="flex justify-center overflow-hidden bg-[linear-gradient(100deg,#FFD900_0%,#FFE640_22%,#FFD900_40%,#F2C500_63%,#FFDF1F_80%,#FFD900_100%)] py-2 text-[#0A0A0A] sm:py-3">
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className="flex shrink-0 items-center gap-5 whitespace-nowrap pr-5 text-[15px] font-extrabold leading-none tracking-[-0.035em] sm:gap-8 sm:pr-8 sm:text-[26px]"
          >
            Sniper Systems &amp; Solutions
            <span className="h-2 w-2 rotate-45 bg-[#0A0A0A] sm:h-2.5 sm:w-2.5" />
          </span>
        ))}
      </div>
      <div className={STRIPES} />
    </div>
  );
}

export default function UnderConstruction() {
  return (
    <Layout>
      <Helmet>
        <title>Page Under Construction | Sniper Systems</title>
        <meta name="robots" content="noindex, follow" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap" />
      </Helmet>

      <div className="flex min-h-[calc(100svh-75px)] flex-col overflow-hidden bg-black pt-6 text-white [font-family:'Plus_Jakarta_Sans',ui-sans-serif,system-ui,sans-serif] md:pt-8">
        <div className="relative z-10 mx-auto w-full max-w-[calc(800px+3rem)] px-4 sm:px-6">
          {/* The two sizes are set so both words come out the same width. */}
          <h1 className="text-center font-extrabold uppercase">
            <span className="block whitespace-nowrap text-[length:min(calc(31vw-14px),15.5rem,22vh)] leading-[0.82] tracking-[-0.055em]">
              <span className="sr-only">Page </span>Under{' '}
            </span>
            <span className="mt-2 block whitespace-nowrap text-[length:min(calc(13vw-6px),6.5rem,9.2vh)] leading-none tracking-[-0.05em]">
              Construction
            </span>
          </h1>

          <div className="mt-5 grid gap-5 border-t border-white/50 pt-5 md:grid-cols-2 md:gap-10">
            <p className="text-2xl font-semibold leading-[1.2] tracking-[-0.035em] md:text-[1.75rem]">
              Page under construction.
              <br />
              Sorry for the inconvenience.
            </p>
            <div>
              <p className="text-[15px] leading-relaxed tracking-[-0.01em] text-white/75">
                We are working on it. Please check back soon.
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <Link to="/" className={`${BUTTON} bg-white text-black hover:bg-[#FFD900]`}>
                  Back to home
                </Link>
                <a href="mailto:enquiry@sniperindia.com" className={`${BUTTON} ring-1 ring-inset ring-white/40 hover:bg-white hover:text-black`}>
                  Email our team
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Takes whatever height is left, so the page fits one screen. */}
        <div className="relative mt-4 min-h-[clamp(10rem,15vw,19rem)] flex-1">
          <Tape className="rotate-[12deg] sm:rotate-[6deg]" />
          <Tape className="-rotate-[12deg] sm:-rotate-[6deg]" />
        </div>
      </div>
    </Layout>
  );
}