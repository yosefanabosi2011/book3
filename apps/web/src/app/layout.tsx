import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "كتابي | تبادل وتبرع بالكتب للجميع",
  description: "منصة لتبادل والتبرع بالكتب بين الناس في كل بلد ومدينة.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} h-full`}>
      <body className="min-h-full bg-[#fafcf9] text-gray-800 antialiased">{children}</body>
    </html>
  );
}
