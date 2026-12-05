// Society guide content, 5 Dec 2026 (user order): proper guides
// researched from the internet, verified facts only, no prices
// except the site's own listing prices. The text here is the exact
// researched wording; do not reword it or add facts. Prices come
// from the site's real listings, never from this file. The office
// can expand the short note in /admin Societies, which the guide
// page shows as the intro paragraph above these sections.
import { societySlug } from "./seed";

export type SocietyGuideSection = { heading: string; text: string };

export type SocietyGuideContent = {
  sections: SocietyGuideSection[];
  projectId?: string;
  listingIds?: string[];
};

// MGH Land Cost rates, exact, from the user (4 Dec 2026). Used by
// the Land Cost block under the MGH project card on the guide page.
// The same rates also appear as the Land Cost guide section below.
export const MGH_LAND_COST_RATES: string[] = [
  "5 Marla Zamidar File: Rs 850,000",
  "5 Marla Affidavit File: Rs 950,000",
  "10 Marla Affidavit File: Rs 1,750,000",
  "1 Kanal Affidavit File: Rs 2,760,000",
];
export const MGH_LAND_COST_LINE = "Open land available. Land for societies.";

export const SOCIETY_GUIDES: Record<string, SocietyGuideContent> = {
  [societySlug("MGH Pakistan, Mangla")]: {
    projectId: "proj-1",
    sections: [
      { heading: "About this society", text: "MGH Pakistan is a lake-facing housing project at Mangla Dam, in Mangla Cantt, Jhelum. It is also called Mangla Green Housing and Mangla Garrison Housing." },
      { heading: "Developer", text: "Markhor Holdings is the reported developer. The project is also linked to Mangla View Resort and Markhor Development Holdings." },
      { heading: "Location", text: "7 km Mangla Gaddari Road, Mangla Cantt, Tehsil Dina, District Jhelum. It sits at Main Mangla, near Mangla Dam, with 1,700 ft frontage on GT Road." },
      { heading: "Launched", text: "Started in 2008. Relaunched around 2021 to 2022." },
      { heading: "Precincts", text: "Precincts 01 to 06. Precinct 01 is serene living. Precinct 02 is lake views. Precinct 03 is smart homes. Precinct 04 is villas and houses. Precincts 05 and 06 are farmhouses." },
      { heading: "Plots and sizes", text: "Residential plots: 5 Marla, 10 Marla, 1 Kanal. Commercial plots: 4 Marla, 8 Marla. Villas: 5 Marla (2 bedroom) and 10 Marla (3 bedroom). Farmhouses: 2 Kanal and 4 Kanal." },
      { heading: "Features", text: "Lake-facing living with direct lake access for boating, fishing and water sports. Gated community with 24/7 security, smart homes, hospital, school, parks, supermarket and mall, and power backup." },
      { heading: "Status", text: "Under development. Phase 1 is largely developed. Phase 2 is under development." },
      { heading: "NOC", text: "NOC status is not confirmed. Sources disagree. Ask the office for the latest position." },
      { heading: "Official website", text: "mghpakistan.com" },
      { heading: "Land Cost", text: "5 Marla Zamidar File Rs 850,000. 5 Marla Affidavit File Rs 950,000. 10 Marla Affidavit File Rs 1,750,000. 1 Kanal Affidavit File Rs 2,760,000. Open land available. Land for societies." },
    ],
  },
  [societySlug("Al-Kabir Town, Lahore")]: {
    sections: [
      { heading: "About this society", text: "Al-Kabir Town is a housing project on Main Raiwind Road, Lahore." },
      { heading: "Developer", text: "Al-Kabir Developers (Private) Limited." },
      { heading: "Location", text: "Main Raiwind Road, Lahore. Phase 1 is near Bahria Town Lahore and Lake City. Phase 2 is on Main Raiwind Road, opposite Lake City, 2 to 3 km from Thokar Niaz Baig Interchange." },
      { heading: "Launched", text: "Phase 1 in 2016. Phase 2 in 2017. Phase 3 (Kings Town) in 2020." },
      { heading: "Plots and sizes", text: "Phase 1: 3 Marla and 5 Marla residential plots. Phase 2: 3, 5, 7, 8, 10 Marla and 1 Kanal residential plots." },
      { heading: "Features", text: "Gated community with 24/7 security and CCTV, parks and playgrounds, grand Jamia mosque, schools, hospitals and clinics, commercial hub, wide carpeted roads, underground electricity. Phases 1 and 2 are LDA approved." },
      { heading: "Status", text: "Phase 1 is fully developed and possession is handed over. Phases 1 and 2 are reported sold out and fully developed." },
      { heading: "Official website", text: "alkabirdeveloper.com" },
    ],
  },
  [societySlug("Paragon City, Lahore")]: {
    sections: [
      { heading: "About this society", text: "Paragon City is a housing society on Barki Road, Lahore Cantt." },
      { heading: "Developer", text: "Paragon City (Private) Limited." },
      { heading: "Location", text: "Barki Road, Lahore Cantt, close to Rashid Minhas Road. 5 minutes from Allama Iqbal International Airport. Direct access to Lahore Ring Road." },
      { heading: "Launched", text: "Established in 2003." },
      { heading: "Plots and sizes", text: "Residential plots: 5 Marla, 10 Marla, 1 Kanal and 2 Kanal. Apartments: 1, 2 and 3 bedroom. Commercial properties also available." },
      { heading: "Blocks", text: "Imperial, Executive, Wood, Grove, Imperial Home, Commercial Boulevard, Broadway, High Street, Imperial Extension, Mounds, Parklane Homes." },
      { heading: "Features", text: "Gated community with 24/7 security, controlled entry and exit, and CCTV. Parks, schools, Jamia mosque, cineplex and Imperial Mall, food courts, community centre, hospitals and pharmacies, main boulevards, and underground electrification in Imperial and Wood blocks." },
      { heading: "Status", text: "Mixed by block. Imperial, Executive, Wood and Grove are fully developed. Imperial Extension and Mounds are still in progress. Parklane Homes possession is in process. Buyers should check LDA approval for the specific block with the office." },
      { heading: "Official website", text: "paragoncity.com.pk" },
    ],
  },
  [societySlug("DHA Lahore")]: {
    listingIds: ["dha-stunning", "dha-defence4", "dha-u7", "dha-1kanal"],
    sections: [
      { heading: "About this society", text: "DHA Lahore is a housing authority in eastern Lahore. It is one of the largest and most established housing areas in Lahore." },
      { heading: "Developer", text: "Defence Housing Authority (DHA) Lahore, under the administration of the Pakistan Army." },
      { heading: "Location", text: "Eastern Lahore, on Ferozepur Road near Lahore Ring Road. Accessible from Ring Road, Bedian Road, Ghazi Road and Ferozepur Road, near Allama Iqbal International Airport. Head office: Sector A, Phase VI, DHA Lahore." },
      { heading: "Launched", text: "Established in 1975. It started as a housing society for army officers and families in 1973, became Lahore Cantonment Co-operative Housing Society in 1975, and was converted to DHA Lahore in 1999." },
      { heading: "Phases", text: "Phases 1 to 13. Phase 11 is Rahbar, Phase 12 is EME, Phase 8 includes the former Park View." },
      { heading: "Plots and sizes", text: "Residential plots: 5 Marla, 8 Marla, 10 Marla, 1 Kanal, 2 Kanal. Commercial plots: 2, 4 and 8 Marla." },
      { heading: "Features", text: "Parks, mosques, schools, shopping centres and commercial areas (Y Block and H Block markets), wide carpeted roads and boulevards, clubs, hospitals, DHA Cinema. From Phase 5, roads are wider and power lines run underground." },
      { heading: "Status", text: "Developed. Phases 1 to 5 are fully developed and populated. Phases 6 and 7 are developed and rapidly populating. Phase 8 is premium developed. Phase 9 Prism possession opened in May 2026." },
      { heading: "Official website", text: "dhalahore.org" },
    ],
  },
  [societySlug("Bahria Town, Lahore and Rawalpindi")]: {
    listingIds: ["bahria-luxury", "bahria-rwp", "orchard-rent", "bahria8-rent"],
    sections: [
      { heading: "About this society", text: "Bahria Town is a gated housing community in Lahore and Rawalpindi. Rawalpindi is the first and oldest Bahria Town. Lahore is the second." },
      { heading: "Developer", text: "Bahria Town (Private) Limited. Founder: Malik Riaz. Founded on 14 January 1997." },
      { heading: "Location", text: "Lahore: Main Canal Road and the Raiwind Road corridor, south-west Lahore. Bahria Orchard is on Main Raiwind Road. Rawalpindi: GT Road, Rawalpindi, and DHA Expressway, south-west of Rawalpindi city." },
      { heading: "Launched", text: "Rawalpindi in the late 1990s. Lahore in 2003 or 2004 (sources disagree)." },
      { heading: "Sectors and phases", text: "Lahore: sectors A to F. Rawalpindi: Phases 1 to 8." },
      { heading: "Plots and sizes", text: "Lahore: plots from 3 Marla to 2 Kanal. Rawalpindi: residential plots 5, 8, 10 Marla, 1, 2 and 4 Kanal. Commercial plots 4 and 8 Marla." },
      { heading: "Features", text: "Gated communities with private security. Own electricity in Rawalpindi (Bahria Town Electric Supply Company). Grand Jamia Mosque in Lahore (capacity 70,000, seventh largest mosque in the world). Schools, hospitals, hotels, commercial avenues, country club, cinema, golf course (Rawalpindi, 18 hole), Eiffel Tower replica and theme park area in Lahore Sector E." },
      { heading: "Status", text: "Mostly developed and occupied. Older sectors are sold out at source (resale only). Rawalpindi Phases 1 to 7 are fully developed. Phase 8 has partial possession." },
      { heading: "Official website", text: "bahriatown.com" },
    ],
  },
  [societySlug("Kashmir Modern City, Mirpur")]: {
    projectId: "proj-7",
    sections: [
      { heading: "About this society", text: "Kashmir Modern City is a housing project in Mirpur, Azad Kashmir." },
      { heading: "Developer", text: "Al-Bari Developers (Private) Limited. Marketing by Daaclay.com. Exclusive sales partner: Anngan.com." },
      { heading: "Location", text: "Jatlan (Jabi), Bhimber Road, Mirpur, Azad Kashmir." },
      { heading: "Launched", text: "Exact launch date is not confirmed. A launch post is dated October 2021. Listings from 2019 already describe plots as sold out, so there may have been an earlier sale phase." },
      { heading: "Plots and sizes", text: "Residential plots: 3.5, 5, 10 Marla and 1 Kanal. Farmhouses: 4, 6 and 8 Kanal." },
      { heading: "Features", text: "Planned facilities as marketed: schools, hospital, zoo, shopping malls, mosques, recreational facilities, commercial area, parks, wide roads." },
      { heading: "Status", text: "Sold Out." },
      { heading: "NOC", text: "Anngan calls it Kashmir's only NOC approved housing society, but no NOC number or issuing authority is quoted. Treat this as a sales claim. Ask the office for the NOC document." },
      { heading: "Official website", text: "No standalone official society website. It is presented on daaclay.com and anngan.com." },
    ],
  },
};

export function getSocietyGuide(slug: string): SocietyGuideContent | undefined {
  return SOCIETY_GUIDES[slug];
}
