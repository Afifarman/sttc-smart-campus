import type { Metadata, Viewport } from "next";
import "./globals.css";
import "../components/public-section.css";
import "../components/student-portal.css";

export const metadata: Metadata = {
  title: {
    default: "STTC Smart Campus",
    template: "%s | STTC Smart Campus"
  },
  description:
    "Success Technical Training Center, Rangpur — digital campus information and student services.",
  applicationName: "STTC Smart Campus",
  metadataBase: process.env.VERCEL_PROJECT_PRODUCTION_URL ? new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) : process.env.VERCEL_URL ? new URL(`https://${process.env.VERCEL_URL}`) : undefined,
  icons: { icon: "/sttc-brand.svg", shortcut: "/sttc-brand.svg" }
};

export const viewport: Viewport = { themeColor: "#102C3A" };

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}
