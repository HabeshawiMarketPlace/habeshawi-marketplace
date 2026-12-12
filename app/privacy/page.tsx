import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What information Habeshawi Marketplace collects, how we use it, and your choices.",
  alternates: { canonical: "/privacy" },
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

export default function PrivacyPage() {
  return (
    <main className="bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm md:p-10">
        <h1 className="text-4xl font-black text-[#064d2b]">Privacy Policy</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: {UPDATED}</p>

        <p className="mt-6 leading-7 text-slate-700">
          This policy explains what information Habeshawi Marketplace collects,
          why we collect it, and the choices you have. We do not sell your
          personal information.
        </p>

        <Section title="1. Information we collect">
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Account information:</strong> your name, email address,
              phone number (if you give one), and password. Your password is
              stored securely by our login provider, and we cannot read it.
            </li>
            <li>
              <strong>Listing information:</strong> everything you put in a
              rental, item, job, business, or service listing, including text,
              photos, prices, and the contact details you choose to show.
            </li>
            <li>
              <strong>Payment information:</strong> payments are processed by
              Stripe. We do not see or store your full card number. We keep
              only a record that you paid, the amount, and a Stripe payment
              reference so we can match the payment to your listing and issue
              refunds.
            </li>
            <li>
              <strong>Technical information:</strong> basic data such as your
              browser type and the pages requested, which our hosting provider
              records in server logs for security and troubleshooting.
            </li>
          </ul>
        </Section>

        <Section title="2. What is public">
          <p>
            Listings are meant to be seen by everyone. The title, description,
            photos, location, and contact details you put in a listing (such as
            an email or phone number) are public once the listing is approved.
            Please do not include information you do not want shared.
          </p>
          <p>
            Your account profile (your name, phone number, and account email)
            is private. Only you and the site administrators can see it.
          </p>
        </Section>

        <Section title="3. How we use information">
          <ul className="list-disc space-y-1 pl-6">
            <li>To run the Site, show listings, and keep you logged in.</li>
            <li>To review listings and keep the community safe.</li>
            <li>To process payments and refunds.</li>
            <li>
              To email you about your account, such as password resets, payment
              confirmations, and listing approvals or rejections.
            </li>
            <li>To answer your questions and improve the Site.</li>
          </ul>
        </Section>

        <Section title="4. Services we use">
          <p>
            We use trusted companies to run the Site. They handle your
            information only to provide their service to us:
          </p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Supabase: database, login, and photo storage.</li>
            <li>Vercel: website hosting.</li>
            <li>Stripe: payments and refunds.</li>
            <li>Resend: sending emails.</li>
          </ul>
          <p>
            We may also share information if the law requires it, or to protect
            our users and the Site from fraud and abuse.
          </p>
        </Section>

        <Section title="5. Cookies and similar technology">
          <p>
            We use only what is needed to keep you signed in and to make the
            Site work. We do not use advertising or tracking cookies. If we add
            analytics in the future, we will update this policy.
          </p>
        </Section>

        <Section title="6. How long we keep information">
          <p>
            We keep your account and listings until you ask us to delete them
            or we close your account. We may keep payment records for as long
            as needed for tax, accounting, and fraud-prevention reasons.
          </p>
        </Section>

        <Section title="7. Your choices">
          <p>
            You can edit your listings and profile from your account. You may
            also ask us to see, correct, or delete the information we hold
            about you by emailing{" "}
            <a className="font-semibold text-[#087531] underline" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            . We will reply as soon as we can.
          </p>
        </Section>

        <Section title="8. Security">
          <p>
            We use reasonable measures to protect your information, but no
            website can promise perfect security. Please use a strong password
            and do not share it.
          </p>
        </Section>

        <Section title="9. Children">
          <p>
            The Site is for people 18 and older. We do not knowingly collect
            information from children. If you think a child has given us
            information, please email us and we will delete it.
          </p>
        </Section>

        <Section title="10. Changes to this policy">
          <p>
            We may update this policy. The date at the top shows the latest
            version.
          </p>
        </Section>

        <Section title="11. Contact us">
          <p>
            Questions about privacy? Email{" "}
            <a className="font-semibold text-[#087531] underline" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            .
          </p>
        </Section>

        <div className="mt-12 flex flex-wrap gap-4 border-t pt-6 text-sm font-semibold">
          <Link href="/terms" className="text-[#087531] underline">
            Terms of Service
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