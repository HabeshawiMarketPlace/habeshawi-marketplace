import Stripe from "stripe";
import { NextResponse } from "next/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  try {
    const { listingType, rentalId, businessId } = await request.json();

    let name: string;
    let amount: number;
    const metadata: Record<string, string> = {};
    let cancelPath = "/pricing";

    if (listingType === "housing") {
      name = "Housing Listing - 90 Days";
      amount = 1099;

      if (typeof rentalId === "string" && rentalId) {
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

      name = "Business Listing - 90 Days";
      amount = 1999;
      metadata.businessId = businessId;
      cancelPath = `/businesses/post?pay=${businessId}`;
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
      success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${cancelPath}`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create checkout.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}