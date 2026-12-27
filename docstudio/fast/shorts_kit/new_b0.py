# New opening beats (27 Dec 2026): shock in the first sentence (under 10 words, ~2.5 s), context after.
NEW = {
 "trainrobbery": dict(say="This red light was a fake. It stopped a mail train full of cash. It was just after three in the morning, in England.",
   v=[dict(t="t_signal", mode="approach"), dict(t="t_cab", mode="brake", at=1), dict(t="photo", img="T02", tag="SEARS CROSSING SIGNAL", at=2)],
   cap="This red light was a fake. It stopped a mail train full of cash. It was just after 3 in the morning, in England.", pause=0.5),
 "payet": dict(say="A helicopter landed on a prison roof. Minutes later, it flew off with a killer. It was Bastille Day, 2007, in France.",
   v=[dict(t="p_heli", mode="roof"), dict(t="p_heli", mode="away", at=1)], pause=0.4),
 "bakerstreet": dict(say="He heard a bank robbery live, on his radio. It was one night in London, in 1971.",
   v=[dict(t="b_radio", mode="listen")], pause=0.4),
 "dannemora": dict(say="Two killers stuffed their beds with clothes, and vanished. At the morning count, the beds looked like sleeping men.",
   v=[dict(t="d_cell"), dict(t="d_cell", at=1)], pause=0.4),
 "fortaleza": dict(say="They opened the vault and found a tunnel. This was Brazil's Central Bank in Fortaleza, on a Monday morning in 2005.",
   v=[dict(t="f_vault", mode="hole")], pause=0.5),
 "insider": dict(say="Eighteen point nine million dollars vanished. Nobody fired a shot. Nobody forced a lock, at this cash depot in Los Angeles.",
   v=[dict(t="i_vault"), dict(t="realmap", map="dn_la", zoom=1.3, at=[960, 520], pins={"la": "DUNBAR DEPOT · DOWNTOWN LA"}, dt="S1")],
   cap="$18.9 million vanished. Nobody fired a shot. Nobody forced a lock, at this cash depot in Los Angeles."),
 "woodengun": dict(say="He broke out of jail with a gun carved from wood. The papers called it the strongest jail in Indiana.",
   v=[dict(t="w_gun"), dict(t="photo", img="W01", tag="LAKE COUNTY JAIL · CROWN POINT", at=1)]),
}
