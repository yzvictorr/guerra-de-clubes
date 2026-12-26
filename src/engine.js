/* ===== Guerra de Clubes: regras (roda no servidor) ===== */
const PISO = 74; // elencos equilibrados: força média mínima dos 11 melhores (medido: um clube pequeno vence perto de 25% numa sala de 4)
const DEF = { win: "obj", tTurn: 45, bal: 1, ally: 1, fin: 1, ev: 1, emb: 1, mapa: "sede" }; // mapa: "sede" (cada um só com a sede, o resto se conquista) ou "div" (dividido, como no War)
const MAX_PLAYERS = 16;
const COLORS = ["#f7c948", "#3fa9f5", "#ff4d61", "#19c37d", "#a98bff", "#ff8a3d", "#2fe0c0", "#ff9ecb", "#ffffff", "#8d99ae", "#1e6bd6", "#9be15d", "#e056fd", "#ffd6a5", "#b5651d", "#00bbf9"];
const ORDER_MS = 4800, H1_MS = 9400, H2_MS = 9800, PLAN_MS = 15000, HALF_MS = 25000, MAX_SUB = 3, LOC_MPM = 90, LOC_PLAN = 12000, LOC_HALF = 15000, SEDE_R = 32, TREGUA = 3, SQ_MIN = 14, SQ_MAX = 30;
const UFI = {}; UFS.forEach((u, i) => UFI[u[0]] = i);
const POSW = { ATA: 5, SA: 4.5, PE: 4, PD: 4, MEI: 2.6, MC: 2, VOL: 1, LE: .7, LD: .7, ZAG: .6, GOL: 0 };
const DEFP = ["ZAG", "LD", "LE"];
const SEDE_HP = 2; // vitórias necessárias na sede para eliminar um clube

function tlSnap(S, box, f) { box.tl = box.tl || []; const v = {}; S.players.forEach(p => { v[p.pid] = Math.round(f(p)); }); box.tl.push(v); if (box.tl.length > 90) box.tl = box.tl.filter((_, i) => i % 2 === 0 || i === box.tl.length - 1); } // linha do tempo para o gráfico do fim
function rnd(n) { return Math.floor(Math.random() * n); }
function pick(a) { return a[rnd(a.length)]; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function cleanTxt(s, n) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, n); }
function P(S, pid) { return S.players.find(p => p.pid === pid) || (S.g && S.g.loc && S.g.loc[pid]) || undefined; } // "uf:AC" é o time local do Acre
function isOn(S, pid) { return !S.on || S.on[pid] !== 0; }
function addLog(S, txt, t) { S.log.push({ txt, t: t || 0 }); if (S.log.length > 60) S.log.splice(0, S.log.length - 60); }
function fx(S, o, t) { S.fxN = (S.fxN || 0) + 1; S.fxl = (S.fxl || []).concat([Object.assign({ id: S.fxN, t }, o)]).slice(-8); }
function alive(S) { return S.players.filter(p => !p.out); }
function owned(S, pid) { return Object.keys(S.g.own).filter(u => S.g.own[u] === pid); }
function eff(x) { return x.ovr - 3 * (x.fat || 0); }
function price(o) { return Math.round(10 + Math.pow(Math.max(0, o - 62), 2) * 0.5); }
function clubOf(p) { return TODOS[p.club] || TODOS[0]; }
function semDono(S) { return S.g.loc ? Object.keys(S.g.own).filter(u => !S.g.own[u]) : []; }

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
function tregua(S) { return !!S.g.loc && S.g.round <= TREGUA; } // nas primeiras rodadas ninguém ataca sede: todo mundo consegue sair de casa
function attackable(S, pid) {
  const mine = owned(S, pid), out = new Set();
  mine.forEach(u => ADJ[u].forEach(v => { const o = S.g.own[v]; if (o ? o !== pid && !(tregua(S) && P(S, o).sede === v) : S.g.loc) out.add(v); }));
  if (S.g.extra && S.g.atk) { const v = S.g.atk[pid], D = v && S.g.own[v] && P(S, S.g.own[v]); if (D && D.sede === v) out.delete(v); } // a mesma sede não leva dois ataques na mesma vez
  if (semDono(S).length && ![...out].some(v => !S.g.own[v])) voo(S, mine).forEach(v => out.add(v));
  return [...out];
}
function voo(S, mine) { // voo fretado: quem ficou cercado pode atacar os estados sem dono mais próximos
  const seen = new Set(mine); let q = mine.slice();
  while (q.length) { const nx = []; q.forEach(u => ADJ[u].forEach(v => { if (!seen.has(v)) { seen.add(v); nx.push(v); } })); const L = nx.filter(v => !S.g.own[v]); if (L.length) return L; q = nx; }
  return [];
}
function income(S, pid) {
  const mine = new Set(owned(S, pid)); let v = 0;
  mine.forEach(u => v += UFS[UFI[u]][5]);
  if (S.g.loc) { const p = P(S, pid); if (mine.has(p.sede)) v += SEDE_R - UFS[UFI[p.sede]][5]; } // a sede rende igual para todos, senão quem sai de um estado rico dispara
  return { v, regs: [] }; // sem bônus por região
}

/* ---------- objetivos ---------- */
function cntN(S) { const n = S.players.length; return n <= 3 ? 18 : n <= 5 ? 15 : 12; }
function objDone(S, p) {
  const O = new Set(owned(S, p.pid)), all = r => REGIONS[r][1].every(u => O.has(u)), o = p.obj;
  if (!o) return false;
  if (o.m2) { // objetivos do modo "só a sede"
    const d = OBJS2.find(x => x.id === o.id), k = (d.ufs || []).filter(u => O.has(u)).length;
    if (o.id === "cnt") return O.size >= o.N;
    if (o.id === "big") return k >= 3 && O.size >= o.N;
    if (o.id !== "kill") return k >= o.N;
  }
  if (o.id === "ne") return all("NE") && O.size >= 12;
  if (o.id === "ses") return all("SE") && all("S");
  if (o.id === "nco") return all("N") && all("CO");
  if (o.id === "cnt") return O.size >= o.N;
  if (o.id === "big") return BIG5.every(u => O.has(u)) && O.size >= 9;
  if (o.id === "kill") { const T = P(S, o.target); if (T && T.out) return T.outBy === p.pid || O.size >= o.N; return false; }
  return false;
}
function metas(S) { const n = S.players.length, i = n <= 2 ? 0 : n <= 3 ? 1 : n <= 5 ? 2 : n <= 8 ? 3 : 4; return { cnt: [14, 12, 11, 10, 8][i], kill: [14, 12, 11, 10, 8][i], ne: [8, 8, 7, 7, 5][i], ses: [6, 6, 5, 5, 4][i], nco: [10, 9, 8, 8, 6][i], big: [11, 10, 9, 8, 7][i] }; }
function objText(S, o) { if (!o) return ""; const base = (o.m2 ? OBJS2 : OBJS).find(x => x.id === o.id).n; return base.replace("{N}", o.N).replace("{R}", o.target ? (clubOf(P(S, o.target) || {}).n || "rival") : ""); }

/* ---------- início ---------- */
function start(S, t) {
  const st = S.settings, order = shuffle(S.players.map(p => p.pid)), taken = new Set(), own = {};
  // sedes: quem divide estado com outro jogador disputa num sorteio quem fica com a sede de verdade
  shuffle(S.players.slice()).forEach(p => { const C = clubOf(p); p.sede = bfsFree(C.uf, taken); taken.add(p.sede); own[p.sede] = p.pid; p.home = C.uf; });
  const rest = shuffle(UFS.map(u => u[0]).filter(u => !taken.has(u))), usedC = new Set(S.players.map(p => p.club)); let loc = null;
  if (st.mapa !== "div") { // cada estado sem dono é defendido por um clube de lá (um dos mais fortes que ninguém escolheu)
    loc = {}; const avg = c => c.sq.map(x => x[2]).sort((a, b) => b - a).slice(0, 11).reduce((a, b) => a + b, 0) / 11;
    rest.forEach(u => {
      own[u] = null;
      const L = TODOS.map((c, i) => ({ c, i })).filter(x => x.c.uf === u && !usedC.has(x.i)).sort((a, b) => avg(b.c) - avg(a.c)), x = pick(L.slice(0, Math.ceil(L.length / 2))), m = avg(x.c);
      const up = Math.round((74.5 - m) * (st.bal === 0 ? 0.3 : 0.5)); // aproxima do nível dos jogadores: os fracos seguem fracos, sem virar goleada certa
      const T = { pid: "uf:" + u, loc: 1, club: x.i, up, color: "#8d9bb4", name: "time local", uf: u }; usedC.add(x.i);
      T.str = Math.round(strength(lineup(locSquad(T))) * 10) / 10; loc[T.pid] = T;
    });
  } else rest.forEach((u, i) => own[u] = order[i % order.length]); // resto do mapa dividido como no War
  const libres = CLUBES.map((c, i) => i).filter(i => !loc || !usedC.has(i) || S.players.some(p => p.club === i)); // times locais ficam com o próprio elenco
  // sorteio de elencos: todos os jogadores de todos os clubes num pote só, separados por posição
  let RPOOL = null;
  if (st.bal === 2) {
    RPOOL = { _all: [], _used: new Set() };
    libres.map(i => CLUBES[i]).forEach(c => c.sq.forEach((x, j) => { const y = [x[0], x[1], x[2], x[3], c.s]; y.k = c.s + j; (RPOOL[x[1]] = RPOOL[x[1]] || []).push(y); }));
    Object.keys(RPOOL).forEach(k => { if (Array.isArray(RPOOL[k]) && k !== "_all") shuffle(RPOOL[k]); });
    RPOOL._all = shuffle(Object.keys(RPOOL).filter(k => Array.isArray(RPOOL[k]) && k !== "_all").reduce((a, k) => a.concat(RPOOL[k]), []));
  }
  S.players.forEach(p => {
    const C = clubOf(p); p.out = false; p.outBy = null; p.hp = SEDE_HP; p.hpHit = 0; p.money = 60; p.wins = 0; p.losses = 0; p.draws = 0; p.picks = 0; p.trai = 0;
    delete p.exile; if (p.sede !== C.uf) { p.money += 25; p.exile = 1; }
    if (st.bal === 2) { // elenco sorteado: mesmas posições do clube, jogadores tirados de todos os clubes
      const draw = pos => { for (const L of [RPOOL[pos] || [], RPOOL._all]) while (L.length) { const y = L.pop(); if (!RPOOL._used.has(y.k)) { RPOOL._used.add(y.k); return y; } } return null; };
      p.sq = C.sq.map(x => { const y = draw(x[1]); return y ? mk(y[0], y[1], y[2], y[3], y[4]) : mk(x[0], x[1], x[2], x[3], C.s); });
    } else p.sq = C.sq.map(x => mk(x[0], x[1], x[2], x[3], C.s));
    if (st.bal === 1) { const m = top11avg(p.sq), d = Math.max((74.5 - m) * 0.7, PISO - m); // PISO: clube pequeno também briga
      p.sq.forEach(x => x.ovr = Math.max(48, Math.min(94, Math.round(x.ovr + d)))); }
    fillSquad(S, p);
  });
  // agentes livres: jogadores dos clubes que ninguém escolheu
  const pool = [];
  if (RPOOL) libres.map(i => CLUBES[i]).forEach(c => c.sq.forEach((x, j) => { if (!RPOOL._used.has(c.s + j)) pool.push([x[0], x[1], x[2], x[3], c.s]); }));
  else CLUBES.forEach((c, i) => { if (!usedC.has(i)) c.sq.forEach(x => pool.push([x[0], x[1], x[2], x[3], c.s])); });
  S.g = { own, order: [], turnI: -1, turn: null, round: 0, step: "order", dl: 0, pool: shuffle(pool), market: [], match: null, pickS: null, hist: [], atk: {}, allies: [], offers: {} };
  if (loc) S.g.loc = loc;
  // objetivos secretos (que ainda não estejam cumpridos)
  if (st.win === "obj") S.players.forEach(p => {
    for (let k = 0; k < 30; k++) {
      const o = pick(loc ? OBJS2 : OBJS), others = S.players.filter(x => x.pid !== p.pid); const ob = loc ? { id: o.id, N: metas(S)[o.id], m2: 1 } : { id: o.id, N: cntN(S) };
      if (o.id === "kill") { if (!others.length || loc && others.length < 2) continue; ob.target = pick(others).pid; }
      p.obj = ob; if (!objDone(S, p)) break;
    }
  });
  addLog(S, loc ? "Começou a Guerra de Clubes! Cada um sai da própria sede; os outros estados têm time para defender." : "Começou a Guerra de Clubes! O mapa foi dividido.", t);
  newRound(S, t);
}
function locSquad(T) { const C = clubOf(T); return C.sq.map(x => mk(x[0], x[1], x[2] + T.up, x[3], C.s)); } // só vira elenco na hora do jogo
function refreshMarket(S) {
  // cada clube tem o seu mercado: 3 agentes livres + 1 estrela internacional
  const G = S.g; Object.values(G.mk || {}).forEach(L => L.forEach(x => { if (!x.star) G.pool.push([x.n, x.pos, x.ovr, x.age, x.from]); })); G.market = []; G.mk = {}; // quem ninguém contratou volta para o fim da fila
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
  const inc = [], rec = semDono(S).length ? 2 : 1; // com dois ataques por rodada, o elenco também descansa em dobro
  alive(S).forEach(p => {
    const I = income(S, p.pid); p.money += I.v; inc.push({ pid: p.pid, v: I.v, regs: I.regs });
    p.sq.forEach(x => { x.fat = Math.max(0, (x.fat || 0) - rec); if (x.inj) x.inj--; });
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
    G.turn = p.pid; G.step = "turn"; G.extra = 0; G.dois = semDono(S).length ? 1 : 0; G.match = null; G.pickS = null; G.dl = t + S.settings.tTurn * 1000; return;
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
/* estilos: cada um ganha de um e perde de outro (pedra, papel e tesoura) */
const STYLES = ["press", "posse", "contra"], BEATS = { press: "posse", posse: "contra", contra: "press" }, STY_BONUS = 2.5;
function simInit(A, D, uf, opt) {
  opt = opt || {};
  const big = !opt.neutral && UFS[UFI[uf]][6], sede = !opt.neutral && D.sede === uf, snap = x => ({ id: x.id, n: x.n, pos: x.pos, ovr: x.ovr, e: eff(x) });
  const home = opt.neutral ? 0 : 0.3 + (big ? 1 : 0) + (sede ? 2 : 0) + (opt.betray ? 2 : 0);
  const back = !opt.neutral && A.home === uf && A.sede !== uf ? 1.5 : 0; // voltar para casa: a torcida empurra
  const M = { a: A.pid, d: D.pid, uf, half: 0, neutral: opt.neutral ? 1 : 0, betray: !!opt.betray, big, sede, home, back, ga: 0, gd: 0, ev: [], red: [null, null], sty: [null, null], hs: [], subs: [0, 0], used: [[], []], pens: null, res: null, xa: lineup(A.sq).map(snap), xd: lineup(D.sq).map(snap) };
  force(M); return M;
}
function force(M) { // força de cada lado agora, sem o estilo
  const s = xi => (xi.filter(x => !x.r).reduce((a, x) => a + x.e, 0) + Math.max(0, 11 - xi.length) * 50 + xi.filter(x => x.r).length * 55) / 11;
  const sa = s(M.xa) + M.back, sd = s(M.xd) + M.home; M.sa = Math.round(sa * 10) / 10; M.sd = Math.round(sd * 10) / 10; return [sa, sd];
}
function playHalf(M, h) {
  let [sa, sd] = force(M); const st = M.sty, edge = st[0] && st[1] ? (BEATS[st[0]] === st[1] ? 0 : BEATS[st[1]] === st[0] ? 1 : null) : null;
  if (edge === 0) sa += STY_BONUS; if (edge === 1) sd += STY_BONUS;
  M.hs.push({ s: st.slice(), edge }); M.half = h;
  const lam = [1.3 * Math.exp((sa - sd) / 8), 1.3 * Math.exp((sd - sa) / 8)], xis = [M.xa, M.xd], from = h === 1 ? 1 : 46, to = h === 1 ? 45 : 90, ev = [], red = [null, null];
  const on = k => xis[k].filter(x => !x.r), g = [M.ga, M.gd];
  [0, 1].forEach(k => {
    if (Math.random() < 0.035) { const pl = pick(on(k).slice(1)); if (pl) { red[k] = from + 4 + rnd(38); ev.push({ m: red[k], k: "red", s: k, id: pl.id, n: pl.n }); } }
    if (Math.random() < 0.5) { const pl = pick(on(k)); if (pl) ev.push({ m: from + 3 + rnd(41), k: "yel", s: k, id: pl.id, n: pl.n }); }
    if (Math.random() < 0.09) { const pl = pick(on(k).slice(1)); if (pl) ev.push({ m: from + 3 + rnd(38), k: "inj", s: k, id: pl.id, n: pl.n }); }
  });
  const goal = (k, m, late) => { g[k]++; const s = scorer(on(k)); ev.push({ m, k: "goal", s: k, id: s.id, n: s.n, late }); };
  for (let m = from; m <= to; m++) [0, 1].forEach(k => {
    let l = lam[k] / 90; if (red[k] != null && m > red[k]) l *= 0.65; if (red[1 - k] != null && m > red[1 - k]) l *= 1.25;
    if (Math.random() < l) goal(k, m);
  });
  if (h === 2 && Math.random() < 0.042) goal(sa > sd ? 0 : 1, 91 + rnd(5), 1);
  ev.sort((a, b) => a.m - b.m);
  const c = [M.ga, M.gd]; ev.forEach(x => { if (x.k === "goal") { c[x.s]++; x.sc = c.slice(); } });
  M.ga = g[0]; M.gd = g[1]; M.ev = M.ev.concat(ev);
  ev.forEach(x => { const y = xis[x.s].find(z => z.id === x.id); if (y && x.k === "red") y.r = 1; if (y && x.k === "inj") { y.i = 1; y.e -= 8; } }); // lesionado que fica em campo rende bem menos
  if (h === 2) {
    if (M.neutral && g[0] === g[1]) { // empate em campo neutro: pênaltis
      const pa = Math.min(0.88, Math.max(0.62, 0.75 + (sa - sd) / 60)), pd = Math.min(0.88, Math.max(0.62, 0.75 + (sd - sa) / 60)); let k1 = 0, k2 = 0, n = 0;
      for (; n < 5 || k1 === k2; n++) { if (Math.random() < pa) k1++; if (Math.random() < pd) k2++; if (n > 20) { k1++; break; } }
      M.pens = [k1, k2];
    }
    M.res = g[0] > g[1] || (M.pens && M.pens[0] > M.pens[1]) ? "a" : g[0] < g[1] || M.pens ? "d" : "x";
  }
}
function simulate(A, D, uf, opt) { const M = simInit(A, D, uf, opt); playHalf(M, 1); playHalf(M, 2); return M; } // jogo direto, sem decisões (Copa do Brasil)
function openMatch(S, M, t) { const G = S.g; G.match = M; M.pl = {}; G.step = "plan"; G.skip = null; G.dl = t + (M.loc ? LOC_PLAN : PLAN_MS); }
function runHalf(S, h, t) { // fecha as escolhas e a bola rola
  const G = S.g, M = G.match;
  [M.a, M.d].forEach((pid, k) => { M.sty[k] = M.pl[pid] || (k && M.loc ? pick(STYLES) : M.sty[k] || pick(STYLES)); }); // o time local pode mudar de estilo no intervalo
  M.pl = {}; playHalf(M, h); G.skip = null; G.step = "match";
  const cut = M.v ? 45 * (150 - M.v) : 0; // contra time local o relógio corre mais rápido
  if (h === 1) { M.t = t; G.dl = t + H1_MS - cut; } else { M.t2 = t; G.dl = t + H2_MS - cut + (M.final ? 2500 : 0); }
}
function subst(S, M, k, out, inn) {
  const T = P(S, k ? M.d : M.a), xi = k ? M.xd : M.xa; if (M.subs[k] >= MAX_SUB) return false;
  const i = xi.findIndex(x => x.id === out), y = T.sq.find(x => x.id === inn); if (i < 0 || !y || xi[i].r || y.inj || y.sus || xi.some(x => x.id === inn) || M.used[k].includes(inn)) return false;
  if ((xi[i].pos === "GOL") !== (y.pos === "GOL")) return false;
  M.used[k].push(out); M.subs[k]++; M.ev.push({ m: 45, k: "sub", s: k, id: y.id, n: y.n, o: xi[i].n });
  xi[i] = { id: y.id, n: y.n, pos: y.pos, ovr: y.ovr, e: eff(y) + 4, nw: 1 }; force(M); return true; // gás novo: quem entra rende +4
}
function allyOf(S, pid) { const x = (S.g.allies || []).find(y => y.a === pid || y.b === pid); return x ? (x.a === pid ? x.b : x.a) : null; }
function attack(S, A, uf, t) {
  const G = S.g, D = P(S, G.own[uf]);
  if (!D) { // estado sem dono: enfrenta o time local
    const T = P(S, "uf:" + uf); T.sq = locSquad(T); const M = simInit(A, T, uf, {}); M.loc = 1; M.v = LOC_MPM; G.atk[A.pid] = uf; return openMatch(S, M, t);
  }
  const betray = allyOf(S, A.pid) === D.pid;
  if (betray) { // traição: a aliança acaba e o traído joga com a torcida revoltada a favor
    G.allies = G.allies.filter(x => !(x.a === A.pid || x.b === A.pid)); A.trai = (A.trai || 0) + 1;
    fx(S, { k: "trai", pid: A.pid, from: D.pid }, t); addLog(S, `TRAIÇÃO! ${clubOf(A).n} rompeu a aliança e atacou ${clubOf(D).n}`, t);
  }
  G.atk[A.pid] = uf; openMatch(S, simInit(A, D, uf, { betray }), t);
}
function settle(S) { // depois do apito: cansaço, suspensões e lesões
  const M = S.g.match;
  [P(S, M.a), P(S, M.d)].forEach((T, k) => {
    const xi = new Set((k ? M.xd : M.xa).map(x => x.id).concat(M.used[k]));
    T.sq.forEach(x => { if (xi.has(x.id)) { if (!k && !M.final) x.fat = Math.min(3, (x.fat || 0) + 1); } else if (x.sus) x.sus--; }); // só quem ATACA cansa (viajou e jogou fora)
    M.ev.forEach(e => { if (e.s !== k) return; const x = T.sq.find(y => y.id === e.id); if (!x) return; if (e.k === "red") x.sus = 1; if (e.k === "inj") x.inj = 1 + rnd(2); });
  });
}
function startFinal(S, t) {
  const G = S.g, L = alive(S).sort((x, y) => owned(S, y.pid).length - owned(S, x.pid).length), A = L[0], D = L[1];
  G.final = 1; const M = simInit(A, D, A.sede, { neutral: true }); M.final = 1; G.turn = null; openMatch(S, M, t);
  fx(S, { k: "final", pid: A.pid, from: D.pid }, t); addLog(S, `MATA-MATA FINAL: ${clubOf(A).n} x ${clubOf(D).n}, campo neutro, quem vencer leva a guerra`, t);
}
function afterMatch(S, t) {
  const G = S.g, M = G.match, A = P(S, M.a), D = P(S, M.d); settle(S);
  if (!M.final) addLog(S, `${clubOf(A).n} ${M.ga} x ${M.gd} ${clubOf(D).n} em ${UFS[UFI[M.uf]][1]}`, t);
  if (M.final) { const W = M.res === "a" ? A : D, L = W === A ? D : A; W.wins++; L.losses++; G.hist.push({ r: G.round, a: M.a, d: M.d, uf: M.uf, ga: M.ga, gd: M.gd, final: 1 }); L.out = true; L.outBy = W.pid; owned(S, L.pid).forEach(u => G.own[u] = W.pid); return finish(S, W.pid, `Dominação total: venceu o mata-mata final: ${M.ga} x ${M.gd}${M.pens ? ` (${M.pens[0]} x ${M.pens[1]} nos pênaltis)` : ""} contra ${clubOf(L).n}`, t); }
  G.hist.push({ r: G.round, a: M.a, d: M.d, uf: M.uf, ga: M.ga, gd: M.gd });
  if (D.loc) { // time local: não leva jogador de ninguém
    if (M.res !== "a") { M.res === "x" ? A.draws++ : A.losses++; fx(S, { k: M.res === "x" ? "hold" : "def", pid: D.pid, uf: M.uf }, t); delete D.sq; return embalo(S, t); }
    A.wins++; G.own[M.uf] = A.pid; M.conq = 1; fx(S, { k: "conq", pid: A.pid, uf: M.uf }, t);
    G.pickS = { by: A.pid, from: D.pid, n: 1, done: [] }; G.step = "pick"; G.dl = t + Math.min(25, S.settings.tTurn) * 1000; return;
  }
  if (M.res === "x") { A.draws++; D.draws++; fx(S, { k: "hold", pid: D.pid, uf: M.uf }, t); return embalo(S, t); }
  const W = M.res === "a" ? A : D, L = W === A ? D : A; W.wins++; L.losses++;
  let n = 1;
  if (W === A) {
    if (D.sede === M.uf && (D.hp || 0) > 1) { // a sede resiste: cai a muralha, o estado continua do dono
      D.hp--; D.hpHit = G.round; fx(S, { k: "wall", pid: A.pid, from: D.pid, uf: M.uf, hp: D.hp }, t);
      addLog(S, `${clubOf(A).n} derrubou a muralha da sede do ${clubOf(D).n}! Mais uma vitória ali elimina o rival.`, t);
      G.pickS = { by: W.pid, from: L.pid, n, done: [] }; G.step = "pick"; G.dl = t + Math.max(20, S.settings.tTurn) * 1000; return;
    }
    G.own[M.uf] = A.pid; M.conq = 1; fx(S, { k: "conq", pid: A.pid, from: D.pid, uf: M.uf }, t);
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
    if (L.loc) { L.sq.forEach(y => G.pool.push([y.n, y.pos, y.ovr, y.age, clubOf(L).s])); delete L.sq; L.fim = 1; }
    else if (L.out) { L.sq.forEach(y => G.pool.push([y.n, y.pos, y.ovr, y.age, clubOf(L).s])); L.sq = []; }
    else fillSquad(S, L);
    embalo(S, t);
  } else G.dl = t + Math.max(20, S.settings.tTurn) * 1000;
  return true;
}
function embalo(S, t) { // segundo ataque da vez: enquanto houver estado sem dono todo mundo tem dois; depois, só no embalo de uma conquista
  const G = S.g, M = G.match, p = M && P(S, M.a);
  if (G.extra || !M || !(G.dois || S.settings.emb && M.conq) || !p || p.out || checkWin(S, t) || !attackable(S, p.pid).length) return S.phase === "game" && !(G.step === "plan" && G.final) ? nextTurn(S, t) : undefined;
  G.extra = G.dois ? 2 : 1; G.turn = p.pid; G.step = "turn"; G.match = null; G.pickS = null; G.dl = t + Math.min(30, S.settings.tTurn) * 1000; if (!G.dois) fx(S, { k: "emb", pid: p.pid }, t);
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
  if (/^uf:/.test(pid)) return false; // ninguém joga pelos times locais
  const p = P(S, pid);
  if (a.t === "join") { if (S.phase !== "lobby") return false; return addPlayer(S, pid, a.name); }
  if (a.t === "chat") { const txt = cleanTxt(a.txt, 200); if (!txt) return false; S.chat.push({ n: p ? p.name : "Visitante", c: p ? p.color : "#8d9bb4", txt, t }); if (S.chat.length > 60) S.chat.splice(0, S.chat.length - 60); return true; }
  if (a.t === "avatar") { if (!p) return false; p.av = cleanTxt(a.av, 7); if (a.lk != null) p.lk = String(a.lk).replace(/[^\d.]/g, "").slice(0, 44); return true; }
  if (!p) return false;
  const host = pid === S.hostPid;
  if (S.phase === "lobby") {
    if (a.t === "leave") { S.players = S.players.filter(x => x.pid !== pid); return true; }
    if (a.t === "rename") { const n = cleanTxt(a.name, 16); if (!n) return false; p.name = n; return true; }
    if (a.t === "kick") { if (!host || a.pid === pid) return false; S.players = S.players.filter(x => x.pid !== a.pid); return true; }
    if (a.t === "club") { const i = +a.v; if (!(i >= 0 && i < TODOS.length) || S.players.some(x => x.pid !== pid && x.club === i)) return false; p.club = i; return true; }
    if (a.t === "set") { if (!host) return false; const opts = { win: ["obj", "dom"], tTurn: [30, 45, 60], bal: [0, 1, 2], ally: [0, 1], fin: [0, 1], ev: [0, 1], emb: [0, 1], mapa: ["sede", "div"] }; if (!opts[a.k]) return false; const v = typeof opts[a.k][0] === "number" ? +a.v : String(a.v); if (!opts[a.k].includes(v)) return false; S.settings[a.k] = v; return true; }
    if (a.t === "start") { if (!host || S.players.length < 2) return false; S.log = []; S.win = null; S.phase = "game"; S.startT = t; start(S, t); return true; }
    return false;
  }
  if (S.phase === "final") { if (a.t === "again" && host) { S.phase = "lobby"; S.g = null; S.win = null; S.players.forEach(x => { delete x.sq; delete x.obj; }); return true; } return false; }
  const G = S.g; if (!G) return false;
  if (a.t === "endgame" && host) { const r = rankAll(S); finish(S, r[0].pid, "O anfitrião encerrou: mais estados no mapa", t); return true; }
  if (S.settings.ally && p && !p.out && !["match", "plan", "half"].includes(G.step)) {
    if (a.t === "ally") { const q = P(S, String(a.to)); if (!q || q.loc || q.out || q.pid === pid || allyOf(S, pid) || allyOf(S, q.pid) || G.offers[q.pid]) return false; G.offers[q.pid] = { from: pid, exp: t + 60000 }; fx(S, { k: "allyask", pid, to: q.pid }, t); addLog(S, `${clubOf(p).n} propôs aliança ao ${clubOf(q).n}`, t); return true; }
    if (a.t === "allyok" || a.t === "allyno") { const o = G.offers[pid]; if (!o) return false; delete G.offers[pid]; const q = P(S, o.from); if (a.t === "allyno" || !q || q.out || allyOf(S, pid) || allyOf(S, q.pid)) { addLog(S, `${clubOf(p).n} recusou a aliança com ${q ? clubOf(q).n : "?"}`, t); return true; }
      G.allies.push({ a: q.pid, b: pid, until: G.round + 2 }); fx(S, { k: "ally", pid: q.pid, to: pid }, t); addLog(S, `Aliança fechada: ${clubOf(q).n} e ${clubOf(p).n} até a rodada ${G.round + 2}`, t); return true; }
  }
  if (G.step === "turn" && pid === G.turn) {
    if (a.t === "buy") { const M = (G.mk && G.mk[pid]) || []; const i = M.findIndex(x => x.id === +a.id); if (i < 0) return false; const x = M[i]; if (p.money < x.price || p.sq.length >= SQ_MAX) return false; p.money -= x.price; M.splice(i, 1); delete x.price; p.sq.push(x); fx(S, { k: "buy", pid, n: x.n, ovr: x.ovr }, t); addLog(S, `${clubOf(p).n} contratou ${x.n} (${x.ovr})`, t); return true; }
    if (a.t === "atk") { const uf = String(a.uf); if (!attackable(S, pid).includes(uf)) return false; attack(S, p, uf, t); return true; }
    if (a.t === "pass" && G.extra) { nextTurn(S, t); return true; } // no embalo, parar não conta como treino
    if (a.t === "pass") { p.sq.forEach(x => x.fat = Math.max(0, (x.fat || 0) - 1)); fx(S, { k: "rest", pid }, t); addLog(S, `${clubOf(p).n} preferiu treinar (elenco descansou)`, t); nextTurn(S, t); return true; }
  }
  if ((G.step === "plan" || G.step === "half") && (pid === G.match.a || pid === G.match.d)) {
    const M = G.match, k = pid === M.a ? 0 : 1;
    if (a.t === "sty") { if (!STYLES.includes(a.v) || M.pl[pid]) return false; M.pl[pid] = a.v; if (M.pl[M.a] && (M.loc || M.pl[M.d])) runHalf(S, G.step === "plan" ? 1 : 2, t); return true; }
    if (a.t === "sub" && G.step === "half" && !M.pl[pid]) return subst(S, M, k, +a.out, +a.in);
    return false;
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
  if (G.step === "match" && t >= G.dl) { G.skip = null; if (G.match.half === 1) { G.step = "half"; G.dl = t + (G.match.loc ? LOC_HALF : HALF_MS); G.match.pl = {}; } else afterMatch(S, t); return true; }
  if (G.step === "plan" || G.step === "half") {
    const M = G.match, wait = (M.loc ? [M.a] : [M.a, M.d]).filter(x => !M.pl[x] && isOn(S, x)); // quem está offline não segura o jogo
    if (!wait.length || t >= G.dl) { runHalf(S, G.step === "plan" ? 1 : 2, t); return true; }
  }
  if (G.step === "pick") { if (!isOn(S, G.pickS.by) && G.dl - t > 4000) { G.dl = t + 4000; return true; } if (t >= G.dl) { const L = P(S, G.pickS.from), b = bestPick(L); if (b) doPick(S, b.id, t); else nextTurn(S, t); return true; } }
  return false;
}
function view(S, pid) {
  const V = JSON.parse(JSON.stringify(S)); delete V.seqs; V.seq = (S.seqs || {})[pid] || 0;
  if (V.g) { delete V.g.pool; delete V.g.wi; V.g.poolN = S.g.pool.length; }
  V.players.forEach(p => {
    const R = S.players.find(x => x.pid === p.pid);
    if (S.phase !== "final" && p.pid !== pid) delete p.obj;
    else if (p.obj) { p.objTxt = objText(S, R.obj); p.objOk = objDone(S, R); const d = R.obj.m2 && S.g && OBJS2.find(x => x.id === R.obj.id); if (d) { const O = owned(S, p.pid); p.objP = [d.ufs && d.id !== "big" ? O.filter(u => d.ufs.includes(u)).length : O.length, R.obj.N]; } }
    if (R.sq && S.g) { p.str = Math.round(strength(lineup(R.sq)) * 10) / 10; p.terr = owned(S, p.pid).length; p.inc = income(S, p.pid).v; }
  });
  if (V.g && V.g.match && V.g.match.pl) { const q = V.g.match.pl; V.g.match.chosen = Object.keys(q); V.g.match.pl = q[pid] ? { [pid]: q[pid] } : {}; } // o estilo do rival é segredo até a bola rolar
  if (V.g && S.phase === "game") V.g.can = S.g.turn === pid && S.g.step === "turn" ? attackable(S, pid) : [];
  if (V.g && V.g.loc) V.g.treg = tregua(S) ? TREGUA : 0;
  return V;
}
if (typeof module !== "undefined") module.exports = { DEF, newGame, applyAction, gameTick, view, P, owned, attackable, simulate, simInit, playHalf, lineup, strength, BEATS, semDono };
