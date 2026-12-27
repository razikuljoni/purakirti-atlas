"use client";

import { pick, useLang } from "@/lib/i18n";

export function PrivacyClient() {
  const { lang } = useLang();
  const t = (bn: string, en: string) => pick(lang, bn, en);
  return (
    <article className="mx-auto max-w-[760px] px-4 pt-10 sm:px-6">
      <h1 className="font-display text-4xl font-bold">{t("গোপনীয়তা", "Privacy")}</h1>
      <div className="mt-5 space-y-4 leading-relaxed text-muted">
        <p>
          {t(
            "পুরাকীর্তি অ্যাটলাসে কোনো অ্যাকাউন্ট, অ্যানালিটিক্স, বিজ্ঞাপন বা ট্র্যাকিং কুকি নেই। আপনার ভাষা-পছন্দ (বাংলা/EN) শুধু আপনার ব্রাউজারের localStorage-এ থাকে, কোথাও পাঠানো হয় না — তাই কুকি-সম্মতির ব্যানারও নেই, কারণ সম্মতি নেওয়ার মতো কিছুই বসানো হয় না।",
            "Purakirti Atlas has no accounts, no analytics, no advertising and no tracking cookies. Your language choice (বাংলা/EN) is stored only in your browser's localStorage and is never sent anywhere — which is why there is no cookie-consent banner: nothing is set that would need consent.",
          )}
        </p>
        <p>
          {t(
            "মানচিত্রের টাইল OpenFreeMap থেকে এবং ছবি Wikimedia Commons থেকে সরাসরি আপনার ব্রাউজারে লোড হয়; ওই সেবাগুলো তাদের নিজস্ব নীতিমালা অনুযায়ী অনুরোধের তথ্য (যেমন IP ঠিকানা) দেখতে পায়। ‘Google Maps-এ দিকনির্দেশ’ লিংকে ক্লিক করলে আপনি Google-এর সাইটে যাবেন।",
            "Map tiles load directly from OpenFreeMap and photos from Wikimedia Commons into your browser; those services see request data (such as your IP address) under their own policies. The directions links take you to Google Maps.",
          )}
        </p>
        <p>
          {t(
            "অফলাইন ব্যবহারের জন্য ব্রাউজার অ্যাটলাসের পৃষ্ঠা ও ডেটাসেট ক্যাশে রাখতে পারে; এই তথ্য আপনার ডিভাইসেই থাকে এবং ব্রাউজারের সেটিংস থেকে মুছে ফেলা যায়।",
            "For offline use your browser may cache atlas pages and the dataset; that data stays on your device and can be cleared from browser settings.",
          )}
        </p>
      </div>
    </article>
  );
}

export function TermsClient() {
  const { lang } = useLang();
  const t = (bn: string, en: string) => pick(lang, bn, en);
  return (
    <article className="mx-auto max-w-[760px] px-4 pt-10 sm:px-6">
      <h1 className="font-display text-4xl font-bold">{t("ব্যবহারের শর্ত", "Terms of use")}</h1>
      <div className="mt-5 space-y-4 leading-relaxed text-muted">
        <p>
          {t(
            "এই অ্যাটলাস তথ্যের জন্য — সরকারি তালিকার কোনো বিকল্প নয়। গেজেট-মর্যাদা, সীমানা বা সংরক্ষণের আইনি প্রশ্নে প্রত্নতত্ত্ব অধিদপ্তরের প্রকাশিত তালিকাই চূড়ান্ত।",
            "This atlas is for information — it is not a substitute for the official registry. For legal questions about gazetted status, boundaries or protection, the Department of Archaeology's published list is authoritative.",
          )}
        </p>
        <p>
          {t(
            "স্থানাঙ্ক ও বিবরণ অধিদপ্তরের প্রকাশিত তথ্য থেকে হুবহু নেওয়া; ছাপার ভুলসহ কিছু ত্রুটি থাকতে পারে (পদ্ধতি পৃষ্ঠায় বিস্তারিত)। ভ্রমণের পরিকল্পনায় স্থানীয়ভাবে যাচাই করুন — খোলার সময়, প্রবেশাধিকার ও নিরাপত্তা এই সাইটে দেওয়া হয়নি। দূরত্ব সরলরেখায় মাপা।",
            "Coordinates and descriptions are taken as published by the Department and may contain errors, including printing errors (see the method page). Verify locally before travelling — opening hours, access and safety are not covered here. Distances are straight-line.",
          )}
        </p>
        <p>
          {t(
            "ছবি ও তথ্যের পুনর্ব্যবহার: Wikidata তথ্য CC0; Commons ছবি প্রতিটির নিজস্ব লাইসেন্স অনুযায়ী (ছবির পাশে দেওয়া); অধিদপ্তরের বিবরণের কোনো সুস্পষ্ট লাইসেন্স নেই — বাণিজ্যিক ব্যবহারের আগে অনুমতি নিন। মানচিত্রের তথ্য © OpenStreetMap contributors (ODbL)।",
            "Reuse: Wikidata data is CC0; Commons photos follow each file's licence (shown beside the image); Department descriptions carry no explicit licence — seek permission for commercial use. Map data © OpenStreetMap contributors (ODbL).",
          )}
        </p>
      </div>
    </article>
  );
}
