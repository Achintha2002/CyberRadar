import type { Metadata } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CyberRadar | Live Cyber Attack Map",
  description: "Production-grade live cyber attack map with 3D globe arcs, stats HUD, feed, and SOC-style controls.",
  metadataBase: new URL("https://cyberradar.local"),
  keywords: ["cybersecurity", "attack map", "threat intel", "SOC", "nextjs"],
  openGraph: {
    title: "CyberRadar | Live Cyber Attack Map",
    description: "Real-time cyber attack visualization for education and monitoring UX demos.",
    images: [{ url: "/opengraph-image" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CyberRadar | Live Cyber Attack Map",
    description: "Real-time cyber attack visualization with globe arcs and analytics HUD.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${spaceGrotesk.variable} ${jetBrainsMono.variable} bg-background antialiased`}>
        {children}
      </body>
    </html>
  );
}
