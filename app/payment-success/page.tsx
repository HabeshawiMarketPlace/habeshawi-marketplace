"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function PaymentSuccessPage() {
  const [renewed, setRenewed] = useState(false);

  useEffect(() => {
    setRenewed(
      new URLSearchParams(window.location.search).get("renewed") === "1",
    );
  }, []);

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center p-8 text-center">
      <div className="rounded-2xl bg-white p-10 shadow-lg">
        <h1 className="text-4xl font-bold text-green-700">
          🎉 Payment Successful!
        </h1>

        <p className="mt-6 text-lg text-gray-700">
          Thank you for your payment.
        </p>

        <p className="mt-2 text-gray-600">
          {renewed
            ? "Your listing has been renewed for another 90 days. It stays live with no new review needed."
            : "Your listing has been received and is awaiting review by our team."}
        </p>

        <Link
          href="/"
          className="mt-8 inline-block rounded-lg bg-[#087531] px-6 py-3 font-semibold text-white hover:bg-[#064d2b]"
        >
          Return to Home
        </Link>
      </div>
    </main>
  );
}