// Vast Societies list, 1 Jan 2027 (owner order): every DHA along
// with Lahore in the same photo-card pattern as the home Societies
// strip, plus the existing societies. Light card data only, so the
// home client bundle never pulls the full DHA maps data. DHA photos
// are the same real photos used on the DHA authority pages, city
// landmark photos are labelled city photos in the alt text, credits
// are on the authority pages and under the grid. No AI, no wrong
// city photo, no fake counts.
export type SocietyCard = { name: string; img: string; alt: string; href: string };

export const SOCIETY_CARDS: SocietyCard[] = [
  { name: "DHA Lahore", img: "/img/dha/dha-lahore-phase-5.jpg", alt: "School Chowk monument, DHA Phase V, Lahore", href: "/dha/lahore" },
  { name: "DHA Karachi", img: "/img/dha/dha-karachi-phase-8.jpg", alt: "DHA Phase 8, Karachi", href: "/dha/karachi" },
  { name: "DHA Islamabad-Rawalpindi", img: "/img/dha/dha-islamabad.jpg", alt: "World Trade Centre and Defence Housing Authority building, Islamabad", href: "/dha/islamabad-rawalpindi" },
  { name: "DHA Multan", img: "/img/dha/city-multan.jpg", alt: "Tomb of Shah Rukn-e-Alam, Multan city landmark (city photo, not DHA Multan)", href: "/dha/multan" },
  { name: "DHA Bahawalpur", img: "/img/dha/city-bahawalpur.jpg", alt: "Noor Mahal, Bahawalpur city landmark (city photo, not DHA Bahawalpur)", href: "/dha/bahawalpur" },
  { name: "DHA Gujranwala", img: "/img/dha/city-gujranwala.jpg", alt: "Gujranwala flyover at dusk (city photo, not DHA Gujranwala)", href: "/dha/gujranwala" },
  { name: "DHA Peshawar", img: "/img/dha/city-peshawar.jpg", alt: "Peshawar city landmark (city photo, not DHA Peshawar)", href: "/dha/peshawar" },
  { name: "DHA Quetta", img: "/img/dha/city-quetta.jpg", alt: "Quetta city landmark (city photo, not DHA Quetta)", href: "/dha/quetta" },
  { name: "Bahria Town", img: "/img/bahria-eiffel.jpg", alt: "Eiffel Tower, Bahria Town, Lahore", href: "/societies/bahria-town-lahore-and-rawalpindi" },
  { name: "MGH Pakistan", img: "/img/mgh-precinct-01.jpg", alt: "MGH Pakistan, Mangla", href: "/projects/proj-1" },
  { name: "Kashmir Modern City", img: "/img/kmc-02-4x3.jpg", alt: "Kashmir Modern City, Mirpur", href: "/projects/proj-7" },
  { name: "Al-Kabir Town", img: "/img/chinatown-bahria-sky.jpg", alt: "Bahria Sky, where China Town is located, Al-Kabir Town guide", href: "/societies/al-kabir-town-lahore" },
  { name: "Paragon City", img: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796042412/anngan/societies/lazavt5ptehip8wajo57.png", alt: "Park in Paragon City, Lahore", href: "/societies/paragon-city-lahore" },
  { name: "Al Ghani Garden", img: "/img/alghani-aerial.jpg", alt: "Al Ghani Garden Phase 7, Lahore", href: "/projects/proj-3" },
];
