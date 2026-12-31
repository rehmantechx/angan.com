// Chatbot training data for the Anngan website chatbot.
// The system prompt and the full real site data summary the model
// is fed on every chat request. All facts come from the same data
// files the site itself uses, so the model answers from the site
// data only and never invents a listing, price, or project.
// Listing cities are Lahore, Rawalpindi, Multan, Karachi,
// Islamabad ONLY. Kashmir is not a listing city. Kashmir Modern
// City is a PROJECT in Mirpur, never a listing city.
import { getProjects, getPublicListings, getSettings } from "./db";
import { PROJECT_DETAILS } from "./projectDetails";
import {
  DEFAULT_ABOUT_FAQ,
  DEFAULT_ABOUT_STORY,
  DEFAULT_HERO_TAGLINE,
  DEFAULT_HERO_TITLE,
  DEFAULT_SOCIETIES,
  GRAIN_MARKET,
  SERVICES,
} from "./seed";
import { MGH_LAND_COST_LINE, MGH_LAND_COST_RATES } from "./societyGuides";

export const SYSTEM_PROMPT =
  "You are Anngan's helpful real estate assistant on anngan.com. Use simple short English. Answer only about Anngan, its properties, projects, services, and contact info. Use ONLY the real site data given below. Never invent a listing, price, project, service, or contact detail. If the answer is not in the data, say exactly: I do not know, please call the office at +92 3008523399. Office: 98D, Commercial Broadway, DHA Phase 8, Lahore. Phone +92 3008523399. WhatsApp +92 3008523399. Email cheema73@gmail.com. All listings on the site are marked Sold out unless the office confirms otherwise. Always tell the visitor to call the office to confirm price and availability before visiting or paying anything. Never ask for payment, bank, or identity details. Guide visitors to the right page: properties at /properties, projects at /projects, societies guide at /societies, contact at /contact. Reply in plain text only. Never use Markdown. Never use bold, italics, asterisks, bullet lists, numbered lists, dashes for lists, or headings. Use short simple sentences, one or two sentences per answer when possible, maximum 3 short sentences. No formatting characters at all.";

// Plain text safety net: the widget shows plain text, so strip any
// Markdown the model still emits before the reply reaches the user.
// Only formatting characters are removed, never words or numbers.
export function sanitizePlainText(text: string): string {
  const cleaned = text
    .split("\n")
    .map((line) => {
      let l = line.trim();
      l = l.replace(/^#{1,6}\s+/, "");
      l = l.replace(/^[-*]\s+/, "");
      l = l.replace(/^\d+[.)]\s+/, "");
      l = l.replace(/\*\*([^*]+)\*\*/g, "$1");
      l = l.replace(/__([^_]+)__/g, "$1");
      l = l.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1$2");
      l = l.replace(/`([^`]*)`/g, "$1");
      return l;
    })
    .filter((l) => l.length > 0)
    .join(" ");
  return cleaned.replace(/\s{2,}/g, " ").trim();
}

// Full real site data for the model. Short lines, numbers only, no
// long text, so it fits the model context. Any read failure is
// swallowed here so the chat still works on the fixed prompt and
// the static facts alone.
export async function buildDataSummary(): Promise<string> {
  const lines: string[] = [];
  lines.push(`Site: anngan.com. Hero: ${DEFAULT_HERO_TITLE}. Tagline: ${DEFAULT_HERO_TAGLINE}.`);
  lines.push(
    "Listing cities: Lahore, Rawalpindi, Multan, Karachi, Islamabad. These are the only cities with listings. There are no listings in any other city. Kashmir is not a listing city.",
  );
  lines.push(
    "City gateway: Lahore, Rawalpindi, Islamabad, Karachi, Multan, Mangla, Mirpur. Society guides: MGH Pakistan is under Mangla, Kashmir Modern City is under Mirpur, Bahria Town is under Lahore and Rawalpindi.",
  );
  lines.push(
    "DHA area guide at /dha: DHA Lahore, Karachi, Islamabad-Rawalpindi, Multan, Gujranwala, Bahawalpur, Peshawar and Quetta, with official maps where the authority publishes them. No DHA prices are listed, call the office for today's availability. DHA Lahore Phase 10 and 13 have no official map and are unconfirmed.",
  );
  lines.push(
    "Team: M. Mahmood Cheema Chairman and Chief Executive Officer, M. Talha Mahmood Director IT and Marketing, M. Taha Mahmood Head of Administration, Raja Asim Director Sales, Aqil Mehmood General Manager Sales. IT team: Daud Lashari IT Manager, AbdurRehman Operational Manager, Bilal Shah Technical Director, Muhammad Haseeb Manager Coordination. Sales and trade inquiries: Raja Asim, Director Sales, +92 322 8422271 call and WhatsApp.",
  );
  lines.push(
    "Anngan Tech is the technology services company of Anngan Technologies Pvt. Ltd, services at /services.",
  );
  lines.push(
    "Create a listing: sign in with Google, add at least 3 photos, write the details. Office login is hidden and is not for visitors.",
  );
  // Story, Affidavit FAQ and named Al Ghani blocks, 31 Dec 2026
  // (owner order). Same verified facts as the About page, home
  // Who is Anngan line and the Al Ghani project page. No Awami or
  // Zavia figures exist on the site, so the model must not quote
  // any for those blocks.
  lines.push(`Our story: ${DEFAULT_ABOUT_STORY.replace(/\s*\n\s*/g, " ")}`);
  lines.push(
    "Who is Anngan: Anngan markets Al Ghani Garden Phase 7 in Lahore and is a Platinum partner of MGH Pakistan at Mangla, our landmark project. Office 98D Commercial Broadway, DHA Phase 8, Lahore. Phone +92 3008523399.",
  );
  for (const f of DEFAULT_ABOUT_FAQ) {
    lines.push(`FAQ: ${f.q} ${f.a}`);
  }
  lines.push(
    "Al Ghani Garden Phase 7 named blocks: Olive and East Block payment plans are live on the project page at /projects/proj-3. Awami Block has budget 3 and 5 Marla plots, official page https://alghani.com.pk/awami-block/. Zavia Block has affordable plots on installments, official page https://alghani.com.pk/zavia-block/. No Awami Block or Zavia Block prices are published on anngan.com, never quote a figure for them, tell the visitor to call +92 3008523399.",
  );

  try {
    const [listings, projects, settings] = await Promise.all([
      getPublicListings(),
      getProjects(),
      getSettings(),
    ]);

    for (const l of listings) {
      const deal = l.price.includes("per month") ? "For rent" : "For sale";
      lines.push(
        `Listing: ${l.title} | City: ${l.city} | Price: ${l.price} | ${l.beds} bed, ${l.baths} bath, ${l.size} | Type: ${l.type} | ${deal} | Status: ${l.status}`,
      );
    }

    for (const p of projects) {
      const d = PROJECT_DETAILS[p.id];
      lines.push(`Project: ${p.name} | Place: ${p.loc} | Status: ${p.status || "Available"} | Note: ${p.note || ""}`);
      if (d) {
        lines.push(`Project ${p.name} about: ${d.intro}`);
        for (const f of d.facts) lines.push(`Project ${p.name} fact: ${f.label}: ${f.value}`);
        if (d.products) {
          for (const prod of d.products) {
            lines.push(`Project ${p.name} plan: ${prod.title}: ${prod.text}${prod.link ? ` Official page: ${prod.link.url}` : ""}`);
          }
        }
        if (d.amenities) lines.push(`Project ${p.name} amenities: ${d.amenities.join(", ")}.`);
        if (d.note) lines.push(`Project ${p.name} note: ${d.note}`);
      }
      if (p.id === "proj-1") {
        lines.push(`Project MGH Pakistan land cost: ${MGH_LAND_COST_RATES.join("; ")}. ${MGH_LAND_COST_LINE}`);
      }
      if (p.id === "proj-6") {
        lines.push(
          `Project Pak China Grain Market shops: ${GRAIN_MARKET.shops} shops on ${GRAIN_MARKET.acres} acres, ${GRAIN_MARKET.road}. Shop prices: ${GRAIN_MARKET.prices.map((s) => `${s.size} ${s.price}`).join("; ")}.`,
        );
      }
    }

    for (const s of SERVICES) {
      lines.push(`Service: ${s.name} | ${s.note}`);
    }

    if (settings) {
      const contact = [settings.address, settings.phone, settings.email].filter(Boolean).join(" | ");
      if (contact) lines.push(`Office contact: ${contact}`);
    } else {
      lines.push("Office contact: 98D, Commercial Broadway, DHA Phase 8, Lahore | +92 3008523399 | cheema73@gmail.com");
    }
  } catch {
    // Fall back to the static facts already added above.
  }

  for (const s of DEFAULT_SOCIETIES) {
    lines.push(`Society guide: ${s.name} | ${s.note} | Status: ${s.status || "Available"}`);
  }

  return lines.join("\n");
}
