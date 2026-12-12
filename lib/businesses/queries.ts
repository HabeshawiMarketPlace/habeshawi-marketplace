import { supabase } from "@/lib/supabase";
import type { BusinessDetails } from "./sample-data";
import type { BusinessCategory } from "@/types/business";

const DAYS = [
  { day: "Monday", key: "monday_hours" },
  { day: "Tuesday", key: "tuesday_hours" },
  { day: "Wednesday", key: "wednesday_hours" },
  { day: "Thursday", key: "thursday_hours" },
  { day: "Friday", key: "friday_hours" },
  { day: "Saturday", key: "saturday_hours" },
  { day: "Sunday", key: "sunday_hours" },
] as const;

function readHours(value: unknown): string {
  const text = typeof value === "string" ? value.trim() : "";
  return text || "Not listed";
}

function toMinutes(hour: number, minute: number, meridiem?: string): number {
  if (!meridiem) return hour * 60 + minute;
  let h = hour % 12;
  if (meridiem === "pm") h += 12;
  return h * 60 + minute;
}

/**
 * Decides whether a business is open at `nowMinutes` (minutes since midnight)
 * from one day's hours text, such as "9:00 AM - 5:00 PM" or "Closed".
 * Returns undefined when the text can't be understood, so the site never
 * claims "open" or "closed" without knowing.
 */
export function isOpenAt(
  text: string,
  nowMinutes: number,
): boolean | undefined {
  const value = text.trim().toLowerCase();

  if (!value || value === "not listed") return undefined;
  if (/\bclosed\b/.test(value)) return false;
  if (/24\s*(hours|hrs|hr|h)\b|24\s*\/\s*7|open 24|all day/.test(value)) {
    return true;
  }

  const range =
    /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:-|–|—|to)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/g;
  const matches = Array.from(value.matchAll(range));

  // Several ranges (for example a lunch break) are too ambiguous to judge.
  if (matches.length !== 1) return undefined;

  const [, h1, m1, mer1, h2, m2, mer2] = matches[0];
  const openHour = Number(h1);
  const closeHour = Number(h2);
  const openMinute = Number(m1 ?? 0);
  const closeMinute = Number(m2 ?? 0);

  let openMeridiem = mer1;
  const closeMeridiem = mer2 ?? mer1;

  if (!mer1 && mer2) {
    // "9 - 5 PM" means 9 AM to 5 PM; "6 - 2 AM" means 6 PM to 2 AM
    openMeridiem = mer2 === "am" && openHour > closeHour ? "pm" : "am";
  }

  let open: number;
  let close: number;

  if (!mer1 && !mer2) {
    open = openHour * 60 + openMinute;
    const closeAdjusted =
      closeHour <= 12 && closeHour < openHour ? closeHour + 12 : closeHour;
    close = closeAdjusted * 60 + closeMinute;
  } else {
    open = toMinutes(openHour, openMinute, openMeridiem);
    close = toMinutes(closeHour, closeMinute, closeMeridiem);
  }

  if (open === close) return undefined;

  return close > open
    ? nowMinutes >= open && nowMinutes < close
    : nowMinutes >= open || nowMinutes < close; // overnight
}

function computeOpenNow(
  hours: { day: string; hours: string }[],
): boolean | undefined {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "long",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(new Date());

  const weekday = parts.find((part) => part.type === "weekday")?.value;
  const hour = Number(parts.find((part) => part.type === "hour")?.value);
  const minute = Number(parts.find((part) => part.type === "minute")?.value);

  if (!weekday || Number.isNaN(hour) || Number.isNaN(minute)) {
    return undefined;
  }

  const today = hours.find((entry) => entry.day === weekday)?.hours ?? "";

  return isOpenAt(today, (hour % 24) * 60 + minute);
}

function mapBusiness(
  row: Record<string, unknown>,
): BusinessDetails {
  const hours = DAYS.map(({ day, key }) => ({
    day,
    hours: readHours(row[key]),
  }));

  return {
    id: String(row.id ?? ""),
    name: String(row.name ?? ""),
    category: (row.category ?? "Other") as BusinessCategory,
    description: String(row.description ?? ""),
    address: String(row.address ?? ""),
    city: String(row.city ?? ""),
    state: String(row.state ?? ""),
    phone: String(row.phone ?? ""),
    email: row.email ? String(row.email) : undefined,
    website: row.website ? String(row.website) : undefined,

    coverImageUrl: row.image_url ? String(row.image_url) : undefined,
    logoImageUrl: row.logo_url ? String(row.logo_url) : undefined,
    imageUrl: row.image_url ? String(row.image_url) : undefined,

    featured: Boolean(row.featured),
    rating:
      typeof row.rating === "number"
        ? row.rating
        : undefined,
    reviewCount: Number(row.review_count ?? 0),

    // Worked out from the real hours. Stays undefined when the hours are
    // missing or can't be understood, and the page then hides the badge.
    openNow: computeOpenNow(hours) as boolean,

    specialties: Array.isArray(row.specialties)
      ? row.specialties.map(String)
      : [],

    hours,
  };
}

// Paid listings last 90 days. Older free listings have no expiry date.
function notExpiredFilter() {
  return `expires_at.is.null,expires_at.gt.${new Date().toISOString()}`;
}

export async function getBusinesses(): Promise<BusinessDetails[]> {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("status", "approved")
    .or(notExpiredFilter())
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error(error);
    return [];
  }

  return data.map(mapBusiness);
}

export async function getBusinessById(
  id: string,
): Promise<BusinessDetails | null> {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("id", id)
    .eq("status", "approved")
    .or(notExpiredFilter())
    .single();

  if (error || !data) {
    return null;
  }

  return mapBusiness(data);
}

export async function getSimilarBusinesses(
  business: BusinessDetails,
  limit = 3,
): Promise<BusinessDetails[]> {
  const { data } = await supabase
    .from("businesses")
    .select("*")
    .eq("status", "approved")
    .or(notExpiredFilter())
    .eq("category", business.category)
    .neq("id", business.id)
    .limit(limit);

  return (data ?? []).map(mapBusiness);
}