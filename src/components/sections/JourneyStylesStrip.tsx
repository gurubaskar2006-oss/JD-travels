import Link from "next/link";
import {
  ArrowUpRight,
  Compass,
  Gem,
  Heart,
  Mountain,
  Sparkles,
  Users,
} from "lucide-react";

const STYLES = [
  { type: "Honeymoon", desc: "Private villas and serene horizons.", icon: Heart },
  { type: "Family", desc: "Effortless pacing for every generation.", icon: Users },
  { type: "Adventure", desc: "High passes, valleys, and open sea.", icon: Mountain },
  { type: "Luxury", desc: "Refined stays and seamless travel.", icon: Gem },
  { type: "Spiritual", desc: "Sacred architecture and calm trails.", icon: Sparkles },
  { type: "Group", desc: "Curated escapes designed to share.", icon: Compass },
];

export function JourneyStylesStrip() {
  return (
    <section
      aria-label="Travel styles"
      className="relative py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-[clamp(2.2rem,4.5vw,3.6rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-white">
              Travel by style
            </h2>
          </div>
          <Link
            href="/destinations"
            className="glass-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[14px] font-medium text-white"
          >
            All journeys
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STYLES.map(({ type, desc, icon: Icon }) => (
            <Link
              key={type}
              href={`/destinations?type=${type}`}
              className="glass group flex items-center justify-between gap-4 rounded-[24px] p-6 transition-all duration-300 hover:bg-white/[0.14]"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/12 text-sky-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] transition group-hover:bg-white group-hover:text-[#071426]">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-xl font-semibold text-white">{type}</h3>
                  <p className="mt-0.5 text-sm text-white/70">{desc}</p>
                </div>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-white/60 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
