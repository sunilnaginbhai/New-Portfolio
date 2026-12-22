import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@fontsource-variable/doto";
import "lenis/dist/lenis.css";
import "./globals.css";
import { portfolio } from "~/portfolio.config";
import { Motion } from "@/components/Motion";

export const metadata: Metadata = {
  metadataBase: new URL(portfolio.url),
  title: `${portfolio.name} · ${portfolio.tagline}`,
  description: portfolio.description,
  icons: { icon: "/favicon_io/favicon.ico", apple: "/favicon_io/apple-touch-icon.png" },
  openGraph: {
    title: portfolio.name, description: portfolio.description, siteName: portfolio.name,
    type: "website", images: [portfolio.portrait],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" storageKey="portfolio-theme" defaultTheme="system" enableSystem>
          <Motion />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
