// partidas automáticas da Guerra de Clubes
Object.assign(global, require("../src/mapa.js"), require("../src/craques.js"));
const E = require("../src/engine.js");
const stats = { games: 0, rounds: 0, reasons: {}, res: { a: 0, d: 0, x: 0 }, goals: 0, matches: 0, big: {} };
for (let g = 0; g < 150; g++) {
  const S = E.newGame("TEST", "p0", "Ana"); const n = 2 + (g % 7);
  for (let i = 1; i < n; i++) E.applyAction(S, { t: "join", name: "J" + i }, "p" + i, 0);
  S.players.forEach((p, i) => E.applyAction(S, { t: "club", v: (i * 5 + g) % 40 }, p.pid, 0));
  E.applyAction(S, { t: "set", k: "win", v: g % 2 ? "obj" : "dom" }, "p0", 0);
  E.applyAction(S, { t: "set", k: "rounds", v: g % 3 ? 16 : 0 }, "p0", 0);
  if (!E.applyAction(S, { t: "start" }, "p0", 0)) throw "nao comecou";
  let t = 1000, guard = 0;
  while (S.phase === "game" && guard++ < 50000) {
    const G = S.g;
    if (G.step === "turn") {
      const p = E.P(S, G.turn), can = E.attackable(S, p.pid);
      if (G.market.length && Math.random() < 0.3) { const x = G.market[0]; E.applyAction(S, { t: "buy", id: x.id }, p.pid, t); }
      if (can.length && Math.random() < 0.85) { if (!E.applyAction(S, { t: "atk", uf: can[Math.floor(Math.random() * can.length)] }, p.pid, t)) throw "atk falhou"; }
      else E.applyAction(S, { t: "pass" }, p.pid, t);
    } else if (G.step === "pick" && Math.random() < 0.7) {
      const L = E.P(S, G.pickS.from); E.applyAction(S, { t: "pick", id: L.sq[Math.floor(Math.random() * L.sq.length)].id }, G.pickS.by, t);
    } else { if (G.step === "match" && G.match) { stats.res[G.match.res]++; stats.goals += G.match.ga + G.match.gd; stats.matches++; } t = Math.max(t, G.dl) + 1; E.gameTick(S, t); }
    // invariantes
    const own = Object.values(S.g ? S.g.own : {}); if (S.g && Object.keys(S.g.own).length !== 27) throw "mapa";
    S.players.forEach(p => { if (!p.out && !Object.keys(S.g.own).includes(p.sede)) throw "sede"; if (!p.out && S.g.own[p.sede] !== p.pid) throw "sede de outro sem eliminar " + p.sede; if (!p.out && p.sq.length < 11) throw "elenco " + p.sq.length; });
    JSON.stringify(E.view(S, "p1"));
    t += 10;
  }
  if (S.phase !== "final") throw "nao terminou " + S.g.step + " rodada " + S.g.round;
  stats.games++; stats.rounds += S.g.round; stats.reasons[S.win.reason.split(":")[0].slice(0, 40)] = (stats.reasons[S.win.reason.split(":")[0].slice(0, 40)] || 0) + 1;
}
console.log("ok:", stats.games, "partidas · rodadas médias", (stats.rounds / stats.games).toFixed(1), "· gols por jogo", (stats.goals / stats.matches).toFixed(2));
console.log("resultados (ataque/defesa/empate):", stats.res);
console.log(stats.reasons);
