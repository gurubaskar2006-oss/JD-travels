export interface OriginCity {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

export interface GlobeJourney {
  id: string;
  destinationSlug: string;
  label: string;
  shortName: string;
  destinationName: string;
  countryOrState: string;
  durationLabel: string;
  lat: number;
  lon: number;
  image: string;
  isIsland?: boolean;
  /** Preferred camera zoom distance for clear framing */
  regionalZoom: number;
}

export interface AtlasLabel {
  id: string;
  text: string;
  lat: number;
  lon: number;
  kind: "ocean" | "continent" | "country" | "city" | "island";
  minZoom?: number; // visible when camera distance <= minZoom
  maxZoom?: number; // visible when camera distance >= maxZoom
}

export const ORIGINS: OriginCity[] = [
  { id: "chennai", name: "Chennai", lat: 13.0827, lon: 80.2707 },
  { id: "bengaluru", name: "Bengaluru", lat: 12.9716, lon: 77.5946 },
  { id: "kochi", name: "Kochi", lat: 9.9312, lon: 76.2673 },
  { id: "hyderabad", name: "Hyderabad", lat: 17.385, lon: 78.4867 },
  { id: "mumbai", name: "Mumbai", lat: 19.076, lon: 72.8777 },
  { id: "delhi", name: "Delhi", lat: 28.6139, lon: 77.209 },
];

export const HERO_JOURNEYS: GlobeJourney[] = [
  {
    id: "munnar",
    destinationSlug: "munnar",
    label: "Munnar",
    shortName: "Munnar",
    destinationName: "Munnar, Kerala",
    countryOrState: "Kerala, India",
    durationLabel: "3–4 Days",
    lat: 10.0889,
    lon: 77.0595,
    image: "/images/destinations/munnar.jpg",
    regionalZoom: 2.35,
  },
  {
    id: "madurai",
    destinationSlug: "madurai",
    label: "Madurai",
    shortName: "Madurai",
    destinationName: "Madurai, Tamil Nadu",
    countryOrState: "Tamil Nadu, India",
    durationLabel: "2–3 Days",
    lat: 9.9195,
    lon: 78.1193,
    image: "/images/destinations/madurai.jpg",
    regionalZoom: 2.35,
  },
  {
    id: "leh",
    destinationSlug: "ladakh",
    label: "Leh",
    shortName: "Leh",
    destinationName: "Leh, Ladakh",
    countryOrState: "Ladakh, India",
    durationLabel: "6–7 Days",
    lat: 34.1526,
    lon: 77.5771,
    image: "/images/destinations/ladakh.jpg",
    regionalZoom: 2.75,
  },
  {
    id: "male",
    destinationSlug: "maldives",
    label: "Malé",
    shortName: "Malé, Maldives",
    destinationName: "Malé, Maldives",
    countryOrState: "Maldives",
    durationLabel: "4–5 Days",
    lat: 4.1755,
    lon: 73.5093,
    image: "/images/destinations/maldives.jpg",
    isIsland: true,
    regionalZoom: 2.55,
  },
  {
    id: "zurich",
    destinationSlug: "switzerland",
    label: "Zurich",
    shortName: "Zurich",
    destinationName: "Zurich, Switzerland",
    countryOrState: "Switzerland",
    durationLabel: "6–8 Days",
    lat: 47.3769,
    lon: 8.5417,
    image: "/images/destinations/switzerland.jpg",
    regionalZoom: 3.7,
  },
  {
    id: "dubai",
    destinationSlug: "dubai",
    label: "Dubai",
    shortName: "Dubai",
    destinationName: "Dubai, UAE",
    countryOrState: "United Arab Emirates",
    durationLabel: "4–5 Days",
    lat: 25.2048,
    lon: 55.2708,
    image: "/images/destinations/dubai.jpg",
    regionalZoom: 2.95,
  },
];

// Additional small-island & notable reference pins kept crisp & clickable
export const SECONDARY_ISLANDS = [
  { id: "sri-lanka", name: "Sri Lanka", slug: "sri-lanka", lat: 7.8731, lon: 80.7718 },
  { id: "andaman", name: "Andaman Islands", slug: "andaman", lat: 11.7401, lon: 92.6586 },
  { id: "singapore", name: "Singapore", slug: "singapore", lat: 1.3521, lon: 103.8198 },
  { id: "bali", name: "Bali", slug: "bali", lat: -8.4095, lon: 115.1889 },
];

// Zoom-tiered geographic reference labels (shown cleanly via screen-space projection)
export const ATLAS_LABELS: AtlasLabel[] = [
  // Oceans
  { id: "ocean-indian", text: "Indian Ocean", lat: -10, lon: 74, kind: "ocean", maxZoom: 4.8 },
  { id: "ocean-arabian", text: "Arabian Sea", lat: 16, lon: 63, kind: "ocean", minZoom: 3.9 },
  { id: "ocean-bengal", text: "Bay of Bengal", lat: 14, lon: 89, kind: "ocean", minZoom: 3.9 },
  { id: "ocean-atlantic", text: "Atlantic Ocean", lat: 24, lon: -28, kind: "ocean", maxZoom: 4.8 },

  // Continents (visible at wider global zoom)
  { id: "cont-asia", text: "ASIA", lat: 46, lon: 92, kind: "continent", maxZoom: 5.5, minZoom: 4.0 },
  { id: "cont-europe", text: "EUROPE", lat: 52, lon: 18, kind: "continent", maxZoom: 5.5, minZoom: 3.4 },
  { id: "cont-africa", text: "AFRICA", lat: 8, lon: 22, kind: "continent", maxZoom: 5.5, minZoom: 3.2 },
  { id: "cont-australia", text: "AUSTRALIA", lat: -25, lon: 134, kind: "continent", maxZoom: 5.5 },

  // Major Countries
  { id: "c-india", text: "INDIA", lat: 22.0, lon: 79.0, kind: "country", minZoom: 4.6 },
  { id: "c-china", text: "China", lat: 35.5, lon: 103.5, kind: "country", minZoom: 4.6 },
  { id: "c-saudi", text: "Saudi Arabia", lat: 23.8, lon: 45.1, kind: "country", minZoom: 4.3 },
  { id: "c-iran", text: "Iran", lat: 32.4, lon: 53.7, kind: "country", minZoom: 4.0 },
  { id: "c-pakistan", text: "Pakistan", lat: 30.3, lon: 69.3, kind: "country", minZoom: 3.6 },
  { id: "c-oman", text: "Oman", lat: 21.0, lon: 57.0, kind: "country", minZoom: 3.4 },
  { id: "c-egypt", text: "Egypt", lat: 26.8, lon: 30.8, kind: "country", minZoom: 4.2 },
  { id: "c-turkey", text: "Turkey", lat: 39.0, lon: 35.2, kind: "country", minZoom: 4.2 },
  { id: "c-italy", text: "Italy", lat: 42.5, lon: 12.6, kind: "country", minZoom: 4.0 },
  { id: "c-france", text: "France", lat: 46.5, lon: 2.4, kind: "country", minZoom: 4.1 },
  { id: "c-germany", text: "Germany", lat: 51.0, lon: 10.4, kind: "country", minZoom: 4.1 },
  { id: "c-thailand", text: "Thailand", lat: 15.2, lon: 101.0, kind: "country", minZoom: 4.2 },
  { id: "c-indonesia", text: "Indonesia", lat: -2.5, lon: 112.0, kind: "country", minZoom: 4.4 },

  // Regional Cities & Islands (revealed cleanly as user zooms in)
  { id: "i-srilanka", text: "Sri Lanka", lat: 7.87, lon: 80.77, kind: "island", minZoom: 3.35 },
  { id: "i-andaman", text: "Andaman Is.", lat: 11.74, lon: 92.65, kind: "island", minZoom: 3.35 },
  { id: "i-singapore", text: "Singapore", lat: 1.35, lon: 103.82, kind: "island", minZoom: 3.2 },
  { id: "i-bali", text: "Bali", lat: -8.41, lon: 115.19, kind: "island", minZoom: 3.2 },
  { id: "city-mumbai", text: "Mumbai", lat: 19.07, lon: 72.87, kind: "city", minZoom: 3.0 },
  { id: "city-delhi", text: "New Delhi", lat: 28.61, lon: 77.21, kind: "city", minZoom: 3.1 },
  { id: "city-kolkata", text: "Kolkata", lat: 22.57, lon: 88.36, kind: "city", minZoom: 3.0 },
  { id: "city-hyderabad", text: "Hyderabad", lat: 17.38, lon: 78.48, kind: "city", minZoom: 2.7 },
  { id: "city-bengaluru", text: "Bengaluru", lat: 12.97, lon: 77.59, kind: "city", minZoom: 2.6 },
  { id: "city-kochi", text: "Kochi", lat: 9.93, lon: 76.26, kind: "city", minZoom: 2.5 },
  { id: "city-rome", text: "Rome", lat: 41.9, lon: 12.49, kind: "city", minZoom: 3.2 },
  { id: "city-paris", text: "Paris", lat: 48.85, lon: 2.35, kind: "city", minZoom: 3.2 },
  { id: "city-cairo", text: "Cairo", lat: 30.04, lon: 31.23, kind: "city", minZoom: 3.3 },
];
