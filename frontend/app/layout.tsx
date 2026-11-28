import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  style: ["normal", "italic"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Proofly | Your experience. Your proof. Your next opportunity.",
  description: "Proofly helps you build a professional profile using your actual projects, skills, and experience. It analyzes job descriptions, suggests changes to your resume, and checks whether your claims are supported by real evidence. It also explains how well your profile matches a particular job.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${newsreader.variable} ${plusJakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-[#FAF9F5] text-[#141A16] selection:bg-[#E2F0D9] selection:text-[#174828]">
        {children}
      </body>
    </html>
  );
}
