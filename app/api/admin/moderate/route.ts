import Stripe from "stripe";
import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const resend = new Resend(process.env.RESEND_API_KEY);

const EMAIL_FROM =
  process.env.RESEND_FROM_EMAIL ??
  "Habeshawi Marketplace <onboarding@resend.dev>";

const SUPPORT_EMAIL = "habeshawi2023@gmail.com";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatMoney(amountInCents: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amountInCents / 100);
}

async function sendRejectionEmail(
  row: Record<string, unknown>,
  refundText: string | null,
) {
  try {
    let to: string | null = null;

    if (typeof row.user_id === "string") {
      const { data } = await supabaseAdmin.auth.admin.getUserById(
        row.user_id,
      );
      to = data?.user?.email ?? null;
    }

    if (!to && typeof row.email === "string" && row.email) {
      to = row.email;
    }

    if (!to) {
      return false;
    }

    const name = escapeHtml(
      String(row.title ?? row.name ?? "your listing"),
    );

    const { error } = await resend.emails.send({
      from: EMAIL_FROM,
      to,
      subject: "Update on your Habeshawi Marketplace listing",
      html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#111">
        <h2>Your listing was not approved</h2>
        <p>We reviewed <strong>${name}</strong> and could not approve it for
        Habeshawi Marketplace.</p>
        ${
          refundText
            ? `<p><strong>${escapeHtml(refundText)}</strong></p>`
            : ""
        }
        <p>If you have questions, reply to this email or contact
        <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>
      </div>`,
    });

    if (error) {
      console.error("Rejection email error:", error);
      return false;
    }

    return true;
  } catch (emailError) {
    console.error("Unable to send rejection email:", emailError);
    return false;
  }
}

type ContentKind =
  | "rental"
  | "marketplace"
  | "business"
  | "service"
  | "promotion";

type AdminAction =
  | "approve"
  | "reject"
  | "pending"
  | "delete"
  | "feature"
  | "unfeature"
  | "expire";

const tableByKind: Record<ContentKind, string> = {
  rental: "rentals",
  marketplace: "marketplace_listings",
  business: "businesses",
  service: "services",
  promotion: "advertisements",
};

export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Missing administrator session." },
        { status: 401 },
      );
    }

    const accessToken = authorization.slice("Bearer ".length).trim();

    const {
      data: { user },
      error: userError,
    } = await supabaseAdmin.auth.getUser(accessToken);

    if (userError || !user) {
      return NextResponse.json(
        { error: "Administrator session is invalid or expired." },
        { status: 401 },
      );
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      return NextResponse.json(
        { error: profileError.message },
        { status: 500 },
      );
    }

    if (profile?.role !== "admin") {
      return NextResponse.json(
        { error: "Administrator access is required." },
        { status: 403 },
      );
    }

    const body = (await request.json()) as {
      kind?: ContentKind;
      id?: string;
      action?: AdminAction;
      refund?: boolean;
    };

    const { kind, id, action } = body;

    if (!kind || !id || !action || !tableByKind[kind]) {
      return NextResponse.json(
        { error: "Invalid moderation request." },
        { status: 400 },
      );
    }

    const table = tableByKind[kind];

    if (action === "delete") {
      const { error } = await supabaseAdmin
        .from(table)
        .delete()
        .eq("id", id);

      if (error) {
        throw error;
      }

      return NextResponse.json({ success: true });
    }

    if (action === "feature" || action === "unfeature") {
      if (kind !== "marketplace" && kind !== "business") {
        return NextResponse.json(
          { error: "Featured status is not supported for this section." },
          { status: 400 },
        );
      }

      const { error } = await supabaseAdmin
        .from(table)
        .update({ featured: action === "feature" })
        .eq("id", id);

      if (error) {
        throw error;
      }

      return NextResponse.json({ success: true });
    }

    const isPaidKind = kind === "rental" || kind === "business";

    // Rejecting a paid rental or business: decide on a refund first.
    if (action === "reject" && isPaidKind) {
      const { data: row, error: rowError } = await supabaseAdmin
        .from(table)
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (rowError) {
        throw rowError;
      }

      if (!row) {
        return NextResponse.json(
          { error: "This listing was not found." },
          { status: 404 },
        );
      }

      const refundable =
        row.payment_status === "paid" && !row.refunded_at;

      if (refundable && typeof body.refund !== "boolean") {
        return NextResponse.json(
          {
            needsRefundDecision: true,
            error: "This listing was paid for. Choose whether to refund it.",
          },
          { status: 409 },
        );
      }

      if (refundable && body.refund === true) {
        const paymentIntentId = row.stripe_payment_intent as
          | string
          | null
          | undefined;

        if (!paymentIntentId) {
          return NextResponse.json(
            {
              error:
                "No Stripe payment is recorded for this listing (it was paid before automatic refunds existed). Reject it without a refund, then refund it by hand in the Stripe dashboard.",
            },
            { status: 400 },
          );
        }

        const paymentIntent =
          await stripe.paymentIntents.retrieve(paymentIntentId);

        const linkedId =
          kind === "rental"
            ? paymentIntent.metadata?.rentalId
            : paymentIntent.metadata?.businessId;

        if (linkedId !== id) {
          return NextResponse.json(
            {
              error:
                "The stored payment does not clearly match this listing. Refund it by hand in the Stripe dashboard.",
            },
            { status: 400 },
          );
        }

        const refund = await stripe.refunds.create(
          {
            payment_intent: paymentIntentId,
            metadata: { kind, listingId: id },
          },
          { idempotencyKey: `refund-${kind}-${id}` },
        );

        const { error: updateError } = await supabaseAdmin
          .from(table)
          .update({
            status: "rejected",
            refunded_at: new Date().toISOString(),
          })
          .eq("id", id);

        if (updateError) {
          throw updateError;
        }

        const emailSent = await sendRejectionEmail(
          row,
          `We refunded ${formatMoney(
            refund.amount,
            refund.currency,
          )} to your original payment method. It can take 5 to 10 business days to appear.`,
        );

        return NextResponse.json({
          success: true,
          status: "rejected",
          refunded: true,
          emailSent,
        });
      }

      // Rejected without a refund (or nothing to refund).
      const { error: rejectError } = await supabaseAdmin
        .from(table)
        .update({ status: "rejected" })
        .eq("id", id);

      if (rejectError) {
        throw rejectError;
      }

      const emailSent = await sendRejectionEmail(row, null);

      return NextResponse.json({
        success: true,
        status: "rejected",
        refunded: false,
        emailSent,
      });
    }

    let status: string;

    if (action === "approve") {
      status = kind === "promotion" ? "active" : "approved";
    } else if (action === "reject") {
      status = "rejected";
    } else if (action === "pending") {
      status = "pending";
    } else if (action === "expire" && kind === "promotion") {
      status = "expired";
    } else {
      return NextResponse.json(
        { error: "Unsupported moderation action." },
        { status: 400 },
      );
    }

    if (kind === "rental" && status === "approved") {
      const { data: rental, error: rentalError } = await supabaseAdmin
        .from("rentals")
        .select("payment_status")
        .eq("id", id)
        .maybeSingle();

      if (rentalError) {
        throw rentalError;
      }

      if (!rental) {
        return NextResponse.json(
          { error: "Rental was not found." },
          { status: 404 },
        );
      }

      if (rental.payment_status !== "paid") {
        return NextResponse.json(
          { error: "This rental is unpaid and cannot be approved." },
          { status: 400 },
        );
      }
    }

    // A refunded listing cannot be approved again.
    if (isPaidKind && (status === "approved" || status === "pending")) {
      const { data: refundedRow } = await supabaseAdmin
        .from(table)
        .select("refunded_at")
        .eq("id", id)
        .maybeSingle();

      if (refundedRow?.refunded_at) {
        return NextResponse.json(
          {
            error:
              "This listing was refunded and cannot be approved again.",
          },
          { status: 400 },
        );
      }
    }

    if (kind === "promotion" && status === "active") {
      const { data: promotion, error: promotionError } =
        await supabaseAdmin
          .from("advertisements")
          .select("payment_status")
          .eq("id", id)
          .maybeSingle();

      if (promotionError) {
        throw promotionError;
      }

      if (!promotion) {
        return NextResponse.json(
          { error: "Promotion was not found." },
          { status: 404 },
        );
      }

      if (promotion.payment_status !== "paid") {
        return NextResponse.json(
          { error: "This promotion is unpaid and cannot be activated." },
          { status: 400 },
        );
      }
    }

    const updateValues: Record<string, unknown> = { status };

    const { error } = await supabaseAdmin
      .from(table)
      .update(updateValues)
      .eq("id", id);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      status,
    });
  } catch (error) {
    console.error("Admin moderation error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to complete moderation action.",
      },
      { status: 500 },
    );
  }
}