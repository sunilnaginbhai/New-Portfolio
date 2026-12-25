import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import { ThemeProvider } from "next-themes";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@fontsource-variable/doto";
import "lenis/dist/lenis.css";
import "./globals.css";
import { portfolio } from "~/portfolio.config";
import { Motion } from "@/components/Motion";
import { PortfolioAssistant } from "@/components/PortfolioAssistant";

export const metadata: Metadata = {
  metadataBase: new URL(portfolio.url),
  authors:[{name:portfolio.fullName,url:portfolio.url}],
  verification:{google:process.env.GOOGLE_SITE_VERIFICATION},
  icons: { icon: "/favicon_io/favicon.ico", apple: "/favicon_io/apple-touch-icon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" storageKey="portfolio-theme" defaultTheme="system" enableSystem>
          <Motion />
          {children}
          <PortfolioAssistant/>
        </ThemeProvider>
        {process.env.VERCEL_ENV==="production" && process.env.ENABLE_ANALYTICS==="true" && <Analytics/>}
      </body>
    </html>
  );
}
