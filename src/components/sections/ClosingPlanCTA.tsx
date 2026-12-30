import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function ClosingPlanCTA() {
  return (
    <section className="relative px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
      <div className="glass-strong relative mx-auto max-w-[1280px] overflow-hidden rounded-[36px] px-6 py-16 text-center sm:px-12 sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-[360px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-[100px]"
          style={{ background: "radial-gradient(circle, #38bdf8, #2563eb, transparent 70%)" }}
        />
        <div className="relative z-10 mx-auto max-w-2xl">
          <h2 className="text-[clamp(2.4rem,5vw,4.2rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-white">
            Design your next escape
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed text-white/78">
            Choose your destinations, pace, and stay style to preview a tailored
            enquiry brief in seconds.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/plan"
              className="glass-btn-primary inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-[15px] font-semibold"
            >
              Start Trip Builder
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/destinations"
              className="glass-btn inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-[15px] font-medium text-white"
            >
              Browse Destinations
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
