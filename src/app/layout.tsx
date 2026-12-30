import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";
import { LanguageProvider } from "@/context/LanguageContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { JDConcierge } from "@/components/concierge/JDConcierge";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "JD TOURS & TRAVELS — Discover India. Explore the World.",
  description:
    "Cinematic journeys across South India, India, and international destinations. Crafted by 6TH CIVILIANS.",
};

export const viewport: Viewport = {
  themeColor: "#101820",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} dark`}>
      <body className="min-h-screen font-sans text-pearl antialiased">
        <LanguageProvider>
          <SmoothScrollProvider>
            <Navbar />
            <main className="relative flex min-h-screen flex-col">{children}</main>
            <Footer />
            <JDConcierge />
          </SmoothScrollProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
