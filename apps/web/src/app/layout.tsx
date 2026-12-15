import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "مشاركة الكتب المدرسية | جت وباقة الغربية",
  description: "منصة مجانية لمشاركة الكتب المدرسية المستعملة بين أهالي جت وباقة الغربية.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} h-full`}>
      <body className="min-h-full bg-white text-gray-800 antialiased">{children}</body>
    </html>
  );
}
