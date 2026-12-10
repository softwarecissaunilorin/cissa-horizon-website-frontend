import "./globals.css";
import type { Metadata } from "next";
import { Outfit } from "next/font/google";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

const outfit = Outfit({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | CISSA CBT",
    default: "CISSA CBT | Practice & Student Records",
  },
  description:
    "High-scale Computer-Based Testing and student attempt records for CISSA students at the University of Ilorin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="cissa-glow" className="dark">
      <body className={`${outfit.className} min-h-screen text-base-content flex flex-col`}>
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
