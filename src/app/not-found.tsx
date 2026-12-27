import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[760px] px-4 pt-20 pb-10 text-center sm:px-6">
      <Compass className="mx-auto h-12 w-12 text-brick" aria-hidden />
      <p className="mt-4 font-mono text-[12px] tracking-[0.28em] text-muted uppercase">
        404 · মানচিত্রের বাইরে / Off the map
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold">
        এই পৃষ্ঠাটি তালিকায় নেই
      </h1>
      <p className="mt-3 leading-relaxed text-muted">
        ঠিকানাটি ভুল হতে পারে, অথবা পৃষ্ঠাটি সরানো হয়েছে। গেজেটভুক্ত স্থাপনার
        তালিকা থেকে আবার শুরু করুন।
        <span className="mt-1 block">
          This page is not in the registry. Start again from the atlas or the full list.
        </span>
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="bg-brick px-5 py-2.5 font-semibold text-surface hover:bg-terracotta">
          অ্যাটলাস / Atlas
        </Link>
        <Link
          href="/registry"
          className="border border-line-strong bg-surface px-5 py-2.5 font-semibold text-teal hover:border-teal"
        >
          সম্পূর্ণ তালিকা / Registry
        </Link>
      </div>
    </div>
  );
}
