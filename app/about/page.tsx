import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Habeshawi Marketplace connects the Ethiopian and Eritrean community in DC, Maryland, and Virginia through rentals, jobs, businesses, and services.",
  alternates: { canonical: "/about" },
};

const items = [
  { title: "Rentals", text: "Rooms, apartments, and houses from people you can trust.", href: "/housing" },
  { title: "Marketplace", text: "Buy and sell cars, electronics, furniture, and more.", href: "/marketplace" },
  { title: "Jobs", text: "Find work, or hire, inside the community.", href: "/jobs" },
  { title: "Businesses", text: "A directory of Habesha restaurants, shops, and professionals.", href: "/businesses" },
  { title: "Services", text: "Community services and helpers close to home.", href: "/services" },
];

export default function AboutPage() {
  return (
    <main className="bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-4xl font-black text-[#064d2b]">
          About Habeshawi Marketplace
        </h1>

        <p className="mt-5 text-lg leading-8 text-slate-700">
          Habeshawi Marketplace is an online home for the Ethiopian and
          Eritrean community across Washington DC, Maryland, and Virginia. We
          built it so neighbors can find housing, jobs, businesses, and
          services from people who understand each other, in one place that is
          easy to use.
        </p>

        <p className="mt-4 text-lg leading-8 text-slate-700">
          Every listing is reviewed by our team before it goes live, so you can
          browse with more confidence.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {items.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="rounded-2xl bg-white p-6 shadow-sm hover:shadow-md"
            >
              <h2 className="text-xl font-bold text-[#087531]">{item.title}</h2>
              <p className="mt-2 text-slate-600">{item.text}</p>
            </Link>
          ))}
        </div>

        <div className="mt-10 rounded-2xl bg-[#064d2b] p-8 text-white">
          <h2 className="text-2xl font-bold text-yellow-300">
            Have a business or something to share?
          </h2>
          <p className="mt-2 text-green-100">
            Post a listing, or get in touch and we will help you get started.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/post-ad" className="rounded-xl bg-yellow-400 px-5 py-3 font-bold text-[#064d2b]">
              Post an Ad
            </Link>
            <Link href="/contact" className="rounded-xl border border-white/40 px-5 py-3 font-bold">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}