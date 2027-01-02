# Shots for verses 2-4 of the full Johny Johny video. usage: mk_shots5.py '{"key":"file_stem",...}'  -> shots5a.json, shots5b.json
import json, sys
pick = {'g_sneak': 'g_sneak_1', 'g_eat': 'g_eat_1', 'g_papa': 'g_lean_2', 'g_turn': 'g_turn_1', 'g_point': 'g_point_2', 'g_no': 'g_turn_2', 'g_lean': 'g_lean_1', 'g_no2': 'g_eat_2', 'g_hands': 'g_hands_2', 'g_laugh': 'g_laugh_1', 'b_sneak': 'b_sneak_2', 'b_papa': 'b_papa_2', 'b_turn': 'b_turn_1', 'b_point': 'b_lean_2', 'b_no': 'b_turn_2', 'b_lean': 'b_cover_2', 'b_no2': 'b_cover_1', 'b_pillow': 'b_pillow_1', 'b_laugh': 'b_laugh_1', 't_brush': 't_brush_1', 't_papa': 't_papa_2', 't_yes': 't_yes_1', 't_both': 't_both_1', 't_papa2': 't_papa_2', 't_yes2': 't_yes_2', 't_smile': 't_smile_2', 't_hug': 't_hug_1', 't_wave': 't_wave_2'}
J = "a chubby curly-haired toddler boy in small orange overalls"
JP = "a chubby curly-haired toddler boy in light blue star pyjamas"
P = "a young bearded dad in a green and white checked shirt"
G = "in a sunny back garden with a picnic blanket"; B = "in a cosy bedroom at night"; T = "in a bright bathroom in the morning"
shots = [
 ("g_sneak", "g_sneak", f"{J} {G} tiptoes across the grass, opens the little cooler box, pulls out a big pink ice cream cone and grins cheekily."),
 ("g_eat", "g_eat", f"{J} {G} licks a big pink ice cream cone happily, ice cream smears on his nose, he giggles and licks again."),
 ("g_papa", "g_papa", f"{P} lying on the grass {G} lifts his head, raises one eyebrow, smiles knowingly and calls out, his mouth moving as he sings."),
 ("g_turn", "g_turn", f"{J} {G} freezes, clutches the ice cream cone close to his chest, smiles a big innocent smile and blinks sweetly, his mouth moving as he sings yes."),
 ("g_point", "g_point", f"{P} {G} points his finger playfully, tilts his head and raises his eyebrows, his mouth moving as he asks a question."),
 ("g_no", "g_turn2", f"{J} {G} shakes his head left and right quickly saying no, eyes wide, pink ice cream on his nose, holding the ice cream cone."),
 ("g_lean", "g_lean", f"{P} {G} bends down closer, squints one eye suspiciously, wags one finger slowly, then smiles, his mouth moving as he sings."),
 ("g_no2", "g_eat2", f"{J} {G} licks the ice cream, then shakes his head no with puffed cheeks and big round eyes, then gives a tiny guilty smile."),
 ("g_hands", "g_hands", f"{J} {G} waves both sticky little hands in the air, pink ice cream smeared on his face, then bursts into giggles."),
 ("g_laugh", "g_laugh", f"{P} and {J} {G} both burst out laughing, heads tilted back, the toddler kicks his little legs, flower petals float in the breeze."),
 ("b_sneak", "b_sneak", f"{JP} {B} sits up in bed and nibbles a chocolate chip cookie, crumbs fall on the blanket, he looks around cheekily."),
 ("b_papa", "b_papa", f"{P} {B} opens the bedroom door, light spills in, he raises one eyebrow and smiles, his mouth moving as he sings."),
 ("b_turn", "b_turn", f"{JP} {B} lies in bed pretending to sleep, then opens one eye and smiles innocently, his mouth moving as he sings yes."),
 ("b_point", "b_point", f"{P} {B} leans on the bed, lifts one hand and points at the cookie crumbs, tilts his head and raises his eyebrows, his mouth moving as he asks a question."),
 ("b_no", "b_turn2", f"{JP} {B} pulls the blanket up to his nose and shakes his head no quickly, eyes wide, crumbs on his cheek."),
 ("b_lean", "b_lean", f"{JP} {B} covers his mouth with both hands, eyes darting left and right nervously, cookie crumbs on the blanket."),
 ("b_no2", "b_cover", f"{JP} {B} covers his mouth with both hands and shakes his head no, cheeks puffed, then peeks out with a tiny guilty smile."),
 ("b_pillow", "b_pillow", f"{JP} {B} proudly holds up a big pile of hidden chocolate chip cookies from under his pillow and giggles sheepishly."),
 ("b_laugh", "b_laugh", f"{P} and {JP} {B} hug and laugh together on the bed, shoulders shaking, the moon twinkles in the window."),
 ("t_brush", "t_brush", f"{J} {T} stands on a step stool brushing his teeth up and down with a little blue toothbrush, white foam bubbles, happy and bouncy."),
 ("t_papa", "t_papa", f"{P} {T} leans in through the doorway, smiles proudly and calls out, his mouth moving as he sings."),
 ("t_yes", "t_yes", f"{J} {T} nods happily with toothpaste foam on his mouth and gives a big thumbs up, his mouth moving as he sings yes."),
 ("t_both", "t_both", f"{P} and {J} {T} brush their teeth side by side at the sink, bobbing their heads to the music and smiling at each other in the mirror."),
 ("t_papa2", "t_papa2", f"{P} {T} nods slowly with a warm proud smile and raises his eyebrows, his mouth moving as he asks a question."),
 ("t_yes2", "t_brush2", f"{J} {T} nods yes again and again with a foamy smile, then rinses his mouth and grins."),
 ("t_smile", "t_smile", f"{J} {T} shows a huge proud smile with sparkling clean teeth, his eyes squeeze happily and a little sparkle twinkles on his teeth."),
 ("t_hug", "t_hug", f"{P} {T} lifts {J} up high and spins him around once, then hugs him close, both laughing happily."),
 ("t_wave", "t_wave", f"{P} holds {J} on his hip {T} and both wave happily at the camera with big smiles, bouncing to the music."),
]
for part, sl in (("a", shots[:14]), ("b", shots[14:])):
    S = {"W": 1024, "H": 576, "NF": 81, "whisper": False,
         "style": "3D animated preschool cartoon with human characters, smooth lively character animation, big expressive faces, bright saturated colours, static camera. ",
         "chains": [{"seeds": [1], "shots": [{"name": n, "img": f"out-img4/{pick[n]}.jpg", "prompt": pr}]} for n, k, pr in sl]}
    json.dump(S, open(f"shots5{part}.json", "w"), indent=1)
print(len(shots), "shots")
