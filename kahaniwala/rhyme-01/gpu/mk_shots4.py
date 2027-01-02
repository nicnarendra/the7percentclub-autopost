import json, sys
pick = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}
J = "a chubby curly-haired toddler boy in small orange overalls"
P = "a young bearded dad in a green and white checked shirt"
K = "in a bright colourful cartoon kitchen with a big glass jar of sugar cubes"
shots = [
 ("j_sneak", "sneak", f"{J} {K} tiptoes on his toes across the floor toward the counter, glancing back over his shoulder with a cheeky grin, then quickly climbs up onto the counter."),
 ("j_eat", "eat", f"{J} {K} sits on the counter, pops a sugar cube into his mouth, munches happily with puffed cheeks, giggles and grabs another cube from the jar, sugar crumbs sprinkle down."),
 ("p_door", "papa_door", f"{P} {K} leans in through the doorway, raises one eyebrow, smiles knowingly and calls out, waving one hand, his mouth moving as he sings."),
 ("j_turn", "turn", f"{J} {K} freezes, quickly hides his hand behind his back, turns his head and smiles a big innocent smile, blinking his eyes sweetly, his mouth moving as he sings yes."),
 ("p_point", "papa_point", f"{P} {K} raises one finger, points toward the sugar jar beside him, tilts his head and raises his eyebrows playfully, his mouth moving as he asks a question."),
 ("j_no", "turn2", f"{J} {K} shakes his head left and right quickly saying no, eyes wide, sugar crumbs fall off his cheek, he keeps one hand hidden behind his back."),
 ("p_lean", "lean", f"{P} {K} bends down closer, squints one eye suspiciously, wags one finger slowly, then smiles, his mouth moving as he sings."),
 ("j_no2", "cover", f"{J} {K} sits on the counter, covers his mouth with both hands, shakes his head no with big round eyes, cheeks puffed full of sugar, then peeks out with a tiny guilty smile."),
 ("two_mouth", "two", f"{P} {K} crouches face to face with {J} who sits on the counter. Papa gently says open your mouth, the toddler slowly opens his mouth wide, showing white sugar cubes inside, Papa's eyes go wide in surprise."),
 ("laugh", "laugh", f"{J} and {P} {K} both burst out laughing, heads tilted back, shoulders shaking, the toddler kicks his little legs, sugar crumbs fly up and sparkle."),
 ("hug", "hug", f"{P} {K} lifts {J} up high and spins him around once, then hugs him close, both laughing happily with eyes closed."),
]
S = {"W": 1024, "H": 576, "NF": 81, "whisper": False,
     "style": "3D animated preschool cartoon with human characters, smooth lively character animation, big expressive faces, bright saturated colours, static camera. ",
     "chains": [{"seeds": [1], "shots": [{"name": n, "img": f"out-img3/{pick.get(k, k + '_1')}.jpg", "prompt": pr}]} for n, k, pr in shots]}
json.dump(S, open("shots4.json", "w"), indent=1); print(len(shots), "shots")
