import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "Drive Oracle",
    template: "%s | Drive Oracle",
  },
  description: "The private voice before arrival.",
  openGraph: {
    title: "Drive Oracle",
    description: "The private voice before arrival.",
    siteName: "Drive Oracle",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Drive Oracle",
    description: "The private voice before arrival.",
  },
};

export const viewport: Viewport = {
  themeColor: "#070808",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
