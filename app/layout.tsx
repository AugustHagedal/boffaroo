import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Unbounded } from "next/font/google";
import { site } from "@/lib/content";
import "./globals.css";

const display = Unbounded({
  subsets: ["latin"],
  weight: ["500", "700", "900"],
  variable: "--font-display",
});

const body = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "boffaroo — we build apps",
  description: site.description,
};

// The browser's top bar starts cream to match the intro. From then on the
// colour is kept in step with the page; see components/EdgeColor.tsx.
export const viewport: Viewport = { themeColor: "#fff4e2" };

// Runs before first paint, so it works even if the rest of the JS is slow.
// - Marks JS as available (scroll reveals depend on it).
// - Skips the intro when coming back to the page in the same session;
//   a manual reload always replays it.
// - Watches the intro's mandarin each frame and turns the page edge and the
//   browser bar orange at the moment it has grown across the top of the
//   screen, not before and not after. (The end of the animation and a
//   timeout are fallbacks.)
const boot = `(function(){var d=document.documentElement,O='#ff7f11';d.classList.add('js');function edge(v){d.style.setProperty('--edge',v);var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++)m[i].setAttribute('content',v)}function done(){var first=!d.classList.contains('intro-done');d.classList.add('intro-done');edge(first?O:(d.style.getPropertyValue('--edge')||O))}try{var n=performance.getEntriesByType('navigation')[0];if(sessionStorage.getItem('bf-seen')&&!(n&&n.type==='reload'))d.classList.add('seen');sessionStorage.setItem('bf-seen','1')}catch(e){}if(d.classList.contains('seen')){done();document.addEventListener('DOMContentLoaded',done);addEventListener('load',done)}else{var t0=performance.now();(function watch(){if(d.classList.contains('intro-done'))return;var b=document.querySelector('.ball');if(b){var r=b.getBoundingClientRect(),R=r.width/2,cy=r.top+R,w=innerWidth;if(R>w*0.3&&R>Math.abs(cy)&&Math.sqrt(R*R-cy*cy)>=w*0.4){done();return}}if(performance.now()-t0>6000){done();return}requestAnimationFrame(watch)})();document.addEventListener('animationend',function(e){if(e.target&&e.target.id==='intro')done()})}})()`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
