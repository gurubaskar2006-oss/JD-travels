export interface HeroScene {
  id: string;
  destinationSlug: string;
  exploreHref: string;
  title: string;
  subtitle: string;
  regionLabel: string;
  accentHex: string;
  glowRgba: string;
  image: string;
  /** Future slot for client-supplied drone/cinematic video */
  videoUrl?: string;
}

export const HERO_SCENES: HeroScene[] = [
  {
    id: "kerala",
    destinationSlug: "munnar",
    exploreHref: "/destinations?region=south-india&state=Kerala",
    title: "Kerala",
    subtitle: "Emerald highlands and serene backwater horizons.",
    regionLabel: "South India",
    accentHex: "#5d9e89",
    glowRgba: "rgba(22, 54, 56, 0.42)",
    image: "/images/destinations/munnar.jpg",
  },
  {
    id: "tamil-nadu",
    destinationSlug: "madurai",
    exploreHref: "/destinations?region=south-india&state=Tamil+Nadu",
    title: "Tamil Nadu",
    subtitle: "Sculpted temple spires bathed in golden dusk.",
    regionLabel: "South India",
    accentHex: "#c9b89a",
    glowRgba: "rgba(130, 96, 62, 0.34)",
    image: "/images/destinations/madurai.jpg",
  },
  {
    id: "ladakh",
    destinationSlug: "ladakh",
    exploreHref: "/destinations/ladakh",
    title: "Ladakh",
    subtitle: "Where mountain silence meets cobalt sky.",
    regionLabel: "India",
    accentHex: "#9db4c0",
    glowRgba: "rgba(42, 74, 96, 0.36)",
    image: "/images/destinations/ladakh.jpg",
  },
  {
    id: "maldives",
    destinationSlug: "maldives",
    exploreHref: "/destinations/maldives",
    title: "Maldives",
    subtitle: "Your escape into endless blue.",
    regionLabel: "International",
    accentHex: "#5f9ea8",
    glowRgba: "rgba(22, 74, 86, 0.38)",
    image: "/images/destinations/maldives.jpg",
  },
  {
    id: "switzerland",
    destinationSlug: "switzerland",
    exploreHref: "/destinations/switzerland",
    title: "Switzerland",
    subtitle: "Alpine peaks drifting above quiet valleys.",
    regionLabel: "International",
    accentHex: "#b8c9cc",
    glowRgba: "rgba(44, 62, 82, 0.36)",
    image: "/images/destinations/switzerland.jpg",
  },
  {
    id: "dubai",
    destinationSlug: "dubai",
    exploreHref: "/destinations/dubai",
    title: "Dubai",
    subtitle: "Desert horizons rising into twilight glass.",
    regionLabel: "International",
    accentHex: "#c9b89a",
    glowRgba: "rgba(74, 58, 48, 0.36)",
    image: "/images/destinations/dubai.jpg",
  },
];
