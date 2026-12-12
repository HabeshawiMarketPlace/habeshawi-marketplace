import Stripe from "stripe";
import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";
import { render } from "@react-email/render";

import { supabaseAdmin } from "@/lib/supabase-admin";

import PaymentReceiptEmail from "@/components/emails/PaymentReceiptEmail";
import AdminNotificationEmail from "@/components/emails/AdminNotificationEmail";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const resend = new Resend(process.env.RESEND_API_KEY);

const ADMIN_EMAIL =
  process.env.ADMIN_NOTIFICATION_EMAIL ??
  "endalkx@gmail.com";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://habeshawi-marketplace.vercel.app";

const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL ??
  "Habeshawi Marketplace <onboarding@resend.dev>";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(req: NextRequest) {
  const body = await req.text();

  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      {
        error: "Missing Stripe signature.",
      },
      {
        status: 400,
      }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Invalid webhook signature.";

    console.error(message);

    return NextResponse.json(
      {
        error: message,
      },
      {
        status: 400,
      }
    );
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({
      received: true,
      eventType: event.type,
    });
  }

  const session =
    event.data.object as Stripe.Checkout.Session;

  const rentalId = session.metadata?.rentalId;

  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id ?? null;

  const businessId = session.metadata?.businessId;

  const listingType =
    session.metadata?.listingType;

  /*
   * Business listing payments.
   */
  if (listingType === "business" && businessId) {
    return handleBusinessPayment(session, businessId);
  }

  if (!rentalId || listingType !== "housing") {
    return NextResponse.json({
      received: true,
      eventType: event.type,
    });
  }

  const expiresAt = new Date(
    Date.now() + 90 * 24 * 60 * 60 * 1000
  ).toISOString();

  const { data: rental, error: updateError } =
    await supabaseAdmin
      .from("rentals")
      .update({
        payment_status: "paid",
        status: "pending",
        reminder_count: 0,
        last_reminder_sent_at: null,
        expires_at: expiresAt,
        stripe_payment_intent: paymentIntentId,
      })
      .eq("id", rentalId)
      .select("*")
      .single();

  if (updateError || !rental) {
    console.error(updateError);

    return NextResponse.json(
      {
        error:
          updateError?.message ??
          "Unable to update rental.",
      },
      {
        status: 500,
      }
    );
  }

  const title =
    rental.title ??
    rental.property_type ??
    "Rental Listing";

  const location =
    rental.location ??
    rental.city ??
    rental.address ??
    "Location not provided";

  const monthlyRent =
    rental.price ??
    rental.monthly_rent ??
    "Not provided";

  const amountPaid = formatMoney(
    session.amount_total ?? 0,
    session.currency ?? "usd"
  );

  const customerEmail =
    rental.email ??
    session.customer_details?.email ??
    null;

  const adminUrl = `${SITE_URL}/admin`;

  const reviewUrl = `${SITE_URL}/admin/edit/${rentalId}`;
  /*
   * Send the administrator notification.
   */
  try {
    const adminEmailHtml = await render(
      AdminNotificationEmail({
        title: String(title),
        location: String(location),
        monthlyRent: String(monthlyRent),
        amountPaid,
        customerEmail,
        reviewUrl,
        adminUrl,
      })
    );

    const { error: adminEmailError } =
      await resend.emails.send({
        from: FROM_EMAIL,
        to: ADMIN_EMAIL,
        subject:
          "New Paid Rental Waiting for Approval",
        html: adminEmailHtml,
      });

    if (adminEmailError) {
      console.error(
        "Admin notification email error:",
        adminEmailError
      );
    } else {
      console.log(
        "Admin notification sent for rental:",
        rentalId
      );
    }
  } catch (emailError) {
    console.error(
      "Unable to send admin notification:",
      emailError
    );
  }

  /*
   * Send the customer payment receipt.
   */
  if (customerEmail) {
    try {
      const customerReceiptHtml = await render(
        PaymentReceiptEmail({
          title: String(title),
          propertyType: String(
            rental.property_type ?? "Not provided"
          ),
          amountPaid,
          siteUrl: SITE_URL,
        })
      );

      const { error: customerEmailError } =
        await resend.emails.send({
          from: FROM_EMAIL,
          to: customerEmail,
          subject:
            "Payment Receipt - Habeshawi Marketplace",
          html: customerReceiptHtml,
        });

      if (customerEmailError) {
        console.error(
          "Customer receipt email error:",
          customerEmailError
        );
      } else {
        console.log(
          "Customer receipt email sent to:",
          customerEmail
        );
      }
    } catch (emailError) {
      console.error(
        "Unable to send customer receipt:",
        emailError
      );
    }
  } else {
    console.log(
      "Customer receipt not sent because no customer email was available."
    );
  }
  return NextResponse.json({
    received: true,
    eventType: event.type,
  });
}

async function handleBusinessPayment(
  session: Stripe.Checkout.Session,
  businessId: string
) {
  // Only continue when the money has really been received.
  if (session.payment_status !== "paid") {
    return NextResponse.json({
      received: true,
      note: "Payment not completed yet.",
    });
  }

  const expiresAt = new Date(
    Date.now() + 90 * 24 * 60 * 60 * 1000
  ).toISOString();

  // The "neq" check means a repeated webhook call from Stripe
  // will not extend the listing a second time.
  const { data: business, error: updateError } =
    await supabaseAdmin
      .from("businesses")
      .update({
        payment_status: "paid",
        status: "pending",
        expires_at: expiresAt,
        stripe_payment_intent:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id ?? null,
      })
      .eq("id", businessId)
      .neq("payment_status", "paid")
      .select("id, name, email, city, category")
      .maybeSingle();

  if (updateError) {
    console.error(updateError);

    return NextResponse.json(
      {
        error: updateError.message,
      },
      {
        status: 500,
      }
    );
  }

  if (!business) {
    console.log(
      "Business payment ignored (already processed or not found):",
      businessId
    );

    return NextResponse.json({ received: true });
  }

  const amountPaid = formatMoney(
    session.amount_total ?? 0,
    session.currency ?? "usd"
  );

  const customerEmail =
    session.customer_details?.email ??
    business.email ??
    null;

  const businessName = escapeHtml(String(business.name ?? "Business"));
  const reviewUrl = `${SITE_URL}/admin`;

  try {
    const { error: adminEmailError } =
      await resend.emails.send({
        from: FROM_EMAIL,
        to: ADMIN_EMAIL,
        subject: "New Paid Business Waiting for Approval",
        html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#111">
          <h2>New paid business listing</h2>
          <p><strong>${businessName}</strong><br/>
          ${escapeHtml(String(business.category ?? ""))} - ${escapeHtml(String(business.city ?? ""))}</p>
          <p>Amount paid: ${escapeHtml(amountPaid)}<br/>
          Customer: ${escapeHtml(String(customerEmail ?? "not available"))}</p>
          <p><a href="${reviewUrl}">Open the admin dashboard to review it</a></p>
        </div>`,
      });

    if (adminEmailError) {
      console.error("Admin business email error:", adminEmailError);
    }
  } catch (emailError) {
    console.error("Unable to send business admin email:", emailError);
  }

  if (customerEmail) {
    try {
      const { error: customerEmailError } =
        await resend.emails.send({
          from: FROM_EMAIL,
          to: customerEmail,
          subject: "Payment Receipt - Habeshawi Marketplace",
          html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#111">
            <h2>Thank you for your payment</h2>
            <p>We received ${escapeHtml(amountPaid)} for your business listing:
            <strong>${businessName}</strong>.</p>
            <p>Our team will review it shortly. After it is approved, it will
            appear in the business directory for 90 days.</p>
            <p><a href="${SITE_URL}/businesses">Visit the business directory</a></p>
          </div>`,
        });

      if (customerEmailError) {
        console.error("Business receipt email error:", customerEmailError);
      }
    } catch (emailError) {
      console.error("Unable to send business receipt:", emailError);
    }
  }

  return NextResponse.json({ received: true });
}

function formatMoney(
  amountInCents: number,
  currency: string
) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amountInCents / 100);
}