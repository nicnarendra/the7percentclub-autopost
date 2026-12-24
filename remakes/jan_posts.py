# Draft post.json files for the 2-8 Jan 7% Club Shorts. approved false + hold true: they go to the queue only after the owner's yes per video.
import json, os, re
B = 'remakes/build'; OUT = 'remakes/jan-posts'
MUS = lambda n: f'🎵 Music: "{n}" by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0'
DISC = '📌 Sirf educational content. SEBI-registered nahi. Investment advice nahi.'
V = [
 ('2027-01-02', 'buyer-seller', 'Sneaky Snitch', 'Har Khareed Ke Saamne Bikri, Phir Bhaav Upar Kyun Jaata Hai? #OrderBook #Shorts',
  'Har khareed ke saamne ek bikri hoti hai. To phir bhaav upar jaata kyun hai? Jawaab hai, jaldi.',
  ['Order book: Bid mein khareedne waale, Ask mein bechne waale', 'Jab tak dono intezaar karein, bhaav atka rehta hai', 'Jaldbaaz khareedaar market order se sabse sasta ask kha jaata hai, phir agla; har khaali seedhi par bhaav ek kadam upar', 'Breakout par dekho: ask kitni tezi se khatam ho rahe hain; naye seller ask bharte rahein to chaal ruk jaati hai'],
  'Concept: order book, bid/ask, market vs limit orders. Charts and prices are illustrations.', 'Aap market order lagaate ho, ya limit? Comment karo 👇',
  ['order book kya hai', 'bid ask hindi', 'price kaise badhta hai', 'market order vs limit order', 'trading basics hindi', 'the 7% club'], '#OrderBook #StockMarket #Trading #PriceAction #the7percentclub'),
 ('2027-01-03', 'fat-finger-2012', 'Prelude and Action', 'Ek Zero Ki Galti, Nifty 2 Minute Mein 900 Point Gira: 2012 Fat Finger Trade #Nifty #Shorts',
  '5 October 2012, subah 9:49. Nifty 2 minute mein 900 point gir gaya. Wajah? Ek zero zyada.',
  ['Ek broker ke dealer ko client ke liye ₹65 crore ke share bechne the; order gaya ₹650 crore ka', 'Market order tha: jo bhaav mile, usi par becho; order book ke khareedaar khatam', 'Nifty 5,773 se 4,888 tak; circuit laga, trading kareeb 15 minute ruki; shaam ko Nifty 5,747 par band', 'Sabak: bade order aur stop loss mein limit lagaao'],
  'Sources: NSE press release, 5 Oct 2012 (erroneous orders by Emkay Global, value over ₹650 crore, circuit 9:50, trading resumed 10:05); Business Standard, 6 Oct 2012 (intended ₹65 crore basket, Nifty low 4,888, close 5,747). Drawn recreation.',
  'Aap stop loss, market par lagaate ho, ya limit par? Comment karo 👇',
  ['nifty crash 2012', 'fat finger trade', 'emkay fat finger', 'market order vs limit order', 'stop loss limit order', 'the 7% club'], '#Nifty #StockMarket #StopLoss #Trading #the7percentclub'),
 ('2027-01-04', 'choch-bos', 'Hidden Agenda', 'BOS Aur CHoCH Kya Hai? Trend Badalne Ka Pehla Signal #SMC #Shorts',
  'Trend kab badal raha hai, ye chart do shabdon mein bata deta hai: BOS aur CHoCH.',
  ['Uptrend: naya high (HH) aur har low pichhle low se upar (HL)', 'BOS, break of structure: pichhla high toota, trend zinda', 'CHoCH, change of character: naya high nahi bana aur aakhri higher low toot gaya', 'CHoCH par turant bechna nahi; naye buy band. Pakki palti tab jab neeche bhi BOS bane'],
  'Concept: market structure (HH/HL, BOS, CHoCH) as used in Smart Money Concepts. Charts are illustrations.', 'Aap chart par structure mark karte ho? Comment karo 👇',
  ['bos choch hindi', 'smart money concept hindi', 'market structure trading', 'change of character', 'break of structure', 'the 7% club'], '#SMC #MarketStructure #PriceAction #Trading #the7percentclub'),
 ('2027-01-05', 'inside-bar', 'Covert Affair', 'Inside Bar Kya Hai? Badi Chaal Se Pehle Wali Candle #PriceAction #Shorts',
  'Badi chaal se pehle chart aksar ek chhoti si candle dikhaata hai. Naam hai, inside bar.',
  ['Mother bar: badi candle. Inside bar: agli candle ka high aur low dono uske andar', 'Range sikudti hai, phir khulti hai, jaise dabi hui spring', 'Mother bar ka high toote to upar ki chaal, low toote to neeche ki; stop loss doosri taraf', 'Trend ki disha mein sabse achha; jhoothe break se bachne ke liye candle close ka intezaar'],
  'Concept: inside bar (mother bar) breakout. Charts are illustrations.', 'Aapne inside bar par trade kiya hai? Comment karo 👇',
  ['inside bar strategy hindi', 'inside candle kya hai', 'mother candle', 'price action hindi', 'breakout trading', 'the 7% club'], '#InsideBar #PriceAction #Candlestick #Trading #the7percentclub'),
 ('2027-01-06', 'rsi-divergence', 'Movement Proposition', 'RSI Divergence Kaise Pehchaanein? Sabse Badi Galti Mat Karna #RSI #Shorts',
  'Bhaav naya high bana raha hai, par andar se trend thak chuka hai. Ise kehte hain divergence.',
  ['Bearish divergence: bhaav ooncha high, RSI neecha high; khareedaar thak rahe hain', 'Bullish divergence: bhaav neecha low, RSI ooncha low; bechne waale thak rahe hain', 'Sabse badi galti: divergence dekhte hi ulta trade; mazboot trend mein ye baar baar banta hai', 'Structure tootne ka intezaar karo: pichhla low toote, tabhi'],
  'Concept: RSI (Wilder) divergence. Charts are illustrations.', 'Aap RSI divergence dekhte ho? Comment karo 👇',
  ['rsi divergence hindi', 'rsi divergence kaise dekhe', 'bearish divergence', 'bullish divergence', 'rsi indicator hindi', 'the 7% club'], '#RSI #Divergence #TechnicalAnalysis #Trading #the7percentclub'),
 ('2027-01-07', 'atr-stop-loss', 'Crypto', 'Stop Loss Baar Baar Hit Hota Hai? ATR Se Sahi Stop Loss Kaise Lagaayein #StopLoss #Shorts',
  'Aapka stop loss baar baar hit hota hai? Shaayad wo bahut paas hai. Ise naapne ka tareeka hai, ATR.',
  ['ATR, average true range: ek candle aam taur par kitna hilti hai', 'Example: ₹200 ka share, ATR ₹4, stop ₹2 par to roz ka shor hi bahar kar dega', 'Bahut se trader stop ATR ke 1.5 se 2 guna door rakhte hain: ₹6 se ₹8', 'Door stop = zyada risk per share, isliye quantity kam: risk ÷ stop ki doori = share'],
  'Concept: Average True Range (Wilder) for stop distance and position size. Numbers are illustrations.', 'Aap stop loss kaise tay karte ho? Comment karo 👇',
  ['atr stop loss hindi', 'stop loss kaise lagaye', 'atr indicator hindi', 'position sizing hindi', 'risk management trading', 'the 7% club'], '#StopLoss #ATR #RiskManagement #Trading #the7percentclub'),
 ('2027-01-08', 'trailing-stop', 'Inspired', 'Trailing Stop Loss Kaise Lagaayein? Munaafe Ko Bhaagne Do #TrailingStop #Shorts',
  'Aap 10% munaafa lekar nikle, aur share 40% chala gaya? Iska ilaaj hai, trailing stop.',
  ['Munaafe mein darr se jaldi nikalna, loss mein ummeed par baithna: ulta kaam', 'Shuru mein stop pichhle swing low ke neeche', 'Har naye higher low ke saath stop upar khiskao; sirf upar, kabhi neeche nahi', 'Aakhri higher low toote to stop hit: top nahi milega, par beech ki badi chaal aapki'],
  'Concept: trailing stop under swing lows. Charts are illustrations.', 'Aap munaafa kaise book karte ho? Comment karo 👇',
  ['trailing stop loss hindi', 'trailing stop kaise lagaye', 'profit booking kaise kare', 'swing trading hindi', 'risk management trading', 'the 7% club'], '#TrailingStop #StopLoss #SwingTrading #Trading #the7percentclub'),
]
for date, slug, bed, title, hook, bullets, concept, q, tags, hs in V:
    pk = json.load(open(f'{B}/{slug}/pick.json')) if os.path.exists(f'{B}/{slug}/pick.json') else {}
    sc = open(f'{B}/{slug}/sound_check.txt').read().strip().splitlines()[-1] if os.path.exists(f'{B}/{slug}/sound_check.txt') else 'pending'
    body = hook + '\n\n' + '\n'.join('• ' + b for b in bullets)
    desc = f'{body}\n\n{concept}\n\n{q}\n\n{DISC}\n\n{MUS(bed)}\n\n{hs}'
    cap = f'{body}\n\n{q}\n\nFollow karo The 7% Club: trading ke asli sabak, roz shaam 7 baje.\n\n{concept}\n\n{DISC}\n\n{MUS(bed)}\n\n{hs}'
    post = {'slot': 'short', 'format': 'short', 'publish_at': f'{date}T19:00:00+05:30', 'platforms': ['youtube', 'facebook', 'instagram'],
            'youtube': {'title': title, 'description': desc, 'tags': tags, 'categoryId': '27', 'privacy': 'public', 'playlist': 'trading-lessons'},
            'caption': cap, 'language': 'hi',
            'voice': f"maya2-native Abhay (Kaggle, best of 4 whole-script takes: {pk.get('take', '?')}; speaker similarity {pk.get('speaker_sim_min', '?')})",
            'question': q,
            'checks': {'original_script': True, 'own_animation_every_line': True, 'facts_sourced_in_description': True, 'no_tips_or_calls': True, 'disclaimer': True,
                       'no_reused_clips': True, 'synthetic_realistic_people': False,
                       'trend_led': 'Topic and hook modelled on Hindi trading Shorts going viral in Nov-Dec 2026 (searched 24 Dec), own script and drawings',
                       'sound_check': sc, 'length': f"{pk.get('dur', '?')} s voice"},
            'approved': False, 'hold': True, 'approved_note': '', 'source_build': f'branch claude/project-thread-k81sto remakes/build/{slug}'}
    d = f'{OUT}/{date}-1900-{slug}'; os.makedirs(d, exist_ok=True); json.dump(post, open(f'{d}/post.json', 'w'), indent=2, ensure_ascii=False)
    assert len(title) <= 100, title
print('drafts written')
