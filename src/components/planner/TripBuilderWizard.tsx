"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clipboard,
  Info,
} from "lucide-react";
import {
  DESTINATIONS,
  TRAVEL_TYPES,
  type TravelType,
} from "@/data/destinations";
import { cn } from "@/lib/cn";

const STEPS = [
  { id: 1, label: "Destination" },
  { id: 2, label: "Dates" },
  { id: 3, label: "Preferences" },
  { id: 4, label: "Preview" },
];

const BUDGET_RANGES = [
  "Flexible / Exploring",
  "Comfort (Illustrative)",
  "Signature Boutique (Illustrative)",
  "Private Luxury (Illustrative)",
];

const ACCOMMODATIONS = [
  "Boutique Heritage Stay",
  "Hillside / Estate Villa",
  "Luxury Resort / Overwater",
  "Family-Friendly 4–5 Star",
];

export function TripBuilderWizard({
  initialDestinationSlug = "munnar",
}: {
  initialDestinationSlug?: string;
}) {
  const defaultDest =
    DESTINATIONS.find((d) => d.slug === initialDestinationSlug)?.name ?? "Munnar";

  const [step, setStep] = useState(1);
  const [destination, setDestination] = useState(defaultDest);
  const [startDate, setStartDate] = useState("");
  const [duration, setDuration] = useState("4–5 Days");
  const [travellers, setTravellers] = useState(2);
  const [budget, setBudget] = useState(BUDGET_RANGES[2]);
  const [selectedStyles, setSelectedStyles] = useState<TravelType[]>(["Honeymoon"]);
  const [accommodation, setAccommodation] = useState(ACCOMMODATIONS[1]);
  const [notes, setNotes] = useState("");
  const [name, setName] = useState("");
  const [copied, setCopied] = useState(false);

  const toggleStyle = (t: TravelType) => {
    setSelectedStyles((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]
    );
  };

  const refCode = `JD-${destination.slice(0, 3).toUpperCase()}-DEMO`;
  const summary = [
    `JD TOURS & TRAVELS — Enquiry Preview (Local Demo · Not Sent)`,
    `Ref: ${refCode}`,
    `Name: ${name || "Guest"}`,
    `Destination: ${destination}`,
    `Start Date: ${startDate || "Flexible"}`,
    `Duration: ${duration}`,
    `Travellers: ${travellers}`,
    `Budget Tier: ${budget}`,
    `Styles: ${selectedStyles.join(", ") || "Open"}`,
    `Stay: ${accommodation}`,
    `Notes: ${notes || "None"}`,
  ].join("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="space-y-6">
      {/* Floating Stepper Pill */}
      <div className="glass flex flex-wrap gap-1.5 rounded-full p-1.5">
        {STEPS.map((s) => {
          const active = step === s.id;
          const done = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={cn(
                "flex flex-1 min-w-[110px] items-center justify-center gap-2 rounded-full px-4 py-2 text-[14px] font-medium transition-all",
                active
                  ? "bg-white text-[#071426] shadow-md"
                  : done
                  ? "bg-white/14 text-white"
                  : "text-white/65 hover:bg-white/10"
              )}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : <span>{s.id}.</span>}
              <span>{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Glass Surface */}
      <div className="glass-strong rounded-[30px] p-6 sm:p-10">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="s1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-6"
            >
              <h2 className="text-3xl font-semibold text-white">
                Where would you like to go?
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                {DESTINATIONS.slice(0, 12).map((d) => {
                  const active = destination === d.name;
                  return (
                    <button
                      key={d.slug}
                      type="button"
                      onClick={() => setDestination(d.name)}
                      className={cn(
                        "rounded-[20px] border p-4 text-left transition-all",
                        active
                          ? "border-white/70 bg-white/22 text-white shadow-lg"
                          : "border-white/12 bg-white/[0.06] text-white/82 hover:bg-white/14"
                      )}
                    >
                      <p className="text-base font-semibold">{d.name}</p>
                      <p className="text-xs text-white/65">{d.stateOrCountry}</p>
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Or enter a custom route..."
                className="w-full max-w-md rounded-full border border-white/18 bg-white/10 px-5 py-3 text-[15px] text-white placeholder:text-white/50 focus:border-sky-300/70 focus:outline-none"
              />
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="s2"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-6"
            >
              <h2 className="text-3xl font-semibold text-white">
                Dates &amp; travellers
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm text-white/75">Your name (optional)</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Arun Krishnan"
                    className="w-full rounded-2xl border border-white/18 bg-white/10 px-4 py-3 text-white placeholder:text-white/45 focus:border-sky-300/70 focus:outline-none"
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-sm text-white/75">Preferred start date</span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-2xl border border-white/18 bg-white/10 px-4 py-3 text-white focus:border-sky-300/70 focus:outline-none"
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-sm text-white/75">Duration</span>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full rounded-2xl border border-white/18 bg-[#0b1c36] px-4 py-3 text-white focus:border-sky-300/70 focus:outline-none"
                  >
                    <option value="2–3 Days">2–3 Days</option>
                    <option value="4–5 Days">4–5 Days</option>
                    <option value="6–8 Days">6–8 Days</option>
                    <option value="9+ Days">9+ Days</option>
                  </select>
                </label>
                <div className="space-y-2">
                  <span className="block text-sm text-white/75">Travellers</span>
                  <div className="flex items-center justify-between rounded-2xl border border-white/18 bg-white/10 px-4 py-2">
                    <button
                      type="button"
                      onClick={() => setTravellers((n) => Math.max(1, n - 1))}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-lg text-white hover:bg-white/25"
                    >
                      −
                    </button>
                    <span className="text-xl font-semibold text-white">{travellers}</span>
                    <button
                      type="button"
                      onClick={() => setTravellers((n) => Math.min(24, n + 1))}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-lg text-white hover:bg-white/25"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="s3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-7"
            >
              <h2 className="text-3xl font-semibold text-white">
                Shape your experience
              </h2>
              <div className="flex flex-wrap gap-2">
                {TRAVEL_TYPES.map((type) => {
                  const active = selectedStyles.includes(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => toggleStyle(type)}
                      className={cn(
                        "rounded-full px-5 py-2 text-[14px] font-medium transition-all",
                        active
                          ? "bg-white text-[#071426]"
                          : "bg-white/10 text-white/80 hover:bg-white/18"
                      )}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2.5">
                  <p className="text-sm font-medium text-white/75">Illustrative tier</p>
                  {BUDGET_RANGES.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBudget(b)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm transition-all",
                        budget === b
                          ? "border-white/60 bg-white/18 text-white"
                          : "border-white/10 bg-white/[0.05] text-white/75 hover:bg-white/12"
                      )}
                    >
                      <span>{b}</span>
                      {budget === b && <Check className="h-4 w-4 text-sky-200" />}
                    </button>
                  ))}
                </div>
                <div className="space-y-2.5">
                  <p className="text-sm font-medium text-white/75">Stay style</p>
                  {ACCOMMODATIONS.map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => setAccommodation(a)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm transition-all",
                        accommodation === a
                          ? "border-white/60 bg-white/18 text-white"
                          : "border-white/10 bg-white/[0.05] text-white/75 hover:bg-white/12"
                      )}
                    >
                      <span>{a}</span>
                      {accommodation === a && <Check className="h-4 w-4 text-sky-200" />}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any special requests or celebrations..."
                className="w-full rounded-2xl border border-white/18 bg-white/10 px-4 py-3 text-white placeholder:text-white/45 focus:border-sky-300/70 focus:outline-none"
              />
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="s4"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-6 w-6 text-sky-300" />
                  <h2 className="text-3xl font-semibold text-white">
                    Your {destination} preview
                  </h2>
                </div>
                <span className="rounded-full bg-white/14 px-4 py-1.5 text-xs font-medium text-sky-200">
                  {refCode}
                </span>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-white/[0.07] p-4 text-sm text-white/78">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                <p>
                  This enquiry preview is generated locally in your browser and
                  has <strong>not</strong> been sent. Ready to connect to
                  WhatsApp or CRM later.
                </p>
              </div>

              <div className="grid gap-4 rounded-[22px] bg-white/[0.06] p-5 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-white/55">Destination</p>
                  <p className="mt-0.5 font-semibold text-white">{destination}</p>
                </div>
                <div>
                  <p className="text-xs text-white/55">Timing</p>
                  <p className="mt-0.5 font-semibold text-white">
                    {startDate || "Flexible"} · {duration}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-white/55">Travellers</p>
                  <p className="mt-0.5 font-semibold text-white">{travellers} guests</p>
                </div>
                <div>
                  <p className="text-xs text-white/55">Tier</p>
                  <p className="mt-0.5 font-semibold text-white">{budget}</p>
                </div>
                <div>
                  <p className="text-xs text-white/55">Stay</p>
                  <p className="mt-0.5 font-semibold text-white">{accommodation}</p>
                </div>
                <div>
                  <p className="text-xs text-white/55">Styles</p>
                  <p className="mt-0.5 font-semibold text-white">
                    {selectedStyles.join(", ") || "Open"}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/70">Formatted summary</span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="glass-btn inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium text-white"
                  >
                    <Clipboard className="h-3.5 w-3.5" />
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-2xl bg-[#061124]/80 p-5 text-xs leading-relaxed text-white/80">
                  {summary}
                </pre>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Controls */}
        <div className="mt-8 flex items-center justify-between border-t border-white/12 pt-6">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="glass-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[14px] font-medium text-white disabled:opacity-35"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="glass-btn-primary inline-flex items-center gap-2 rounded-full px-7 py-2.5 text-[14px] font-semibold"
            >
              {step === 3 ? "Generate preview" : "Next"}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep(1)}
              className="glass-btn rounded-full px-6 py-2.5 text-[14px] font-medium text-white"
            >
              Start another
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
