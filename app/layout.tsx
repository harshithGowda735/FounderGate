import type { Metadata } from "next";
import type { ReactNode } from "react";
import { EB_Garamond, Figtree, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = EB_Garamond({ variable: "--font-display", subsets: ["latin"], weight: ["500"], style: ["normal", "italic"], display: "swap" });
const interfaceFont = Figtree({ variable: "--font-interface", subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-mono-face", subsets: ["latin"], weight: ["400", "500"], display: "swap" });

export const metadata: Metadata = {
  title: "FounderGate — evidence before momentum",
  description: "Stress-test startup assumptions against live buyer friction before spending a cent.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${interfaceFont.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
