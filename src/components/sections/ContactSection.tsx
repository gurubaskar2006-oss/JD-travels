"use client";

import { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from "lucide-react";

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [destination, setDestination] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      aria-label="Contact JD Tours and Travels"
      className="relative scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Demo Contact Details */}
          <div className="glass-strong glass-forest flex flex-col justify-between rounded-[30px] p-8 sm:p-10 lg:col-span-5">
            <div className="space-y-4">
              <h2 className="text-[clamp(2.2rem,4vw,3.4rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-[#f5f3ee]">
                Begin a conversation
              </h2>
              <p className="text-[16px] leading-relaxed text-[#b8c9cc]/90">
                Share your ideal travel window and destinations. Our demo team details below are illustrative placeholders.
              </p>
            </div>

            <div className="mt-10 space-y-5 text-[15px] text-[#f5f3ee]/88">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#c9b89a]">
                  <Phone className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs text-[#b8c9cc]/70">Phone (Demo Placeholder)</p>
                  <p className="font-medium">+91 9XXXX XXXXX</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#c9b89a]">
                  <Mail className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs text-[#b8c9cc]/70">Email (Demo Placeholder)</p>
                  <p className="font-medium">bookings@jdtours.example</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#c9b89a]">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs text-[#b8c9cc]/70">Location</p>
                  <p className="font-medium">Chennai, Tamil Nadu, India</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#c9b89a]">
                  <Clock className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs text-[#b8c9cc]/70">Business Hours</p>
                  <p className="font-medium">Monday–Saturday, 9:00 AM–7:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Clean Glass Enquiry Form */}
          <div className="glass-strong rounded-[30px] p-8 sm:p-10 lg:col-span-7">
            {submitted ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <CheckCircle2 className="h-12 w-12 text-[#c9b89a]" />
                <h3 className="mt-4 text-2xl font-semibold text-[#f5f3ee]">
                  Demo enquiry captured locally
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[#b8c9cc]/90">
                  Thank you{name ? `, ${name}` : ""}. No message or email has
                  been transmitted in this demonstration build.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName("");
                    setEmail("");
                    setDestination("");
                    setMessage("");
                  }}
                  className="glass-btn mt-7 rounded-full px-6 py-2.5 text-sm font-medium"
                >
                  Send another preview
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="space-y-2">
                    <span className="text-sm text-[#b8c9cc]">Full name</span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-2xl border border-[#f5f3ee]/16 bg-white/[0.06] px-4 py-3 text-[#f5f3ee] placeholder:text-[#b8c9cc]/45 focus:border-[#c9b89a]/60 focus:outline-none"
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm text-[#b8c9cc]">Email address</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-2xl border border-[#f5f3ee]/16 bg-white/[0.06] px-4 py-3 text-[#f5f3ee] placeholder:text-[#b8c9cc]/45 focus:border-[#c9b89a]/60 focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block space-y-2">
                  <span className="text-sm text-[#b8c9cc]">Preferred destination</span>
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Kerala, Tamil Nadu, Ladakh, Maldives, Switzerland, Dubai..."
                    className="w-full rounded-2xl border border-[#f5f3ee]/16 bg-white/[0.06] px-4 py-3 text-[#f5f3ee] placeholder:text-[#b8c9cc]/45 focus:border-[#c9b89a]/60 focus:outline-none"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="text-sm text-[#b8c9cc]">Travel notes</span>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Dates, number of travellers, stay preferences..."
                    className="w-full rounded-2xl border border-[#f5f3ee]/16 bg-white/[0.06] px-4 py-3 text-[#f5f3ee] placeholder:text-[#b8c9cc]/45 focus:border-[#c9b89a]/60 focus:outline-none"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <p className="text-xs text-[#b8c9cc]/68">
                    Local preview only — not connected to live email or calls.
                  </p>
                  <button
                    type="submit"
                    className="glass-btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3 text-[14px] font-semibold"
                  >
                    Preview Enquiry
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
