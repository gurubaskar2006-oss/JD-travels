"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, MessageSquare, Sparkles, X } from "lucide-react";
import { DESTINATIONS, TRAVEL_TYPES, type TravelType } from "@/data/destinations";
import { DESTINATION_SEASON_MONTHS } from "@/data/keralaJourney";
import { useLanguage } from "@/context/LanguageContext";

const BUDGET_OPTIONS = ["Under ₹40k", "₹40k–₹80k", "₹80k–₹1.5L", "₹1.5L+"] as const;

export function JDConcierge() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [departure, setDeparture] = useState("Chennai");
  const [style, setStyle] = useState<TravelType>("Honeymoon");
  const [days, setDays] = useState(5);
  const [budget, setBudget] = useState<(typeof BUDGET_OPTIONS)[number]>("₹40k–₹80k");

  // Transparent rule-based recommendation from curated dataset
  const recommended = useMemo(() => {
    const matches = DESTINATIONS.filter((d) => {
      const season = DESTINATION_SEASON_MONTHS[d.slug];
      return (
        d.travelTypes.includes(style) &&
        Math.abs(d.durationDays - days) <= 3 &&
        (!budget || season?.budgetBand === budget)
      );
    });
    if (matches.length > 0) return matches.slice(0, 3);
    // Fallback strictly by style
    return DESTINATIONS.filter((d) => d.travelTypes.includes(style)).slice(0, 3);
  }, [style, days, budget]);

  return (
    <>
      {/* Floating Glass Concierge Trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open JD Travel Concierge"
        className="glass-strong fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-[#f5f3ee] shadow-[0_18px_40px_rgba(0,0,0,0.5)] transition hover:border-[#c9b89a]/60"
      >
        <Sparkles className="h-4 w-4 text-[#c9b89a]" />
        <span>{t.concierge.button}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="glass-strong fixed bottom-20 right-4 z-50 w-[calc(100vw-2rem)] max-w-[380px] overflow-hidden rounded-[28px] p-5 shadow-[0_28px_72px_rgba(0,0,0,0.62)] sm:right-5"
          >
            <div className="flex items-start justify-between gap-2 border-b border-white/12 pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#163638] text-[#c9b89a]">
                  <MessageSquare className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-[15px] font-semibold text-[#f5f3ee]">
                    {t.concierge.title}
                  </h3>
                  <p className="text-[11px] text-[#b8c9cc]/78">
                    Rule-based demo helper
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close concierge"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-[#f5f3ee] hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="space-y-1">
                  <span className="text-[#b8c9cc]">From</span>
                  <select
                    value={departure}
                    onChange={(e) => setDeparture(e.target.value)}
                    className="w-full rounded-xl border border-white/16 bg-[#101820] px-2.5 py-2 text-[#f5f3ee]"
                  >
                    <option value="Chennai">Chennai</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Kochi">Kochi</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi">Delhi</option>
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="text-[#b8c9cc]">Style</span>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value as TravelType)}
                    className="w-full rounded-xl border border-white/16 bg-[#101820] px-2.5 py-2 text-[#f5f3ee]"
                  >
                    {TRAVEL_TYPES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="space-y-1">
                  <span className="text-[#b8c9cc]">Days (~{days})</span>
                  <input
                    type="range"
                    min={2}
                    max={10}
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className="w-full accent-[#c9b89a]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#b8c9cc]">Budget (INR)</span>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value as (typeof BUDGET_OPTIONS)[number])}
                    className="w-full rounded-xl border border-white/16 bg-[#101820] px-2.5 py-2 text-[#f5f3ee]"
                  >
                    {BUDGET_OPTIONS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="space-y-2 border-t border-white/12 pt-3">
                <p className="text-[11px] text-[#c9b89a]">
                  Matched from {departure} ({style}, ~{days}d):
                </p>
                {recommended.map((d) => (
                  <Link
                    key={d.slug}
                    href={`/plan?destination=${d.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-2xl bg-white/[0.08] px-3.5 py-2.5 transition hover:bg-white/[0.15]"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#f5f3ee]">{d.name}</p>
                      <p className="text-[11px] text-[#b8c9cc]/80">
                        {d.stateOrCountry} · {d.durationLabel}
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-[#c9b89a]" />
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
