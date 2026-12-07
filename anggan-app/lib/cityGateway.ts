// Visual societies gateway, 7 Dec 2026 (user order): the societies
// landing page is a city gateway like the old WordPress societies
// guide, four large landmark photos, one per city. Only real cities
// and real photos, nothing invented. Lahore shows the 6 society
// guides; the other three cities show their one real listing each.
export type GatewayCity = {
  slug: "lahore" | "islamabad" | "karachi" | "multan";
  name: string;
  img: string;
  alt: string;
  landmark: string;
  // Listing IDs shown on this city page (not Lahore, which shows
  // the society guides instead).
  listingIds?: string[];
};

export const GATEWAY_CITIES: GatewayCity[] = [
  {
    slug: "lahore",
    name: "Lahore",
    img: "city-lahore-badshahi-day.jpg",
    alt: "Badshahi Mosque, Lahore, in daylight",
    landmark: "Badshahi Mosque",
  },
  {
    slug: "islamabad",
    name: "Islamabad",
    img: "city-islamabad-faisal-day.jpg",
    alt: "Faisal Mosque, Islamabad, in daylight with Margalla Hills",
    landmark: "Faisal Mosque",
    listingIds: ["kuri-rent"],
  },
  {
    slug: "karachi",
    name: "Karachi",
    img: "city-karachi-mazar-wide.jpg",
    alt: "Mazar-e-Quaid, Karachi, whole mausoleum with gardens",
    landmark: "Mazar-e-Quaid",
    listingIds: ["karachi-shamsi"],
  },
  {
    slug: "multan",
    name: "Multan",
    img: "city-multan-shah-rukn-sky.jpg",
    alt: "Tomb of Shah Rukn-e-Alam, Multan",
    landmark: "Shah Rukn-e-Alam",
    listingIds: ["citi-multan"],
  },
];
