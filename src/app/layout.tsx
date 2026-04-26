import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Origami Dragon | Cinematic Experience",
  description: "A premium cinematic scroll-based storytelling experience featuring an origami dragon.",
  themeColor: '#000000',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} antialiased bg-black text-white`}
      suppressHydrationWarning
    >
      <body
        className="bg-black font-sans min-h-screen overflow-x-hidden selection:bg-white selection:text-black"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
