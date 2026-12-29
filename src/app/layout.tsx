import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "STTC Smart Campus",
    template: "%s | STTC Smart Campus"
  },
  description:
    "Success Technical Training Center, Rangpur — digital campus information and student services.",
  applicationName: "STTC Smart Campus"
};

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
