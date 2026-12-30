"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { JDLogo } from "@/components/brand/JDLogo";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { id: "home", href: "/", label: "Home" },
  { id: "south-india", href: "/#south-india", label: "South India" },
  { id: "explore-india", href: "/#explore-india", label: "India" },
  { id: "international", href: "/#international", label: "International" },
  { id: "globe", href: "/#globe", label: "Globe" },
  { id: "discover", href: "/destinations", label: "Discover" },
  { id: "contact", href: "/#contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState("home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Sync active section indicator on home page via IntersectionObserver
  useEffect(() => {
    if (pathname.startsWith("/destinations")) {
      setActiveId("discover");
      return;
    }
    if (pathname.startsWith("/plan")) {
      setActiveId("plan");
      return;
    }

    const sectionIds = ["hero", "south-india", "explore-india", "international", "globe", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          const id = visible[0].target.id;
          setActiveId(id === "hero" ? "home" : id);
        }
      },
      { rootMargin: "-30% 0px -45% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleHomeClick = () => {
    if (pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setActiveId("home");
    }
    setMobileOpen(false);
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3.5 sm:px-6 sm:pt-5">
        <div
          className={cn(
            "glass-nav flex w-full max-w-[1260px] items-center justify-between rounded-full px-3.5 py-2 transition-all duration-500 sm:px-5 sm:py-2.5",
            scrolled && "max-w-[1160px] shadow-[0_24px_64px_rgba(5,10,16,0.58)]"
          )}
        >
          {/* Compact Two-Line Brand Wordmark */}
          <Link
            href="/"
            onClick={handleHomeClick}
            className="flex shrink-0 items-center gap-2.5 rounded-full pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9b89a]/60"
            aria-label="JD Tours and Travels Home"
          >
            <JDLogo size="sm" />
          </Link>

          {/* Desktop Center Navigation */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-0.5 xl:flex"
          >
            {NAV_LINKS.map((link) => {
              const active = activeId === link.id;
              return (
                <Link
                  key={link.id}
                  href={link.href}
                  onClick={() => {
                    if (link.id === "home") handleHomeClick();
                    else setActiveId(link.id);
                  }}
                  className={cn(
                    "relative rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors duration-250",
                    active ? "text-[#f5f3ee]" : "text-[#f5f3ee]/72 hover:text-[#f5f3ee]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-glass"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white/14 shadow-[inset_0_1px_0_rgba(245,243,238,0.28)]"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right CTA + EN/Tamil Toggle */}
          <div className="hidden items-center gap-2 xl:flex">
            <button
              type="button"
              onClick={() => setLocale(locale === "en" ? "ta" : "en")}
              aria-label="Toggle language between English and Tamil"
              className="rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-[#f5f3ee]/85 transition hover:bg-white/20"
            >
              {locale === "en" ? "தமிழ்" : "EN"}
            </button>
            <Link
              href="/passport"
              className="rounded-full px-3 py-1.5 text-[13px] font-medium text-[#f5f3ee]/80 transition hover:bg-white/12 hover:text-[#f5f3ee]"
            >
              {t.nav.passport}
            </Link>
            <Link
              href="/plan"
              className="glass-btn-primary rounded-full px-5 py-2 text-[13.5px] font-semibold"
            >
              {t.nav.planTrip}
            </Link>
          </div>

          {/* Mobile / Tablet Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-[#f5f3ee] transition hover:bg-white/22 xl:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Floating Glass Menu Sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong fixed inset-x-4 top-[74px] z-40 rounded-[26px] p-4 xl:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const active = activeId === link.id;
                return (
                  <Link
                    key={link.id}
                    href={link.href}
                    onClick={() => {
                      if (link.id === "home") handleHomeClick();
                      setMobileOpen(false);
                    }}
                    className={cn(
                      "rounded-2xl px-4 py-2.5 text-[15px] font-medium transition",
                      active
                        ? "bg-white/16 text-[#f5f3ee]"
                        : "text-[#f5f3ee]/82 hover:bg-white/10 hover:text-[#f5f3ee]"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/plan"
                onClick={() => setMobileOpen(false)}
                className="glass-btn-primary mt-2.5 flex w-full items-center justify-center rounded-full px-5 py-3 text-[15px] font-semibold"
              >
                Plan Trip
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
