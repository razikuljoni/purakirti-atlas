"""Division/district name normalisation: Bangla (Dept of Archaeology) -> English.
64 districts, 8 divisions. English spellings follow current official usage
(Chattogram, Cumilla, Barishal, Bogura, Jashore, Netrokona...)."""

DIVISIONS = {
    "ঢাকা": "Dhaka",
    "ময়মনসিংহ": "Mymensingh",
    "ময়মনসিংহ": "Mymensingh",
    "রাজশাহী": "Rajshahi",
    "রংপুর": "Rangpur",
    "খুলনা": "Khulna",
    "বরিশাল": "Barishal",
    "চট্টগ্রাম": "Chattogram",
    "সিলেট": "Sylhet",
}

# bn -> en, grouped by division (en)
DISTRICTS = {
    "Dhaka": {
        "ঢাকা": "Dhaka", "গাজীপুর": "Gazipur", "নারায়ণগঞ্জ": "Narayanganj",
        "নারায়ণগঞ্জ": "Narayanganj", "নরসিংদী": "Narsingdi", "মুন্সীগঞ্জ": "Munshiganj",
        "মানিকগঞ্জ": "Manikganj", "টাঙ্গাইল": "Tangail", "কিশোরগঞ্জ": "Kishoreganj",
        "ফরিদপুর": "Faridpur", "রাজবাড়ী": "Rajbari", "রাজবাড়ী": "Rajbari",
        "মাদারীপুর": "Madaripur", "গোপালগঞ্জ": "Gopalganj", "শরীয়তপুর": "Shariatpur",
    },
    "Mymensingh": {
        "ময়মনসিংহ": "Mymensingh", "ময়মনসিংহ": "Mymensingh", "জামালপুর": "Jamalpur",
        "নেত্রকোণা": "Netrokona", "শেরপুর": "Sherpur",
    },
    "Rajshahi": {
        "রাজশাহী": "Rajshahi", "বগুড়া": "Bogura", "বগুড়া": "Bogura",
        "পাবনা": "Pabna", "সিরাজগঞ্জ": "Sirajganj", "নাটোর": "Natore",
        "নওগাঁ": "Naogaon", "জয়পুরহাট": "Joypurhat", "জয়পুরহাট": "Joypurhat",
        "চাঁপাইনবাবগঞ্জ": "Chapainawabganj",
    },
    "Rangpur": {
        "রংপুর": "Rangpur", "দিনাজপুর": "Dinajpur", "কুড়িগ্রাম": "Kurigram",
        "কুড়িগ্রাম": "Kurigram", "গাইবান্ধা": "Gaibandha", "নীলফামারী": "Nilphamari",
        "লালমনিরহাট": "Lalmonirhat", "পঞ্চগড়": "Panchagarh", "ঠাকুরগাঁও": "Thakurgaon",
    },
    "Khulna": {
        "খুলনা": "Khulna", "বাগেরহাট": "Bagerhat", "সাতক্ষীরা": "Satkhira",
        "যশোর": "Jashore", "ঝিনাইদহ": "Jhenaidah", "মাগুরা": "Magura",
        "নড়াইল": "Narail", "কুষ্টিয়া": "Kushtia", "কুষ্টিয়া": "Kushtia",
        "চুয়াডাঙ্গা": "Chuadanga", "চুয়াডাঙ্গা": "Chuadanga", "মেহেরপুর": "Meherpur",
    },
    "Barishal": {
        "বরিশাল": "Barishal", "পটুয়াখালী": "Patuakhali", "পটুয়াখালী": "Patuakhali",
        "ভোলা": "Bhola", "পিরোজপুর": "Pirojpur", "বরগুনা": "Barguna",
        "ঝালকাঠি": "Jhalokati",
    },
    "Chattogram": {
        "চট্টগ্রাম": "Chattogram", "কুমিল্লা": "Cumilla", "ফেনী": "Feni",
        "ব্রাহ্মণবাড়িয়া": "Brahmanbaria", "ব্রাহ্মণবাড়িয়া": "Brahmanbaria",
        "রাঙ্গামাটি": "Rangamati", "নোয়াখালী": "Noakhali", "নোয়াখালী": "Noakhali",
        "চাঁদপুর": "Chandpur", "লক্ষ্মীপুর": "Lakshmipur", "কক্সবাজার": "Cox's Bazar",
        "খাগড়াছড়ি": "Khagrachhari", "খাগড়াছড়ি": "Khagrachhari",
        "বান্দরবান": "Bandarban",
    },
    "Sylhet": {
        "সিলেট": "Sylhet", "মৌলভীবাজার": "Moulvibazar", "হবিগঞ্জ": "Habiganj",
        "সুনামগঞ্জ": "Sunamganj",
    },
}

BN_DIGITS = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")


def bn_int(text):
    """First integer in a Bangla-digit string, or None."""
    import re
    m = re.search(r"\d+", (text or "").translate(BN_DIGITS))
    return int(m.group()) if m else None
