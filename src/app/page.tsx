import { Suspense } from "react";
import AtlasClient from "@/components/atlas-client";
import { divisions, districts, siteTypes, summaries } from "@/lib/data";
import { stats } from "@/lib/stats";

export default function HomePage() {
  const unmapped = stats.total - stats.mapped;
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.55]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent, transparent 47px, rgba(180,155,109,0.22) 48px), repeating-linear-gradient(90deg, transparent, transparent 47px, rgba(180,155,109,0.22) 48px)",
          }}
        />
        <div className="relative mx-auto max-w-[1500px] px-4 pt-8 pb-6 sm:px-6 lg:pt-10">
          <p className="font-mono text-[11px] tracking-[0.28em] text-brick uppercase">
            প্রত্নতত্ত্ব অধিদপ্তরের গেজেটভুক্ত তালিকা থেকে · From the Department of Archaeology
            gazette registry
          </p>
          <h1 className="mt-3 max-w-4xl font-display text-4xl leading-[1.15] font-bold text-ink sm:text-5xl">
            বাংলাদেশের প্রতিটি গেজেটভুক্ত পুরাকীর্তি, এক মানচিত্রে
          </h1>
          <p className="mt-3 font-latin-display text-xl text-muted italic sm:text-2xl">
            Every gazetted archaeological site in Bangladesh, on one map.
          </p>
          <p className="mt-4 max-w-3xl text-[17px] leading-relaxed text-muted">
            সরকারি তালিকার {stats.total}টি স্থাপনার মধ্যে {stats.mapped}টির (
            {stats.mappedPct}%) GPS স্থানাঙ্ক অধিদপ্তরের PDF-এই প্রকাশিত আছে — সেগুলো
            মানচিত্রে। বাকি {unmapped}টির স্থানাঙ্ক প্রকাশিত হয়নি; সেগুলো তালিকায়
            জেলা-পরিচয়সহ আছে, অনুমান করে মানচিত্রে বসানো হয়নি। প্রতিটি রেকর্ডে
            গেজেট-উল্লেখ ও উৎস PDF-এর লিংক দেওয়া।
          </p>

          <dl className="mt-6 grid max-w-4xl grid-cols-2 border border-line-strong bg-surface/85 sm:grid-cols-4">
            {[
              { value: String(stats.total), bn: "গেজেটভুক্ত স্থাপনা", en: "gazetted sites" },
              {
                value: `${stats.mapped} · ${stats.mappedPct}%`,
                bn: "GPS-সহ মানচিত্রে",
                en: "mapped from GPS",
              },
              {
                value: `${stats.districtsWithSites}/${stats.districtsTotal}`,
                bn: "জেলায় স্থাপনা আছে",
                en: "districts represented",
              },
              { value: String(stats.withImage), bn: "ছবিসহ (Commons)", en: "with Commons photos" },
            ].map((stat, i) => (
              <div
                key={stat.en}
                className={`px-4 py-4 ${i > 0 ? "border-l border-line max-sm:[&:nth-child(3)]:border-l-0" : ""} max-sm:[&:nth-child(n+3)]:border-t max-sm:[&:nth-child(n+3)]:border-line`}
              >
                <dd className="font-mono text-[22px] font-semibold whitespace-nowrap text-brick sm:text-[26px]">
                  {stat.value}
                </dd>
                <dt className="mt-1 text-sm text-muted">
                  {stat.bn}
                  <span className="block text-[12px]">{stat.en}</span>
                </dt>
              </div>
            ))}
          </dl>
          <p className="mt-3 font-mono text-[11px] text-muted">
            23.8103° N, 90.4125° E — ঢাকা · বিভাগ ধরে ফিল্টার করুন, অথবা নাম লিখে খুঁজুন
            (বাংলা / English)
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <p className="mx-auto max-w-[1500px] px-4 py-10 font-mono text-muted sm:px-6">
            অ্যাটলাস লোড হচ্ছে… / Loading the atlas…
          </p>
        }
      >
        <AtlasClient
          summaries={summaries}
          divisions={divisions}
          districts={districts}
          types={siteTypes}
          typeKnownCount={stats.wikidataMatched}
        />
      </Suspense>
    </>
  );
}
