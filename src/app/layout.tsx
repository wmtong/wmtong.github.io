import type { Metadata } from "next";
import { JetBrains_Mono, Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "William Tong · The Study Board",
  description:
    "Annotated notes on software engineering, strategy, and what I'm learning right now.",
  metadataBase: new URL("https://willtong.com"),
  openGraph: {
    title: "William Tong · The Study Board",
    description:
      "An interactive chess-study personal site for tech explainers, learning notes, and engineering work.",
    url: "https://willtong.com",
    type: "website",
  },
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='10' fill='%23be3a2b'/%3E%3Crect x='5' y='5' width='54' height='54' rx='6' fill='none' stroke='%23fdf6ec' stroke-opacity='0.5' stroke-width='2.5'/%3E%3Ctext x='32' y='45' text-anchor='middle' font-size='36' fill='%23fdf6ec' font-family='serif' font-weight='700'%3E%E7%AB%A5%3C/text%3E%3C/svg%3E",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
