export interface JourneyStop {
  id: string;
  day: number;
  name: string;
  region: string;
  lat: number;
  lon: number;
  elevation: string;
  distanceFromPrev: string;
  title: string;
  summary: string;
  activities: string[];
  stayStyle: string;
  image: string;
  tint: string;
}

export const KERALA_JOURNEY_STOPS: JourneyStop[] = [
  {
    id: "kochi",
    day: 1,
    name: "Kochi",
    region: "Fort Kochi Coast",
    lat: 9.9312,
    lon: 76.2673,
    elevation: "Sea level",
    distanceFromPrev: "Arrival Hub",
    title: "Harbour heritage & twilight nets",
    summary:
      "Arrive along the historic spice coast of Fort Kochi. Walk quiet colonial lanes lined with art galleries and watch the iconic Chinese fishing nets settle against sunset skies.",
    activities: [
      "Fort Kochi heritage & spice street walk",
      "Sunset harbour promenade",
      "Curated coastal seafood or vegetarian dinner",
    ],
    stayStyle: "Boutique Heritage Courtyard",
    image: "/images/destinations/alleppey.jpg",
    tint: "rgba(22, 54, 56, 0.58)",
  },
  {
    id: "munnar",
    day: 2,
    name: "Munnar",
    region: "Western Ghats Highlands",
    lat: 10.0889,
    lon: 77.0595,
    elevation: "1,600 m",
    distanceFromPrev: "~126 km · ~4 hrs",
    title: "First light over emerald tea ridges",
    summary:
      "Climb past cascading waterfalls into misty tea terraces carpeting the high hills of Idukki. Unwind on a quiet estate verandah as cool mountain clouds drift across the valley.",
    activities: [
      "Kolukkumalai ridge sunrise excursion",
      "Guided tea plantation & tasting walk",
      "Eravikulam plateau & misty forest drive",
    ],
    stayStyle: "Hillside Tea Estate Bungalow",
    image: "/images/destinations/munnar.jpg",
    tint: "rgba(20, 56, 48, 0.58)",
  },
  {
    id: "thekkady",
    day: 3,
    name: "Thekkady",
    region: "Periyar Wildlife Reserve",
    lat: 9.5916,
    lon: 77.1603,
    elevation: "900 m",
    distanceFromPrev: "~92 km · ~3 hrs",
    title: "Spice hills & tranquil forest lakes",
    summary:
      "Follow winding cardamom and pepper slopes toward Periyar’s forested hills. Glide quietly across the reserve lake in late afternoon light and explore aromatic spice gardens.",
    activities: [
      "Guided aromatic spice & cardamom walk",
      "Periyar lake scenic boat ride (subject to permits)",
      "Optional evening Kalaripayattu performance",
    ],
    stayStyle: "Canopy Forest Eco-Retreat",
    image: "/images/destinations/coorg.jpg",
    tint: "rgba(26, 52, 42, 0.6)",
  },
  {
    id: "alleppey",
    day: 4,
    name: "Alleppey",
    region: "Vembanad Backwaters",
    lat: 9.4981,
    lon: 76.3388,
    elevation: "Sea level",
    distanceFromPrev: "~138 km · ~4 hrs",
    title: "Drifting along mirror-still canals",
    summary:
      "Descend from the forested hills to Kerala’s palm-lined waterways. Step aboard a handcrafted timber kettuvallam houseboat and drift past emerald paddy fields and quiet village shores.",
    activities: [
      "Private kettuvallam backwater cruise",
      "Narrow canal country-boat morning paddle",
      "Freshly prepared traditional Kerala sadya",
    ],
    stayStyle: "Private Timber Houseboat",
    image: "/images/destinations/alleppey.jpg",
    tint: "rgba(18, 52, 58, 0.58)",
  },
  {
    id: "marari",
    day: 5,
    name: "Marari",
    region: "Malabar Coast",
    lat: 9.6033,
    lon: 76.2994,
    elevation: "Sea level",
    distanceFromPrev: "~16 km · ~35 min",
    title: "Unhurried calm by the Arabian Sea",
    summary:
      "Conclude your journey beneath tall swaying palms beside quiet golden sand. Spend your final morning in complete stillness before an effortless transfer back to Kochi airport.",
    activities: [
      "Sunrise barefoot beach walk",
      "Optional Ayurvedic wellness therapy",
      "Private coastal transfer to Kochi",
    ],
    stayStyle: "Boutique Coastal Pool Villa",
    image: "/images/destinations/goa.jpg",
    tint: "rgba(24, 48, 62, 0.58)",
  },
];

export const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

export type MonthName = (typeof MONTHS)[number];

/** Verified indicative peak months for each destination slug */
export const DESTINATION_SEASON_MONTHS: Record<string, { months: MonthName[]; note: string; budgetBand: "Under ₹40k" | "₹40k–₹80k" | "₹80k–₹1.5L" | "₹1.5L+" }> = {
  munnar: { months: ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"], note: "Crisp morning mist & clear tea valley views", budgetBand: "Under ₹40k" },
  alleppey: { months: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"], note: "Pleasant breezes across calm backwaters", budgetBand: "Under ₹40k" },
  madurai: { months: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"], note: "Comfortable evenings for temple heritage walks", budgetBand: "Under ₹40k" },
  rameswaram: { months: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr"], note: "Clear coastal skies along Pamban strait", budgetBand: "Under ₹40k" },
  kanyakumari: { months: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"], note: "Dramatic ocean sunrise and calm evening breeze", budgetBand: "Under ₹40k" },
  ooty: { months: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May"], note: "Cool hill air & clear Nilgiri panoramas", budgetBand: "Under ₹40k" },
  kodaikanal: { months: ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May"], note: "Misty pine trails and pleasant lake walks", budgetBand: "Under ₹40k" },
  coorg: { months: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"], note: "Coffee harvest season & crisp valley mornings", budgetBand: "Under ₹40k" },
  mysore: { months: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"], note: "Mild weather for palace & heritage circuits", budgetBand: "Under ₹40k" },
  hampi: { months: ["Oct", "Nov", "Dec", "Jan", "Feb"], note: "Ideal cooler light for stone ruins & boulders", budgetBand: "Under ₹40k" },
  "araku-valley": { months: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"], note: "Misty Eastern Ghats rail & coffee trails", budgetBand: "Under ₹40k" },
  hyderabad: { months: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"], note: "Balanced temperatures for forts & evening walks", budgetBand: "Under ₹40k" },
  puducherry: { months: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"], note: "Bright coastal light & breezy White Town evenings", budgetBand: "Under ₹40k" },
  kashmir: { months: ["Apr", "May", "Jun", "Sep", "Oct", "Dec", "Jan", "Feb"], note: "Spring blossoms, autumn chinars or winter snow", budgetBand: "₹40k–₹80k" },
  ladakh: { months: ["May", "Jun", "Jul", "Aug", "Sep"], note: "High mountain passes open under crisp cobalt skies", budgetBand: "₹40k–₹80k" },
  rajasthan: { months: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"], note: "Golden light across desert forts & palace lakes", budgetBand: "₹40k–₹80k" },
  himachal: { months: ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"], note: "Clear alpine trails & Spiti valley routes", budgetBand: "₹40k–₹80k" },
  goa: { months: ["Nov", "Dec", "Jan", "Feb", "Mar"], note: "Dry sunny bays & calm Arabian Sea dusk", budgetBand: "Under ₹40k" },
  northeast: { months: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr"], note: "Emerald clear rivers in Dawki & misty canyons", budgetBand: "₹40k–₹80k" },
  andaman: { months: ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May"], note: "Calm turquoise lagoons & coral visibility", budgetBand: "₹40k–₹80k" },
  uttarakhand: { months: ["Sep", "Oct", "Nov", "Feb", "Mar", "Apr", "May"], note: "Clear Himalayan foothill views & river calm", budgetBand: "Under ₹40k" },
  maldives: { months: ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"], note: "Bright dry-season clarity across coral atolls", budgetBand: "₹1.5L+" },
  dubai: { months: ["Nov", "Dec", "Jan", "Feb", "Mar"], note: "Pleasant twilight warmth for skyline & desert", budgetBand: "₹80k–₹1.5L" },
  singapore: { months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], note: "Year-round tropical urban gardens & coast", budgetBand: "₹80k–₹1.5L" },
  thailand: { months: ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"], note: "Calm Andaman sea conditions around Krabi & Phi Phi", budgetBand: "₹40k–₹80k" },
  bali: { months: ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"], note: "Dry sunny mornings across Ubud terraces & cliffs", budgetBand: "₹80k–₹1.5L" },
  malaysia: { months: ["Dec", "Jan", "Feb", "Mar", "Apr", "Jun", "Jul", "Aug"], note: "Balanced weather across KL & Langkawi bays", budgetBand: "₹40k–₹80k" },
  switzerland: { months: ["Dec", "Jan", "Feb", "Mar", "Jun", "Jul", "Aug", "Sep"], note: "Winter alpine snow or clear summer rail meadows", budgetBand: "₹1.5L+" },
  europe: { months: ["May", "Jun", "Jul", "Aug", "Sep", "Oct"], note: "Long sunlit Mediterranean coastal evenings", budgetBand: "₹1.5L+" },
  "sri-lanka": { months: ["Dec", "Jan", "Feb", "Mar", "Apr"], note: "Bright southern beaches & misty highland trains", budgetBand: "₹40k–₹80k" },
};
