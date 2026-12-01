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

export const viewport: Viewport = { themeColor: "#ff7f11" };

// Runs before first paint. Marks JS as available (scroll reveals depend on it)
// and skips the intro when coming back to the page in the same session.
// A manual reload always replays it.
const boot = `(function(){var d=document.documentElement;d.classList.add('js');try{var n=performance.getEntriesByType('navigation')[0];if(sessionStorage.getItem('bf-seen')&&!(n&&n.type==='reload'))d.classList.add('seen');sessionStorage.setItem('bf-seen','1')}catch(e){}})()`;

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
