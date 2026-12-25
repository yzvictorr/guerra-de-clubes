// partidas automáticas da Guerra de Clubes
Object.assign(global, require("../src/mapa.js"), require("../src/craques.js"));
const E = require("../src/engine.js");
// sem argumento, roda as 150 partidas em 4 processos ao mesmo tempo; "node tests/test_game.js 0" roda só um quarto
const PART = process.argv[2];
if (PART == null) {
  const { spawn } = require("child_process"); let left = 4;
  for (let i = 0; i < 4; i++) { let out = ""; const c = spawn(process.execPath, [__filename, String(i)]); c.stdout.on("data", d => out += d); c.stderr.on("data", d => out += d); c.on("close", code => { console.log(`--- parte ${i + 1} de 4 ${code ? "FALHOU" : "ok"}\n${out}`); if (code) process.exitCode = 1; if (!--left && !process.exitCode) console.log("tudo certo"); }); }
  return;
}
const stats = { games: 0, rounds: 0, reasons: {}, res: { a: 0, d: 0, x: 0 }, goals: 0, matches: 0, big: {} };
for (let g = +PART; g < 150; g += 4) {
  const S = E.newGame("TEST", "p0", "Ana"); const n = 2 + (g % 7);
  for (let i = 1; i < n; i++) E.applyAction(S, { t: "join", name: "J" + i }, "p" + i, 0);
  S.players.forEach((p, i) => E.applyAction(S, { t: "club", v: (i * 5 + g) % 40 }, p.pid, 0));
  E.applyAction(S, { t: "set", k: "win", v: (g >> 2) % 2 ? "obj" : "dom" }, "p0", 0);
  E.applyAction(S, { t: "set", k: "dur", v: [8, 12, 20, 0][(g >> 3) % 4] }, "p0", 0);
  if (!E.applyAction(S, { t: "start" }, "p0", 0)) throw "nao comecou";
  let t = 1000, guard = 0;
  while (S.phase === "game" && guard++ < 50000) {
    const G = S.g;
    if (G.step === "turn") {
      const p = E.P(S, G.turn), can = E.attackable(S, p.pid);
      if (G.market.length && Math.random() < 0.3) { const x = G.market[0]; E.applyAction(S, { t: "buy", id: x.id }, p.pid, t); }
      if (can.length && Math.random() < 0.85) { if (!E.applyAction(S, { t: "atk", uf: can[Math.floor(Math.random() * can.length)] }, p.pid, t)) throw "atk falhou"; }
      else E.applyAction(S, { t: "pass" }, p.pid, t);
    } else if (G.step === "plan" || G.step === "half") {
      const M = G.match, k = Math.random() < 0.9;
      if (G.step === "half") { const xi = M.xa, out = xi[1 + Math.floor(Math.random() * 10)], sq = E.P(S, M.a).sq.find(x => !xi.some(y => y.id === x.id) && x.pos !== "GOL"); const n = M.subs[0], done = E.applyAction(S, { t: "sub", out: out && out.id, in: sq && sq.id }, M.a, t); if (done && (M.subs[0] !== n + 1 || xi.length !== 11 || new Set(xi.map(x => x.id)).size !== 11)) throw "substituição"; stats.subs = (stats.subs || 0) + (done ? 1 : 0); }
      const st = ["press", "posse", "contra"], v = st[Math.floor(Math.random() * 3)];
      if (E.applyAction(S, { t: "sty", v }, "ninguem", t)) throw "estranho escolheu";
      E.applyAction(S, { t: "sty", v }, M.a, t); if (S.g.step !== "match" && Object.keys(E.view(S, M.d).g.match.pl).length) throw "estilo vazou";
      if (k) E.applyAction(S, { t: "sty", v: st[Math.floor(Math.random() * 3)] }, M.d, t); else { t = G.dl + 1; E.gameTick(S, t); }
    } else if (G.step === "pick" && Math.random() < 0.7) {
      const L = E.P(S, G.pickS.from); E.applyAction(S, { t: "pick", id: L.sq[Math.floor(Math.random() * L.sq.length)].id }, G.pickS.by, t);
    } else { if (G.step === "match" && G.match && G.match.half === 2) { stats.res[G.match.res]++; stats.goals += G.match.ga + G.match.gd; stats.matches++; } t = Math.max(t, G.dl) + 1; E.gameTick(S, t); }
    // invariantes
    const own = Object.values(S.g ? S.g.own : {}); if (S.g && Object.keys(S.g.own).length !== 27) throw "mapa";
    S.players.forEach(p => { if (!p.out && !Object.keys(S.g.own).includes(p.sede)) throw "sede"; if (!p.out && S.g.own[p.sede] !== p.pid) throw "sede de outro sem eliminar " + p.sede; if (!p.out && p.sq.length < 11) throw "elenco " + p.sq.length; });
    JSON.stringify(E.view(S, "p1"));
    t += 10;
  }
  if (S.phase !== "final") throw "nao terminou " + S.g.step + " rodada " + S.g.round;
  if (S.settings.dur && S.g.round > S.settings.dur) throw "passou do limite";
  const dk = S.settings.dur || "sem limite"; stats.byDur = stats.byDur || {}; (stats.byDur[dk] = stats.byDur[dk] || []).push(S.g.round);
  stats.games++; stats.rounds += S.g.round; stats.reasons[S.win.reason.split(":")[0].slice(0, 40)] = (stats.reasons[S.win.reason.split(":")[0].slice(0, 40)] || 0) + 1;
}
console.log("ok:", stats.games, "partidas · rodadas médias", (stats.rounds / stats.games).toFixed(1), "· gols por jogo", (stats.goals / stats.matches).toFixed(2));
console.log("resultados (ataque/defesa/empate):", stats.res);
console.log(stats.reasons);
console.log("rodadas por duração:", Object.fromEntries(Object.entries(stats.byDur).map(([k, l]) => [k, (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1)])), "· substituições", stats.subs);
// o estilo certo tem que valer a pena, sem decidir sozinho
if (PART === "0") { const S = E.newGame("STYL", "p0", "Ana"); E.applyAction(S, { t: "join", name: "B" }, "p1", 0); E.applyAction(S, { t: "start" }, "p0", 0);
  const A = S.players[0], D = S.players[1]; D.sq = JSON.parse(JSON.stringify(A.sq)); const w = [0, 0, 0];
  [["press", "posse"], ["press", "press"], ["press", "contra"]].forEach((s, k) => { for (let i = 0; i < 6000; i++) { const M = E.simInit(A, D, "AC", {}); M.sty = s; E.playHalf(M, 1); E.playHalf(M, 2); if (M.res === "a") w[k]++; } });
  const pc = w.map(x => +(x / 60).toFixed(1)); console.log("vitória do atacante com times iguais (estilo a favor / igual / contra): " + pc.join("% / ") + "%"); if (!(pc[0] > pc[1] + 6 && pc[1] > pc[2] + 6 && pc[0] < 65)) throw "estilo desequilibrado"; }
