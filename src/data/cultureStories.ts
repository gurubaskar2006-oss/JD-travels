export interface CultureNote {
  state: string;
  food: string;
  tradition: string;
  architecture: string;
  wellnessOrCraft: string;
}

export const SOUTH_INDIA_CULTURE: Record<string, CultureNote> = {
  Kerala: {
    state: "Kerala",
    food: "Traditional vegetarian sadya served on banana leaf, Malabar spices, and fresh coconut-rich coastal cuisine.",
    tradition: "Kathakali classical dance-drama, Kalaripayattu martial heritage, and Onam floral traditions.",
    architecture: "Sloping terracotta-tiled wooden nalukettu courtyards and handcrafted timber kettuvallam houseboats.",
    wellnessOrCraft: "Authentic Ayurvedic restorative therapies, coir weaving, and aranmula metal craft.",
  },
  "Tamil Nadu": {
    state: "Tamil Nadu",
    food: "Filter coffee rituals, crispy dosai varieties, Madurai jasmine-scented street evenings, and Chettinad spice kitchens.",
    tradition: "Bharatanatyam, Carnatic music sabhas, Pongal harvest celebrations, and vibrant temple chariot festivals.",
    architecture: "Monumental Dravidian stone gopurams, pillared mandapams, and sea-spanning Pamban coastal engineering.",
    wellnessOrCraft: "Kanjeevaram silk weaving, Thanjavur gold-foil art, and bronze sculpture ateliers.",
  },
  Karnataka: {
    state: "Karnataka",
    food: "Estate-grown Kodagu Arabica coffee, Mysore pak heritage sweets, and fragrant coastal rice dishes.",
    tradition: "Mysuru Dasara royal processions, Yakshagana nocturnal folk theatre, and Kodava hospitality.",
    architecture: "Vijayanagara granite monuments at Hampi and illuminated Indo-Saracenic palace halls in Mysore.",
    wellnessOrCraft: "Sandalwood carving, Mysore silk looms, and misty coffee estate slow living.",
  },
  "Andhra Pradesh": {
    state: "Andhra Pradesh",
    food: "Organic Araku highland coffee, spicy coastal curries, and traditional bamboo-cooked tribal delicacies.",
    tradition: "Kuchipudi classical dance, harvest celebrations, and indigenous Eastern Ghats community crafts.",
    architecture: "Scenic viaduct rail tunnels and ancient limestone cavern formations at Borra.",
    wellnessOrCraft: "Etikoppaka lacquered wooden toys and forest-valley eco-retreats.",
  },
  Telangana: {
    state: "Telangana",
    food: "Hyderabadi royal dum cuisine, fragrant saffron tea, and historic Old City evening kitchens.",
    tradition: "Bathukamma floral festival, Qawwali acoustics, and lively Deccan bazaar evenings.",
    architecture: "Golconda Fort acoustic ramparts, Charminar arches, and Chowmahalla chandelier halls.",
    wellnessOrCraft: "Bidriware silver-inlay metalwork, Pochampally ikat textiles, and natural pearls.",
  },
  Puducherry: {
    state: "Puducherry",
    food: "Artisanal sourdough bakeries blended gracefully with Tamil coastal flavours.",
    tradition: "Calm sunrise promenade walks, Auroville contemplative living, and bilingual coastal heritage.",
    architecture: "Mustard-yellow colonial villas wrapped in bougainvillea beside wide shaded grid streets.",
    wellnessOrCraft: "Handmade paper studios, ceramic pottery workshops, and coastal yoga sanctuaries.",
  },
};
