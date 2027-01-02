# Rhyme 04, Garam garam moongfali (9:16 Short). No text on screen. One scene per sung line; i00 intro; c2* for the second chorus.
WIDE = False
STY = "3D animated preschool cartoon film still, cute human characters with big expressive faces, soft rounded shapes, warm sunny winter colours, clean vertical composition, no text, no letters. "
CHA = "Chacha, a jolly Indian peanut seller with a big black moustache, a red turban and a brown woollen jacket"
CART = "a wooden hand cart piled with roasted peanuts in their shells, a small clay pot of glowing coals on top with a wisp of smoke, a little brass bell hanging from it"
KIDS = "a happy group of little Indian children in colourful woolly caps and sweaters"
GIRL = "Gudiya, a cute little Indian girl about five with a short black bob, big brown eyes, a pink woolly cap and a lilac sweater"
MON = "a cheeky small cartoon brown monkey with a cream face and big round eyes"
LANE = "a sunny Indian street lane on a winter afternoon, colourful houses, a banyan tree, pigeons on the wires"
P = {
 "i00_lane": STY + f"Wide vertical shot. {LANE}, soft winter sunshine, a wisp of smoke rising at the far end of the lane.",
 "l01_cart": STY + f"Full shot. {CHA} pushes {CART} down {LANE}, smiling and waving.",
 "l02_peanuts": STY + f"Close-up. Warm roasted peanuts in their shells piled high on {CART}, steam and a little smoke rising, glowing coals in the clay pot.",
 "l03_bell": STY + f"Close-up. {CHA}'s hand rings the little brass bell on {CART}, the bell swinging.",
 "l04_run": STY + f"Wide vertical shot. {KIDS} run out of the houses down {LANE} toward {CART}, cheering with their arms up.",
 "l05_chorus1": STY + f"Medium shot. {GIRL} and {KIDS} hold paper cones full of peanuts and sway together, singing, beside {CART}. {LANE}.",
 "l06_crack": STY + f"Close-up. {GIRL} cracks a peanut shell open with her little fingers and pops the nut in her mouth, eyes closed with delight.",
 "l07_shell": STY + f"Extreme close-up. An open peanut shell in a child's palm with two peanuts inside, soft sunlight.",
 "l08_monkey": STY + f"Full shot. {MON} sneaks along a low wall behind {GIRL}, reaching a paw toward her paper cone of peanuts. {LANE}.",
 "l09_ask": STY + f"Medium shot. {MON} sits on the wall holding out an open paw toward {GIRL} with big pleading eyes.",
 "l10_share": STY + f"Medium shot. {GIRL} smiles and pours half of her peanuts into the paws of {MON}, both happy. {LANE}.",
 "l11_dustbin": STY + f"Medium shot. {GIRL} drops peanut shells into a small green dustbin on the side of {LANE}, {KIDS} lining up behind her with their shells.",
 "l12_clean": STY + f"Wide vertical shot. A clean sunny {LANE}, the children sweep the last shells into a pile with a little broom, {CHA} giving a thumbs up.",
 "l13_sun": STY + f"Wide vertical shot. {GIRL}, {KIDS} and {MON} sit together on a charpai in warm golden winter sunshine munching peanuts, {CART} beside them.",
 "l14_end": STY + f"Medium shot. {CHA} waves goodbye and pushes {CART} away down {LANE} in the soft evening light, the children waving.",
 "c2_dance": STY + f"Full shot. {GIRL}, {KIDS} and {MON} dance in a circle around {CART}, peanut cones in their hands. {LANE}.",
 "c2_munch": STY + f"Close-up. {GIRL} and {MON} side by side munching peanuts with full cheeks, laughing, winter sun behind them.",
}
A = {
 "i00_lane": "the smoke drifts up, pigeons flutter on the wires, leaves sway.",
 "l01_cart": "the peanut seller pushes the cart along, smiling and waving.",
 "l02_peanuts": "smoke and steam rise gently from the roasted peanuts, the coals glow.",
 "l03_bell": "the brass bell swings back and forth as the hand rings it.",
 "l04_run": "the children run toward the cart cheering with their arms up.",
 "l05_chorus1": "the children sway together and sing, holding their paper cones.",
 "l06_crack": "the girl cracks the shell open, eats the peanut and smiles.",
 "l07_shell": "the shell opens slowly in the palm, the peanuts roll a little.",
 "l08_monkey": "the monkey tiptoes along the wall and reaches out a paw.",
 "l09_ask": "the monkey holds out his paw and blinks his big eyes.",
 "l10_share": "the girl pours peanuts into the monkey's paws, both smile.",
 "l11_dustbin": "the girl drops the shells into the dustbin, the children follow.",
 "l12_clean": "the children sweep the shells with the broom, the seller gives a thumbs up.",
 "l13_sun": "the children and the monkey munch peanuts and swing their legs in the sun.",
 "l14_end": "the seller pushes the cart away and waves, the children wave back.",
 "c2_dance": "the children and the monkey dance around the cart in a circle.",
 "c2_munch": "the girl and the monkey munch with full cheeks and laugh.",
}
# sung line order -> scene key (intro first)
ORDER = ["i00_lane", "l01_cart", "l02_peanuts", "l03_bell", "l04_run", "l05_chorus1", "l06_crack", "l07_shell", "l08_monkey", "l09_ask", "l10_share", "l11_dustbin", "l12_clean", "l13_sun", "l14_end", "c2_dance", "c2_munch"]
