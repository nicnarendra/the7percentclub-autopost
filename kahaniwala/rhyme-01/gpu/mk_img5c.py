# writes img5c.py: redraws of dad-alone shots (FLUX kept adding a second person) and broken two-shots, 4 seeds each
src = open("img5a.py").read()
head = src[:src.index('P = {')]; tail = src[src.index('SEEDS = '):].replace("{k: [1, 2] for k in P}", "{k: ([1, 2, 3, 4] if k in TWOK else [1, 2, 3]) for k in P}")
D1 = ("DAD = \"a young dad, a tall friendly man with short neat black hair, a short trimmed black beard and kind brown eyes, "
      "light brown skin, wearing a green and white checked shirt with rolled-up sleeves\"\n"
      "SON = \"his little son Johny, a cute chubby two-year-old toddler boy with big round brown eyes, rosy cheeks, light brown skin and a fluffy mop of dark curly hair\"\n")
ALONE = {  # key: (scene var, action)
 "v05_call": ("PARK", "standing with his hands on his hips, one eyebrow raised and a knowing smile, looking at the camera"),
 "v06_call": ("DIN", "standing beside the dining table holding up a little spoon, smiling warmly at the camera"),
 "v07_call": ("LIV", "standing in the living room with his eyebrows raised in playful surprise, looking at the camera"),
 "v08_call": ("PLAY", "standing at the playroom door holding a red toy box, smiling encouragingly at the camera"),
 "v09_call": ("TUB", "kneeling beside the bathtub holding a fluffy white towel, smiling warmly at the camera"),
 "v10_call": ("KIT", "standing in the kitchen doorway with one eyebrow raised and a knowing smile, looking at the camera"),
 "v11_call": ("RAIN", "standing at the front door under a big blue umbrella, smiling at the camera"),
 "v12_call": ("BEACH", "sitting under the striped beach umbrella, waving and smiling at the camera"),
 "v13_call": ("PARK", "standing beside the yellow swing set, smiling and waving at the camera"),
 "v14_call": ("KIT", "standing at the kitchen counter holding a big mixing bowl and a wooden spoon, smiling at the camera"),
 "v15_call": ("GAR", "standing in the garden holding a big green watering can, smiling at the camera"),
 "v16_call": ("BED", "sitting on the edge of a small child's bed holding a picture storybook, smiling gently at the camera"),
 "v05_q2": ("PARK", "crouching down with his arms crossed, squinting playfully and suspiciously at the camera"),
 "v07_q2": ("LIV", "with his arms folded and his head tilted, giving a playful knowing smile at the camera"),
 "v10_q2": ("KIT", "leaning forward with a playful suspicious squint, wagging one finger"),
 "v14_intro": ("KIT", "taking a tray of golden round cookies out of the oven with oven mitts, warm steam rising, smiling"),
}
TWO = {  # key: (scene var, son outfit, action)
 "v06_intro": ("DIN", "wearing small orange overalls over a white t-shirt, sitting in a yellow high chair", "the dad sets down a small plate of carrot sticks and green peas in front of his son, who claps excitedly"),
 "v08_q2": ("PLAY", "wearing small orange overalls over a white t-shirt", "both kneel on the rainbow rug and put toys into a red toy box together, smiling at each other"),
 "v10_laugh": ("KIT", "wearing small orange overalls over a white t-shirt, chocolate on his cheeks", "the dad wipes his son's face with a napkin at the kitchen table, both laughing"),
}
TWO.update({
 "v11_laugh": ("RAIN", "wearing a bright yellow raincoat and little red rain boots", "the dad holds a big blue umbrella over his son in the light rain, both laughing"),
 "v12_q2": ("BEACH", "wearing orange swim shorts and a white t-shirt", "both kneel on the sand and pat wet sand into a sandcastle together, smiling"),
 "v12_laugh": ("BEACH", "wearing orange swim shorts and a white t-shirt", "both sit on the sand laughing as a gentle wave washes over their feet"),
 "v14_laugh": ("KIT", "wearing small orange overalls over a white t-shirt, flour on his cheeks", "both stand at the kitchen counter laughing in a little puff of white flour"),
 "v15_q2": ("GAR", "wearing small orange overalls over a white t-shirt", "the dad with a big green watering can and the son with a small yellow watering can water colourful flowers together, smiling at each other"),
 "v15_laugh": ("GAR", "wearing small orange overalls over a white t-shirt", "both laugh as sparkling water sprinkles over them"),
 "v16_intro": ("BED", "wearing light blue pyjamas with little yellow stars", "the dad carries his sleepy son in his arms into the bedroom, the son rubs his eyes"),
})
SOLO = {
 "v16_yes": ("BED", "sitting up in his small bed, smiling a sleepy happy smile with his eyes half closed"),
 "v16_q1": ("BED", "climbing into his small bed and pulling up the blue blanket, smiling sleepily"),
}
P = ["P = {"]
for k, (sc, a) in ALONE.items():
    P.append(f' "{k}": STY + "A single man alone in the picture: " + DAD + ", {a}. " + {sc} + ". He is the only person in the scene, no children, no other people.",')
for k, (sc, o, a) in TWO.items():
    P.append(f' "{k}": STY + "Exactly two characters, a dad and his toddler son: " + DAD + ", and " + SON + ", {o}. In the picture {a}. " + {sc} + ". Only these two people.",')
for k, (sc, a) in SOLO.items():
    P.append(f' "{k}": STY + "A single toddler alone in the picture: Johny, a cute chubby two-year-old toddler boy with big round brown eyes, rosy cheeks, light brown skin and a fluffy mop of dark curly hair, wearing light blue pyjamas with little yellow stars, {a}. " + {sc} + ". He is the only person in the scene.",')
P.append("}")
P.append("TWOK = " + repr(sorted(TWO)))
out = head.replace("# img5a:", "# img5c: redraws;") + D1 + "\n".join(P) + "\n" + tail
open("img5c.py", "w").write(out)
print(len(ALONE) + len(TWO), "prompts")
