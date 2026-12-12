"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function PricingContent() {
  const searchParams = useSearchParams();
  const rentalId = searchParams.get("rentalId");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function startHousingCheckout() {
    if (!rentalId) {
      return;
    }

    setErrorMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          listingType: "housing",
          rentalId,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.url) {
        throw new Error("Unable to start checkout.");
      }

      window.location.href = data.url;
    } catch {
      setErrorMessage(
        "We could not start the payment. Please try again in a moment.",
      );
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5] px-6 py-12">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-[#064d2b]">
            Choose a Listing Plan
          </h1>

          <p className="mt-3 text-slate-600">
            Each paid listing stays on Habeshawi Marketplace for 90 days after
            it is approved.
          </p>
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="mx-auto mt-8 max-w-2xl rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-red-900"
          >
            {errorMessage}
          </div>
        ) : null}

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="flex flex-col rounded-2xl bg-white p-8 shadow">
            <h2 className="text-2xl font-bold text-[#064d2b]">
              Housing Listing
            </h2>

            <p className="mt-2 text-3xl font-black text-slate-900">
              $10.99
              <span className="ml-1 text-base font-semibold text-slate-500">
                / 90 days
              </span>
            </p>

            <p className="mt-3 flex-1 text-slate-600">
              Publish an apartment, house, room, or roommate listing.
            </p>

            {rentalId ? (
              <button
                type="button"
                onClick={startHousingCheckout}
                disabled={loading}
                className="mt-8 w-full rounded-lg bg-[#087531] px-6 py-3 font-semibold text-white hover:bg-[#064d2b] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Opening payment..." : "Pay for Housing Listing"}
              </button>
            ) : (
              <>
                <p className="mt-6 text-sm text-slate-500">
                  Start by adding your rental. You will be brought back here to
                  pay.
                </p>

                <Link
                  href="/post-ad"
                  className="mt-3 block w-full rounded-lg bg-[#087531] px-6 py-3 text-center font-semibold text-white hover:bg-[#064d2b]"
                >
                  Post a Rental
                </Link>
              </>
            )}
          </div>

          <div className="flex flex-col rounded-2xl bg-white p-8 shadow">
            <h2 className="text-2xl font-bold text-[#064d2b]">
              Business Listing
            </h2>

            <p className="mt-2 text-3xl font-black text-slate-900">
              $19.99
              <span className="ml-1 text-base font-semibold text-slate-500">
                / 90 days
              </span>
            </p>

            <p className="mt-3 flex-1 text-slate-600">
              Promote a business, professional service, or community
              organization.
            </p>

            <p className="mt-6 text-sm text-slate-500">
              Add your business details first, then pay securely.
            </p>

            <Link
              href="/businesses/post"
              className="mt-3 block w-full rounded-lg bg-[#087531] px-6 py-3 text-center font-semibold text-white hover:bg-[#064d2b]"
            >
              Add Your Business
            </Link>
          </div>
        </div>

        <p className="mt-8 text-center text-sm text-slate-500">
          Marketplace items and job posts are free and reviewed before they go
          live.
        </p>

        <p className="mt-3 text-center text-sm text-slate-500">
          Every listing is reviewed. If we reject a paid listing, we refund the
          fee unless it broke our rules. See our{" "}
          <Link href="/terms" className="underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/posting-rules" className="underline">
            Posting Rules
          </Link>
          .
        </p>
      </div>
    </main>
  );
}

export default function PricingPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading pricing...</div>}>
      <PricingContent />
    </Suspense>
  );
}