import Stripe from "stripe";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// A listing can be renewed in the last 30 days, or after it has ended.
const RENEW_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

type RenewalResult =
  | { ok: true }
  | { ok: false; error: string; status: number };

// Checks that the signed-in person owns the listing and that it can be renewed.
async function checkRenewal(
  request: Request,
  listingType: "housing" | "business",
  id: string
): Promise<RenewalResult> {
  const token = request.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "")
    .trim();

  if (!token) {
    return { ok: false, error: "Please sign in to renew.", status: 401 };
  }

  const {
    data: { user },
    error: userError,
  } = await supabaseAdmin.auth.getUser(token);

  if (userError || !user) {
    return { ok: false, error: "Please sign in to renew.", status: 401 };
  }

  const table = listingType === "housing" ? "rentals" : "businesses";

  const { data: row, error: rowError } = await supabaseAdmin
    .from(table)
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (rowError || !row) {
    return { ok: false, error: "Listing not found.", status: 404 };
  }

  const userEmail = user.email?.trim().toLowerCase() ?? "";

  const ownsByUser = row.user_id === user.id;

  const ownsByEmail =
    listingType === "housing" &&
    userEmail !== "" &&
    typeof row.email === "string" &&
    row.email.trim().toLowerCase() === userEmail;

  if (!ownsByUser && !ownsByEmail) {
    return {
      ok: false,
      error: "This listing does not belong to your account.",
      status: 403,
    };
  }

  const isPaid =
    row.payment_status === "paid" || row.payment_status === "free";

  if (row.status !== "approved" || !isPaid || row.refunded_at) {
    return {
      ok: false,
      error: "Only approved, paid listings can be renewed.",
      status: 400,
    };
  }

  if (!row.expires_at) {
    return {
      ok: false,
      error: "This listing does not have an end date to renew.",
      status: 400,
    };
  }

  const endsAt = new Date(row.expires_at).getTime();

  if (Number.isNaN(endsAt)) {
    return {
      ok: false,
      error: "This listing does not have a valid end date.",
      status: 400,
    };
  }

  if (endsAt - Date.now() > RENEW_WINDOW_MS) {
    return {
      ok: false,
      error: "You can renew in the last 30 days before the listing ends.",
      status: 400,
    };
  }

  return { ok: true };
}

export async function POST(request: Request) {
  try {
    const { listingType, rentalId, businessId, renew } =
      await request.json();

    const isRenewal = renew === true;

    let name: string;
    let amount: number;
    const metadata: Record<string, string> = {};
    let cancelPath = "/pricing";

    if (listingType === "housing") {
      name = isRenewal
        ? "Housing Listing Renewal - 90 Days"
        : "Housing Listing - 90 Days";
      amount = 1099;

      if (isRenewal) {
        if (typeof rentalId !== "string" || !UUID_PATTERN.test(rentalId)) {
          return NextResponse.json(
            { error: "Invalid listing." },
            { status: 400 }
          );
        }

        const check = await checkRenewal(request, "housing", rentalId);

        if (!check.ok) {
          return NextResponse.json(
            { error: check.error },
            { status: check.status }
          );
        }

        metadata.rentalId = rentalId;
        metadata.renewal = "true";
        cancelPath = "/housing/my-listings";
      } else if (typeof rentalId === "string" && rentalId) {
        metadata.rentalId = rentalId;
        cancelPath = `/pricing?rentalId=${encodeURIComponent(rentalId)}`;
      }
    } else if (listingType === "business") {
      if (typeof businessId !== "string" || !UUID_PATTERN.test(businessId)) {
        return NextResponse.json(
          { error: "Please add your business first, then pay." },
          { status: 400 }
        );
      }

      name = isRenewal
        ? "Business Listing Renewal - 90 Days"
        : "Business Listing - 90 Days";
      amount = 1999;
      metadata.businessId = businessId;

      if (isRenewal) {
        const check = await checkRenewal(request, "business", businessId);

        if (!check.ok) {
          return NextResponse.json(
            { error: check.error },
            { status: check.status }
          );
        }

        metadata.renewal = "true";
        cancelPath = "/businesses/my-businesses";
      } else {
        cancelPath = `/businesses/post?pay=${businessId}`;
      }
    } else {
      return NextResponse.json(
        { error: "Invalid listing type." },
        { status: 400 }
      );
    }

    metadata.listingType = listingType;

    const origin =
      request.headers.get("origin") ??
      process.env.NEXT_PUBLIC_SITE_URL ??
      "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      metadata,
      // The same details are saved on the payment itself, so a refund
      // can be checked against the right listing later.
      payment_intent_data: { metadata },
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: amount,
            product_data: {
              name,
            },
          },
        },
      ],
      success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}${
        isRenewal ? "&renewed=1" : ""
      }`,
      cancel_url: `${origin}${cancelPath}`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create checkout.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}