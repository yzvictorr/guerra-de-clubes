/* ===== Guerra de Clubes: regras (roda no servidor) ===== */
const DEF = { win: "obj", tTurn: 45, bal: 1, ally: 1, fin: 1, ev: 1 };
const MAX_PLAYERS = 16;
const COLORS = ["#f7c948", "#3fa9f5", "#ff4d61", "#19c37d", "#a98bff", "#ff8a3d", "#2fe0c0", "#ff9ecb", "#ffffff", "#8d99ae", "#1e6bd6", "#9be15d", "#e056fd", "#ffd6a5", "#b5651d", "#00bbf9"];
const ORDER_MS = 4800, MATCH_MS = 17000, SQ_MIN = 14, SQ_MAX = 30;
const UFI = {}; UFS.forEach((u, i) => UFI[u[0]] = i);
const POSW = { ATA: 5, SA: 4.5, PE: 4, PD: 4, MEI: 2.6, MC: 2, VOL: 1, LE: .7, LD: .7, ZAG: .6, GOL: 0 };
const DEFP = ["ZAG", "LD", "LE"];
const SEDE_HP = 2; // vitórias necessárias na sede para eliminar um clube

function tlSnap(S, box, f) { box.tl = box.tl || []; const v = {}; S.players.forEach(p => { v[p.pid] = Math.round(f(p)); }); box.tl.push(v); if (box.tl.length > 90) box.tl = box.tl.filter((_, i) => i % 2 === 0 || i === box.tl.length - 1); } // linha do tempo para o gráfico do fim
function rnd(n) { return Math.floor(Math.random() * n); }
function pick(a) { return a[rnd(a.length)]; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function cleanTxt(s, n) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, n); }
function P(S, pid) { return S.players.find(p => p.pid === pid); }
function isOn(S, pid) { return !S.on || S.on[pid] !== 0; }
function addLog(S, txt, t) { S.log.push({ txt, t: t || 0 }); if (S.log.length > 60) S.log.splice(0, S.log.length - 60); }
function fx(S, o, t) { S.fxN = (S.fxN || 0) + 1; S.fxl = (S.fxl || []).concat([Object.assign({ id: S.fxN, t }, o)]).slice(-8); }
function alive(S) { return S.players.filter(p => !p.out); }
function owned(S, pid) { return Object.keys(S.g.own).filter(u => S.g.own[u] === pid); }
function eff(x) { return x.ovr - 3 * (x.fat || 0); }
function price(o) { return Math.round(10 + Math.pow(Math.max(0, o - 62), 2) * 0.5); }
function clubOf(p) { return CLUBES[p.club] || CLUBES[0]; }

function newGame(code, pid, name) {
  const S = { code, owner: pid, hostPid: pid, phase: "lobby", settings: JSON.parse(JSON.stringify(DEF)), players: [], chat: [], log: [], on: {}, seqs: {}, g: null, win: null, fxl: [], fxN: 0 };
  addPlayer(S, pid, name); return S;
}
function addPlayer(S, pid, name) {
  if (S.players.some(p => p.pid === pid) || S.players.length >= MAX_PLAYERS) return false;
  const used = new Set(S.players.map(p => p.color)), usedC = new Set(S.players.map(p => p.club));
  const top = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].filter(i => !usedC.has(i));
  S.players.push({ pid, name: cleanTxt(name, 16) || "Jogador", color: COLORS.find(c => !used.has(c)) || COLORS[0], av: "", club: pick(top.length ? top : [0]) });
  return true;
}

/* ---------- elencos ---------- */
let UID = Date.now() % 1e9;
function mk(n, pos, ovr, age, from) { return { id: UID++, n, pos, ovr: Math.max(48, Math.min(94, Math.round(ovr))), age, fat: 0, inj: 0, sus: 0, from: from || "" }; }
function youth(S, base) { const n = (typeof NOMES !== "undefined" && NOMES.length ? pick(NOMES.slice(0, 3000)).split(" ")[0] : "Joia") + " " + pick(["Júnior", "da Base", "Neto", "Filho", "Silva", "Santos", "Souza", "Lima", "Costa"]); return mk(n, pick(["ATA", "PE", "PD", "MEI", "MC", "VOL", "ZAG", "LD", "LE"]), (base || 58) + rnd(7), 17 + rnd(2), "Base"); }
function top11avg(sq) { const s = sq.map(x => x.ovr).sort((a, b) => b - a).slice(0, 11); return s.reduce((a, b) => a + b, 0) / Math.max(1, s.length); }
function fillSquad(S, p) { while (p.sq.length < SQ_MIN) p.sq.push(youth(S, 55)); }

/* ---------- mapa ---------- */
function bfsFree(start, taken) {
  const seen = new Set([start]), q = [start];
  while (q.length) { const u = q.shift(); if (!taken.has(u)) return u; ADJ[u].forEach(v => { if (!seen.has(v)) { seen.add(v); q.push(v); } }); }
  return UFS.map(u => u[0]).find(u => !taken.has(u));
}
function attackable(S, pid) {
  const mine = owned(S, pid), out = new Set();
  mine.forEach(u => ADJ[u].forEach(v => { const o = S.g.own[v]; if (o && o !== pid) out.add(v); }));
  return [...out];
}
function income(S, pid) {
  const mine = new Set(owned(S, pid)); let v = 0;
  mine.forEach(u => v += UFS[UFI[u]][5]);
  return { v, regs: [] }; // sem bônus por região
}

/* ---------- objetivos ---------- */
function cntN(S) { const n = S.players.length; return n <= 3 ? 18 : n <= 5 ? 15 : 12; }
function objDone(S, p) {
  const O = new Set(owned(S, p.pid)), all = r => REGIONS[r][1].every(u => O.has(u)), o = p.obj;
  if (!o) return false;
  if (o.id === "ne") return all("NE") && O.size >= 12;
  if (o.id === "ses") return all("SE") && all("S");
  if (o.id === "nco") return all("N") && all("CO");
  if (o.id === "cnt") return O.size >= o.N;
  if (o.id === "big") return BIG5.every(u => O.has(u)) && O.size >= 9;
  if (o.id === "kill") { const T = P(S, o.target); if (T && T.out) return T.outBy === p.pid || O.size >= o.N; return false; }
  return false;
}
function objText(S, o) { if (!o) return ""; const base = OBJS.find(x => x.id === o.id).n; return base.replace("{N}", o.N).replace("{R}", o.target ? (clubOf(P(S, o.target) || {}).n || "rival") : ""); }

/* ---------- início ---------- */
function start(S, t) {
  const st = S.settings, order = shuffle(S.players.map(p => p.pid)), taken = new Set(), own = {};
  // sorteio de elencos: todos os jogadores de todos os clubes num pote só, separados por posição
  let RPOOL = null;
  if (st.bal === 2) {
    RPOOL = { _all: [], _used: new Set() };
    CLUBES.forEach(c => c.sq.forEach((x, j) => { const y = [x[0], x[1], x[2], x[3], c.s]; y.k = c.s + j; (RPOOL[x[1]] = RPOOL[x[1]] || []).push(y); }));
    Object.keys(RPOOL).forEach(k => { if (Array.isArray(RPOOL[k]) && k !== "_all") shuffle(RPOOL[k]); });
    RPOOL._all = shuffle(Object.keys(RPOOL).filter(k => Array.isArray(RPOOL[k]) && k !== "_all").reduce((a, k) => a.concat(RPOOL[k]), []));
  }
  // sedes
  // quem divide estado com outro jogador: um sorteio decide quem fica com a sede de verdade
  shuffle(S.players.slice()).forEach(p => {
    const C = clubOf(p); p.out = false; p.outBy = null; p.hp = SEDE_HP; p.hpHit = 0; p.money = 60; p.wins = 0; p.losses = 0; p.draws = 0; p.picks = 0; p.trai = 0;
    p.sede = bfsFree(C.uf, taken); taken.add(p.sede); own[p.sede] = p.pid; p.home = C.uf;
    if (p.sede !== C.uf) { p.money += 25; p.exile = 1; }
    if (st.bal === 2) { // elenco sorteado: mesmas posições do clube, jogadores tirados de todos os clubes
      const draw = pos => { for (const L of [RPOOL[pos] || [], RPOOL._all]) while (L.length) { const y = L.pop(); if (!RPOOL._used.has(y.k)) { RPOOL._used.add(y.k); return y; } } return null; };
      p.sq = C.sq.map(x => { const y = draw(x[1]); return y ? mk(y[0], y[1], y[2], y[3], y[4]) : mk(x[0], x[1], x[2], x[3], C.s); });
    } else p.sq = C.sq.map(x => mk(x[0], x[1], x[2], x[3], C.s));
    if (st.bal === 1) { const d = (74.5 - top11avg(p.sq)) * 0.7; p.sq.forEach(x => x.ovr = Math.max(48, Math.min(94, Math.round(x.ovr + d)))); }
    fillSquad(S, p);
  });
  // resto do mapa dividido como no War
  const rest = shuffle(UFS.map(u => u[0]).filter(u => !taken.has(u)));
  rest.forEach((u, i) => own[u] = order[i % order.length]);
  // agentes livres: jogadores dos clubes que ninguém escolheu
  const usedC = new Set(S.players.map(p => p.club)), pool = [];
  if (RPOOL) CLUBES.forEach(c => c.sq.forEach((x, j) => { if (!RPOOL._used.has(c.s + j)) pool.push([x[0], x[1], x[2], x[3], c.s]); }));
  else CLUBES.forEach((c, i) => { if (!usedC.has(i)) c.sq.forEach(x => pool.push([x[0], x[1], x[2], x[3], c.s])); });
  S.g = { own, order: [], turnI: -1, turn: null, round: 0, step: "order", dl: 0, pool: shuffle(pool), market: [], match: null, pickS: null, hist: [], atk: {}, allies: [], offers: {} };
  // objetivos secretos (que ainda não estejam cumpridos)
  if (st.win === "obj") S.players.forEach(p => {
    for (let k = 0; k < 30; k++) {
      const o = pick(OBJS), others = S.players.filter(x => x.pid !== p.pid); const ob = { id: o.id, N: cntN(S) };
      if (o.id === "kill") { if (!others.length) continue; ob.target = pick(others).pid; }
      p.obj = ob; if (!objDone(S, p)) break;
    }
  });
  addLog(S, "Começou a Guerra de Clubes! O mapa foi dividido.", t);
  newRound(S, t);
}
function refreshMarket(S) {
  // cada clube tem o seu mercado: 3 agentes livres + 1 estrela internacional
  const G = S.g; G.market = []; G.mk = {};
  alive(S).forEach(p => {
    const L = [];
    for (let i = 0; i < 3 && G.pool.length; i++) { const x = G.pool.splice(rnd(Math.min(G.pool.length, 60)), 1)[0]; const o = mk(x[0], x[1], x[2], x[3], x[4]); o.price = price(o.ovr); L.push(o); }
    if (typeof MUNDO !== "undefined" && MUNDO.length) { G.wi = G.wi || shuffle(MUNDO.map((_, k) => k)); const k = G.wi.pop(); if (k != null) { const x = MUNDO[k]; const o = mk(x[0], x[1], x[2] - 2, x[3], x[4]); o.star = 1; o.price = Math.round(price(o.ovr) * 0.8); L.push(o); } }
    G.mk[p.pid] = L;
  });
}
function newRound(S, t) {
  const G = S.g; tlSnap(S, G, p => p.out ? 0 : owned(S, p.pid).length); G.round++;
  G.allies = (G.allies || []).filter(x => x.until >= G.round && !P(S, x.a).out && !P(S, x.b).out); // alianças vencidas acabam
  const inc = [];
  alive(S).forEach(p => {
    const I = income(S, p.pid); p.money += I.v; inc.push({ pid: p.pid, v: I.v, regs: I.regs });
    p.sq.forEach(x => { x.fat = Math.max(0, (x.fat || 0) - 1); if (x.inj) x.inj--; });
    // celeiro de craques: chance de revelar um jovem
    owned(S, p.pid).filter(u => UFS[UFI[u]][7]).forEach(u => { if (Math.random() < 0.18 && p.sq.length < SQ_MAX) { const y = youth(S, 63); y.from = "Base (" + u + ")"; p.sq.push(y); fx(S, { k: "youth", pid: p.pid, n: y.n, ovr: y.ovr, uf: u }, t); } });
  });
  G.inc = inc; refreshMarket(S); roundEvent(S, t);
  G.order = shuffle(alive(S).map(p => p.pid)); G.turnI = -1; G.step = "order"; G.spun = t; G.dl = t + ORDER_MS; G.atk = {}; // ordem sorteada na hora; todo mundo joga na rodada
}
/* ---------- eventos aleatórios da rodada ---------- */
function roundEvent(S, t) {
  const G = S.g; G.ev = null; const A = alive(S);
  if (!S.settings.ev || G.round < 2 || A.length < 2 || Math.random() > 0.45) return;
  const k = pick(["copa", "janela", "crise", "patro"]);
  if (k === "copa") { // Copa do Brasil: dois clubes jogam em campo neutro valendo dinheiro (não vale estado)
    const L = shuffle(A.slice()), a = L[0], b = L[1], R = simulate(a, b, a.sede, { neutral: true });
    const w = R.ga > R.gd || (R.ga === R.gd && R.pens && R.pens[0] > R.pens[1]) ? a : b, prize = 60;
    w.money += prize; G.ev = { k, a: a.pid, b: b.pid, w: w.pid, ga: R.ga, gd: R.gd, pens: R.pens, prize };
    addLog(S, `Copa do Brasil: ${clubOf(a).n} ${R.ga} x ${R.gd} ${clubOf(b).n}${R.pens ? ` (${R.pens[0]} x ${R.pens[1]} nos pênaltis)` : ""}. ${clubOf(w).n} leva R$ ${prize} mi`, t);
  } else if (k === "janela") { // janela de transferências: mercado com 2 nomes a mais e 25% mais barato
    A.forEach(p => { const L = G.mk[p.pid] || (G.mk[p.pid] = []); for (let i = 0; i < 2 && G.pool.length; i++) { const x = G.pool.splice(rnd(Math.min(G.pool.length, 60)), 1)[0]; const o = mk(x[0], x[1], x[2], x[3], x[4]); o.price = price(o.ovr); L.push(o); } L.forEach(o => o.price = Math.max(5, Math.round(o.price * 0.75))); });
    G.ev = { k }; addLog(S, "Janela de transferências aberta: mercados maiores e 25% mais baratos nesta rodada", t);
  } else if (k === "crise") { // crise no clube que tem mais estados: elenco cansado e multa
    const p = A.slice().sort((x, y) => owned(S, y.pid).length - owned(S, x.pid).length)[0], loss = Math.min(p.money, 20);
    p.sq.forEach(x => x.fat = Math.min(3, (x.fat || 0) + 1)); p.money -= loss;
    G.ev = { k, pid: p.pid, loss }; addLog(S, `Crise no ${clubOf(p).n}: vestiário rachado, elenco cansado e R$ ${loss} mi de multa`, t);
  } else { // patrocínio master para quem tem menos estados
    const p = A.slice().sort((x, y) => owned(S, x.pid).length - owned(S, y.pid).length)[0], v = 50;
    p.money += v; G.ev = { k, pid: p.pid, v }; addLog(S, `Patrocínio master: ${clubOf(p).n} fecha contrato e ganha R$ ${v} mi`, t);
  }
  fx(S, Object.assign({ k: "ev" }, G.ev), t);
}
function nextTurn(S, t) {
  const G = S.g;
  if (checkWin(S, t)) return;
  for (;;) {
    G.turnI++;
    if (G.turnI >= G.order.length) return newRound(S, t);
    const p = P(S, G.order[G.turnI]); if (!p || p.out) continue;
    G.turn = p.pid; G.step = "turn"; G.match = null; G.pickS = null; G.dl = t + S.settings.tTurn * 1000; return;
  }
}

/* ---------- partida simulada ---------- */
function lineup(sq) {
  const av = sq.filter(x => !x.inj && !x.sus).sort((a, b) => eff(b) - eff(a));
  const gk = av.find(x => x.pos === "GOL") || av[av.length - 1];
  const rest = av.filter(x => x !== gk && x.pos !== "GOL");
  const defs = rest.filter(x => DEFP.includes(x.pos)).slice(0, 3);
  const others = rest.filter(x => !defs.includes(x)).slice(0, 10 - defs.length);
  const xi = [gk].concat(defs, others).filter(Boolean);
  return xi;
}
function strength(xi) { const s = xi.reduce((a, x) => a + eff(x), 0) + Math.max(0, 11 - xi.length) * 50; return s / 11; }
function scorer(xi) { const w = xi.map(x => POSW[x.pos] != null ? POSW[x.pos] : 1); const tot = w.reduce((a, b) => a + b, 0); let r = Math.random() * tot; for (let i = 0; i < xi.length; i++) { r -= w[i]; if (r <= 0) return xi[i]; } return xi[xi.length - 1]; }
function simulate(A, D, uf, opt) {
  opt = opt || {};
  const xa = lineup(A.sq), xd = lineup(D.sq), big = !opt.neutral && UFS[UFI[uf]][6], sede = !opt.neutral && D.sede === uf;
  const home = opt.neutral ? 0 : 0.3 + (big ? 1 : 0) + (sede ? 2 : 0) + (opt.betray ? 2 : 0);
  const back = !opt.neutral && A.home === uf && A.sede !== uf ? 1.5 : 0; // voltar para casa: a torcida empurra
  const sa = strength(xa) + back, sd = strength(xd) + home;
  const lam = [1.3 * Math.exp((sa - sd) / 8), 1.3 * Math.exp((sd - sa) / 8)];
  const ev = [], red = [null, null], xis = [xa, xd];
  [0, 1].forEach(k => {
    if (Math.random() < 0.07) { const pl = pick(xis[k].slice(1)); red[k] = 10 + rnd(80); if (pl) ev.push({ m: red[k], k: "red", s: k, id: pl.id, n: pl.n }); }
    const ny = rnd(3); for (let i = 0; i < ny; i++) { const pl = pick(xis[k]); if (pl) ev.push({ m: 5 + rnd(85), k: "yel", s: k, id: pl.id, n: pl.n }); }
    if (Math.random() < 0.15) { const pl = pick(xis[k].slice(1)); if (pl) ev.push({ m: 5 + rnd(80), k: "inj", s: k, id: pl.id, n: pl.n }); }
  });
  const g = [0, 0];
  for (let m = 1; m <= 90; m++) [0, 1].forEach(k => {
    let l = lam[k] / 90; if (red[k] != null && m > red[k]) l *= 0.65; if (red[1 - k] != null && m > red[1 - k]) l *= 1.25;
    if (Math.random() < l) { g[k]++; const s = scorer(xis[k]); ev.push({ m, k: "goal", s: k, id: s.id, n: s.n, sc: g.slice() }); }
  });
  if (Math.random() < 0.35) { const m = 91 + rnd(5); const k = sa > sd ? 0 : 1; if (Math.random() < 0.12) { g[k]++; const s = scorer(xis[k]); ev.push({ m, k: "goal", s: k, id: s.id, n: s.n, sc: g.slice(), late: 1 }); } }
  ev.sort((a, b) => a.m - b.m);
  // placar acumulado consistente
  const c = [0, 0]; ev.forEach(e => { if (e.k === "goal") { c[e.s]++; e.sc = c.slice(); } });
  if (opt.neutral && g[0] === g[1]) { // final empatada: pênaltis
    const pa = Math.min(0.88, Math.max(0.62, 0.75 + (sa - sd) / 60)), pd = Math.min(0.88, Math.max(0.62, 0.75 + (sd - sa) / 60)); let k1 = 0, k2 = 0, n = 0;
    for (; n < 5 || k1 === k2; n++) { if (Math.random() < pa) k1++; if (Math.random() < pd) k2++; if (n > 20) { k1++; break; } }
    var pens = [k1, k2];
  }
  return { pens: typeof pens !== "undefined" ? pens : null, ga: g[0], gd: g[1], ev, xa: xa.map(x => ({ id: x.id, n: x.n, pos: x.pos, ovr: x.ovr, e: eff(x) })), xd: xd.map(x => ({ id: x.id, n: x.n, pos: x.pos, ovr: x.ovr, e: eff(x) })), sa: Math.round(sa * 10) / 10, sd: Math.round(sd * 10) / 10, home, big, sede };
}
function allyOf(S, pid) { const x = (S.g.allies || []).find(y => y.a === pid || y.b === pid); return x ? (x.a === pid ? x.b : x.a) : null; }
function attack(S, A, uf, t) {
  const G = S.g, D = P(S, G.own[uf]);
  const betray = allyOf(S, A.pid) === D.pid;
  if (betray) { // traição: a aliança acaba e o traído joga com a torcida revoltada a favor
    G.allies = G.allies.filter(x => !(x.a === A.pid || x.b === A.pid)); A.trai = (A.trai || 0) + 1;
    fx(S, { k: "trai", pid: A.pid, from: D.pid }, t); addLog(S, `TRAIÇÃO! ${clubOf(A).n} rompeu a aliança e atacou ${clubOf(D).n}`, t);
  }
  // suspensos que ficaram de fora cumprem a suspensão
  const R = simulate(A, D, uf, { betray });
  // cansaço: só quem ATACA cansa (viajou e jogou fora); quem defende joga em casa e não perde fôlego
  [A, D].forEach((T, k) => {
    const xi = new Set((k ? R.xd : R.xa).map(x => x.id));
    T.sq.forEach(x => { if (xi.has(x.id)) { if (!k) x.fat = Math.min(3, (x.fat || 0) + 1); } else if (x.sus) x.sus--; });
  });
  R.ev.forEach(e => { const T = e.s ? D : A, x = T.sq.find(y => y.id === e.id); if (!x) return; if (e.k === "red") x.sus = 1; if (e.k === "inj") { x.inj = 1 + rnd(2); e.r = x.inj; } });
  G.match = Object.assign(R, { a: A.pid, d: D.pid, uf, t, betray, res: R.ga > R.gd ? "a" : R.ga < R.gd ? "d" : "x" });
  G.step = "match"; G.dl = t + MATCH_MS; G.atk[A.pid] = uf;
  addLog(S, `${clubOf(A).n} ${R.ga} x ${R.gd} ${clubOf(D).n} em ${UFS[UFI[uf]][1]}`, t);
}
function startFinal(S, t) {
  const G = S.g, L = alive(S).sort((x, y) => owned(S, y.pid).length - owned(S, x.pid).length), A = L[0], D = L[1];
  G.final = 1; const R = simulate(A, D, A.sede, { neutral: true });
  const res = R.ga > R.gd ? "a" : R.ga < R.gd ? "d" : R.pens[0] > R.pens[1] ? "a" : "d";
  G.match = Object.assign(R, { a: A.pid, d: D.pid, uf: A.sede, t, final: 1, res }); G.step = "match"; G.dl = t + MATCH_MS + 2500; G.turn = null;
  fx(S, { k: "final", pid: A.pid, from: D.pid }, t); addLog(S, `MATA-MATA FINAL: ${clubOf(A).n} x ${clubOf(D).n}, campo neutro, quem vencer leva a guerra`, t);
}
function afterMatch(S, t) {
  const G = S.g, M = G.match, A = P(S, M.a), D = P(S, M.d);
  if (M.final) { const W = M.res === "a" ? A : D, L = W === A ? D : A; W.wins++; L.losses++; G.hist.push({ r: G.round, a: M.a, d: M.d, uf: M.uf, ga: M.ga, gd: M.gd, final: 1 }); L.out = true; L.outBy = W.pid; owned(S, L.pid).forEach(u => G.own[u] = W.pid); return finish(S, W.pid, `Dominação total: venceu o mata-mata final: ${M.ga} x ${M.gd}${M.pens ? ` (${M.pens[0]} x ${M.pens[1]} nos pênaltis)` : ""} contra ${clubOf(L).n}`, t); }
  G.hist.push({ r: G.round, a: M.a, d: M.d, uf: M.uf, ga: M.ga, gd: M.gd });
  if (M.res === "x") { A.draws++; D.draws++; fx(S, { k: "hold", pid: D.pid, uf: M.uf }, t); return nextTurn(S, t); }
  const W = M.res === "a" ? A : D, L = W === A ? D : A; W.wins++; L.losses++;
  let n = 1;
  if (W === A) {
    if (D.sede === M.uf && (D.hp || 0) > 1) { // a sede resiste: cai a muralha, o estado continua do dono
      D.hp--; D.hpHit = G.round; fx(S, { k: "wall", pid: A.pid, from: D.pid, uf: M.uf, hp: D.hp }, t);
      addLog(S, `${clubOf(A).n} derrubou a muralha da sede do ${clubOf(D).n}! Mais uma vitória ali elimina o rival.`, t);
      G.pickS = { by: W.pid, from: L.pid, n, done: [] }; G.step = "pick"; G.dl = t + Math.max(20, S.settings.tTurn) * 1000; return;
    }
    G.own[M.uf] = A.pid; fx(S, { k: "conq", pid: A.pid, from: D.pid, uf: M.uf }, t);
    if (D.sede === M.uf) { // eliminado
      D.out = true; D.outBy = A.pid; owned(S, D.pid).forEach(u => G.own[u] = A.pid); n = 3;
      fx(S, { k: "elim", pid: A.pid, from: D.pid }, t); addLog(S, `${clubOf(D).n} foi eliminado por ${clubOf(A).n}!`, t);
    }
  } else fx(S, { k: "def", pid: D.pid, uf: M.uf }, t);
  G.pickS = { by: W.pid, from: L.pid, n, done: [] }; G.step = "pick"; G.dl = t + Math.max(20, S.settings.tTurn) * 1000;
}
function doPick(S, id, t) {
  const G = S.g, X = G.pickS, W = P(S, X.by), L = P(S, X.from);
  const i = L.sq.findIndex(x => x.id === id); if (i < 0) return false;
  const x = L.sq.splice(i, 1)[0]; x.from = clubOf(L).s; x.fat = x.fat || 0; W.sq.push(x); W.picks++; X.done.push({ n: x.n, ovr: x.ovr, pos: x.pos }); X.n--;
  fx(S, { k: "pick", pid: W.pid, from: L.pid, n: x.n, ovr: x.ovr }, t); addLog(S, `${clubOf(W).n} levou ${x.n} (${x.ovr}) do ${clubOf(L).n}`, t);
  if (W.sq.length > SQ_MAX) { const worst = W.sq.slice().sort((a, b) => a.ovr - b.ovr)[0]; W.sq.splice(W.sq.indexOf(worst), 1); }
  if (X.n <= 0 || !L.sq.length) {
    if (L.out) { L.sq.forEach(y => G.pool.push([y.n, y.pos, y.ovr, y.age, clubOf(L).s])); L.sq = []; }
    else fillSquad(S, L);
    nextTurn(S, t);
  } else G.dl = t + Math.max(20, S.settings.tTurn) * 1000;
  return true;
}
function bestPick(L) { return L.sq.slice().sort((a, b) => eff(b) - eff(a))[0]; }

/* ---------- fim ---------- */
function rankAll(S) { return S.players.map(p => ({ pid: p.pid, terr: owned(S, p.pid).length, money: p.money, out: p.out, w: p.wins, l: p.losses, d: p.draws, obj: p.obj ? objText(S, p.obj) : "", objOk: p.obj ? objDone(S, p) : false, str: Math.round(strength(lineup(p.sq || [])) * 10) / 10 })).sort((a, b) => (a.out - b.out) || b.terr - a.terr || b.money - a.money); }
function finish(S, pid, reason, t) { if (S.g) tlSnap(S, S.g, p => p.out ? 0 : owned(S, p.pid).length); S.phase = "final"; S.win = { pid, reason, rank: rankAll(S), t }; }
function checkWin(S, t) {
  if (S.phase !== "game") return true;
  const A = alive(S);
  if (A.length === 1) { finish(S, A[0].pid, "Dominação total: eliminou todos os rivais e ficou com o mapa inteiro", t); return true; }
  if (A.length === 2 && S.settings.fin && S.players.length > 2 && !S.g.final) { startFinal(S, t); return true; }
  if (S.settings.win === "obj") { const w = A.find(p => objDone(S, p)); if (w) { finish(S, w.pid, "Cumpriu o objetivo secreto: " + objText(S, w.obj), t); return true; } }
  return false;
}

/* ---------- ações ---------- */
function applyAction(S, a, pid, t) {
  // revanche: mesma sala, mesmos jogadores e configurações, começa direto
  if (a && a.t === "rematch") { if (!applyAction(S, { t: "again" }, pid, t)) return false; applyAction(S, { t: "start" }, pid, t); return true; }
  if (!a || typeof a !== "object") return false;
  const p = P(S, pid);
  if (a.t === "join") { if (S.phase !== "lobby") return false; return addPlayer(S, pid, a.name); }
  if (a.t === "chat") { const txt = cleanTxt(a.txt, 200); if (!txt) return false; S.chat.push({ n: p ? p.name : "Visitante", c: p ? p.color : "#8d9bb4", txt, t }); if (S.chat.length > 60) S.chat.splice(0, S.chat.length - 60); return true; }
  if (a.t === "avatar") { if (!p) return false; p.av = cleanTxt(a.av, 7); return true; }
  if (!p) return false;
  const host = pid === S.hostPid;
  if (S.phase === "lobby") {
    if (a.t === "leave") { S.players = S.players.filter(x => x.pid !== pid); return true; }
    if (a.t === "rename") { const n = cleanTxt(a.name, 16); if (!n) return false; p.name = n; return true; }
    if (a.t === "kick") { if (!host || a.pid === pid) return false; S.players = S.players.filter(x => x.pid !== a.pid); return true; }
    if (a.t === "club") { const i = +a.v; if (!(i >= 0 && i < CLUBES.length) || S.players.some(x => x.pid !== pid && x.club === i)) return false; p.club = i; return true; }
    if (a.t === "set") { if (!host) return false; const opts = { win: ["obj", "dom"], tTurn: [30, 45, 60], bal: [0, 1, 2], ally: [0, 1], fin: [0, 1], ev: [0, 1] }; if (!opts[a.k]) return false; const v = typeof opts[a.k][0] === "number" ? +a.v : String(a.v); if (!opts[a.k].includes(v)) return false; S.settings[a.k] = v; return true; }
    if (a.t === "start") { if (!host || S.players.length < 2) return false; S.log = []; S.win = null; S.phase = "game"; S.startT = t; start(S, t); return true; }
    return false;
  }
  if (S.phase === "final") { if (a.t === "again" && host) { S.phase = "lobby"; S.g = null; S.win = null; S.players.forEach(x => { delete x.sq; delete x.obj; }); return true; } return false; }
  const G = S.g; if (!G) return false;
  if (a.t === "endgame" && host) { const r = rankAll(S); finish(S, r[0].pid, "O anfitrião encerrou: mais estados no mapa", t); return true; }
  if (S.settings.ally && p && !p.out && G.step !== "match") {
    if (a.t === "ally") { const q = P(S, String(a.to)); if (!q || q.out || q.pid === pid || allyOf(S, pid) || allyOf(S, q.pid) || G.offers[q.pid]) return false; G.offers[q.pid] = { from: pid, exp: t + 60000 }; fx(S, { k: "allyask", pid, to: q.pid }, t); addLog(S, `${clubOf(p).n} propôs aliança ao ${clubOf(q).n}`, t); return true; }
    if (a.t === "allyok" || a.t === "allyno") { const o = G.offers[pid]; if (!o) return false; delete G.offers[pid]; const q = P(S, o.from); if (a.t === "allyno" || !q || q.out || allyOf(S, pid) || allyOf(S, q.pid)) { addLog(S, `${clubOf(p).n} recusou a aliança com ${q ? clubOf(q).n : "?"}`, t); return true; }
      G.allies.push({ a: q.pid, b: pid, until: G.round + 2 }); fx(S, { k: "ally", pid: q.pid, to: pid }, t); addLog(S, `Aliança fechada: ${clubOf(q).n} e ${clubOf(p).n} até a rodada ${G.round + 2}`, t); return true; }
  }
  if (G.step === "turn" && pid === G.turn) {
    if (a.t === "buy") { const M = (G.mk && G.mk[pid]) || []; const i = M.findIndex(x => x.id === +a.id); if (i < 0) return false; const x = M[i]; if (p.money < x.price || p.sq.length >= SQ_MAX) return false; p.money -= x.price; M.splice(i, 1); delete x.price; p.sq.push(x); fx(S, { k: "buy", pid, n: x.n, ovr: x.ovr }, t); addLog(S, `${clubOf(p).n} contratou ${x.n} (${x.ovr})`, t); return true; }
    if (a.t === "atk") { const uf = String(a.uf); if (!attackable(S, pid).includes(uf)) return false; attack(S, p, uf, t); return true; }
    if (a.t === "pass") { p.sq.forEach(x => x.fat = Math.max(0, (x.fat || 0) - 1)); fx(S, { k: "rest", pid }, t); addLog(S, `${clubOf(p).n} preferiu treinar (elenco descansou)`, t); nextTurn(S, t); return true; }
  }
  if (G.step === "match" && a.t === "skip" && (pid === G.match.a || pid === G.match.d)) { G.skip = G.skip || {}; G.skip[pid] = 1; G.dl = Math.min(G.dl, t + 300); G.match.skipped = Object.keys(G.skip).length; return true; }
  if (G.step === "pick" && a.t === "pick" && pid === G.pickS.by) return doPick(S, +a.id, t);
  return false;
}
function gameTick(S, t) {
  if (S.phase !== "game" || !S.g) return false;
  const G = S.g;
  if (G.offers) for (const k in G.offers) if (t > G.offers[k].exp) { delete G.offers[k]; return true; }
  if (G.step === "order" && t >= G.dl) { nextTurn(S, t); return true; }
  if (G.step === "turn") { if (!isOn(S, G.turn) && G.dl - t > 4000) { G.dl = t + 4000; return true; } if (t >= G.dl) { applyAction(S, { t: "pass" }, G.turn, t); return true; } }
  if (G.step === "match" && t >= G.dl) { G.skip = null; afterMatch(S, t); return true; }
  if (G.step === "pick") { if (!isOn(S, G.pickS.by) && G.dl - t > 4000) { G.dl = t + 4000; return true; } if (t >= G.dl) { const L = P(S, G.pickS.from), b = bestPick(L); if (b) doPick(S, b.id, t); else nextTurn(S, t); return true; } }
  return false;
}
function view(S, pid) {
  const V = JSON.parse(JSON.stringify(S)); delete V.seqs; V.seq = (S.seqs || {})[pid] || 0;
  if (V.g) { delete V.g.pool; delete V.g.wi; V.g.poolN = S.g.pool.length; }
  V.players.forEach(p => {
    const R = S.players.find(x => x.pid === p.pid);
    if (S.phase !== "final" && p.pid !== pid) delete p.obj;
    else if (p.obj) { p.objTxt = objText(S, R.obj); p.objOk = objDone(S, R); }
    if (R.sq && S.g) { p.str = Math.round(strength(lineup(R.sq)) * 10) / 10; p.terr = owned(S, p.pid).length; p.inc = income(S, p.pid).v; }
  });
  if (V.g && S.phase === "game") V.g.can = S.g.turn === pid && S.g.step === "turn" ? attackable(S, pid) : [];
  return V;
}
if (typeof module !== "undefined") module.exports = { DEF, newGame, applyAction, gameTick, view, P, owned, attackable, simulate, lineup, strength };
