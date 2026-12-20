import type { Metadata, Viewport } from "next";
import { PortfolioProvider } from "@/components/portfolio-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "pradeepdev — Data Analytics, AI & Full Stack Developer",
  description:
    "Personal portfolio of Pradeep Sankar — Data Analytics, AI & Full Stack Developer. Live projects, ideas, certificates, and Firebase-backed admin studio.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#f6f4f0",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300..700;1,9..40,400&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>
        <PortfolioProvider>{children}</PortfolioProvider>
      </body>
    </html>
  );
}
