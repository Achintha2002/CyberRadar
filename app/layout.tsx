import type { Metadata } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "CyberRadar | Live Cyber Attack Map",
  description:
    "Production-grade live cyber attack map with 3D globe arcs, stats HUD, feed, and SOC-style controls.",
  metadataBase: new URL("https://cyberradar.local"),
  keywords: ["cybersecurity", "attack map", "threat intel", "SOC", "nextjs"],
  openGraph: {
    title: "CyberRadar | Live Cyber Attack Map",
    description:
      "Real-time cyber attack visualization for education and monitoring UX demos.",
    images: [{ url: "/opengraph-image" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CyberRadar | Live Cyber Attack Map",
    description:
      "Real-time cyber attack visualization with globe arcs and analytics HUD.",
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
      <body
        className={`${spaceGrotesk.variable} ${jetBrainsMono.variable} cyber-grid-bg bg-background text-foreground min-h-screen overflow-x-hidden font-sans antialiased selection:bg-cyan-400/25 selection:text-cyan-200`}
      >
        {children}
      </body>
    </html>
  );
}