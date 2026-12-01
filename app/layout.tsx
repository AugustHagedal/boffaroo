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

// The browser's top bar starts cream to match the intro; the boot script
// below turns it orange at the moment the mandarin fills the screen.
export const viewport: Viewport = { themeColor: "#fff4e2" };

// Runs before first paint.
// - Marks JS as available (scroll reveals depend on it).
// - Skips the intro when coming back to the page in the same session;
//   a manual reload always replays it.
// - When the intro ends (or is skipped), switches the page edge and the
//   browser bar from cream to orange, so nothing orange shows early.
const boot = `(function(){var d=document.documentElement;d.classList.add('js');function done(){d.classList.add('intro-done');var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++)m[i].setAttribute('content','#ff7f11')}try{var n=performance.getEntriesByType('navigation')[0];if(sessionStorage.getItem('bf-seen')&&!(n&&n.type==='reload'))d.classList.add('seen');sessionStorage.setItem('bf-seen','1')}catch(e){}if(d.classList.contains('seen')){document.addEventListener('DOMContentLoaded',done);addEventListener('load',done)}else{document.addEventListener('animationend',function(e){if(e.target&&e.target.id==='intro')done()});setTimeout(done,4000)}})()`;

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
