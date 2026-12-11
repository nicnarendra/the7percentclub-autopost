#!/usr/bin/env python3
"""Hinglish voice front-end for The 7% Club: turns a caption-style line into text a Hindi TTS voice says right.

Why: Hindi voices read Latin letters with guesswork (acronyms, English words, digits, ₹, %), which is where
words come out wrong or out of sync with the captions. This keeps the meaning and the words identical to the
caption, and only changes how they are written for the voice:
  - numbers in digits -> spoken Hindi words, Indian system (1,43,00,000 -> एक करोड़ तैंतालीस लाख)
  - ₹ amounts -> "... रुपये", % -> "परसेंट", decimals -> "पॉइंट ..."
  - acronyms -> said letter by letter in Devanagari (CEO -> सी ई ओ), or as a word where Indians say it as one (SEBI -> सेबी)
  - common English money words -> Devanagari respelling (profit -> प्रॉफ़िट), from LEXICON below
  - brand -> "द सेवन परसेंट क्लब" (always said in English)
Words not in the lexicon stay in Latin letters and are listed by `unknown()`, so they can be added.

usage:  python studio/hinglish_norm.py "Indian options से ₹36,000 करोड़ का profit, CEO ने कहा 12.5%"
        python studio/hinglish_norm.py --file voice_lines.json   (prints each line before -> after)
import: from hinglish_norm import normalize, unknown
"""
import json, re, sys, unicodedata

ONES = ("ज़ीरो एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस "
        "इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस "
        "सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास "
        "इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ "
        "अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी अस्सी इक्यासी बयासी "
        "तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे "
        "अट्ठानवे निन्यानवे").split()
assert len(ONES) == 100


def num_words(n: int) -> str:
    """Whole number -> Hindi words, Indian system (हज़ार, लाख, करोड़)."""
    if n < 100:
        return ONES[n]
    if 1100 <= n < 10000 and n % 100 == 0 and n % 1000:   # 4800 -> अड़तालीस सौ, the way people say it
        return f"{ONES[n // 100]} सौ"
    out = []
    for size, name in ((10 ** 7, "करोड़"), (10 ** 5, "लाख"), (1000, "हज़ार"), (100, "सौ")):
        if n >= size:
            q, n = divmod(n, size)
            out.append(f"{num_words(q)} {name}")
    if n:
        out.append(ONES[n])
    return " ".join(out)


def say_number(s: str) -> str:
    """'4,843.57' -> 'चार हज़ार आठ सौ तैंतालीस पॉइंट पाँच सात'; '2.5' -> 'ढाई'."""
    s = s.replace(",", "")
    whole, _, frac = s.partition(".")
    special = {"1.5": "डेढ़", "2.5": "ढाई", "0.5": "आधा"}
    if s in special:
        return special[s]
    w = num_words(int(whole or 0))
    if frac:
        w += " पॉइंट " + " ".join(ONES[int(d)] for d in frac)
    return w


LETTERS = dict(zip("ABCDEFGHIJKLMNOPQRSTUVWXYZ",
                   "ए बी सी डी ई एफ़ जी एच आई जे के एल एम एन ओ पी क्यू आर एस टी यू वी डबल्यू एक्स वाई ज़ेड".split()))
# Acronyms said as a word, not letter by letter.
WORD_ACRONYMS = {"SEBI": "सेबी", "CIBIL": "सिबिल", "NABARD": "नाबार्ड", "FASTag": "फ़ास्टैग", "AI": "ए आई",
                 "F&O": "एफ़ एंड ओ", "P&L": "पी एंड एल", "S&P": "एस एंड पी", "AT1": "ए टी वन", "FY": "एफ़ वाई",
                 "US": "यू एस", "USA": "यू एस ए", "UK": "यू के", "UPI": "यू पी आई", "NIFTY": "निफ़्टी", "SENSEX": "सेंसेक्स"}

# English words as Indians say them, in Devanagari. Lower-case keys; plurals and simple forms are looked up after these.
LEXICON = {
 # money / markets
 "profit": "प्रॉफ़िट", "loss": "लॉस", "trade": "ट्रेड", "trades": "ट्रेड्स", "trading": "ट्रेडिंग", "trader": "ट्रेडर",
 "traders": "ट्रेडर्स", "market": "मार्केट", "share": "शेयर", "shares": "शेयर्स", "stock": "स्टॉक", "stocks": "स्टॉक्स",
 "option": "ऑप्शन", "options": "ऑप्शंस", "future": "फ़्यूचर", "futures": "फ़्यूचर्स", "expiry": "एक्सपायरी", "index": "इंडेक्स",
 "nifty": "निफ़्टी", "sensex": "सेंसेक्स", "bank": "बैंक", "firm": "फ़र्म", "firms": "फ़र्म्स", "order": "ऑर्डर", "bet": "बेट",
 "side": "साइड", "arbitrage": "आर्बिट्राज", "case": "केस", "move": "मूव", "price": "प्राइस", "limit": "लिमिट",
 "closing": "क्लोज़िंग", "close": "क्लोज़", "open": "ओपन", "auction": "ऑक्शन", "settlement": "सेटलमेंट", "average": "एवरेज",
 "contract": "कॉन्ट्रैक्ट", "random": "रैंडम", "turnover": "टर्नओवर", "cash": "कैश", "proprietary": "प्रोप्राइटरी",
 "prop": "प्रॉप", "capital": "कैपिटल", "machine": "मशीन", "speed": "स्पीड", "hold": "होल्ड", "intraday": "इंट्राडे",
 "equity": "इक्विटी", "segment": "सेगमेंट", "candle": "कैंडल", "wick": "विक", "chart": "चार्ट", "stop-loss": "स्टॉप लॉस",
 "ipo": "आई पी ओ", "listing": "लिस्टिंग", "lot": "लॉट", "retail": "रिटेल", "bond": "बॉन्ड", "bonds": "बॉन्ड्स",
 "dividend": "डिविडेंड", "crash": "क्रैश", "dump": "डंप", "pump": "पंप", "exit": "एग्ज़िट", "entry": "एंट्री",
 "portfolio": "पोर्टफ़ोलियो", "invest": "इन्वेस्ट", "investment": "इन्वेस्टमेंट", "investor": "इन्वेस्टर", "return": "रिटर्न",
 "returns": "रिटर्न्स", "fund": "फ़ंड", "funds": "फ़ंड्स", "mutual": "म्यूचुअल", "growth": "ग्रोथ", "inflation": "इन्फ़्लेशन",
 "risk": "रिस्क", "risky": "रिस्की", "safe": "सेफ़", "exchange": "एक्सचेंज", "broker": "ब्रोकर", "demat": "डीमैट",
 "manipulation": "मैनिपुलेशन", "scam": "स्कैम", "fraud": "फ़्रॉड", "operator": "ऑपरेटर", "operators": "ऑपरेटर्स",
 # personal finance
 "salary": "सैलरी", "tax": "टैक्स", "loan": "लोन", "loans": "लोन्स", "interest": "इंटरेस्ट", "credit": "क्रेडिट", "card": "कार्ड",
 "cards": "कार्ड्स", "debit": "डेबिट", "insurance": "इंश्योरेंस", "policy": "पॉलिसी", "premium": "प्रीमियम", "claim": "क्लेम",
 "deposit": "डिपॉज़िट", "account": "अकाउंट", "monthly": "मंथली", "emergency": "इमरजेंसी", "budget": "बजट", "bill": "बिल",
 "fees": "फ़ीस", "fee": "फ़ीस", "charges": "चार्जेस", "penalty": "पेनल्टी", "due": "ड्यू", "minimum": "मिनिमम",
 "maximum": "मैक्सिमम", "extra": "एक्स्ट्रा", "discount": "डिस्काउंट", "cost": "कॉस्ट", "rebate": "रिबेट",
 "deduction": "डिडक्शन", "regime": "रिजीम", "slab": "स्लैब", "cess": "सेस", "rent": "रेंट", "room": "रूम",
 "in-hand": "इन हैंड", "gratuity": "ग्रेच्युटी", "basic": "बेसिक", "bonus": "बोनस", "professional": "प्रोफ़ेशनल", "ctc": "सी टी सी", "income": "इनकम", "rate": "रेट",
 "term": "टर्म", "long": "लॉन्ग", "short": "शॉर्ट", "free": "फ़्री", "plan": "प्लान", "rule": "रूल", "rules": "रूल्स",
 "break-even": "ब्रेक ईवन", "double": "डबल", "half": "हाफ़",
 # everyday English in Hinglish
 "percent": "परसेंट", "point": "पॉइंट", "zero": "ज़ीरो", "plus": "प्लस", "data": "डेटा", "time": "टाइम", "day": "डे",
 "date": "डेट", "second": "सेकंड", "minute": "मिनट", "month": "मंथ", "year": "ईयर", "check": "चेक", "save": "सेव",
 "buy": "बाय", "sell": "सेल", "comment": "कमेंट", "follow": "फ़ॉलो", "share-karo": "शेयर करो", "app": "ऐप",
 "phone": "फ़ोन", "screenshot": "स्क्रीनशॉट", "group": "ग्रुप", "groups": "ग्रुप्स", "message": "मैसेज", "email": "ईमेल",
 "website": "वेबसाइट", "link": "लिंक", "tip": "टिप", "tips": "टिप्स", "fake": "फ़ेक", "normal": "नॉर्मल", "simple": "सिंपल",
 "smart": "स्मार्ट", "company": "कंपनी", "companies": "कंपनीज़", "office": "ऑफ़िस", "boss": "बॉस", "court": "कोर्ट",
 "warning": "वॉर्निंग", "study": "स्टडी", "report": "रिपोर्ट", "example": "एग्ज़ाम्पल", "problem": "प्रॉब्लम",
 "fix": "फ़िक्स", "game": "गेम", "button": "बटन", "offer": "ऑफ़र", "showroom": "शोरूम", "doctor": "डॉक्टर",
 "hospital": "हॉस्पिटल", "health": "हेल्थ", "birthday": "बर्थडे", "gift": "गिफ़्ट", "coffee": "कॉफ़ी", "lifestyle": "लाइफ़स्टाइल",
 "set": "सेट", "ban": "बैन", "hit": "हिट", "revenge": "रिवेंज", "accounts": "अकाउंट्स", "high": "हाई", "low": "लो", "green": "ग्रीन",
 "red": "रेड", "body": "बॉडी", "line": "लाइन", "list": "लिस्ट", "number": "नंबर", "numbers": "नंबर्स", "post": "पोस्ट",
 "join": "जॉइन", "paid": "पेड", "guaranteed": "गारंटीड", "guarantee": "गारंटी", "secret": "सीक्रेट", "secrets": "सीक्रेट्स",
 "american": "अमेरिकन", "indian": "इंडियन", "india": "इंडिया", "singapore": "सिंगापुर", "dollar": "डॉलर", "trillion": "ट्रिलियन",
 "january": "जनवरी", "february": "फ़रवरी", "march": "मार्च", "april": "अप्रैल", "may": "मई", "june": "जून", "july": "जुलाई",
 "august": "अगस्त", "september": "सितंबर", "october": "अक्टूबर", "november": "नवंबर", "december": "दिसंबर",
 "jane": "जेन", "street": "स्ट्रीट", "telegram": "टेलीग्राम", "supreme": "सुप्रीम", "write-off": "राइट ऑफ़", "yes": "यस",
 "top": "टॉप", "super": "सुपर", "new": "न्यू", "old": "ओल्ड", "total": "टोटल", "personal": "पर्सनल", "auto": "ऑटो",
 "timings": "टाइमिंग्स", "per": "पर", "no": "नो", "quality": "क्वालिटी", "delivery": "डिलीवरी", "front": "फ़्रंट",
 "running": "रनिंग", "manage": "मैनेज", "results": "रिज़ल्ट्स", "review": "रिव्यू", "product": "प्रोडक्ट", "twist": "ट्विस्ट",
}
BRAND = (re.compile(r"\bThe\s+(?:Seven|7)\s*(?:Percent|%)\s+Club\b", re.I), "द सेवन परसेंट क्लब")
ENGLISH_NUMS = dict(zip("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen "
                        "seventeen eighteen nineteen".split(), range(20)))
ENGLISH_NUMS.update(dict(zip("twenty thirty forty fifty sixty seventy eighty ninety".split(), range(20, 100, 10))))
ENGLISH_NUMS.update({"hundred": 100, "thousand": 1000})


def _english_number(m):
    """'twenty five' -> पच्चीस ; 'three point seven five' -> तीन पॉइंट सात पाँच ; 'one hundred' -> एक सौ"""
    words = m.group(0).lower().split()
    if "point" in words:
        i = words.index("point"); whole, frac = words[:i], words[i + 1:]
    else:
        whole, frac = words, []
    total = cur = 0
    for w in whole:
        v = ENGLISH_NUMS[w]
        if v == 100: cur = max(cur, 1) * 100
        elif v == 1000: total += max(cur, 1) * 1000; cur = 0
        else: cur += v
    out = num_words(total + cur)
    if frac:
        out += " पॉइंट " + " ".join(ONES[ENGLISH_NUMS[w]] for w in frac)
    return out

NUM = r"\d[\d,]*(?:\.\d+)?"
_unknown = set()


def _acronym(w):
    if w in WORD_ACRONYMS:
        return WORD_ACRONYMS[w]
    return " ".join(LETTERS[c] if c in LETTERS else (ONES[int(c)] if c.isdigit() else c) for c in w)


def _word(m):
    w = m.group(0)
    if w in WORD_ACRONYMS:
        return WORD_ACRONYMS[w]
    if re.fullmatch(r"[A-Z][A-Z0-9&]{1,5}", w) and not w.isdigit():
        return _acronym(w)            # CEO, NSE, EMI, IPO, PF, GST, SME ...
    lw = w.lower()
    if lw in LEXICON:
        return LEXICON[lw]
    if lw.endswith("s") and lw[:-1] in LEXICON:      # profits -> प्रॉफ़िट्स
        return LEXICON[lw[:-1]] + "्स"
    _unknown.add(w)
    return w


def normalize(text: str, english="deva") -> str:
    """english='deva': respell English words in Devanagari (best for Hindi-trained voices);
    english='keep': only fix numbers, symbols, acronyms and the brand (for voices that read Latin English well)."""
    t = unicodedata.normalize("NFC", text)
    t = BRAND[0].sub(BRAND[1], t)
    t = t.replace("…", "...")
    t = re.sub(r"\bFY\s?(\d\d)\b", lambda m: "एफ़ वाई " + num_words(int(m.group(1))), t)
    t = re.sub(r"\b(?:AT1|FY\d\d|F&O|P&L|S&P)(?![A-Za-z])", lambda m: _acronym(m.group(0)) if m.group(0) not in WORD_ACRONYMS else WORD_ACRONYMS[m.group(0)], t)
    # ₹ amounts: ₹36,000 करोड़ -> छत्तीस हज़ार करोड़ रुपये ; ₹500 -> पाँच सौ रुपये ; ₹1.5 lakh -> डेढ़ लाख रुपये
    t = re.sub(rf"₹\s*({NUM})\s*(करोड़|लाख|हज़ार|crore|lakh|cr|k)?",
               lambda m: f"{say_number(m.group(1))} {({'crore': 'करोड़', 'cr': 'करोड़', 'lakh': 'लाख', 'k': 'हज़ार'}.get((m.group(2) or '').lower(), m.group(2) or '')).strip()} रुपये".replace("  ", " "), t)
    t = re.sub(rf"({NUM})\s*%", lambda m: f"{say_number(m.group(1))} परसेंट", t)
    t = re.sub(r"\b(19|20)(\d\d)\b", lambda m: num_words(int(m.group(0))), t)     # years: 2025 -> दो हज़ार पच्चीस
    t = re.sub(NUM, lambda m: say_number(m.group(0)), t)
    t = re.sub(r"\b(lakh|crore)\b", lambda m: {"lakh": "लाख", "crore": "करोड़"}[m.group(1).lower()], t, flags=re.I)
    # English number words inside Hindi lines ("three point seven five percent") -> Hindi number words, one language
    nw = "(?:" + "|".join(ENGLISH_NUMS) + ")"
    t = re.sub(rf"\b{nw}(?:\s+{nw})*(?:\s+point(?:\s+{nw})+)?\b", _english_number, t, flags=re.I)
    if english == "deva":
        t = re.sub(r"[A-Za-z][A-Za-z0-9&]*(?:-[A-Za-z]+)?", _word, t)
    else:
        t = re.sub(r"\b[A-Z][A-Z0-9&]{1,5}\b", lambda m: _acronym(m.group(0)), t)
    return re.sub(r"\s+", " ", t).strip()


def unknown():
    return sorted(_unknown)


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--file":
        for ln in json.load(open(sys.argv[2], encoding="utf-8")):
            print("before:", ln); print("after: ", normalize(ln)); print()
    else:
        print(normalize(" ".join(sys.argv[1:])))
    if unknown():
        print("not in lexicon (left in Latin letters):", ", ".join(unknown()))
