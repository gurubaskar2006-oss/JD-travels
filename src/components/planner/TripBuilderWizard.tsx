"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  Check,
  Clipboard,
  FileDown,
  GitCompare,
  Plus,
  Trash2,
} from "lucide-react";
import { generateJourneyBrochurePDF } from "@/lib/brochurePdf";
import {
  DESTINATIONS,
  TRAVEL_TYPES,
  type TravelType,
} from "@/data/destinations";
import { cn } from "@/lib/cn";

const STORAGE_KEY = "jd_saved_journeys_v1";

interface SavedJourney {
  id: string;
  title: string;
  stops: string[];
  days: number;
  stay: string;
}

const STAYS = [
  "Boutique Heritage Stay",
  "Hillside Estate Villa",
  "Luxury Resort / Overwater",
  "Family 4–5 Star",
];

export function TripBuilderWizard({
  initialDestinationSlug = "munnar",
}: {
  initialDestinationSlug?: string;
}) {
  const initialDest =
    DESTINATIONS.find((d) => d.slug === initialDestinationSlug) ?? DESTINATIONS[0];

  const [stops, setStops] = useState<string[]>([initialDest.slug]);
  const [days, setDays] = useState(initialDest.durationDays);
  const [travellers, setTravellers] = useState(2);
  const [stay, setStay] = useState(STAYS[1]);
  const [styles, setStyles] = useState<TravelType[]>(["Honeymoon"]);
  const [notes, setNotes] = useState("");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState<SavedJourney[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareA, setCompareA] = useState("munnar");
  const [compareB, setCompareB] = useState("maldives");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setSaved(JSON.parse(raw));
    } catch {}
  }, []);

  const selectedDestinations = useMemo(
    () =>
      stops
        .map((slug) => DESTINATIONS.find((d) => d.slug === slug))
        .filter((d): d is NonNullable<typeof d> => Boolean(d)),
    [stops]
  );

  const toggleStop = (slug: string) => {
    setStops((prev) =>
      prev.includes(slug)
        ? prev.length > 1
          ? prev.filter((s) => s !== slug)
          : prev
        : prev.length < 6
        ? [...prev, slug]
        : prev
    );
  };

  const toggleStyle = (t: TravelType) => {
    setStyles((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const saveLocally = () => {
    const entry: SavedJourney = {
      id: `${Date.now()}`,
      title: selectedDestinations.map((d) => d.name).join(" → "),
      stops,
      days,
      stay,
    };
    const next = [entry, ...saved].slice(0, 5);
    setSaved(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const removeSaved = (id: string) => {
    const next = saved.filter((s) => s.id !== id);
    setSaved(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const routeNames = selectedDestinations.map((d) => d.name).join(" → ");
  const refCode = `JD-STUDIO-${stops[0]?.slice(0, 3).toUpperCase()}-DEMO`;
  const summary = [
    `JD TOURS & TRAVELS — JD Journey Studio Preview (Local Demo · Not Sent)`,
    `Ref: ${refCode}`,
    `Route: ${routeNames}`,
    `Duration: ${days} Days`,
    `Travellers: ${travellers}`,
    `Styles: ${styles.join(", ") || "Open"}`,
    `Accommodation Category: ${stay}`,
    `Notes: ${notes || "None"}`,
  ].join("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const dA = DESTINATIONS.find((d) => d.slug === compareA) ?? DESTINATIONS[0];
  const dB = DESTINATIONS.find((d) => d.slug === compareB) ?? DESTINATIONS[1];

  return (
    <div className="space-y-8">
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full bg-[#163638]/75 px-4 py-1.5 text-xs font-medium text-[#c9b89a]">
          JD Journey Studio · Local Browser Preview
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCompareOpen((v) => !v)}
            className="glass-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium"
          >
            <GitCompare className="h-3.5 w-3.5 text-[#c9b89a]" />
            {compareOpen ? "Hide Compare" : "Compare 2 Sample Itineraries"}
          </button>
          <button
            type="button"
            onClick={saveLocally}
            className="glass-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium"
          >
            <Bookmark className="h-3.5 w-3.5 text-[#c9b89a]" />
            Save Locally
          </button>
        </div>
      </div>

      {/* Optional Side-by-Side Comparison Drawer */}
      {compareOpen && (
        <div className="glass-strong rounded-[28px] p-6">
          <div className="mb-5 grid gap-3 sm:grid-cols-2">
            <select
              value={compareA}
              onChange={(e) => setCompareA(e.target.value)}
              className="rounded-full border border-white/16 bg-[#101820] px-4 py-2 text-sm text-[#f5f3ee]"
            >
              {DESTINATIONS.map((d) => (
                <option key={d.slug} value={d.slug}>{d.name} ({d.stateOrCountry})</option>
              ))}
            </select>
            <select
              value={compareB}
              onChange={(e) => setCompareB(e.target.value)}
              className="rounded-full border border-white/16 bg-[#101820] px-4 py-2 text-sm text-[#f5f3ee]"
            >
              {DESTINATIONS.map((d) => (
                <option key={d.slug} value={d.slug}>{d.name} ({d.stateOrCountry})</option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[dA, dB].map((d) => (
              <div key={d.slug} className="glass rounded-[20px] p-5 space-y-2">
                <h3 className="text-xl font-semibold text-[#f5f3ee]">{d.name}</h3>
                <p className="text-xs text-[#c9b89a]">{d.stateOrCountry} · {d.durationLabel} · {d.bestSeason}</p>
                <p className="text-sm text-[#f5f3ee]/80">{d.excerpt}</p>
                <p className="pt-1 text-xs text-[#b8c9cc]">Styles: {d.travelTypes.join(", ")}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Studio Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Customisation Controls */}
        <div className="glass-strong space-y-7 rounded-[30px] p-6 sm:p-8 lg:col-span-7">
          <div>
            <h2 className="text-2xl font-semibold text-[#f5f3ee]">
              Build your multi-stop route
            </h2>
            <p className="mt-1 text-xs text-[#b8c9cc]/80">
              Tap destinations to add or remove up to 6 stops.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {DESTINATIONS.slice(0, 14).map((d) => {
                const active = stops.includes(d.slug);
                return (
                  <button
                    key={d.slug}
                    type="button"
                    onClick={() => toggleStop(d.slug)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all",
                      active
                        ? "bg-[#f5f3ee] text-[#101820]"
                        : "bg-white/[0.08] text-[#f5f3ee]/82 hover:bg-white/16"
                    )}
                  >
                    {active ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                    {d.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-5 border-t border-white/12 pt-6 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-sm text-[#b8c9cc]">
                <span>Duration</span>
                <span className="font-semibold text-[#f5f3ee]">{days} Days</span>
              </div>
              <input
                type="range"
                min={2}
                max={14}
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="mt-3 w-full accent-[#c9b89a]"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm text-[#b8c9cc]">
                <span>Travellers</span>
                <span className="font-semibold text-[#f5f3ee]">{travellers} Guests</span>
              </div>
              <input
                type="range"
                min={1}
                max={16}
                value={travellers}
                onChange={(e) => setTravellers(Number(e.target.value))}
                className="mt-3 w-full accent-[#c9b89a]"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-white/12 pt-6">
            <p className="text-sm text-[#b8c9cc]">Travel preferences</p>
            <div className="flex flex-wrap gap-2">
              {TRAVEL_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleStyle(t)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-medium transition-all",
                    styles.includes(t)
                      ? "bg-[#c9b89a] text-[#101820]"
                      : "bg-white/[0.08] text-[#f5f3ee]/80 hover:bg-white/16"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-white/12 pt-6">
            <p className="text-sm text-[#b8c9cc]">Accommodation category</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {STAYS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStay(s)}
                  className={cn(
                    "rounded-2xl border px-4 py-2.5 text-left text-xs font-medium transition-all",
                    stay === s
                      ? "border-[#c9b89a]/70 bg-[#163638]/65 text-[#f5f3ee]"
                      : "border-white/10 bg-white/[0.05] text-[#b8c9cc] hover:bg-white/12"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Special requests, celebrations, pacing notes..."
            className="w-full rounded-2xl border border-white/14 bg-white/[0.06] px-4 py-3 text-sm text-[#f5f3ee] placeholder:text-[#b8c9cc]/45 focus:border-[#c9b89a]/60 focus:outline-none"
          />
        </div>

        {/* Right: Synchronized Route Preview & Enquiry Brief */}
        <div className="space-y-6 lg:col-span-5">
          <div className="glass-strong glass-forest rounded-[30px] p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#f5f3ee]">Live Route Preview</h3>
              <span className="text-xs font-medium text-[#c9b89a]">{days} Days</span>
            </div>

            <div className="mt-5 space-y-2.5">
              {selectedDestinations.map((d, i) => (
                <div
                  key={d.slug}
                  className="flex items-center justify-between rounded-2xl bg-[#101820]/55 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#c9b89a]/22 text-[11px] font-semibold text-[#c9b89a]">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#f5f3ee]">{d.name}</p>
                      <p className="text-[11px] text-[#b8c9cc]/78">{d.stateOrCountry}</p>
                    </div>
                  </div>
                  {stops.length > 1 && (
                    <button
                      type="button"
                      onClick={() => toggleStop(d.slug)}
                      aria-label={`Remove ${d.name}`}
                      className="text-[#b8c9cc]/60 hover:text-[#f5f3ee]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-2.5 border-t border-white/14 pt-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#b8c9cc]">Brochure &amp; Enquiry</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      generateJourneyBrochurePDF({
                        referenceCode: refCode,
                        routeNames: selectedDestinations.map((d) => d.name),
                        days,
                        travellers,
                        stayCategory: stay,
                        styles,
                        notes,
                      })
                    }
                    className="glass-btn-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    PDF Brochure
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="glass-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium"
                  >
                    <Clipboard className="h-3.5 w-3.5" />
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
              <pre className="overflow-x-auto rounded-2xl bg-[#101820]/80 p-4 text-[11.5px] leading-relaxed text-[#b8c9cc]">
                {summary}
              </pre>
              <p className="text-[11px] text-[#b8c9cc]/68">
                Local preview only — no booking, live availability, or message dispatch occurs in this demo.
              </p>
            </div>
          </div>

          {saved.length > 0 && (
            <div className="glass rounded-[26px] p-5">
              <p className="text-xs font-semibold text-[#c9b89a]">Saved Favourites (This Browser)</p>
              <div className="mt-3 space-y-2">
                {saved.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-2xl bg-white/[0.06] px-3.5 py-2.5 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setStops(item.stops);
                        setDays(item.days);
                        setStay(item.stay);
                      }}
                      className="truncate text-left font-medium text-[#f5f3ee] hover:text-[#c9b89a]"
                    >
                      {item.title} · {item.days}d
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSaved(item.id)}
                      aria-label="Delete saved journey"
                      className="text-[#b8c9cc]/60 hover:text-[#f5f3ee]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
