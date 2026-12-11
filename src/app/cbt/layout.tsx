import type { Metadata } from "next";

import Footer from "@/app/cbt/_components/Footer";
import Navbar from "@/app/cbt/_components/Navbar";

export const metadata: Metadata = {
  title: {
    template: "%s | CISSA CBT",
    default: "CISSA CBT | Practice & Student Records",
  },
  description:
    "High-scale Computer-Based Testing and student attempt records for CISSA students at the University of Ilorin.",
};

export default function CbtLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      data-theme="cissa-glow"
      className="cbt-shell min-h-screen text-base-content flex flex-col"
    >
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
