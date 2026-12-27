// app/layout.tsx
import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Manrope, Newsreader } from "next/font/google";
import Script from "next/script";
import { Toaster } from "sonner";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-newsreader",
});

// Logos live in public/logos. To change one, replace the file there (keep the same name).
export const metadata: Metadata = {
  title: "PikaPlan — Plan it. Shop it. Cook it.",
  description:
    "A practical Kenyan food decision app for affordable meals, pantry matches and everyday cooking.",
  generator: "v0.app",
  icons: {
    icon: [
      { url: "/logos/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/logos/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/logos/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: "/logos/apple-touch-icon-180.png",
  },
  openGraph: {
    title: "PikaPlan — Plan it. Shop it. Cook it.",
    description:
      "Real Kenyan meals, planned around the money you have today.",
    siteName: "PikaPlan",
    images: [{ url: "/logos/pikaplan-social-card-1200x630.png", width: 1200, height: 630, alt: "PikaPlan" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PikaPlan — Plan it. Shop it. Cook it.",
    description: "Real Kenyan meals, planned around the money you have today.",
    images: ["/logos/pikaplan-social-card-1200x630.png"],
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F6EE" },
    { media: "(prefers-color-scheme: dark)", color: "#17251D" },
  ],
};

// This runs BEFORE the page paints — no flash of wrong theme, ever.
const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('food-theme');
    var theme;

    if (stored === '"dark"' || stored === 'dark') {
      theme = 'dark';
    } else if (stored === '"light"' || stored === 'light') {
      theme = 'light';
    } else {
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      theme = prefersDark ? 'dark' : 'light';
    }

    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    document.documentElement.style.colorScheme = theme;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${newsreader.variable}`}
      suppressHydrationWarning
    >
      <head>
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
      </head>
      <body className="antialiased">
        {children}
        <Toaster position="bottom-right" richColors closeButton />
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}