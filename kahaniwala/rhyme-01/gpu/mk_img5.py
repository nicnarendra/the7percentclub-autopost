# writes img5a.py (verses 5-10) and img5b.py (verses 11-16) from img4.py with new scenes and prompts
import re
src = open("img4.py").read()
head = src[:src.index('GAR = ')]
tail = src[src.index('SEEDS = '):]
SC = '''KIT = "a cosy colourful cartoon kitchen on a sunny morning, mint-green counters, sunny yellow cupboards, potted plants, a round window with blue sky"
GAR = "a bright sunny cartoon back garden with green grass, colourful flowers, a small white fence and a blue sky with fluffy clouds"
BED = "a cosy cartoon child's bedroom at night, soft warm lamp light, a small bed with a blue blanket, a big round window with a smiling moon and stars, toys on a shelf"
PARK = "a sunny cartoon playground park with green grass, a red slide, a yellow swing set, a wooden bench and big shady trees"
DIN = "a bright cartoon dining room with a small wooden table, a yellow high chair and a window with white curtains"
LIV = "a cosy cartoon living room with a soft blue sofa, a plain white wall, a round rug and a few toys on the floor"
PLAY = "a colourful cartoon playroom with toy blocks, a teddy bear, a red toy box and a rainbow rug"
TUB = "a bright cartoon bathroom with a white bathtub full of foamy bubbles, a yellow rubber duck and aqua tiles"
RAIN = "a cartoon front yard of a cosy house on a rainy day, light rain, big shiny puddles on the path, green bushes"
BEACH = "a sunny cartoon beach with golden sand, gentle blue waves, a red and white striped umbrella and seashells"
JP = JOHNY.replace("small orange overalls over a white t-shirt", "light blue pyjamas with little yellow stars")
JR = JOHNY.replace("small orange overalls over a white t-shirt", "a bright yellow raincoat and little red rain boots")
JB = JOHNY.replace("small orange overalls over a white t-shirt", "orange swim shorts and a white t-shirt")
JT = JOHNY.replace(", wearing small orange overalls over a white t-shirt", "") + ", sitting in a bubble bath with only his head, shoulders and arms above the foam"
'''
V = {
 "v05": ("PARK", "JOHNY", [
  ("intro", "Wide shot. {J} runs across the playground to a wooden bench where a small paper bag of colourful candies sits, grinning mischievously. {S}. Full body visible."),
  ("call", "Medium shot. {P} stands in the playground with hands on his hips, looking toward the camera with one eyebrow raised and a knowing smile. {S}."),
  ("yes", "Medium close-up. {J} stands by the red slide with both hands behind his back, smiling a big innocent smile, a little candy stuck on his cheek. {S}."),
  ("q1", "Medium shot. {J} sits on the wooden bench secretly unwrapping a colourful round lollipop, eyes wide and cheeky. {S}."),
  ("q2", "Medium close-up. {P} crouches down in the park with his arms crossed, squinting playfully and suspiciously at the camera. {S}."),
  ("reveal", "Medium shot. {J} pulls the front pocket of his overalls inside out and lots of colourful wrapped candies spill out onto the grass, he giggles sheepishly. {S}."),
  ("laugh", "Medium two shot. {P} sits on the wooden bench with {J} on his lap, both laughing happily, colourful candy wrappers on the bench. {S}.")]),
 "v06": ("DIN", "JOHNY", [
  ("intro", "Medium shot. {P} carries a small plate of orange carrot sticks and green peas to the table where {J} waits in a yellow high chair. {S}."),
  ("call", "Medium shot. {P} stands beside the dining table holding a little spoon, smiling warmly toward the camera. {S}."),
  ("yes", "Medium close-up. {J} sits in a yellow high chair at the table nodding happily with a big smile, a bib around his neck. {S}."),
  ("q1", "Medium close-up. {J} in a yellow high chair happily crunches an orange carrot stick, cheeks full. {S}."),
  ("q2", "Close-up. {J} in a yellow high chair scoops green peas with a little spoon, a few peas on his bib, concentrating. {S}."),
  ("reveal", "Medium close-up. {J} in a yellow high chair proudly holds up an empty clean plate with both hands, beaming. {S}."),
  ("laugh", "Medium two shot. {P} sits at the dining table next to {J} in the high chair, both clapping and laughing. {S}.")]),
 "v07": ("LIV", "JOHNY", [
  ("intro", "Wide shot. {J} tiptoes across the living room toward the plain white wall holding a box of colourful crayons, glancing back with a cheeky grin. {S}. Full body visible."),
  ("call", "Medium shot. {P} walks into the living room and stops, eyebrows raised in playful surprise, looking toward the camera. {S}."),
  ("yes", "Medium close-up. {J} stands in front of the white wall hiding both hands behind his back, smiling innocently, a crayon mark on his nose. {S}."),
  ("q1", "Medium shot. {J} happily draws a big colourful sun and a little house with crayons on the white wall of the living room. {S}."),
  ("q2", "Medium close-up. {P} in the living room folds his arms and tilts his head with a playful knowing smile. {S}."),
  ("reveal", "Medium close-up. {J} opens both hands toward the camera, full of colourful broken crayons, colourful marks on his cheeks, giggling. {S}."),
  ("laugh", "Medium two shot. {P} sits on the blue sofa hugging {J}, both laughing, a colourful crayon drawing of a sun on the white wall behind them. {S}.")]),
 "v08": ("PLAY", "JOHNY", [
  ("intro", "Wide shot. {J} stands in the middle of a very messy playroom, toy blocks and toys scattered everywhere on the rainbow rug, hands on his cheeks. {S}. Full body visible."),
  ("call", "Medium shot. {P} stands at the playroom door holding the red toy box, smiling encouragingly toward the camera. {S}."),
  ("yes", "Medium close-up. {J} hugs a brown teddy bear and nods happily. {S}."),
  ("q1", "Medium shot. {J} picks up colourful toy blocks and drops them into the red toy box, happy and busy. {S}."),
  ("q2", "Medium two shot. {P} kneels on the rainbow rug and puts toys away into the red toy box together with {J}. {S}."),
  ("reveal", "Medium shot. {J} stands in the tidy clean playroom with his arms spread wide, proud and beaming, toys neatly on the shelf. {S}. Full body visible."),
  ("laugh", "Medium two shot. {P} kneels and gives {J} a big high five in the tidy playroom, both laughing. {S}.")]),
 "v09": ("TUB", "JT", [
  ("intro", "Medium shot. {J} plays with a yellow rubber duck in the bathtub, splashing gently and giggling. {S}."),
  ("call", "Medium shot. {P} kneels beside the bathtub holding a fluffy white towel, smiling warmly toward the camera. {S}."),
  ("yes", "Medium close-up. {J} nods happily, a blob of bubble foam on top of his curly hair. {S}."),
  ("q1", "Medium shot. {J} splashes water with both hands, bubbles flying, laughing. {S}."),
  ("q2", "Medium two shot. {P} gently washes the hair of {J} with white shampoo foam, the toddler squeezes his eyes shut and smiles. {S}."),
  ("reveal", "Close-up. {J} blows a big shiny rainbow soap bubble from his hands, cheeks puffed, delighted. {S}."),
  ("laugh", "Medium two shot. {P} kneels by the bathtub and {J} puts bubble foam on his dad's nose, both laughing. {S}.")]),
 "v10": ("KIT", "JOHNY", [
  ("intro", "Wide shot. {J} climbs onto a kitchen chair reaching toward a big round chocolate cake on the kitchen table, grinning mischievously. {S}. Full body visible."),
  ("call", "Medium shot. {P} stands in the kitchen doorway with one eyebrow raised and a knowing smile. {S}."),
  ("yes", "Medium close-up. {J} sits at the kitchen table with his hands behind his back, smiling innocently, a little chocolate on his chin. {S}."),
  ("q1", "Medium close-up. {J} takes a huge bite of a slice of chocolate cake with both hands, eyes closed with joy. {S}."),
  ("q2", "Medium close-up. {P} in the kitchen leans forward squinting playfully and suspiciously at the camera. {S}."),
  ("reveal", "Close-up. {J} grins proudly, his whole face, cheeks and nose covered in chocolate cake. {S}."),
  ("laugh", "Medium two shot. {P} wipes the chocolate face of {J} with a napkin, both laughing at the kitchen table. {S}.")]),
 "v11": ("RAIN", "JR", [
  ("intro", "Wide shot. {J} runs out of the front door into the light rain with his arms up, excited. {S}. Full body visible."),
  ("call", "Medium shot. {P} stands at the front door holding a big blue umbrella, smiling toward the camera. {S}."),
  ("yes", "Medium close-up. {J} nods happily in the rain, raindrops on his raincoat hood. {S}."),
  ("q1", "Medium shot. {J} jumps with both feet into a big shiny puddle, laughing. {S}. Full body visible."),
  ("q2", "Medium shot. {J} lifts one foot to proudly show his little red rain boot, wobbling and giggling. {S}. Full body visible."),
  ("reveal", "Medium shot. {J} lands in a puddle making a huge water splash all around him, delighted. {S}. Full body visible."),
  ("laugh", "Medium two shot. {P} holds a big blue umbrella over {J} in the rain, both laughing, raindrops all around. {S}.")]),
 "v12": ("BEACH", "JB", [
  ("intro", "Wide shot. {J} runs across the golden sand toward the gentle blue waves holding a little red bucket. {S}. Full body visible."),
  ("call", "Medium shot. {P} sits under the striped beach umbrella waving and smiling toward the camera. {S}."),
  ("yes", "Medium close-up. {J} sits on the sand holding a little red spade, nodding happily. {S}."),
  ("q1", "Medium shot. {J} digs in the golden sand with a little red spade, sand flying. {S}."),
  ("q2", "Medium two shot. {P} and {J} pat sand into a sandcastle together on the beach. {S}."),
  ("reveal", "Medium shot. {J} stands proudly next to a big sandcastle with towers and a little flag, arms up. {S}."),
  ("laugh", "Medium two shot. {P} and {J} sit on the sand laughing as a gentle wave washes over their feet. {S}.")]),
 "v13": ("PARK", "JOHNY", [
  ("intro", "Wide shot. {P} and {J} walk hand in hand into the sunny playground, the toddler skipping happily. {S}. Full body visible."),
  ("call", "Medium shot. {P} stands beside the yellow swing set smiling and waving toward the camera. {S}."),
  ("yes", "Medium close-up. {J} sits on a yellow swing holding the chains, nodding happily. {S}."),
  ("q1", "Medium shot. {P} gently pushes {J} on the yellow swing, the toddler laughing. {S}."),
  ("q2", "Medium shot. {J} swings high on the yellow swing with his legs kicking, big joyful smile, blue sky behind. {S}."),
  ("reveal", "Medium shot. {J} slides down the red slide with his arms up, laughing with delight. {S}. Full body visible."),
  ("laugh", "Medium two shot. {P} catches {J} at the bottom of the red slide and lifts him up, both laughing. {S}.")]),
 "v14": ("KIT", "JOHNY", [
  ("intro", "Medium shot. {P} takes a tray of golden round cookies out of the oven with oven mitts, warm steam rising. {S}."),
  ("call", "Medium shot. {P} stands at the kitchen counter holding a big mixing bowl and a wooden spoon, smiling toward the camera. {S}."),
  ("yes", "Medium close-up. {J} stands on a little stool at the counter nodding happily, a dot of white flour on his nose. {S}."),
  ("q1", "Medium two shot. {P} and {J} stand at the kitchen counter cracking an egg into a big mixing bowl together. {S}."),
  ("q2", "Medium close-up. {J} stirs cookie dough in a big mixing bowl with a wooden spoon, concentrating, flour on his cheeks. {S}."),
  ("reveal", "Close-up. {J} takes a bite of a warm golden cookie and smiles with his eyes closed, crumbs on his chin. {S}."),
  ("laugh", "Medium two shot. {P} and {J} laugh at the kitchen counter in a little puff of white flour. {S}.")]),
 "v15": ("GAR", "JOHNY", [
  ("intro", "Wide shot. {J} runs across the garden grass toward a bed of colourful flowers, a little butterfly flying nearby. {S}. Full body visible."),
  ("call", "Medium shot. {P} stands in the garden holding a big green watering can, smiling toward the camera. {S}."),
  ("yes", "Medium close-up. {J} holds a small yellow watering can and nods happily. {S}."),
  ("q1", "Medium shot. {J} waters bright colourful flowers with a small yellow watering can, water sprinkling. {S}."),
  ("q2", "Medium two shot. {P} and {J} water the flowers together with their watering cans, smiling at each other. {S}."),
  ("reveal", "Medium close-up. {J} holds up one big bright yellow sunflower toward the camera, beaming proudly. {S}."),
  ("laugh", "Medium two shot. {P} and {J} laugh as water sprinkles over them in the sunny garden. {S}.")]),
 "v16": ("BED", "JP", [
  ("intro", "Medium shot. {P} carries a sleepy {J} into the bedroom, the toddler rubbing his eyes. {S}."),
  ("call", "Medium shot. {P} sits on the edge of the small bed holding a picture storybook, smiling gently toward the camera. {S}."),
  ("yes", "Medium close-up. {J} sits in bed and nods sleepily with a big yawn. {S}."),
  ("q1", "Medium shot. {J} climbs into the small bed and pulls up the blue blanket, yawning. {S}."),
  ("q2", "Medium close-up. {J} lies in bed hugging a soft brown teddy bear tightly, smiling sleepily. {S}."),
  ("reveal", "Medium shot. {P} tucks the blue blanket around {J}, who closes his eyes, hugging his teddy bear. {S}."),
  ("laugh", "Medium shot. {P} gently kisses the forehead of a sleeping {J}, the lamp glowing softly and the moon smiling in the window. {S}.")]),
}
def build(keys, name):
    P = ["P = {"]
    for v in keys:
        scene, jvar, shots = V[v]
        for k, t in shots:
            t2 = t.replace("{J}", "{%s}" % jvar).replace("{P}", "{PAPA}").replace("{S}", "{%s}" % scene)
            # a dad-only sentence with no toddler keeps the toddler out of frame
            P.append(f' "{v}_{k}": STY + f"{t2}",')
    P.append("}")
    out = head.replace("# img4:", f"# {name}:") + SC + "\n".join(P) + "\n" + tail
    open(name + ".py", "w").write(out)
build(["v05", "v06", "v07", "v08", "v09", "v10"], "img5a")
build(["v11", "v12", "v13", "v14", "v15", "v16"], "img5b")
