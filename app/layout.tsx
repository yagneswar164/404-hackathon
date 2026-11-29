import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SIDE-B // CHKDSK Recovery Terminal",
  description:
    "Late-1990s amber phosphor archive and honest machine recovery experience.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#1a1a16] text-[#ffcf7b] font-mono selection:bg-[#ffcf7b] selection:text-[#1a1a16]">
        {children}
      </body>
    </html>
  );
}
