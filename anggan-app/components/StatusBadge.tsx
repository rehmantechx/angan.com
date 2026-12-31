// Project status badge, shared by home, /projects and the project
// detail page. Driven by the project status the office sets in
// /admin, seed default Sold Out for Kashmir Modern City and Coming
// Soon for Pak China Grain Market. Available shows no badge on
// project cards, so the pictorial cards stay clean. The project
// card inside a society guide passes showAvailable, because there
// the project status is about the project itself. The society
// heading and the society cards do NOT pass showAvailable (7 Dec
// 2026): every listing on the site is Sold out, so a green
// AVAILABLE badge next to a society name reads as "listings
// available" and contradicts the sold-out listings.
export function StatusBadge({ status, big = false, showAvailable = false }: { status: string | undefined; big?: boolean; showAvailable?: boolean }) {
  if (status === "Sold Out") {
    return (
      <span className={"inline-flex items-center rounded font-extrabold tracking-wide bg-[#DD3333] text-white shadow " + (big ? "px-3 py-1.5 text-sm" : "px-2 py-0.5 text-xs")}>
        SOLD OUT
      </span>
    );
  }
  if (status === "Coming Soon") {
    return (
      <span className={"inline-flex items-center rounded font-extrabold tracking-wide bg-amber-500 text-white shadow " + (big ? "px-3 py-1.5 text-sm" : "px-2 py-0.5 text-xs")}>
        COMING SOON
      </span>
    );
  }
  if (status === "Available" && showAvailable) {
    return (
      <span className={"inline-flex items-center rounded font-extrabold tracking-wide bg-green-600 text-white shadow " + (big ? "px-3 py-1.5 text-sm" : "px-2 py-0.5 text-xs")}>
        AVAILABLE
      </span>
    );
  }
  return null;
}

// Category badge, added 31 Dec 2026: labels what kind of project
// this is (today only Commercial, for Pak China Grain Market). It
// says nothing about availability, so it never reads as a promise.
export function CategoryBadge({ category, big = false }: { category: string | undefined; big?: boolean }) {
  if (!category) return null;
  return (
    <span className={"inline-flex items-center rounded font-extrabold tracking-wide bg-navy text-white shadow uppercase " + (big ? "px-3 py-1.5 text-sm" : "px-2 py-0.5 text-xs")}>
      {category}
    </span>
  );
}
