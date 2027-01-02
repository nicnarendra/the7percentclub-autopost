# Shots for verses 5-16 of the 5-minute Johny Johny video.
# usage: mk_shots6.py pick.json   (pick.json maps "vNN_shot" -> still stem in out-img5a/out-img5b; intro uses both seeds)
# writes shots6a..c (NF57: call, yes, ans, q1, q2, reveal; 4 verses each) and shots6d..e (NF81: laugh, intro x2; 6 verses each)
import json, sys
pick = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
J = "a chubby curly-haired toddler boy in small orange overalls"
JR = "a chubby curly-haired toddler boy in a yellow raincoat and red rain boots"
JB = "a chubby curly-haired toddler boy in orange swim shorts"
JT = "a chubby curly-haired toddler boy in a bubble bath"
JP = "a chubby curly-haired toddler boy in light blue star pyjamas"
P = "a young bearded dad in a green and white checked shirt"
SING = ", his mouth moving as he sings"
D = {  # verse: (toddler, place, answer is yes?, {shot: action})
 "v05": (J, "in a sunny playground", False, {
   "intro": "runs to a park bench, grabs a little paper bag of colourful candies, looks around and grins cheekily, hiding the bag behind his back",
   "call": "P puts his hands on his hips, raises one eyebrow, smiles knowingly and calls out" + SING,
   "yes": "J hides both hands behind his back, sways side to side and smiles a big innocent smile" + SING + " yes",
   "ans": "J shakes his head left and right quickly saying no, eyes wide, a candy stuck on his cheek",
   "q1": "J sits on the bench, secretly licks a colourful lollipop, then quickly hides it and looks around",
   "q2": "P crouches down, crosses his arms, squints playfully and tilts his head" + SING,
   "reveal": "J pulls his overalls pocket inside out and lots of colourful candies tumble out onto the grass, he covers his mouth and giggles",
   "laugh": "P and J laugh together on the bench, heads tilted back, the toddler kicks his little legs"}),
 "v06": (J, "in a bright dining room", True, {
   "intro": "P carries a little plate of carrot sticks and green peas to the table and sets it down, J in the high chair claps excitedly",
   "call": "P holds up a little spoon, smiles warmly and calls out" + SING,
   "yes": "J in the high chair nods happily and bounces in his seat" + SING + " yes",
   "ans": "J in the high chair nods eagerly with a big smile and waves his spoon",
   "q1": "J in the high chair picks up an orange carrot stick and crunches it happily, cheeks full",
   "q2": "J in the high chair scoops green peas with a little spoon and eats them, a pea rolls off his bib",
   "reveal": "J in the high chair proudly lifts his empty clean plate up with both hands and beams",
   "laugh": "P and J clap their hands together and laugh at the dining table"}),
 "v07": (J, "in a cosy living room", False, {
   "intro": "tiptoes across the living room toward the white wall holding a box of crayons, glancing back with a cheeky grin",
   "call": "P walks into the living room, stops, raises his eyebrows in playful surprise and calls out" + SING,
   "yes": "J stands in front of the wall hiding his hands behind his back, blinks and smiles innocently" + SING + " yes",
   "ans": "J shakes his head no quickly, eyes wide, a crayon mark on his nose",
   "q1": "J happily scribbles a big colourful sun on the white wall with crayons",
   "q2": "P folds his arms, tilts his head and gives a playful knowing smile" + SING,
   "reveal": "J opens both hands to show lots of colourful broken crayons, colourful marks on his cheeks, and giggles sheepishly",
   "laugh": "P hugs J on the blue sofa and they both laugh, a crayon sun drawing on the wall behind them"}),
 "v08": (J, "in a colourful playroom", True, {
   "intro": "stands in a very messy playroom full of scattered toys, puts his hands on his cheeks and looks around in surprise",
   "call": "P stands at the door holding a red toy box, smiles encouragingly and calls out" + SING,
   "yes": "J hugs his teddy bear tight and nods happily" + SING + " yes",
   "ans": "J nods eagerly with a big smile and hugs his teddy bear",
   "q1": "J picks up colourful toy blocks one by one and drops them into the red toy box",
   "q2": "P and J kneel on the rug and put toys away into the red toy box together, smiling at each other",
   "reveal": "J spreads his arms wide in the tidy playroom and spins around proudly",
   "laugh": "P gives J a big high five and they both laugh in the tidy playroom"}),
 "v09": (JT, "in a bright bathroom", True, {
   "intro": "plays with a yellow rubber duck in the bubbles, splashing gently and giggling",
   "call": "P kneels beside the bathtub holding a fluffy towel, smiles and calls out" + SING,
   "yes": "J in the bathtub nods happily, foam on top of his curly hair" + SING + " yes",
   "ans": "J in the bathtub nods eagerly and splashes the water with a big smile",
   "q1": "J splashes the bath water with both hands, bubbles flying everywhere, laughing",
   "q2": "P gently washes J's hair with white shampoo foam, the toddler squeezes his eyes shut and smiles",
   "reveal": "J blows a big shiny rainbow soap bubble that floats up, he gasps with delight",
   "laugh": "J puts a blob of bubble foam on P's nose and they both laugh"}),
 "v10": (J, "in a sunny kitchen", False, {
   "intro": "climbs onto a kitchen chair and reaches for a big chocolate cake on the table, grinning mischievously",
   "call": "P stands in the kitchen doorway, raises one eyebrow, smiles knowingly and calls out" + SING,
   "yes": "J sits at the table with his hands behind his back and smiles innocently, chocolate on his chin" + SING + " yes",
   "ans": "J shakes his head no quickly with puffed cheeks and big round eyes",
   "q1": "J takes a huge bite of chocolate cake with both hands and closes his eyes with joy",
   "q2": "P leans forward, squints playfully and wags one finger slowly" + SING,
   "reveal": "J grins proudly with his whole face covered in chocolate cake and giggles",
   "laugh": "P wipes J's chocolate face with a napkin and they both laugh"}),
 "v11": (JR, "in a rainy front yard", True, {
   "intro": "runs out of the front door into the light rain with his arms up, excited",
   "call": "P stands at the front door under a big blue umbrella, smiles and calls out" + SING,
   "yes": "J nods happily in the rain, raindrops on his hood" + SING + " yes",
   "ans": "J nods eagerly and stomps his little red boots",
   "q1": "J jumps with both feet into a big shiny puddle and laughs",
   "q2": "J lifts one foot to show his red rain boot, wobbles and giggles",
   "reveal": "J jumps into a puddle and makes a huge water splash all around him, delighted",
   "laugh": "P holds the blue umbrella over J and they both laugh in the rain"}),
 "v12": (JB, "on a sunny beach", True, {
   "intro": "runs across the golden sand toward the gentle waves swinging a little red bucket",
   "call": "P sits under the striped beach umbrella, waves and calls out" + SING,
   "yes": "J sits on the sand holding a red spade and nods happily" + SING + " yes",
   "ans": "J nods eagerly and waves his red spade in the air",
   "q1": "J digs in the golden sand with a little red spade, sand flying",
   "q2": "P and J pat wet sand into a sandcastle together, smiling",
   "reveal": "J stands beside a big sandcastle with a little flag and throws his arms up proudly",
   "laugh": "P and J laugh as a gentle wave washes over their feet"}),
 "v13": (J, "in a sunny playground", True, {
   "intro": "walks hand in hand with P into the playground, skipping happily",
   "call": "P stands beside the yellow swings, smiles, waves and calls out" + SING,
   "yes": "J sits on a yellow swing holding the chains and nods happily" + SING + " yes",
   "ans": "J on the swing nods eagerly and kicks his little legs",
   "q1": "P gently pushes J on the yellow swing and the toddler laughs",
   "q2": "J swings high on the yellow swing, legs kicking, with a big joyful smile",
   "reveal": "J slides down the red slide with his arms up, laughing with delight",
   "laugh": "P catches J at the bottom of the slide and lifts him up high, both laughing"}),
 "v14": (J, "in a sunny kitchen", True, {
   "intro": "P takes a tray of golden cookies out of the oven with oven mitts, warm steam rising, and smiles",
   "call": "P holds a big mixing bowl and a wooden spoon, smiles and calls out" + SING,
   "yes": "J on a little stool nods happily, flour on his nose" + SING + " yes",
   "ans": "J nods eagerly and claps his floury hands, a little puff of flour",
   "q1": "P and J crack an egg into a big mixing bowl together and smile",
   "q2": "J stirs cookie dough in the bowl with a wooden spoon, concentrating hard",
   "reveal": "J takes a bite of a warm golden cookie and smiles with his eyes closed, crumbs falling",
   "laugh": "P and J laugh at the counter in a little puff of white flour"}),
 "v15": (J, "in a sunny garden", True, {
   "intro": "runs across the grass toward colourful flowers, a butterfly flutters past",
   "call": "P holds a big green watering can, smiles and calls out" + SING,
   "yes": "J holds a small yellow watering can and nods happily" + SING + " yes",
   "ans": "J nods eagerly and lifts his little watering can",
   "q1": "J waters colourful flowers with a small yellow watering can, water sprinkling",
   "q2": "P and J water the flowers together and smile at each other",
   "reveal": "J holds up a big yellow sunflower and beams proudly",
   "laugh": "P and J laugh as sparkling water sprinkles over them in the sunny garden"}),
 "v16": (JP, "in a cosy bedroom at night", True, {
   "intro": "P carries J into the bedroom, the sleepy toddler rubs his eyes and yawns",
   "call": "P sits on the edge of the bed holding a storybook, smiles gently and calls out softly" + SING,
   "yes": "J sits in bed and nods sleepily, then yawns" + SING + " yes",
   "ans": "J nods sleepily with a soft smile",
   "q1": "J climbs into bed and pulls up the blue blanket, yawning",
   "q2": "J lies in bed and hugs a soft brown teddy bear tightly, smiling sleepily",
   "reveal": "P tucks the blue blanket around J, who closes his eyes and hugs his teddy",
   "laugh": "P gently kisses J's forehead as he sleeps, the lamp glows softly and the moon smiles in the window"}),
}
STILL = {"ans": "yes"}  # the answer shot animates the other seed of the yes still
def src(v, k):
    d = "out-img5a" if int(v[1:]) <= 10 else "out-img5b"
    base = STILL.get(k, k)
    stem = pick.get(f"{v}_{k}")
    if stem and "/" in stem: return stem + ".jpg"
    if not stem:
        stem = f"{v}_{base}_2" if k == "ans" else f"{v}_{base}_1"
    return f"{d}/{stem}.jpg"
def prompt(v, k):
    j, place, _, acts = D[v]
    a = acts[k]
    a = a.replace("P ", P + " ", 1) if a.startswith("P ") else (j + " " + a if not a.startswith("J ") else a)
    a = a.replace("J ", j + " ", 1).replace(" J ", " " + j + " ").replace("J's", "the toddler's").replace(" P ", " " + P + " ").replace("P's", "the dad's")
    return f"{a}, {place}."
vs = sorted(D)
import os
NOVERSE = {"v05", "v07", "v10"}   # only the "No Papa" verses get a separate head-shake answer shot
PEND = set(json.load(open("pend6.json"))) if os.path.exists("pend6.json") else set()
ALL = []
for v in vs:
    for k in ["call", "yes", "ans", "q1", "q2", "reveal"]:
        if k == "ans" and v not in NOVERSE: continue
        ALL.append((f"{v}_{k}", src(v, k), prompt(v, k), 57))
    ALL.append((f"{v}_laugh", src(v, "laugh"), prompt(v, "laugh"), 81))
    for s_ in (1, 2):
        p = pick.get(f"{v}_intro{s_}", f"{v}_intro_{s_}")
        ALL.append((f"{v}_intro{s_}", p + ".jpg" if "/" in p else f"{'out-img5a' if int(v[1:]) <= 10 else 'out-img5b'}/{p}.jpg", prompt(v, "intro"), 81))
def write(name, items):
    shots = [{"name": n, "img": i, "prompt": p, "nf": nf} for n, i, p, nf in items]
    json.dump({"W": 1024, "H": 576, "NF": 57, "whisper": False,
               "style": "3D animated preschool cartoon with human characters, smooth lively character animation, big expressive faces, bright saturated colours, static camera. ",
               "chains": [{"seeds": [1], "shots": shots}]}, open(name, "w"), indent=1)
    print(name, len(shots), "shots, cost", round(sum(3.5 if x[3] == 57 else 5.3 for x in items)), "min")
mode = sys.argv[2] if len(sys.argv) > 2 else "ready"
sel = [x for x in ALL if (x[0] in PEND) == (mode == "pending")]
missing = [x for x in sel if not os.path.exists(x[1])]
if missing: print("MISSING", [(x[0], x[1]) for x in missing])
names = sys.argv[3].split(",")
bins = [[] for _ in names]; cost = [0.0] * len(names)
for x in sorted(sel, key=lambda x: -x[3]):
    k = cost.index(min(cost)); bins[k].append(x); cost[k] += 3.5 if x[3] == 57 else 5.3
for n, b in zip(names, bins): write(f"shots{n}.json", sorted(b, key=lambda x: x[0]))
