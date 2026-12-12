import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Posting Rules",
  description:
    "What you can and cannot post on Habeshawi Marketplace, plus safety tips for the community.",
  alternates: { canonical: "/posting-rules" },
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

export default function PostingRulesPage() {
  return (
    <main className="bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm md:p-10">
        <h1 className="text-4xl font-black text-[#064d2b]">Posting Rules</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: {UPDATED}</p>

        <p className="mt-6 leading-7 text-slate-700">
          We want Habeshawi Marketplace to be a safe, honest place for our
          community. Every listing is reviewed by an administrator before it
          goes live. Listings that break these rules are rejected or removed.
          If a paid listing is rejected for breaking these rules, the fee may
          not be refunded (see our{" "}
          <Link href="/terms" className="font-semibold text-[#087531] underline">
            Terms of Service
          </Link>
          ).
        </p>

        <Section title="1. Be honest">
          <ul className="list-disc space-y-1 pl-6">
            <li>Say what you are really offering, with the real price.</li>
            <li>Keep your contact details correct and current.</li>
            <li>Post each listing once, in the right category and location.</li>
            <li>Remove or update a listing when it is no longer available.</li>
          </ul>
        </Section>

        <Section title="2. Photos">
          <ul className="list-disc space-y-1 pl-6">
            <li>
              Use real photos of the actual item, property, or business. For
              rentals, photos must show the real property.
            </li>
            <li>
              Only upload photos you took or have permission to use. Do not
              copy photos from other websites or listings.
            </li>
            <li>
              No photos with nudity, violence, or other people&apos;s private
              information such as IDs or documents.
            </li>
          </ul>
        </Section>

        <Section title="3. Housing listings">
          <ul className="list-disc space-y-1 pl-6">
            <li>
              Only post a property you own, manage, or have permission to rent
              or sublet.
            </li>
            <li>
              Follow fair housing laws. Do not say you prefer or refuse people
              because of race, color, religion, national origin, sex, disability,
              family status, or any other protected group.
            </li>
            <li>
              Do not ask people to send a deposit or rent before they have seen
              the place and met you or your representative.
            </li>
          </ul>
        </Section>

        <Section title="4. Job listings">
          <ul className="list-disc space-y-1 pl-6">
            <li>The job must be real, and you must be allowed to hire for it.</li>
            <li>Do not charge applicants a fee to apply or to get hired.</li>
            <li>
              No pyramid schemes, &quot;get rich quick&quot; offers, or jobs
              that require buying products or paying to start.
            </li>
            <li>Pay and hours must be described honestly.</li>
          </ul>
        </Section>

        <Section title="5. Items for sale">
          <ul className="list-disc space-y-1 pl-6">
            <li>You must own the item and be allowed to sell it.</li>
            <li>
              Vehicles: you must be the owner or have the owner&apos;s written
              permission to sell.
            </li>
            <li>
              Describe the condition honestly, including any damage or
              problems.
            </li>
          </ul>
        </Section>

        <Section title="6. Businesses and services">
          <ul className="list-disc space-y-1 pl-6">
            <li>The business or service must be real and operating.</li>
            <li>
              Do not claim licenses, certifications, or reviews you do not
              have. Professional services (such as legal, tax, health, or
              home repair) must hold any license the law requires.
            </li>
          </ul>
        </Section>

        <Section title="7. Not allowed on the Site">
          <ul className="list-disc space-y-1 pl-6">
            <li>Anything illegal, stolen, or counterfeit.</li>
            <li>Illegal drugs, weapons, ammunition, or explosives.</li>
            <li>Adult or sexual content or services.</li>
            <li>
              Scams, fake offers, advance-fee schemes, or requests for gift
              cards, wire transfers, or cryptocurrency.
            </li>
            <li>Hateful, threatening, harassing, or discriminatory content.</li>
            <li>Misleading or false information.</li>
            <li>
              Links or messages that send people to other websites to collect
              money or personal information.
            </li>
            <li>Duplicate, spam, or off-topic posts.</li>
          </ul>
        </Section>

        <Section title="8. Stay safe">
          <ul className="list-disc space-y-1 pl-6">
            <li>Meet in a public place, in daylight, and tell someone where you are going.</li>
            <li>See a rental in person before paying anything.</li>
            <li>Never send money, gift cards, or deposits to someone you have not met.</li>
            <li>Do not share bank details, card numbers, or passwords.</li>
            <li>If an offer seems too good to be true, it probably is.</li>
          </ul>
        </Section>

        <Section title="9. Report a problem">
          <p>
            See a listing that breaks these rules, or something that looks like
            a scam? Email{" "}
            <a className="font-semibold text-[#087531] underline" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>{" "}
            with a link to the listing, and we will look into it.
          </p>
        </Section>

        <div className="mt-12 flex flex-wrap gap-4 border-t pt-6 text-sm font-semibold">
          <Link href="/terms" className="text-[#087531] underline">
            Terms of Service
          </Link>
          <Link href="/privacy" className="text-[#087531] underline">
            Privacy Policy
          </Link>
          <Link href="/" className="text-slate-500 underline">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}