"use client";

import { createContext, useContext, useState } from "react";

export type Locale = "en" | "ta";

const DICTIONARY = {
  en: {
    nav: {
      home: "Home",
      southIndia: "South India",
      india: "India",
      international: "International",
      globe: "Globe",
      discover: "Discover",
      passport: "Passport",
      contact: "Contact",
      planTrip: "Plan Trip",
    },
    hero: {
      explorePrefix: "Explore",
      exploreGlobe: "Explore Globe",
    },
    sections: {
      southIndiaTitle: "South India",
      southIndiaSub: "Forest highlands, sacred temples, and serene backwaters.",
      journeyTitle: "Five days across Kerala",
      journeySub: "Real geographic map flight from Kochi through the Western Ghats and backwaters.",
      globeTitle: "Interactive travel atlas",
      globeSub: "Real coastlines, country borders, and anchored origin-to-destination routes.",
      expTitle: "Filter by how you want to feel",
      indiaTitle: "Across India",
      intlTitle: "International",
      seasonTitle: "Where to go in",
      contactTitle: "Begin a conversation",
    },
    concierge: {
      button: "Concierge",
      title: "JD Travel Concierge",
      subtitle: "Guided rule-based recommendations from our curated demo collection.",
      openStudio: "Open in JD Journey Studio",
    },
  },
  ta: {
    nav: {
      home: "முகப்பு",
      southIndia: "தென்னிந்தியா",
      india: "இந்தியா",
      international: "வெளிநாடு",
      globe: "புவியியல்",
      discover: "ஆராய்க",
      passport: "கடவுச்சீட்டு",
      contact: "தொடர்புக்கு",
      planTrip: "பயண திட்டம்",
    },
    hero: {
      explorePrefix: "ஆராய்க",
      exploreGlobe: "உலக வரைபடம்",
    },
    sections: {
      southIndiaTitle: "தென்னிந்தியா",
      southIndiaSub: "மலைக்காடுகள், புனித கோவில்கள் மற்றும் அமைதியான நீர்வழிப் பயணங்கள்.",
      journeyTitle: "கேரளாவில் ஐந்து நாட்கள்",
      journeySub: "கொச்சியிலிருந்து மேற்குத் தொடர்ச்சி மலைகள் மற்றும் ஆலப்புழா வரையிலான உண்மையான வரைபடப் பயணம்.",
      globeTitle: "ஊடாடும் பயண வரைபடம்",
      globeSub: "துல்லியமான கடற்கரைகள், நாட்டு எல்லைகள் மற்றும் பயண வழிகள்.",
      expTitle: "உங்கள் பயண அனுபவத்தைத் தேர்ந்தெடுக்கவும்",
      indiaTitle: "இந்தியா முழுவதும்",
      intlTitle: "சர்வதேச பயணங்கள்",
      seasonTitle: "பயண மாதம்:",
      contactTitle: "தொடர்பு கொள்ளுங்கள்",
    },
    concierge: {
      button: "ஆலோசகர்",
      title: "JD பயண ஆலோசகர்",
      subtitle: "எங்கள் தேர்ந்தெடுக்கப்பட்ட தொகுப்பிலிருந்து வெளிப்படையான பயணப் பரிந்துரைகள்.",
      openStudio: "JD Journey Studio-வில் திறக்கவும்",
    },
  },
} as const;

interface LanguageContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (typeof DICTIONARY)[Locale];
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  setLocale: () => {},
  t: DICTIONARY.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");
  return (
    <LanguageContext.Provider
      value={{ locale, setLocale, t: DICTIONARY[locale] }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
