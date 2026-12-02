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
  title: "boffaroo, we build apps",
  description: site.description,
};

// The browser's top bar starts cream to match the intro. From then on the
// colour is kept in step with the page; see components/EdgeColor.tsx.
export const viewport: Viewport = { themeColor: "#fff4e2" };

// Runs before first paint, so it works even if the rest of the JS is slow.
// - Marks JS as available (scroll reveals depend on it).
// - Skips the intro when coming back to the page in the same session;
//   a manual reload always replays it.
// - Watches the intro's mandarin each frame and, on the frame it covers the
//   whole top edge (and so, being centred, the whole screen), turns
//   everything a browser might take its bar colour from orange at once: the
//   html and body background, the theme-color tag, and the intro layer's own
//   background. Safari can read the bar colour from a full-screen fixed
//   layer like the intro, so that one has to flip too. (The end of the
//   animation and a timeout are fallbacks.)
//   Phones fade their bar to a new colour rather than snapping, so the bar
//   sources are switched L milliseconds ahead, predicted from how fast the
//   mandarin is growing; the intro layer itself flips at the true moment.
// - If the reload landed partway down the page (the hero no longer fills the
//   screen), marks html.intro-away so the orange opens onto the page instead
//   of vanishing, and tells EdgeColor to move the bar colour there.
const boot = `(function(){var d=document.documentElement,O='#ff7f11';d.classList.add('js');function edge(v){d.style.setProperty('--edge',v);var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++)m[i].setAttribute('content',v)}var out=0;function done(){var first=!d.classList.contains('intro-done');d.classList.add('intro-done');edge(first?O:(d.style.getPropertyValue('--edge')||O));var n=document.getElementById('intro');if(n)n.style.backgroundColor=O;if(out||d.classList.contains('seen'))return;out=1;var h=document.querySelector('.hero');if(h&&h.getBoundingClientRect().bottom<innerHeight*0.98){d.classList.add('intro-away');setTimeout(function(){dispatchEvent(new Event('intro:away'))},250)}}try{var n=performance.getEntriesByType('navigation')[0];if(sessionStorage.getItem('bf-seen')&&!(n&&n.type==='reload'))d.classList.add('seen');sessionStorage.setItem('bf-seen','1')}catch(e){}if(d.classList.contains('seen')){done();document.addEventListener('DOMContentLoaded',done);addEventListener('load',done)}else{var t0=performance.now(),pR=0,pT=0,L=80;(function watch(){var b=document.querySelector('.ball'),n=document.getElementById('intro');if(b){var r=b.getBoundingClientRect(),R=r.width/2,cy=r.top+R,w=innerWidth,t=performance.now(),v=pT?Math.max(0,(R-pR)/(t-pT)):0,P=R+v*L;pR=R;pT=t;function c(q){return q>w*0.3&&q>Math.abs(cy)&&Math.sqrt(q*q-cy*cy)>=w*0.5}if(c(P)&&!d.classList.contains('intro-done')){d.classList.add('intro-done');edge(O)}if(c(R)){done();return}}if(t0&&performance.now()-t0>6000){done();return}requestAnimationFrame(watch)})();document.addEventListener('animationend',function(e){if(e.target&&e.target.id==='intro')done()})}})()`;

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
