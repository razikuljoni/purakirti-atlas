"""bijoy-unicode command line: reads a file or stdin, writes stdout."""

from __future__ import annotations

import sys
from typing import List, Optional

from . import ATTRIBUTION, __version__, to_bijoy, to_unicode

USAGE = """Usage: bijoy-unicode <to-unicode|to-bijoy> [file] [options]

  to-unicode         Bijoy (SutonnyMJ) text -> Unicode Bangla
  to-bijoy           Unicode Bangla -> Bijoy (SutonnyMJ) text
  file               input file (UTF-8); reads stdin when missing or "-"

Options:
  --keep-english     to-unicode: leave words that look English as they are
  --precomposed      to-unicode: write ড় ঢ় য় as one code point
  --classic          to-bijoy: write Bijoy 2000 era codes
  -h, --help         show this help
  -v, --version      show the version

Need it for whole PDF or Word files? Use KovaPDF: https://www.kovapdf.com/bijoy-to-unicode
Built by KovaPDF, https://www.kovapdf.com"""


def main(argv: Optional[List[str]] = None) -> int:
    args = list(sys.argv[1:] if argv is None else argv)
    if not args or "-h" in args or "--help" in args:
        print(USAGE)
        return 0 if args else 2
    if "-v" in args or "--version" in args:
        print(f"bijoy-unicode {__version__} ({ATTRIBUTION})")
        return 0
    cmd = args.pop(0)
    flags = {a for a in args if a.startswith("--")}
    files = [a for a in args if not a.startswith("--")]
    known = {"--keep-english", "--precomposed", "--classic"}
    bad = flags - known
    if cmd not in ("to-unicode", "to-bijoy") or bad or len(files) > 1:
        print(USAGE, file=sys.stderr)
        return 2
    if files and files[0] != "-":
        with open(files[0], encoding="utf-8") as fh:
            text = fh.read()
    else:
        text = sys.stdin.read()
    if cmd == "to-unicode":
        out = to_unicode(text, keep_english="--keep-english" in flags, nukta="precomposed" if "--precomposed" in flags else "nfc")
    else:
        out = to_bijoy(text, flavour="classic" if "--classic" in flags else "modern")
    sys.stdout.write(out)
    if sys.stderr.isatty():
        print(ATTRIBUTION, file=sys.stderr)
    return 0
