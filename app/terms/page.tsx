import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The rules for using Habeshawi Marketplace, including listing fees, refunds, and your responsibilities.",
  alternates: { canonical: "/terms" },
};

const UPDATED = "December 12, 2026";
const EMAIL = "habeshawi2023@gmail.com";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-bold text-[#064d2b]">{title}</h2>
      <div className="mt-3 space-y-3 leading-7 text-slate-700">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <main className="bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm md:p-10">
        <h1 className="text-4xl font-black text-[#064d2b]">Terms of Service</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: {UPDATED}</p>

        <p className="mt-6 leading-7 text-slate-700">
          Welcome to Habeshawi Marketplace (&quot;we&quot;, &quot;us&quot;, or
          &quot;the Site&quot;). We run an online community marketplace for
          rentals, items for sale, jobs, businesses, and services, mainly
          serving the Ethiopian and Eritrean community in Washington DC,
          Maryland, and Virginia. By using the Site or creating an account, you
          agree to these Terms. If you do not agree, please do not use the
          Site.
        </p>

        <Section title="1. Who can use the Site">
          <p>
            You must be at least 18 years old to create an account or post a
            listing. You agree to give accurate information and to keep your
            password private. You are responsible for everything done through
            your account.
          </p>
        </Section>

        <Section title="2. We are a platform, not a party to deals">
          <p>
            Habeshawi Marketplace only provides a place where people can
            advertise and find each other. We do not own, inspect, or guarantee
            any rental, item, job, business, or service listed here. We are not
            a real estate broker, landlord, employer, or agent for anyone.
          </p>
          <p>
            Any agreement, payment, meeting, or transaction between users is
            only between those users. Please check every listing yourself. Meet
            in public places when you can, never send money to someone you have
            not met, and never share bank or card details with another user.
          </p>
        </Section>

        <Section title="3. Posting rules">
          <p>
            Everything you post must follow our{" "}
            <Link
              href="/posting-rules"
              className="font-semibold text-[#087531] underline"
            >
              Posting Rules
            </Link>
            . You are responsible for what you post. You confirm that your
            listing is true, that you have the right to post the text and
            photos, and that the listing is legal.
          </p>
          <p>
            We review listings before they appear. We may approve, reject,
            edit, hide, or remove any listing or account at any time, including
            for breaking these Terms or the Posting Rules, or for protecting
            our users.
          </p>
        </Section>

        <Section title="4. Listing fees">
          <p>Some listings are free and some are paid:</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Marketplace items and job posts are free.</li>
            <li>Housing (rental) listings: $10.99 for 90 days.</li>
            <li>Business directory listings: $19.99 for 90 days.</li>
          </ul>
          <p>
            Prices are in US dollars and may change. A price change does not
            affect a listing you have already paid for. Payments are handled by
            Stripe. We never see or store your full card number.
          </p>
          <p>
            A paid listing stays live for 90 days after it is approved. After
            that it expires and is no longer shown, unless you renew it.
            Payment does not guarantee approval. Every listing is reviewed by
            an administrator.
          </p>
        </Section>

        <Section title="5. Refund policy">
          <p>
            <strong>If we reject a paid listing, we refund the full listing
            fee</strong>, unless we rejected it because of something you did.
            That means the listing contained false or misleading information,
            prohibited content, or fraud, or it otherwise broke our Posting
            Rules or these Terms.
          </p>
          <p>
            Refunds go back to the card you paid with. Your bank usually shows
            the refund within 5 to 10 business days. We will email you when a
            listing is rejected.
          </p>
          <p>
            For any other refund request, such as removing an approved listing
            early, please email us at{" "}
            <a className="font-semibold text-[#087531] underline" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            . We look at each request individually and do not promise a refund.
          </p>
        </Section>

        <Section title="6. Your content">
          <p>
            You keep ownership of the text and photos you post. By posting, you
            give us permission to show, store, and promote that content on the
            Site and in our marketing, for as long as the listing is live and
            for a reasonable time afterward. You can ask us to delete your
            listing at any time.
          </p>
        </Section>

        <Section title="7. What you may not do">
          <ul className="list-disc space-y-1 pl-6">
            <li>Break the law or post anything illegal.</li>
            <li>Pretend to be someone else or mislead other users.</li>
            <li>Collect other users&apos; information, or send spam.</li>
            <li>Try to hack, overload, or interfere with the Site.</li>
            <li>Use the Site to scam, harass, or threaten anyone.</li>
          </ul>
        </Section>

        <Section title="8. Disclaimers and limits">
          <p>
            The Site is provided &quot;as is&quot;, without promises that it
            will always be available or error-free. To the fullest extent the
            law allows, we are not responsible for what users post, for
            disputes between users, or for losses that come from dealing with
            other users. Our total responsibility to you for any claim is
            limited to the amount you paid us in the 12 months before the
            claim. Some laws do not allow these limits, so they may not apply
            to you in full.
          </p>
        </Section>

        <Section title="9. Closing accounts">
          <p>
            You can stop using the Site at any time. We may suspend or close
            accounts that break these Terms. If we close your account for
            breaking the rules, fees already paid for approved listings are not
            refunded.
          </p>
        </Section>

        <Section title="10. Changes and governing law">
          <p>
            We may update these Terms. The date at the top shows the latest
            version. If you keep using the Site after a change, you accept the
            new Terms. These Terms are governed by the laws of the State of
            Maryland, USA.
          </p>
        </Section>

        <Section title="11. Contact us">
          <p>
            Questions about these Terms? Email{" "}
            <a className="font-semibold text-[#087531] underline" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            .
          </p>
        </Section>

        <div className="mt-12 flex flex-wrap gap-4 border-t pt-6 text-sm font-semibold">
          <Link href="/privacy" className="text-[#087531] underline">
            Privacy Policy
          </Link>
          <Link href="/posting-rules" className="text-[#087531] underline">
            Posting Rules
          </Link>
          <Link href="/" className="text-slate-500 underline">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}