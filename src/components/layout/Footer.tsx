import Image from "next/image";
import Link from "next/link";
import { JDLogo } from "@/components/brand/JDLogo";

export function Footer() {
  return (
    <footer className="relative mt-8 overflow-hidden px-5 pb-10 pt-20 sm:px-8 lg:px-12">
      {/* Panoramic Travel Scene Backdrop transitioning cleanly into Glass Footer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <Image
          src="/images/destinations/switzerland.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-28"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101820] via-[#101820]/82 to-[#101820]" />
      </div>

      <div className="glass-strong relative z-10 mx-auto max-w-[1520px] rounded-[32px] px-7 py-12 sm:px-12 sm:py-14">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <Link href="/" className="inline-flex">
              <JDLogo size="md" />
            </Link>
            <p className="text-[15px] font-medium text-[#f5f3ee]/88">
              Discover India. Explore the World.
            </p>
            <p className="max-w-xs text-xs leading-relaxed text-[#b8c9cc]/72">
              Demonstration storefront with illustrative itineraries and placeholder contact details.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2 space-y-3">
            <p className="text-sm font-semibold text-[#f5f3ee]">Quick Links</p>
            <ul className="space-y-2.5 text-sm text-[#b8c9cc]/82">
              <li><Link href="/" className="hover:text-[#f5f3ee]">Home</Link></li>
              <li><Link href="/#south-india" className="hover:text-[#f5f3ee]">South India</Link></li>
              <li><Link href="/#explore-india" className="hover:text-[#f5f3ee]">India</Link></li>
              <li><Link href="/#international" className="hover:text-[#f5f3ee]">International</Link></li>
              <li><Link href="/destinations" className="hover:text-[#f5f3ee]">Discover</Link></li>
              <li><Link href="/#contact" className="hover:text-[#f5f3ee]">Contact</Link></li>
            </ul>
          </div>

          {/* Popular Destinations */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-sm font-semibold text-[#f5f3ee]">Popular Destinations</p>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-[#b8c9cc]/82">
              <li><Link href="/destinations?region=south-india&state=Kerala" className="hover:text-[#f5f3ee]">Kerala</Link></li>
              <li><Link href="/destinations?region=south-india&state=Tamil+Nadu" className="hover:text-[#f5f3ee]">Tamil Nadu</Link></li>
              <li><Link href="/destinations/ladakh" className="hover:text-[#f5f3ee]">Ladakh</Link></li>
              <li><Link href="/destinations/maldives" className="hover:text-[#f5f3ee]">Maldives</Link></li>
              <li><Link href="/destinations/switzerland" className="hover:text-[#f5f3ee]">Switzerland</Link></li>
              <li><Link href="/destinations/dubai" className="hover:text-[#f5f3ee]">Dubai</Link></li>
            </ul>
          </div>

          {/* Contact Information — Demo */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-sm font-semibold text-[#f5f3ee]">Contact (Demo)</p>
            <ul className="space-y-2 text-sm text-[#b8c9cc]/82">
              <li>+91 9XXXX XXXXX</li>
              <li>bookings@jdtours.example</li>
              <li>Chennai, Tamil Nadu, India</li>
              <li className="text-xs text-[#b8c9cc]/68">Mon–Sat, 9:00 AM–7:00 PM</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/12 pt-6 text-xs text-[#b8c9cc]/70 sm:flex-row sm:items-center">
          <p>© 2026 JD TOURS &amp; TRAVELS</p>
          <p>
            Designed &amp; Developed by{" "}
            <span className="font-semibold tracking-wide text-[#c9b89a]">
              6TH CIVILIANS
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
