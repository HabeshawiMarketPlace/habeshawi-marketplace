import { Suspense } from "react";
import Categories from "@/components/Categories";
import CommunityServices from "@/components/CommunityServices";
import FeaturedBusinesses from "@/components/FeaturedBusinesses";
import FeaturedRentals from "@/components/FeaturedRentals";
import FeaturedPromotions from "@/components/FeaturedPromotions";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import LatestJobs from "@/components/LatestJobs";
import MarketplaceListings from "@/components/MarketplaceListings";
import RecentlyAdded from "@/components/RecentlyAdded";

// Rebuild this page at most once per minute instead of on every visit.
export const revalidate = 60;

function SectionSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16" aria-hidden="true">
      <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-48 animate-pulse rounded-xl bg-slate-200" />
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f8f5] text-slate-900">
      <Header />

      <Hero />

      <Categories />

      <section
        id="rentals"
        className="scroll-mt-24 border-t border-slate-200 bg-white"
      >
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-green-700">
              Rooms • Apartments • Houses • Commercial Spaces
            </p>

            <h2 className="mt-3 text-3xl font-bold text-slate-900 md:text-4xl">
              Featured Rentals
            </h2>

            <p className="mt-3 max-w-2xl text-slate-600">
              Browse featured rental opportunities available throughout the
              Habesha community.
            </p>
          </div>

          <Suspense fallback={<SectionSkeleton />}>
            <FeaturedRentals />
          </Suspense>
        </div>
      </section>

      <section
        id="marketplace"
        className="scroll-mt-24 border-t border-slate-200 bg-[#f7f8f5]"
      >
        <Suspense fallback={<SectionSkeleton />}>
          <MarketplaceListings />
        </Suspense>
      </section>

      <section
        id="jobs"
        className="scroll-mt-24 border-t border-slate-200 bg-white"
      >
        <Suspense fallback={<SectionSkeleton />}>
          <LatestJobs />
        </Suspense>
      </section>

      <section
        id="businesses"
        className="scroll-mt-24 border-t border-slate-200 bg-[#f7f8f5]"
      >
        <Suspense fallback={<SectionSkeleton />}>
          <FeaturedBusinesses />
        </Suspense>
      </section>

      <section
        id="community-services"
        className="scroll-mt-24 border-t border-slate-200 bg-white"
      >
        <Suspense fallback={<SectionSkeleton />}>
          <CommunityServices />
        </Suspense>
      </section>

      <section
        id="promotions"
        className="scroll-mt-24 border-t border-slate-200 bg-[#f7f8f5]"
      >
        <Suspense fallback={<SectionSkeleton />}>
          <FeaturedPromotions />
        </Suspense>
      </section>

      <section
        id="recently-added"
        className="scroll-mt-24 border-t border-slate-200 bg-white"
      >
        <Suspense fallback={<SectionSkeleton />}>
          <RecentlyAdded />
        </Suspense>
      </section>

      <Footer />
    </main>
  );
}
