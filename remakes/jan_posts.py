# Draft post.json files for the 9-15 Jan 7% Club Shorts (2-8 Jan list is in git history). approved false + hold true: they go to the queue only after the owner's yes per video.
import json, os, re
B = 'remakes/build'; OUT = 'remakes/jan-posts'
MUS = lambda n: f'🎵 Music: "{n}" by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0'
DISC = '📌 Sirf educational content. SEBI-registered nahi. Investment advice nahi.'
V = [
 ('2027-01-09', 'fomo-green-candle', 'Hitman', 'Badi Hari Candle Par Entry Li Aur Market Palat Gaya? FOMO Trap Se Kaise Bachein #Trading #Shorts',
  'Badi hari candle dekhkar khareeda, aur agle hi minute market palat gaya? Ye jaal hai: FOMO trap.',
  ['Badi candle tab banti hai jab sab ek saath khareedte hain; sabse aakhri khareedaar sabse oonche bhaav par phansta hai', 'Usi waqt pehle waale munaafa book karte hain, aur bhaav wapas aata hai', 'Candle ke peechhe mat bhaago: uska aadha hissa naapo', 'Bhaav aadhe tak lautkar tike to entry, stop loss badi candle ke neeche; aadhe se neeche gire to chaal thak chuki'],
  'Concept: chasing a big momentum candle vs waiting for a pullback to its midpoint (50% retracement). Charts are illustrations.', 'Aap badi candle par entry lete ho, ya intezaar? Comment karo 👇',
  ['fomo trading', 'big green candle trap', 'candle ke peeche mat bhago', '50 percent retracement', 'intraday trading mistakes', 'the 7% club'], '#FOMO #PriceAction #Candlestick #Trading #the7percentclub'),
 ('2027-01-10', 'leeson-barings', 'The Descent', 'Ek Trader Ne 233 Saal Purana Bank Kaise Duba Diya? Nick Leeson Aur Barings 1995 #Trading #Shorts',
  'Ek aadmi ki zid ne 233 saal puraana bank duba diya. Saal 1995, Singapore, trader Nick Leeson, umar 28.',
  ['Nuksaan ek chhipe khaate mein jaate the: number 88888', 'Daanv: Japan ka Nikkei nahi girega. 17 January 1995 ko Kobe mein bhookamp aaya, Nikkei toot gaya', 'Nuksaan kaatne ki jagah ghaate waale saude par aur bada daanv; February tak nuksaan kareeb £827 million', '26 February 1995 ko Barings doob gaya; baad mein ING ne use sirf £1 mein khareeda. Sabak: pehla nuksaan sabse sasta'],
  'Sources: National Library Board Singapore, Infopedia "Nick Leeson and the collapse of Barings Bank"; MoneyWeek, "The collapse of Barings Bank" (26 Feb 1995, ING bought it for £1). Drawn recreation; maps (c) OpenStreetMap contributors.', 'Aap loss waala trade kab kaatte ho? Comment karo 👇',
  ['nick leeson', 'barings bank collapse', 'rogue trader', 'averaging down mistake', 'stop loss kyu zaroori hai', 'the 7% club'], '#NickLeeson #Barings #StopLoss #Trading #the7percentclub'),
 ('2027-01-11', 'fair-value-gap', 'Rising Tide', 'Fair Value Gap (FVG) Kya Hai? Chart Ki Khaali Jagah Jahan Bhaav Lautta Hai #SMC #Shorts',
  'Chart par kuch khaali jagahein hoti hain, aur bhaav aksar unhein bharne wapas aata hai. Naam hai, Fair Value Gap.',
  ['Teen candle: beech mein badi tez candle. Pehli candle ka high aur teesri ka low, inke beech ka khaali hissa hai FVG', 'Bhaav itni tezi se gaya ki doosri taraf ko mauka nahi mila, isliye baad mein aksar lautta hai', 'Uptrend mein gap khareedne ka zone: gap se uchhle to entry, stop loss gap ke neeche', 'Candle gap ke neeche band ho to gap fail; sirf trend ki disha waale gap'],
  'Concept: Fair Value Gap (three-candle imbalance) as used in Smart Money Concepts. Charts are illustrations.', 'Aap FVG istemaal karte ho? Comment karo 👇',
  ['fair value gap hindi', 'fvg kya hai', 'smart money concept hindi', 'imbalance trading', 'price action hindi', 'the 7% club'], '#FVG #SMC #PriceAction #Trading #the7percentclub'),
 ('2027-01-12', 'expectancy-40-win', 'Deliberate Thought', '10 Mein Se 6 Trade Haarkar Bhi Munaafa Kaise? Expectancy Samjho #RiskReward #Shorts',
  '10 mein se 6 trade haarkar bhi koi trader munaafe mein kaise hai? Jawaab: expectancy.',
  ['Van Tharp (Trade Your Way to Financial Freedom): jeet ka percent nahi, expectancy dekho', 'Risk ₹500 har trade = 1R. 6 haar = ₹3,000 gaye; 4 jeet x ₹1,000 (2R) = ₹4,000', '40% jeet, phir bhi ₹1,000 munaafa: ausatan 0.2R har trade', 'Ulta bhi hota hai: 70% jeet par chhoti jeet aur bade loss se khaata khaali. Pichhle 20 trade likho aur expectancy nikaalo'],
  'Idea: expectancy and R-multiples from Van K. Tharp, Trade Your Way to Financial Freedom. Numbers are an illustration.', 'Aapki win rate kitni hai? Comment karo 👇',
  ['expectancy trading', 'win rate vs risk reward', 'risk reward ratio hindi', 'van tharp', 'trading psychology hindi', 'the 7% club'], '#RiskReward #Expectancy #RiskManagement #Trading #the7percentclub'),
 ('2027-01-13', 'pyramiding', 'Pamgaea', 'Pyramiding Kya Hai? Jeette Trade Mein Kaise Jodein, Averaging Nahi #Trading #Shorts',
  'Ghaate waale share mein aur khareedte ho? Bade trader iska ulta karte hain: pyramiding.',
  ['Jesse Livermore ka niyam: pehla sauda munaafa dikhaaye, tabhi doosra', '100 share, phir naye higher low par 50, phir 25: neeche chauda, upar patla', 'Har baar poore saude ka stop loss naye higher low ke neeche', 'Badi galti: ulta pyramid, har baar zyada jodna; chhoti giraawat saara munaafa kha jaati hai'],
  'Idea: Jesse Livermore, as told in Reminiscences of a Stock Operator and How to Trade in Stocks. Charts are illustrations.', 'Aap averaging karte ho, ya pyramiding? Comment karo 👇',
  ['pyramiding trading hindi', 'averaging vs pyramiding', 'jesse livermore rules', 'position sizing hindi', 'trend following hindi', 'the 7% club'], '#Pyramiding #JesseLivermore #TrendFollowing #Trading #the7percentclub'),
 ('2027-01-14', 'footprint-chart', 'Hyperfun', 'Footprint Chart Kya Hai? Candle Ke Andar Kaun Phansa, Kaise Dekhein #OrderFlow #Shorts',
  'Ek hi hari candle. Par andar khareedaar jeet rahe the, ya phans rahe the? Footprint chart batata hai.',
  ['Footprint chart candle ko har bhaav ki patti mein todta hai: baayein kitna becha, daayein kitna khareeda', 'Dono ka fark = delta; plus matlab khareedaar haavi', 'Top par bhaari khareedaari, par bhaav upar nahi gaya: ek bada seller maal sokh raha tha (absorption)', 'Top par ghuse khareedaar phanse; jab ghabraakar bechte hain to bhaav tezi se girta hai'],
  'Concept: footprint (order-flow) charts, delta and absorption. Numbers are illustrations, not real market data.', 'Aapne kabhi footprint chart dekha hai? Comment karo 👇',
  ['footprint chart hindi', 'order flow trading', 'delta trading', 'absorption trading', 'trapped buyers', 'the 7% club'], '#Footprint #OrderFlow #Scalping #Trading #the7percentclub'),
 ('2027-01-15', 'scalper-lunch-hour', 'Local Forecast - Elevator', 'Scalping Karte Ho? Dopahar 12 Se 2 Baje Ye Galti Mat Karna #Scalping #Shorts',
  'Scalper ho? To dopahar 12 se 2 baje ke beech ye galti mat karna.',
  ['Subah tez: khabrein, gap, bhaari volume. Aakhri ghante mein bade khilaadi phir active', 'Beech ka waqt aksar sust: volume kam, bhaav chhoti range mein, nakli breakout', 'Baar baar andar bahar: har trade par brokerage aur tax, chhote loss judte jaate hain', 'Niyam: sust ghanton mein size aadha ya trade band; diary dekho, kis ghante mein sabse zyada haarte ho'],
  'Concept: the usual intraday volume pattern (busy open and close, quieter midday) and trading costs. Charts are illustrations.', 'Aap dopahar mein trade karte ho? Comment karo 👇',
  ['scalping tips hindi', 'intraday trading time', 'best time for intraday', 'overtrading', 'scalping mistakes', 'the 7% club'], '#Scalping #Intraday #Overtrading #Trading #the7percentclub'),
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
            'voice': f"maya2-native Abhay (Kaggle, best of 6 takes per chunk: {pk.get('take', '?')}; speaker similarity {pk.get('speaker_sim_min', '?')})",
            'question': q,
            'checks': {'original_script': True, 'own_animation_every_line': True, 'facts_sourced_in_description': True, 'no_tips_or_calls': True, 'disclaimer': True,
                       'no_reused_clips': True, 'synthetic_realistic_people': False,
                       'trend_led': 'Topic and hook modelled on Hindi trading Shorts going viral in Dec 2026 (searched 2 Jan 2027), own script and drawings',
                       'sound_check': sc, 'length': f"{pk.get('dur', '?')} s voice"},
            'approved': False, 'hold': True, 'approved_note': '', 'source_build': f'branch claude/project-thread-tznzbv remakes/build/{slug}'}
    d = f'{OUT}/{date}-1900-{slug}'; os.makedirs(d, exist_ok=True); json.dump(post, open(f'{d}/post.json', 'w'), indent=2, ensure_ascii=False)
    assert len(title) <= 100, title
print('drafts written')
