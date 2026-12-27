/**
 * Curated trails. Every stop is a mapped registry site (verified by the
 * dataset-integrity tests: each id exists and has coordinates). Distances
 * shown in the UI are haversine straight-line legs between stops — not
 * road routing. No opening hours or ticket prices are stated anywhere,
 * because none are sourced in the dataset.
 */
export interface Trail {
  slug: string;
  titleBn: string;
  titleEn: string;
  introBn: string;
  introEn: string;
  noteBn: string;
  noteEn: string;
  stopIds: string[];
}

export const trails: Trail[] = [
  {
    slug: "sonargaon-panam",
    titleBn: "সোনারগাঁও ও পানাম নগর",
    titleEn: "Sonargaon & Panam City",
    introBn:
      "নারায়ণগঞ্জের সোনারগাঁও এলাকার গেজেটভুক্ত স্থাপনাগুলো এক হাঁটা-পথে: গোয়ালদি মসজিদ থেকে পানাম নগরের সারিবদ্ধ বাড়ি, পানাম সেতু আর নীলকুঠি হয়ে গিয়াসউদ্দিন আজম শাহের মাজার পর্যন্ত।",
    introEn:
      "Gazetted structures of Sonargaon in Narayanganj on one walkable line: from Goaldi Mosque through the terraced houses of Panam City, Panam Bridge and the indigo factory, ending at the tomb of Ghiyasuddin Azam Shah.",
    noteBn:
      "সোনারগাঁওয়ের আরও কয়েকটি গেজেটভুক্ত স্থাপনার (ছোট সর্দার বাড়ী, টাকশাল, পোদ্দার বাড়ী, মহজমপুর মসজিদ) GPS প্রকাশিত হয়নি, তাই সেগুলো এই পথে রাখা হয়নি — তালিকায় সেগুলো আছে।",
    noteEn:
      "Several other gazetted Sonargaon structures (Chhoto Sardar Bari, Takshal, Poddar Bari, Mahajampur Mosque) have no published GPS, so they are not stops on this trail — they remain in the registry list.",
    stopIds: [
      "dhaka-narayanganj-03",
      "dhaka-narayanganj-04",
      "dhaka-narayanganj-08",
      "dhaka-narayanganj-06",
      "dhaka-narayanganj-07",
    ],
  },
  {
    slug: "paharpur-mahasthangarh",
    titleBn: "পাহাড়পুর থেকে মহাস্থানগড়",
    titleEn: "Paharpur to Mahasthangarh",
    introBn:
      "উত্তর বাংলার প্রাচীন বৌদ্ধ বিহার ও নগরীর ধারাবাহিকতা: নওগাঁর পাহাড়পুর (সোমপুর মহাবিহার) ও হলুদ বিহার থেকে বগুড়ার গোকুল মেধ, মহাস্থানগড় ও ভাসু বিহার।",
    introEn:
      "The ancient Buddhist viharas and city sites of northern Bengal in sequence: Paharpur (Somapura Mahavihara) and Halud Vihara in Naogaon, then Gokul Medh, Mahasthangarh and Vasu Vihara in Bogura.",
    noteBn:
      "এটি একদিনের হাঁটা-পথ নয় — হলুদ বিহার থেকে গোকুল মেধের সরলরেখার দূরত্বই প্রায় ৩৭ কিমি। সড়কপথে দূরত্ব আরও বেশি হবে; এখানে শুধু সরলরেখার হিসাব দেওয়া।",
    noteEn:
      "This is not a single walk — the straight-line leg from Halud Vihara to Gokul Medh alone is about 37 km. Road distance will be longer; only straight-line figures are shown here.",
    stopIds: [
      "rajshahi-naogaon-03",
      "rajshahi-naogaon-05",
      "rajshahi-bogura-04",
      "rajshahi-bogura-20",
      "rajshahi-bogura-34",
    ],
  },
  {
    slug: "bagerhat-sixty-dome",
    titleBn: "বাগেরহাট: ষাট গম্বুজের চারপাশ",
    titleEn: "Bagerhat: Around the Sixty Dome Mosque",
    introBn:
      "বাগেরহাট সদরের গম্বুজ-মসজিদগুলোর ঘন গুচ্ছ: চুনাখোলা ও বিবি বেগনী মসজিদ থেকে ষাট গম্বুজ ও সিংগার মসজিদ, তারপর খান জাহান আলীর মাজার হয়ে নয় গম্বুজ মসজিদ।",
    introEn:
      "The dense cluster of dome mosques in Bagerhat Sadar: Chuna Khola and Bibi Begni mosques, the Sixty Dome and Singar mosques, then the mausoleum of Khan Jahan Ali and the Nine Dome Mosque.",
    noteBn:
      "বাগেরহাটের ২০টি গেজেটভুক্ত স্থাপনার ১৯টিরই GPS আছে; এই পথে তার ছয়টি। বাকিগুলো অ্যাটলাসে জেলা ধরে দেখা যাবে।",
    noteEn:
      "19 of Bagerhat's 20 gazetted sites have published GPS; this trail uses six of them. The rest are in the atlas under the district filter.",
    stopIds: [
      "khulna-bagerhat-07",
      "khulna-bagerhat-06",
      "khulna-bagerhat-01",
      "khulna-bagerhat-05",
      "khulna-bagerhat-12",
      "khulna-bagerhat-02",
    ],
  },
  {
    slug: "old-dhaka",
    titleBn: "পুরান ঢাকার মুঘল আমল",
    titleEn: "Mughal Old Dhaka",
    introBn:
      "লালবাগ থেকে বুড়িগঙ্গার ঘাট পর্যন্ত: খান মোহাম্মদ মৃধা মসজিদ, লালবাগ দুর্গের তোরণ, ঢাকেশ্বরী মন্দির, বড় কাটরা, আর্মেনিয়ান চার্চ হয়ে রূপলাল হাউজ।",
    introEn:
      "From Lalbagh toward the Buriganga ghats: Khan Mohammad Mirdha Mosque, the Lalbagh Fort gateway, Dhakeshwari Temple, Bara Katra, the Armenian Church, and Ruplal House.",
    noteBn:
      "ঢাকা জেলার ৩৫টি গেজেটভুক্ত স্থাপনার ৯টির GPS প্রকাশিত হয়নি (ছোট কাটরা ও আহসান মঞ্জিলের ফটকসহ), তাই সেগুলো এই পথে নেই — তালিকায় আছে।",
    noteEn:
      "9 of Dhaka district's 35 gazetted sites have no published GPS (including Chhoto Katra and the Ahsan Manzil gate), so they are not stops here — they remain in the registry list.",
    stopIds: [
      "dhaka-dhaka-03",
      "dhaka-dhaka-04",
      "dhaka-dhaka-34",
      "dhaka-dhaka-15",
      "dhaka-dhaka-14",
      "dhaka-dhaka-12",
    ],
  },
];

export const trailBySlug = new Map(trails.map((t) => [t.slug, t]));
