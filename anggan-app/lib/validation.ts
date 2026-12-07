// Server-side validation for the public create routes. SERVER ONLY.
// The rules mirror firestore.rules validListingCreate and
// validEnquiry exactly, so a payload the rules would reject is
// rejected here too, with plain messages the client can show.
// Each function returns a list of plain error messages; an empty
// list means the payload is valid.
const DATE_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const PHONE_RE = /^[0-9 +\-()]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LISTING_SIZES = ["4 Marla", "5 Marla", "6 Marla", "10 Marla", "1 Kanal"];
const LISTING_CITIES = ["Lahore", "Karachi", "Rawalpindi", "Multan", "Islamabad"];
const LISTING_TYPES = ["House", "Flat", "Portion", "Plot", "Shop"];
const LISTING_STATUSES = ["sale", "rent", "Sold out"];

// The 18 fields a public listing create must carry, no more, no
// fewer. The document id is not a field: the route takes it from
// the body "id" when the client sends one, or generates it.
const LISTING_FIELDS = [
  "title", "price", "n", "beds", "baths", "size", "city", "loc", "type",
  "status", "img", "photos", "badge", "url", "liveStatus", "visible",
  "createdAt", "submittedBy",
];

const ENQUIRY_FIELDS = ["name", "phone", "asked", "how", "next", "date", "stage"];

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function checkExactFields(body: Record<string, unknown>, fields: string[], errors: string[]): void {
  for (const f of fields) {
    if (!(f in body)) errors.push("Missing field: " + f + ".");
  }
  for (const k of Object.keys(body)) {
    if (k !== "id" && !fields.includes(k)) errors.push("Unexpected field: " + k + ".");
  }
}

function checkStr(body: Record<string, unknown>, field: string, min: number, max: number, errors: string[]): void {
  const v = body[field];
  if (typeof v !== "string") {
    errors.push(field + " must be text.");
    return;
  }
  if (v.length < min || v.length > max) {
    errors.push(field + " must be between " + min + " and " + max + " characters.");
  }
}

function checkInt(body: Record<string, unknown>, field: string, min: number, max: number, errors: string[]): void {
  const v = body[field];
  if (typeof v !== "number" || !Number.isInteger(v)) {
    errors.push(field + " must be a whole number.");
    return;
  }
  if (v < min || v > max) {
    errors.push(field + " must be between " + min + " and " + max + ".");
  }
}

function checkIn(body: Record<string, unknown>, field: string, allowed: string[], errors: string[]): void {
  const v = body[field];
  if (typeof v !== "string" || !allowed.includes(v)) {
    errors.push(field + " must be one of: " + allowed.join(", ") + ".");
  }
}

export function validatePublicListing(body: unknown, sessionEmail?: string | null): string[] {
  const errors: string[] = [];
  if (!isRecord(body)) return ["Listing must be an object."];
  checkExactFields(body, LISTING_FIELDS, errors);
  checkStr(body, "title", 1, 200, errors);
  checkStr(body, "price", 1, 50, errors);
  checkInt(body, "n", 1, 999999999999, errors);
  checkInt(body, "beds", 1, 6, errors);
  checkInt(body, "baths", 1, 7, errors);
  checkIn(body, "size", LISTING_SIZES, errors);
  checkIn(body, "city", LISTING_CITIES, errors);
  checkStr(body, "loc", 1, 200, errors);
  checkIn(body, "type", LISTING_TYPES, errors);
  checkIn(body, "status", LISTING_STATUSES, errors);
  checkStr(body, "img", 1, 500, errors);
  const photos = body.photos;
  if (!Array.isArray(photos)) {
    errors.push("photos must be a list of at least 3 photos.");
  } else {
    if (photos.length < 3 || photos.length > 20) {
      errors.push("photos must have between 3 and 20 photos.");
    }
    for (const p of photos) {
      if (typeof p !== "string" || p.length < 1 || p.length > 500) {
        errors.push("Each photo must be a link of 1 to 500 characters.");
        break;
      }
    }
  }
  if (body.badge !== "Pending approval") errors.push("badge must be 'Pending approval'.");
  if (body.url !== "") errors.push("url must be empty.");
  if (body.liveStatus !== "pending") errors.push("liveStatus must be 'pending'.");
  if (body.visible !== true) errors.push("visible must be true.");
  const createdAt = body.createdAt;
  if (typeof createdAt !== "string" || !DATE_RE.test(createdAt)) {
    errors.push("createdAt must be a date like YYYY-MM-DD.");
  }
  // submittedBy is bound to the signed-in user. When the route has a
  // session it sets submittedBy from the session email itself, so the
  // check below always passes for signed-in office creates. Without a
  // session the field must still be a valid email address; any other
  // non-empty string is rejected, so a listing can never be filed
  // under a made-up name.
  const submittedBy = body.submittedBy;
  if (sessionEmail) {
    if (submittedBy !== sessionEmail) errors.push("submittedBy must be your own email address.");
  } else if (typeof submittedBy !== "string" || !EMAIL_RE.test(submittedBy)) {
    errors.push("submittedBy must be a valid email address.");
  }
  return errors;
}

export function validatePublicEnquiry(body: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(body)) return ["Enquiry must be an object."];
  checkExactFields(body, ENQUIRY_FIELDS, errors);
  checkStr(body, "name", 2, 100, errors);
  const phone = body.phone;
  if (typeof phone !== "string") {
    errors.push("phone must be text.");
  } else if (phone.length < 10 || phone.length > 15 || !PHONE_RE.test(phone)) {
    errors.push("phone must be 10 to 15 digits, spaces, + - ( ) only.");
  }
  checkStr(body, "asked", 1, 200, errors);
  checkStr(body, "how", 1, 50, errors);
  checkStr(body, "next", 1, 500, errors);
  const date = body.date;
  if (typeof date !== "string" || !DATE_RE.test(date)) {
    errors.push("date must be a date like YYYY-MM-DD.");
  }
  if (body.stage !== "New") errors.push("stage must be 'New'.");
  return errors;
}

// Office writes (PUT/POST from /admin) are not bound to the public
// 18-field shape: the office may set liveStatus, badge, url and the
// SEO fields. The checks below only make sure the values the office
// sends are sane, so a broken form cannot store a bad row.
function checkOptionalStr(body: Record<string, unknown>, field: string, max: number, errors: string[]): void {
  const v = body[field];
  if (v === undefined || v === null) return;
  if (typeof v !== "string" || v.length > max) {
    errors.push(field + " must be text of at most " + max + " characters.");
  }
}

export function validateOfficeListing(body: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(body)) return ["Listing must be an object."];
  for (const k of Object.keys(body)) {
    if (k !== "id" && ![...LISTING_FIELDS, "metaTitle", "metaDescription", "slug"].includes(k)) {
      errors.push("Unexpected field: " + k + ".");
    }
  }
  checkStr(body, "title", 1, 200, errors);
  checkStr(body, "price", 1, 50, errors);
  checkInt(body, "n", 1, 999999999999, errors);
  checkInt(body, "beds", 1, 6, errors);
  checkInt(body, "baths", 1, 7, errors);
  checkIn(body, "size", LISTING_SIZES, errors);
  checkIn(body, "city", LISTING_CITIES, errors);
  checkStr(body, "loc", 1, 200, errors);
  checkIn(body, "type", LISTING_TYPES, errors);
  checkIn(body, "status", LISTING_STATUSES, errors);
  checkStr(body, "img", 1, 500, errors);
  const photos = body.photos;
  if (photos !== undefined) {
    if (!Array.isArray(photos) || photos.length > 20) {
      errors.push("photos must be a list of at most 20 photos.");
    } else {
      for (const p of photos) {
        if (typeof p !== "string" || p.length < 1 || p.length > 500) {
          errors.push("Each photo must be a link of 1 to 500 characters.");
          break;
        }
      }
    }
  }
  checkStr(body, "badge", 1, 64, errors);
  checkOptionalStr(body, "url", 512, errors);
  if (body.liveStatus !== undefined && !["live", "pending", "hidden"].includes(body.liveStatus as string)) {
    errors.push("liveStatus must be live, pending or hidden.");
  }
  if (body.visible !== undefined && typeof body.visible !== "boolean") {
    errors.push("visible must be true or false.");
  }
  const createdAt = body.createdAt;
  if (createdAt !== undefined && (typeof createdAt !== "string" || !DATE_RE.test(createdAt))) {
    errors.push("createdAt must be a date like YYYY-MM-DD.");
  }
  checkOptionalStr(body, "submittedBy", 255, errors);
  checkOptionalStr(body, "metaTitle", 255, errors);
  checkOptionalStr(body, "metaDescription", 2000, errors);
  const slug = body.slug;
  if (slug !== undefined && slug !== null && slug !== "" && (typeof slug !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 80)) {
    errors.push("slug must be lower-case letters, numbers and single hyphens, at most 80 characters.");
  }
  return errors;
}

export function validateOfficeProject(body: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(body)) return ["Project must be an object."];
  checkStr(body, "name", 1, 255, errors);
  checkStr(body, "loc", 1, 128, errors);
  checkStr(body, "city", 1, 64, errors);
  checkStr(body, "page", 1, 255, errors);
  checkOptionalStr(body, "img", 255, errors);
  checkStr(body, "note", 1, 5000, errors);
  checkOptionalStr(body, "cardImg", 255, errors);
  if (body.status !== undefined && body.status !== null && !["Available", "Coming Soon", "Sold Out"].includes(body.status as string)) {
    errors.push("status must be Available, Coming Soon or Sold Out.");
  }
  checkOptionalStr(body, "details", 20000, errors);
  if (body.order !== undefined && body.order !== null && (typeof body.order !== "number" || !Number.isInteger(body.order))) {
    errors.push("order must be a whole number.");
  }
  checkOptionalStr(body, "metaTitle", 255, errors);
  checkOptionalStr(body, "metaDescription", 2000, errors);
  const slug = body.slug;
  if (slug !== undefined && slug !== null && slug !== "" && (typeof slug !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 80)) {
    errors.push("slug must be lower-case letters, numbers and single hyphens, at most 80 characters.");
  }
  return errors;
}

export function validateOfficeBlog(body: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(body)) return ["Blog post must be an object."];
  checkStr(body, "date", 1, 32, errors);
  checkStr(body, "title", 1, 512, errors);
  checkStr(body, "url", 1, 512, errors);
  checkOptionalStr(body, "coverImg", 255, errors);
  checkOptionalStr(body, "body", 500000, errors);
  checkOptionalStr(body, "metaTitle", 255, errors);
  checkOptionalStr(body, "metaDescription", 2000, errors);
  const slug = body.slug;
  if (slug !== undefined && slug !== null && slug !== "" && (typeof slug !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 80)) {
    errors.push("slug must be lower-case letters, numbers and single hyphens, at most 80 characters.");
  }
  return errors;
}

export function validateOfficeAgency(body: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(body)) return ["Agency must be an object."];
  checkStr(body, "name", 1, 255, errors);
  checkStr(body, "logo", 1, 255, errors);
  checkOptionalStr(body, "logoUrl", 512, errors);
  checkOptionalStr(body, "link", 512, errors);
  if (body.order !== undefined && body.order !== null && (typeof body.order !== "number" || !Number.isInteger(body.order))) {
    errors.push("order must be a whole number.");
  }
  return errors;
}

export function validateOfficeService(body: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(body)) return ["Service must be an object."];
  checkStr(body, "name", 1, 255, errors);
  checkStr(body, "note", 1, 5000, errors);
  checkStr(body, "page", 1, 255, errors);
  checkOptionalStr(body, "details", 20000, errors);
  if (body.order !== undefined && body.order !== null && (typeof body.order !== "number" || !Number.isInteger(body.order))) {
    errors.push("order must be a whole number.");
  }
  return errors;
}
