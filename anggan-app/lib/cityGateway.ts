// Visual societies gateway, 7 Dec 2026 (user order): the societies
// landing page is a city gateway like the old WordPress societies
// guide, large landmark photos, one per city. Only real cities and
// real photos, nothing invented.
//
// CITY MAPPING FIX 31 Dec 2026 (owner order): the gateway now has
// all seven real cities, Lahore, Rawalpindi, Islamabad, Karachi,
// Multan, Mangla and Mirpur. Each city page shows only its own
// societies (filtered by the society cities list), its own live
// listings (matched by listing city, never a hardcoded listing ID)
// and its own projects. MGH Pakistan belongs to Mangla only and
// Kashmir Modern City to Mirpur only, never to Lahore. Bahria Town
// belongs to Lahore and Rawalpindi. Photos are the real landmark
// and project photos already in public/img: Raja Bazaar aerial
// (Rawalpindi), Mangla Dam (Mangla) and the Kashmir Modern City
// entrance at Mirpur (Mirpur). No AI photo, no scraped photo, no
// wrong-city photo.
export type GatewayCity = {
  slug: "lahore" | "rawalpindi" | "islamabad" | "karachi" | "multan" | "mangla" | "mirpur";
  name: string;
  img: string;
  alt: string;
  landmark: string;
  // Listing city value matched against live listings. Null where
  // the city has projects and societies but no listings (Mangla,
  // Mirpur), so no listing is ever invented for them.
  listingCity: string | null;
  // Project city values matched against live projects. Mirpur also
  // matches the stored project city "Kashmir" for Kashmir Modern
  // City, whose real place is Mirpur, Azad Kashmir.
  projectCities: string[];
};

export const GATEWAY_CITIES: GatewayCity[] = [
  {
    slug: "lahore",
    name: "Lahore",
    img: "city-lahore-badshahi-day.jpg",
    alt: "Badshahi Mosque, Lahore, in daylight",
    landmark: "Badshahi Mosque",
    listingCity: "Lahore",
    projectCities: ["Lahore"],
  },
  {
    slug: "rawalpindi",
    name: "Rawalpindi",
    img: "city-rawalpindi-raja-bazaar-aerial.jpg",
    alt: "Raja Bazaar, Rawalpindi, wide rooftop view over the bazaar, mosque minaret and dome",
    landmark: "Raja Bazaar",
    listingCity: "Rawalpindi",
    projectCities: ["Rawalpindi"],
  },
  {
    slug: "islamabad",
    name: "Islamabad",
    img: "city-islamabad-faisal-day.jpg",
    alt: "Faisal Mosque, Islamabad, in daylight with Margalla Hills",
    landmark: "Faisal Mosque",
    listingCity: "Islamabad",
    projectCities: ["Islamabad"],
  },
  {
    slug: "karachi",
    name: "Karachi",
    img: "city-karachi-mazar-wide.jpg",
    alt: "Mazar-e-Quaid, Karachi, whole mausoleum with gardens",
    landmark: "Mazar-e-Quaid",
    listingCity: "Karachi",
    projectCities: ["Karachi"],
  },
  {
    slug: "multan",
    name: "Multan",
    img: "city-multan-shah-rukn-sky.jpg",
    alt: "Tomb of Shah Rukn-e-Alam, Multan",
    landmark: "Shah Rukn-e-Alam",
    listingCity: "Multan",
    projectCities: ["Multan"],
  },
  {
    slug: "mangla",
    name: "Mangla",
    img: "city-mangla-dam.jpg",
    alt: "Mangla Dam, seen from Ramkot Fort",
    landmark: "Mangla Dam",
    listingCity: null,
    projectCities: ["Mangla"],
  },
  {
    slug: "mirpur",
    name: "Mirpur",
    img: "kmc-01-16x10.jpg",
    alt: "Kashmir Modern City entrance, Mirpur",
    landmark: "Kashmir Modern City",
    listingCity: null,
    projectCities: ["Mirpur", "Kashmir"],
  },
];
