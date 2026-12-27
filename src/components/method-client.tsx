"use client";

import { num, pick, useLang } from "@/lib/i18n";
import { stats } from "@/lib/stats";

export default function MethodClient() {
  const { lang } = useLang();
  const unmapped = stats.total - stats.mapped;
  const t = (bn: string, en: string) => pick(lang, bn, en);

  return (
    <article className="mx-auto max-w-[860px] px-4 pt-10 sm:px-6">
      <p className="font-mono text-[11px] tracking-[0.28em] text-brick uppercase">
        {t("স্বচ্ছতা", "Transparency")}
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
        {t("পদ্ধতি ও উৎস", "Method & sources")}
      </h1>
      <p className="mt-4 text-[17px] leading-relaxed text-muted">
        {t(
          `এই অ্যাটলাসের প্রতিটি সংখ্যা ${num(lang, stats.generated)} তারিখে সংগৃহীত সরকারি তালিকা থেকে গোনা। যা জানা নেই, তা এখানে স্পষ্ট করে বলা আছে — অনুমান করে কিছু বসানো হয়নি।`,
          `Every number in this atlas is counted from the official registry as collected on ${stats.generated}. What is not known is stated plainly here — nothing is filled in by guesswork.`,
        )}
      </p>

      <section aria-labelledby="coverage" className="mt-10">
        <h2 id="coverage" className="border-b-2 border-brick pb-2 font-display text-2xl font-bold">
          {t("কভারেজ", "Coverage")}
        </h2>
        <dl className="mt-4 grid grid-cols-2 gap-px border border-line-strong bg-line sm:grid-cols-4">
          {[
            [String(stats.total), t("তালিকাভুক্ত স্থাপনা", "sites in registry")],
            [`${stats.mapped} (${stats.mappedPct}%)`, t("মানচিত্রে (GPS আছে)", "mapped (GPS published)")],
            [String(unmapped), t("GPS প্রকাশিত হয়নি", "without published GPS")],
            [`${stats.districtsWithSites}/${stats.districtsTotal}`, t("জেলায় স্থাপনা", "districts with sites")],
            [String(stats.wikidataMatched), t("Wikidata-মিলিত", "Wikidata-matched")],
            [String(stats.withImage), t("ছবিসহ", "with photos")],
            ["150", t("ইংরেজি নামসহ", "with English names")],
            ["540", t("গেজেট-বছরসহ", "with gazette year")],
          ].map(([value, label]) => (
            <div key={label} className="bg-surface px-4 py-3">
              <dd className="font-mono text-xl font-semibold text-brick">{num(lang, value ?? '')}</dd>
              <dt className="mt-0.5 text-sm text-muted">{label}</dt>
            </div>
          ))}
        </dl>

        <h3 className="mt-8 font-display text-xl font-bold">
          {t("৫৫৪ না ৫৫৫?", "554 or 555?")}
        </h3>
        <p className="mt-2 leading-relaxed text-muted">
          {t(
            `সংস্কৃতি বিষয়ক মন্ত্রী ২০২৬ সালের সেপ্টেম্বরে সংসদে গেজেটভুক্ত পুরাকীর্তির সংখ্যা বলেছিলেন ${num(lang, stats.claimedByMinisterSep2026)}টি। কিন্তু প্রত্নতত্ত্ব অধিদপ্তরের ওয়েবসাইটে ২০২৬ সালের জুন–আগস্টে হালনাগাদ করা আটটি বিভাগের তালিকা যোগ করলে হয় ${num(lang, stats.claimedByDeptDivisionPages)}টি, এবং জেলাভিত্তিক PDF থেকে ঠিক ${num(lang, stats.total)}টি সারিই পাওয়া গেছে — প্রতিটি জেলার সংখ্যা তার ঘোষিত সংখ্যার সঙ্গে মিলেছে। এই অ্যাটলাস প্রকাশিত তালিকাটিকেই অনুসরণ করে (${num(lang, stats.total)}), আর পার্থক্যটি এখানে জানিয়ে রাখা হলো।`,
            `In September 2026 the Cultural Affairs Minister told Parliament there were ${stats.claimedByMinisterSep2026} gazetted sites. But the Department of Archaeology's eight division lists, updated June–August 2026, sum to ${stats.claimedByDeptDivisionPages}, and exactly ${stats.total} rows were parsed from the district PDFs — every district matching its claimed count. This atlas follows the published list itself (${stats.total}) and records the discrepancy here.`,
          )}
        </p>

        <h3 className="mt-8 font-display text-xl font-bold">
          {t("বিভাগ অনুযায়ী", "By division")}
        </h3>
        <div className="mt-3 overflow-x-auto border border-line-strong">
          <table className="w-full bg-surface text-left text-[15px]">
            <thead>
              <tr className="border-b border-line-strong font-mono text-[12px] tracking-wide text-muted uppercase">
                <th scope="col" className="px-4 py-2.5">{t("বিভাগ", "Division")}</th>
                <th scope="col" className="px-4 py-2.5 text-right">{t("মোট", "Total")}</th>
                <th scope="col" className="px-4 py-2.5 text-right">{t("মানচিত্রে", "Mapped")}</th>
                <th scope="col" className="px-4 py-2.5 text-right">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {Object.entries(stats.byDivision)
                .sort((a, b) => b[1].total - a[1].total)
                .map(([division, v]) => (
                  <tr key={division}>
                    <th scope="row" className="px-4 py-2 font-medium">{division}</th>
                    <td className="px-4 py-2 text-right font-mono">{num(lang, v.total)}</td>
                    <td className="px-4 py-2 text-right font-mono">{num(lang, v.mapped)}</td>
                    <td className="px-4 py-2 text-right font-mono">{num(lang, v.mappedPct)}%</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 leading-relaxed text-muted">
          {t(
            "ঢাকা বিভাগে কভারেজ সবচেয়ে কম — শরীয়তপুরের PDF-এ কোনো GPS-ই নেই (০/৬), কুমিল্লায় ১১টি ও ঢাকা জেলায় ৯টি স্থাপনার স্থানাঙ্ক প্রকাশিত হয়নি। পাঁচটি জেলায় (জামালপুর, রাঙামাটি, কক্সবাজার, খাগড়াছড়ি, বান্দরবান) তালিকায় কোনো স্থাপনাই নেই।",
            "Dhaka Division has the lowest coverage — Shariatpur's PDF contains no GPS at all (0/6), and 11 sites in Cumilla and 9 in Dhaka district have no published coordinate. Five districts (Jamalpur, Rangamati, Cox's Bazar, Khagrachhari, Bandarban) have no sites in the registry.",
          )}
        </p>
      </section>

      <section aria-labelledby="sources" className="mt-12">
        <h2 id="sources" className="border-b-2 border-brick pb-2 font-display text-2xl font-bold">
          {t("উৎস ও লাইসেন্স", "Sources & licences")}
        </h2>
        <ul className="mt-4 space-y-4 leading-relaxed text-muted">
          <li>
            <strong className="text-ink">
              {t("প্রত্নতত্ত্ব অধিদপ্তর, বাংলাদেশ", "Department of Archaeology, Bangladesh")}
            </strong>{" "}
            (archaeology.gov.bd, {t("সংগ্রহ", "accessed")} {num(lang, stats.generated)}).{" "}
            {t(
              "আটটি বিভাগের পৃষ্ঠা থেকে ৫৯টি জেলার PDF; প্রতিটিতে নাম, অবস্থান, GPS স্থানাঙ্ক, গেজেট-উল্লেখ ও সংক্ষিপ্ত বিবরণ। ওয়েবসাইটে কোনো সুস্পষ্ট লাইসেন্স বলা নেই — তাই প্রতিটি স্থাপনার পৃষ্ঠায় অধিদপ্তরের কৃতিত্ব ও উৎস PDF-এর লিংক দেওয়া, বিবরণ হুবহু উদ্ধৃত। বাণিজ্যিক পুনর্ব্যবহারের আগে অধিদপ্তরের অনুমতি নেওয়া উচিত।",
              "Eight division pages leading to 59 district PDFs, each with name, location, GPS coordinate, gazette reference and a brief description. No explicit licence is stated on the site — so every site page credits the Department, links the source PDF, and quotes descriptions as published. Seek the Department's permission before commercial reuse.",
            )}
          </li>
          <li>
            <strong className="text-ink">Wikidata</strong> (CC0).{" "}
            {t(
              "ইংরেজি নাম, ধরন, প্রতিষ্ঠা-সাল ও উইকিপিডিয়া লিংকের জন্য। ৫৫৫টির মধ্যে ১৫৪টি (২৭.৭%) মিলেছে, যার মধ্যে ১৫০টির ইংরেজি নাম আছে — বাকিগুলোর ইংরেজি নাম নেই, এবং তা বানিয়ে দেওয়া হয়নি।",
              "English names, types, inception years and Wikipedia links. 154 of 555 sites matched (27.7%), 150 of them with an English name — the rest have none, and none has been invented for them.",
            )}
          </li>
          <li>
            <strong className="text-ink">Wikimedia Commons</strong>.{" "}
            {t(
              "১৩৯টি স্থাপনার ছবি; প্রতিটি ছবির পাশে আলোকচিত্রীর নাম ও লাইসেন্স (বেশিরভাগ CC BY-SA) দেওয়া আছে।",
              "Photos for 139 sites; photographer credit and licence (mostly CC BY-SA) are shown beside each image.",
            )}
          </li>
          <li>
            <strong className="text-ink">OpenFreeMap / OpenMapTiles / OpenStreetMap</strong>.{" "}
            {t(
              "ভিত্তি-মানচিত্রের টাইল OpenFreeMap-এর পাবলিক সার্ভিস থেকে আসে (কোনো SLA নেই — সার্ভিসটি অনুদান-নির্ভর); মানচিত্রের তথ্য © OpenStreetMap contributors। রঙ অ্যাটলাসের প্যালেটে মেলানো হয়েছে।",
              "Basemap tiles come from OpenFreeMap's public instance (no SLA — it is donation-funded); map data © OpenStreetMap contributors. Colours are tinted toward the atlas palette.",
            )}
          </li>
        </ul>
      </section>

      <section aria-labelledby="matching" className="mt-12">
        <h2 id="matching" className="border-b-2 border-brick pb-2 font-display text-2xl font-bold">
          {t("কীভাবে তৈরি", "How it was built")}
        </h2>
        <div className="mt-4 space-y-4 leading-relaxed text-muted">
          <p>
            {t(
              "অধিদপ্তরের PDF-গুলোর বেশিরভাগই পুরনো Bijoy (SutonnyMJ) এনকোডিংয়ে লেখা — ইউনিকোড নয়। লেখা অবস্থানসহ তুলে কলাম অনুযায়ী ভাগ করে Bijoy থেকে ইউনিকোডে রূপান্তর করা হয়েছে; নমুনা রূপান্তর হাতে যাচাই করা (যেমন ‘সাতগম্বুজ মসজিদ’, ‘পুঠিয়া রাজবাড়ী’)। মিশ্র-ফন্টের PDF থেকে তিনটি স্থাপনার নাম বিকৃত অবস্থায় এসেছে; সেগুলো যেভাবে আছে সেভাবেই দেখানো হয়েছে, উৎস লিংকসহ — অনুমানে ঠিক করা হয়নি।",
              "Most Department PDFs are written in the legacy Bijoy (SutonnyMJ) encoding, not Unicode. Text was extracted with positions, split by column, and converted from Bijoy to Unicode; sample conversions were verified by hand. Three site names extract garbled from mixed-font PDFs; they are displayed as-is with a source link, not repaired by guesswork.",
            )}
          </p>
          <p>
            {t(
              "GPS স্থানাঙ্ক PDF-এই ছিল — DMS, ডিগ্রি+দশমিক-মিনিট ও দশমিক ডিগ্রি, বাংলা ও ইংরেজি অঙ্ক মিশিয়ে। ৪৭১টি সরাসরি পঠিত হয়েছে; ৬৬টিতে GPS দেওয়াই হয়নি, ৯টিতে মিনিট/সেকেন্ড ৬০-এর বেশি (ছাপার ভুল), ২টি অসম্পূর্ণ, ১টি অপাঠ্য। ভুল স্থানাঙ্ক কখনো মেরামত বা অনুমান করা হয়নি। আরও ৬টির স্থানাঙ্ক মিলিত Wikidata আইটেম থেকে নেওয়া — মোট মানচিত্রে ৪৭৭টি। মিলিত স্থাপনাগুলোতে অধিদপ্তর ও Wikidata স্থানাঙ্কের মধ্যমা ব্যবধান মাত্র ১৫ মিটার, যা সরকারি GPS-এর মান যাচাই করে; কয়েকটি ক্ষেত্রে ব্যবধান ৩–৪ কিমি, সেগুলো রেকর্ডে দেখানো আছে।",
              "GPS coordinates were in the PDFs themselves — DMS, degrees+decimal-minutes and decimal degrees, in Bangla and ASCII digits. 471 parsed cleanly; 66 publish no GPS, 9 have minutes/seconds over 60 (printing errors), 2 are incomplete, 1 is unreadable. Invalid coordinates were never repaired or guessed. Six more came from matched Wikidata items — 477 mapped in total. For matched sites the median distance between Department and Wikidata coordinates is just 15 m, which cross-validates the official GPS; a few disagree by 3–4 km and are flagged in their records.",
            )}
          </p>
          <p>
            {t(
              "Wikidata মিল বাংলা নামের সাদৃশ্য ও স্থানাঙ্কের নৈকট্য দিয়ে করা, এক-এক করে; আস্থা তিন স্তরে (উচ্চ ১২৬, মাঝারি ২০, কম ৮) রেকর্ডে রাখা। কম-আস্থার মিলে ইংরেজি নাম/ছবি আনুমানিক বলে চিহ্নিত — যেমন লালবাগের হাম্মামের মিল পুরো লালবাগ দুর্গের সঙ্গে। গেজেটের বছর গেজেট-উল্লেখের লেখা থেকে নেওয়া প্রথম চার-অঙ্কের বছর (৫৪০/৫৫৫) — যাচাই করা গেজেট-তারিখ নয়।",
              "Wikidata matching used Bangla-name similarity plus coordinate proximity, one-to-one, with confidence recorded in three tiers (high 126, medium 20, low 8). Low-confidence matches are flagged as approximate — for example the Lalbagh hammam matched to Lalbagh Fort as a whole. Gazette year is the first four-digit year in the gazette reference text (540/555) — not a verified gazette date.",
            )}
          </p>
        </div>
      </section>

      <section aria-labelledby="limits" className="mt-12">
        <h2 id="limits" className="border-b-2 border-brick pb-2 font-display text-2xl font-bold">
          {t("সীমাবদ্ধতা", "Limitations")}
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-muted">
          <li>{t(`${num(lang, unmapped)}টি স্থাপনা মানচিত্রে নেই, কারণ তাদের GPS প্রকাশিত হয়নি।`, `${unmapped} sites are not on the map because their GPS has not been published.`)}</li>
          <li>{t("ইংরেজি স্তর আংশিক (২৭.৭%): বেশিরভাগ স্থাপনার ইংরেজি নাম, ধরন বা ছবি নেই। বাংলা স্তরটাই সম্পূর্ণ।", "The English layer is partial (27.7%): most sites have no English name, type or photo. The Bangla layer is the complete one.")}</li>
          <li>{t("বিবরণ অধিদপ্তরের নিজের লেখা, বাংলা ভাষায়; অনুবাদ করা হয়নি।", "Descriptions are the Department's own text, in Bangla; they have not been translated.")}</li>
          <li>{t("খোলার সময়, টিকিট বা যাতায়াতের তথ্য এখানে নেই — উৎসে তা প্রকাশিত নয়। ভ্রমণের আগে স্থানীয়ভাবে যাচাই করুন।", "No opening hours, tickets or transport information — the sources do not publish them. Verify locally before travelling.")}</li>
          <li>{t("দূরত্ব সব জায়গায় সরলরেখায়; সড়কপথে বেশি হবে।", "All distances are straight-line; road distances will be longer.")}</li>
          <li>{t("তালিকা সময়ের সঙ্গে বদলায়; এই সংস্করণ ২৭ ডিসেম্বর ২০২৬-এর প্রকাশিত তালিকার ছবি।", "The registry changes over time; this edition reflects the list as published on 27 December 2026.")}</li>
        </ul>
        <p className="mt-6 border border-line-strong bg-surface px-4 py-3 leading-relaxed text-muted">
          {t(
            "কোনো ভুল চোখে পড়লে — নাম, স্থানাঙ্ক বা গেজেট-উল্লেখে — উৎস PDF-এর লিংকসহ জানালে সংশোধন করা হবে। প্রকল্পটি প্রকাশিত হলে সংশোধনের অনুরোধ GitHub Issues-এ নেওয়া হবে; ততদিন এই পৃষ্ঠাটিই সংশোধন-নীতির রেকর্ড। সরকারি তালিকার ভুল অধিদপ্তরকেই জানানো সবচেয়ে কার্যকর।",
            "If you spot an error — in a name, coordinate or gazette reference — corrections with a source-PDF link are welcome. Once the project is published, correction requests will be taken via GitHub Issues; until then this page records the correction policy. Errors in the official list itself are best reported to the Department.",
          )}
        </p>
      </section>
    </article>
  );
}
