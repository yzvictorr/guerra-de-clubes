/* não redesenha a tela no meio de um toque/clique (senão o botão some e o clique se perde) */
const HOLD = { down: false, pend: false, at: 0 };
function holdRender(fn) { if (HOLD.down && Date.now() - HOLD.at < 1500) { HOLD.pend = fn; return true; } return false; }
document.addEventListener("pointerdown", () => { HOLD.down = true; HOLD.at = Date.now(); }, true);
["pointerup", "pointercancel"].forEach(ev => document.addEventListener(ev, () => { HOLD.down = false; if (HOLD.pend) { const f = HOLD.pend; HOLD.pend = false; setTimeout(f, 40); } }, true));
/* ================= Guerra de Clubes: telas e rede ================= */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
const MYPID = store("gc_pid") || (() => { const p = "p" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); store("gc_pid", p); return p; })();
/* ---------- camisas (avatar dos jogadores): padrões de clubes de verdade, sem escudo ---------- */
// [padrão, cor 1, cor 2, cor 3, clube] · v listras verticais, h horizontais, s faixa diagonal, c faixa central, b faixa no peito, m mangas, x metades, p lisa
const AVKITS = [
  ["h", "#c8102e", "#111111", "", "Flamengo"], ["p", "#ffffff", "#111111", "", "Corinthians"], ["p", "#006437", "#ffffff", "", "Palmeiras"], ["b", "#ffffff", "#e30613", "#111111", "São Paulo"],
  ["p", "#ffffff", "#111111", "", "Santos"], ["s", "#111111", "#ffffff", "", "Vasco"], ["v", "#8a1538", "#00613c", "#ffffff", "Fluminense"], ["v", "#111111", "#ffffff", "", "Botafogo"],
  ["v", "#0d80bf", "#111111", "#ffffff", "Grêmio"], ["p", "#e30613", "#ffffff", "", "Internacional"], ["v", "#ffffff", "#111111", "", "Atlético-MG"], ["p", "#0033a0", "#ffffff", "", "Cruzeiro"],
  ["b", "#ffffff", "#0055a4", "#e30613", "Bahia"], ["h", "#d0101b", "#0b3d91", "#ffffff", "Fortaleza"], ["h", "#d71920", "#111111", "", "Sport"], ["v", "#c8102e", "#111111", "", "Athletico-PR"],
  ["v", "#111111", "#ffffff", "", "Ceará"], ["h", "#cc1010", "#111111", "", "Vitória"],
  ["p", "#ffffff", "#e8c400", "", "Real Madrid"], ["v", "#a50044", "#004d98", "", "Barcelona"], ["p", "#6cabdd", "#ffffff", "", "Manchester City"], ["p", "#c8102e", "#ffffff", "", "Liverpool"],
  ["p", "#da291c", "#111111", "", "Manchester United"], ["m", "#ef0107", "#ffffff", "", "Arsenal"], ["p", "#034694", "#ffffff", "", "Chelsea"], ["p", "#dc052d", "#ffffff", "", "Bayern"],
  ["c", "#0a1d4a", "#d0101b", "#ffffff", "PSG"], ["v", "#ffffff", "#111111", "", "Juventus"], ["v", "#d0101b", "#111111", "", "Milan"], ["v", "#0a4aa6", "#111111", "", "Inter de Milão"],
  ["p", "#fde100", "#111111", "", "Borussia Dortmund"], ["v", "#d0101b", "#ffffff", "", "Atlético de Madrid"], ["p", "#e30613", "#ffffff", "", "Benfica"], ["v", "#1d4fa8", "#ffffff", "", "Porto"]
];
const AVKITS_BR = 18; // as 18 primeiras são do Brasil
function kitIdx(av, name) { const m = /^k(\d+)$/.exec(av || ""); if (m && AVKITS[+m[1]]) return +m[1]; let h = 0; for (const c of String(name || av || "?")) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % AVKITS.length; }
function kitSVG(k, txt) {
  const [pat, c1, c2, c3x] = AVKITS[k] || AVKITS[0], c3 = c3x || c2, id = "kt" + (kitSVG.n = (kitSVG.n || 0) + 1);
  const SH = "M30 12 L42 8 Q50 16 58 8 L70 12 L92 26 L82 44 L72 38 L72 92 L28 92 L28 38 L18 44 L8 26 Z";
  let d = "";
  if (pat === "v") for (let i = 1; i < 9; i += 2) d += `<rect x="${i * 11.1}" y="0" width="11.1" height="100" fill="${c3x && i % 4 === 3 ? c3 : c2}"/>`;
  if (pat === "h") for (let i = 1; i < 8; i += 2) d += `<rect x="0" y="${8 + i * 11}" width="100" height="11" fill="${c3x && i % 4 === 3 ? c3 : c2}"/>`;
  if (pat === "s") d = `<path d="M18 20 L34 8 L86 92 L70 92 Z" fill="${c2}"/>`;
  if (pat === "c") d = `<rect x="40" y="0" width="20" height="100" fill="${c2}"/>${c3x ? `<rect x="37" y="0" width="3" height="100" fill="${c3}"/><rect x="60" y="0" width="3" height="100" fill="${c3}"/>` : ""}`;
  if (pat === "b") d = c3x ? `<rect x="0" y="38" width="100" height="7" fill="${c2}"/><rect x="0" y="45" width="100" height="4" fill="#ffffff"/><rect x="0" y="49" width="100" height="7" fill="${c3}"/>` : `<rect x="0" y="40" width="100" height="16" fill="${c2}"/>`;
  if (pat === "m") d = `<path d="M70 12 L92 26 L82 44 L72 38 Z M30 12 L8 26 L18 44 L28 38 Z" fill="${c2}"/>`;
  if (pat === "x") d = `<rect x="50" y="0" width="50" height="100" fill="${c2}"/>`;
  const light = pat === "p" && /^#(f|e|6c|fd)/i.test(c1);
  const t = txt ? `<text x="50" y="75" text-anchor="middle" font-family="Archivo, Inter, sans-serif" font-weight="900" font-size="32" fill="${light ? "#111" : "#fff"}" stroke="rgba(0,0,0,.5)" stroke-width="${light ? 0 : 1.2}">${String(txt).replace(/[<>&"]/g, "")}</text>` : "";
  return `<svg class="kit" viewBox="4 4 92 92" aria-hidden="true"><defs><clipPath id="${id}"><path d="${SH}"/></clipPath></defs><path d="${SH}" fill="${c1}"/><g clip-path="url(#${id})">${d}</g><path d="M44 8 Q50 16 56 8 L58 9 Q50 22 42 9Z" fill="${pat === "p" ? c2 : "#fff"}"/><path d="${SH}" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="2.5"/>${t}</svg>`;
}
function kitIni(name) { const w = String(name || "?").trim().split(/\s+/); return ((w[0] || "?")[0] + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase(); }
/* camisa de um jogador da sala (p = {av, name}) */
function AV(p) { return p ? kitSVG(kitIdx(p.av, p.name), kitIni(p.name)) : kitSVG(0, "?"); }
/* seletor de camisa da tela inicial: Brasil e Europa */
const KSHORT = { "Manchester City": "Man. City", "Manchester United": "Man. United", "Inter de Milão": "Inter", "Borussia Dortmund": "Dortmund", "Atlético de Madrid": "Atl. Madrid", "Internacional": "Inter-RS", "Athletico-PR": "Athletico" };
function kitPicker(cur, name) {
  const k = /^k\d+$/.test(cur || "") ? kitIdx(cur, name) : -1, ini = kitIni(name || "?");
  const b = i => `<button type="button" class="${i === k ? "on" : ""}" data-a="av" data-k="k${i}" title="${AVKITS[i][4]}" aria-label="Camisa do ${AVKITS[i][4]}">${kitSVG(i, ini)}<small>${KSHORT[AVKITS[i][4]] || AVKITS[i][4]}</small></button>`;
  const all = AVKITS.map((_, i) => i);
  return `<div class="kitg"><span class="kitl">🇧🇷 Brasil</span><div class="kits">${all.slice(0, AVKITS_BR).map(b).join("")}</div><span class="kitl">🇪🇺 Europa</span><div class="kits">${all.slice(AVKITS_BR).map(b).join("")}</div>${k >= 0 ? `<span class="kitsel">Você vai jogar com a camisa do <b>${AVKITS[k][4]}</b></span>` : ""}</div>`;
}

/* ---------- troca a tela sem derrubar o campo em que a pessoa está digitando ---------- */
function setApp(html, root) {
  root = root || document.getElementById("app");
  const ae = document.activeElement;
  const typing = ae && ae.id && root.contains(ae) && (ae.tagName === "TEXTAREA" || (ae.tagName === "INPUT" && /^(text|search|email|tel|url|password|)$/.test(ae.type || "")));
  if (!typing) { root.innerHTML = html; return; }
  const tmp = root.cloneNode(false); tmp.innerHTML = html;
  const nw = tmp.querySelector("#" + (window.CSS && CSS.escape ? CSS.escape(ae.id) : ae.id));
  if (!nw || nw.tagName !== ae.tagName) { root.innerHTML = html; return; }
  const sync = (o, n) => { for (const a of [...o.attributes]) if (!n.hasAttribute(a.name) && a.name !== "value") o.removeAttribute(a.name); for (const a of [...n.attributes]) if (a.name !== "value" && o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value); };
  const walk = (o, n) => {
    if (o === ae) { sync(o, n); return true; }
    const nk = [...n.childNodes], ki = nk.findIndex(c => c === nw || (c.contains && c.contains(nw)));
    const ok = [...o.childNodes].find(c => c === ae || (c.contains && c.contains(ae)));
    if (ki < 0 || !ok || ok.nodeName !== nk[ki].nodeName) return false;
    for (const c of [...o.childNodes]) if (c !== ok) o.removeChild(c);
    nk.forEach((c, i) => { if (i < ki) o.insertBefore(c, ok); else if (i > ki) o.appendChild(c); });
    if (o !== root) sync(o, n);
    return walk(ok, nk[ki]);
  };
  if (!walk(root, tmp)) root.innerHTML = html;
}

const ORDER_MS = 4800, MATCH_MS = 17000, M0 = 1500, MPM = 150;
const UFI = {}; UFS.forEach((u, i) => UFI[u[0]] = i);
let S = null;
const UI = { name: store("gc_name") || "", err: "", invite: "", rules: false, mute: !!store("gc_mute"), leaveAsk: false, tab: "mapa", sel: null, fxSeen: 0, sqOf: null };
const NET = { ws: null, code: null, seq: Date.now(), queue: [], tries: 0, hb: null, off: 0, joined: false };

function me() { return S ? S.players.find(p => p.pid === MYPID) : null; }
function isHost() { return !!S && S.hostPid === MYPID; }
function now() { return Date.now() + (NET.off || 0); }
function pl(pid) { return (S && S.players.find(p => p.pid === pid)) || { name: "?", color: "#8d9bb4", av: "", club: 0 }; }
function cl(p) { return CLUBES[(p && p.club) || 0] || CLUBES[0]; }
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 2600); }
function isMobile() { return window.innerWidth < 900; }
function online(pid) { return !S.on || S.on[pid] !== 0; }
function tag(pid, extra) { const p = pl(pid); return `<span class="tagw" style="--c:${p.color}"><i class="av">${AV(p)}</i>${esc(p.name)}${extra || ""}</span>`; }
function dlEl(d) { return d ? `<b class="clock num" data-dl="${d}">–</b>` : ""; }
function animDelay(t0) { return `animation-delay:${-Math.max(0, now() - t0)}ms`; }
function seg(key, cur, opts, dis) { return `<div class="seg">${opts.map(([v, t]) => `<button data-a="set" data-k="${key}" data-v="${v}" class="${String(cur) === String(v) ? "on" : ""}" ${dis ? "disabled" : ""}>${t}</button>`).join("")}</div>`; }
function crest(C, cls) { return `<span class="crw ${cls || ""}"><span class="crf" style="--a:${C.a};--b:${C.b}">${esc(C.s)}</span><img src="https://tmssl.akamaized.net/images/wappen/head/${C.id}.png" alt="" loading="lazy" onerror="this.remove()"></span>`; }
function money(v) { return `R$ ${Math.round(v)} mi`; }
function ufN(u) { return UFS[UFI[u]][1]; }

/* ---------- rede ---------- */
function act(a) { if (!S) return; NET.seq++; const it = { s: NET.seq, a }; NET.queue.push(it); srvSend({ t: "in", q: [it] }); return true; }
function srvUrl(code) { return String(window.CG_SERVER).replace(/^http/, "ws").replace(/\/+$/, "") + "/room/" + code; }
function srvSend(o) { try { if (NET.ws && NET.ws.readyState === 1) NET.ws.send(JSON.stringify(o)); } catch (e) { } }
function srvConnect(code, create) {
  NET.code = code; store("gc_last", code);
  let ws; try { ws = new WebSocket(srvUrl(code)); } catch (e) { return srvRetry(); }
  NET.ws = ws;
  ws.onopen = () => { NET.tries = 0; ws.send(JSON.stringify({ t: "hello", pid: MYPID, code, create: create ? { name: UI.name } : undefined })); if (NET.queue.length) srvSend({ t: "in", q: NET.queue }); };
  ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } onSrv(m); };
  ws.onclose = () => { if (NET.ws === ws) { NET.ws = null; srvRetry(); } };
  clearInterval(NET.hb); NET.hb = setInterval(() => srvSend({ t: "hb" }), 15000);
}
function srvRetry() { if (!NET.code) return; NET.tries++; setTimeout(() => { if (NET.code && !NET.ws) srvConnect(NET.code, false); }, Math.min(8000, 600 * NET.tries)); }
function onSrv(m) {
  if (m.t === "nf") { UI.err = "Sala não encontrada. Confira o código."; leaveRoom(); return; }
  if (m.t === "taken") { UI.err = "Esse código já está em uso. Tente de novo."; leaveRoom(); return; }
  if (m.t === "S") {
    const prev = S; S = m.S; if (S.now) NET.off = S.now - Date.now();
    NET.queue = NET.queue.filter(it => it.s > (S.seq || 0));
    if (S.phase === "lobby" && !me() && !NET.joined && S.players.length < 8) { NET.joined = true; act({ t: "join", name: UI.name }); }
    if (me() && store("gc_av") && (me().av || "") !== store("gc_av")) act({ t: "avatar", av: store("gc_av") });
    if (prev && prev.phase !== S.phase) window.scrollTo(0, 0);
    if (!prev) UI.fxSeen = Math.max(0, ...(S.fxl || []).map(f => f.id));
    if (S.g && (S.g.step !== "turn" || S.g.turn !== MYPID)) UI.sel = null;
    rememberRoom(); render(); effects(prev);
  }
}
function rooms() { try { return JSON.parse(store("gc_rooms") || "[]").filter(r => Date.now() - r.t < 2 * 864e5); } catch (e) { return []; } }
function rememberRoom() { if (!S || !me()) return; const L = rooms().filter(r => r.code !== S.code); L.unshift({ code: S.code, t: Date.now() }); store("gc_rooms", JSON.stringify(L.slice(0, 4))); }
function leaveRoom() { UI.invite = ""; if (NET.ws && S && S.phase === "lobby" && me()) act({ t: "leave" }); if (NET.ws) { srvSend({ t: "bye" }); try { NET.ws.close(); } catch (e) { } } NET.ws = null; NET.code = null; NET.joined = false; NET.queue = []; S = null; store("gc_last", null); history.replaceState(null, "", location.pathname); render(); }
function newCode() { const A = "ABCDEFGHJKLMNPQRSTUVWXYZ"; let c = ""; for (let i = 0; i < 4; i++) c += A[Math.floor(Math.random() * A.length)]; return c; }
function roomLink(code) { return location.origin + location.pathname + "?sala=" + code; }
async function copyLink() { const url = roomLink(S.code); if (navigator.share && isMobile()) { try { await navigator.share({ title: "Guerra de Clubes", text: "Bora jogar! Sala " + S.code, url }); return; } catch (e) { } } try { await navigator.clipboard.writeText(url); toast("Link da sala copiado! Manda pros amigos."); } catch (e) { toast(url); } }

/* ---------- ícones ---------- */
const IC = {
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
  sound: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>', mute: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6M21 9l-5 6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>', exit: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>',
  qr: '<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 13v4M8 20h8M9 17h6"/>'
};
function ic(n, cls) { return `<svg class="ic ${cls || ""}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ""}</svg>`; }
const LOGO = `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="lgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a9a"/><stop offset="1" stop-color="#d8243c"/></linearGradient></defs>
<rect x="8" y="8" width="104" height="104" rx="26" fill="#0b1426" stroke="url(#lgg)" stroke-width="5"/>
<path d="M60 22 L92 40 V76 L60 96 L28 76 V40 Z" fill="#162746" stroke="#3a5280" stroke-width="2"/>
<path d="M60 22 L92 40 L60 58 L28 40Z" fill="#ff4d61" opacity=".9"/><path d="M60 58 L92 40 V76 L60 96Z" fill="#3fa9f5" opacity=".85"/><path d="M60 58 V96 L28 76 V40Z" fill="#f7c948" opacity=".85"/>
<path d="M44 30 l32 52 M76 30 l-32 52" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`;

/* ---------- moldura ---------- */
function render() {
  if (holdRender(render)) return;
  const ae = document.activeElement, keep = ae && ae.id ? { id: ae.id, s: ae.selectionStart } : null;
  const key = S ? S.phase : "home"; const changed = key !== render.key, sy = changed ? 0 : window.scrollY; render.key = key;
  const ch = document.querySelector(".chat .msgs"), atBottom = !ch || ch.scrollHeight - ch.scrollTop - ch.clientHeight < 40;
  setApp(topBar() + `<main class="wrap ${changed ? "enter" : ""}">${S ? room() : homeView()}</main>` + (UI.rules ? rulesModal() : "") + (UI.qr ? qrModal() : "") + (UI.sqOf && S && S.g ? squadModal(UI.sqOf) : ""));
  if (UI.qr) drawQR();
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.focus(); if (keep.s != null && el.setSelectionRange) try { el.setSelectionRange(keep.s, keep.s); } catch (e) { } } }
  window.scrollTo(0, sy);
  const ch2 = document.querySelector(".chat .msgs"); if (ch2 && atBottom) ch2.scrollTop = ch2.scrollHeight;
  clocks(); liveMatch();
}
function topBar() {
  const mob = isMobile();
  const code = S ? `<span class="chip">${mob ? "" : "Sala "}<b>${esc(S.code)}</b>${mob ? "" : `<button class="btn sm ghost icb" data-a="copy">${ic("link")} Link</button>`}</span>` : "";
  const rd = S && S.phase === "game" ? `<span class="chip">Rodada <b class="num">${S.g.round}${S.settings.rounds ? "/" + S.settings.rounds : ""}</b></span>` : "";
  return `<header class="top"><div class="wrap"><div class="brand" data-a="home">${LOGO}${S && mob ? "" : `<span>Guerra <b>de Clubes</b></span>`}</div>${code}${mob ? "" : rd}<span class="spacer"></span>
    <button class="btn sm ghost icb" data-a="mute">${ic(UI.mute ? "mute" : "sound")}</button><button class="btn sm ghost icb" data-a="rules">${ic("help")}${mob ? "" : " Regras"}</button>
    ${S ? `<button class="btn sm ${UI.leaveAsk ? "red" : "ghost"} icb" data-a="leave">${ic("exit")}${UI.leaveAsk ? " Sair mesmo?" : mob ? "" : " Sair"}</button>` : ""}</div></header>`;
}
function room() {
  const spect = !me() ? `<div class="flash" style="margin-top:14px">👀 ${S.phase === "lobby" ? "Entrando na sala..." : "A partida já começou: você está assistindo."}</div>` : "";
  if (S.phase === "lobby") return spect + lobbyView();
  if (S.phase === "final") return spect + finalView();
  return spect + gameView();
}
function chatBox() { return `<div class="card chat col"><h3>Resenha</h3><div class="msgs">${(S.chat || []).map(c => `<div><b style="color:${c.c}">${esc(c.n)}:</b> ${esc(c.txt)}</div>`).join("") || `<span class="muted small">Ninguém falou nada ainda.</span>`}</div><div class="row"><input type="text" id="chatin" maxlength="200" placeholder="Mensagem" style="flex:1" autocomplete="off"><button class="btn sm" data-a="chat">Enviar</button></div></div>`; }

/* ---------- mapa ---------- */
function hexPath(cx, cy, r) { let d = ""; for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - 90); d += (i ? "L" : "M") + (cx + r * Math.cos(a)).toFixed(2) + " " + (cy + r * Math.sin(a)).toFixed(2); } return d + "Z"; }
function mapSVG(own, opts) {
  opts = opts || {}; const U = 60, R = 0.56 * U, ox = 0.8, oy = 0.75, W = 11.25 * U, H = 11 * U;
  const X = u => (u[2] + ox) * U, Y = u => (u[3] + oy) * U;
  let lines = "", tiles = "", regl = "", land = "";
  const done = new Set();
  UFS.forEach(u => land += `<circle cx="${X(u)}" cy="${Y(u)}" r="${U * 0.98}"/>`);
  const RCOL = { N: "#2fbf71", NE: "#ff9f1c", CO: "#c77dff", SE: "#3fa9f5", S: "#ff4d61" };
  let zones = ""; UFS.forEach(u => zones += `<circle cx="${X(u)}" cy="${Y(u)}" r="${U * 0.92}" fill="${RCOL[u[4]]}"/>`);
  const mo = me() && me().obj, objUF = new Set(mo ? ({ ne: REGIONS.NE[1], ses: REGIONS.SE[1].concat(REGIONS.S[1]), nco: REGIONS.N[1].concat(REGIONS.CO[1]), big: BIG5 }[mo.id] || []) : []);
  UFS.forEach(u => ADJ[u[0]].forEach(v => { const k = [u[0], v].sort().join(); if (done.has(k)) return; done.add(k); const w = UFS[UFI[v]]; const same = own && own[u[0]] && own[u[0]] === own[v]; lines += `<line x1="${X(u)}" y1="${Y(u)}" x2="${X(w)}" y2="${Y(w)}" class="adj ${same ? "same" : ""}" ${same ? `style="--c:${pl(own[v]).color}"` : ""}/>`; }));
  const RL = { N: [2.2, -0.35], NE: [8.6, 0.55], CO: [2.6, 5.4], SE: [8.55, 8.45], S: [3.2, 9.4] };
  Object.entries(RL).forEach(([r, [x, y]]) => regl += `<text class="regl" style="fill:${RCOL[r]}" x="${(x + ox) * U}" y="${(y + oy) * U}">${REGIONS[r][0]}</text>`);
  UFS.forEach(u => {
    const o = own ? own[u[0]] : null, p = o ? pl(o) : null, C = p ? cl(p) : null, cx = X(u), cy = Y(u);
    const sede = p && p.sede === u[0], can = opts.can && opts.can.includes(u[0]), sel = opts.sel === u[0], fight = opts.fight === u[0];
    const col = p ? p.color : "#2a3a5a";
    tiles += `<g class="uf ${can ? "can" : ""} ${sel ? "sel" : ""} ${fight ? "fight" : ""} ${p && p.pid === MYPID ? "mine" : ""}" ${can ? `data-a="selUF" data-k="${u[0]}"` : `data-a="infoUF" data-k="${u[0]}"`} style="--c:${col}">
      <path d="${hexPath(cx, cy + 4, R)}" class="hsh"/><path d="${hexPath(cx, cy, R)}" class="hx"/><path d="${hexPath(cx, cy, R - 5)}" class="hin"/>${can || sel ? `<path d="${hexPath(cx, cy, R + 5)}" class="ring"/>` : ""}${objUF.has(u[0]) ? `<path d="${hexPath(cx, cy, R + 9)}" class="objr"/>` : ""}<clipPath id="hc${u[0]}"><path d="${hexPath(cx, cy, R - 6)}"/></clipPath>
      ${C ? `<image href="https://tmssl.akamaized.net/images/wappen/head/${C.id}.png" x="${cx - 12}" y="${cy - 21}" width="24" height="24" preserveAspectRatio="xMidYMid meet" clip-path="url(#hc${u[0]})" class="cimg"/>` : ""}
      <rect x="${cx - 13}" y="${cy + (C ? 7 : -6)}" width="26" height="15" rx="7.5" class="ufb"/><text x="${cx}" y="${cy + (C ? 18.5 : 5.5)}" class="ufs">${u[0]}</text>
      ${sede ? `<text x="${cx + R * 0.62}" y="${cy - R * 0.45}" class="mk">★</text>` : ""}${u[6] ? `<text x="${cx - R * 0.66}" y="${cy - R * 0.42}" class="mk2">🏟️</text>` : ""}${u[7] ? `<text x="${cx - R * 0.66}" y="${cy + R * 0.62}" class="mk2">🌱</text>` : ""}
      <title>${esc(u[1])}${p ? " · " + esc(cl(p).n) : ""}${u[6] ? " · " + esc(u[6]) : ""}</title></g>`;
  });
  const defs = `<defs><radialGradient id="ocn" cx=".55" cy=".45" r=".75"><stop offset="0" stop-color="#12305a"/><stop offset="1" stop-color="#07152b"/></radialGradient><pattern id="grd" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="rgba(255,255,255,.045)" stroke-width="1"/></pattern><filter id="lnd" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="6"/><feComponentTransfer><feFuncA type="table" tableValues="0 0 1 1"/></feComponentTransfer></filter></defs>`;
  return `<svg class="map" viewBox="0 0 ${W} ${H}">${defs}<rect width="${W}" height="${H}" rx="22" fill="url(#ocn)"/><rect width="${W}" height="${H}" rx="22" fill="url(#grd)"/><g class="land" filter="url(#lnd)">${land}</g><g class="land2">${land}</g><g class="zones" filter="url(#lnd)">${zones}</g><text class="cmp" x="${W - 40}" y="${H - 40}">N ↑</text>${regl}${lines}${tiles}</svg>`;
}

/* ---------- início ---------- */
function inviteView() {
  return `<section class="invwrap"><div class="card col play invcard" id="jogar"><span class="kick">Você foi convidado</span><h2>Sala <b class="num">${esc(UI.invite)}</b></h2><label class="f" for="nm">Seu nome<input type="text" id="nm" maxlength="16" value="${esc(UI.name)}" placeholder="Ex.: Igão" autocomplete="off" enterkeyhint="go"></label><div class="f">Sua camisa${kitPicker(store("gc_av"), UI.name)}</div><input type="hidden" id="code" value="${esc(UI.invite)}"><button class="btn gold big" data-a="join">Entrar na sala</button><div class="err">${esc(UI.err)}</div><button class="btn sm ghost" data-a="noinv">Ver o jogo ou criar outra sala</button></div></section>`;
}
function homeView() {
  if (UI.invite && !NET.code) return inviteView();
  const fake = {}; const cols = ["#ff4d61", "#3fa9f5", "#f7c948", "#19c37d", "#a98bff"]; UFS.forEach((u, i) => fake[u[0]] = "x" + (i * 7 % 5));
  const save = S; S = { players: [0, 1, 2, 3, 4].map(i => ({ pid: "x" + i, color: cols[i], club: [0, 1, 5, 8, 12][i], sede: ["RJ", "SP", "MG", "RS", "BA"][i] })) };
  const map = mapSVG(fake); S = save;
  return `<section class="hero6"><div class="hcol"><span class="kick">De 2 a 8 clubes · online</span>
    <h1>O Brasil é<br><em>o campo de batalha.</em></h1>
    <p>Cada amigo comanda um clube de verdade, com o elenco de verdade. O mapa é dividido como no War e, a cada rodada, a roleta define a ordem: você ataca um estado vizinho e a briga é decidida numa <b>partida simulada</b>. Ganhou? Fica com o território e ainda leva um jogador do rival.</p>
    <div class="row hcta"><a class="btn gold big" href="#jogar">Jogar agora</a><button class="btn big" data-a="rules">Como funciona</button></div></div>
    <div class="hmap">${map}</div></section>
  <div class="feat4">${[["⚔️", "1 ataque por rodada", "Escolha um estado vizinho de um rival. Atacar cansa o elenco, e quem perde entrega um jogador."], ["🏟️", "Partida simulada", "Escalação, cansaço, expulsões, lesões e mando de campo. Estádios gigantes e a sede valem mais em casa."], ["🧑‍🤝‍🧑", "Leve os craques do rival", "Venceu? Escolha um jogador do elenco adversário. Tomou a sede? O rival é eliminado e você leva 3."], ["🎯", "Objetivo secreto", "Conquistar o Nordeste, eliminar um rival, dominar o Sudeste e o Sul... ou o modo domínio do mapa."]].map(f => `<div class="ft"><i>${f[0]}</i><b>${f[1]}</b><span>${f[2]}</span></div>`).join("")}</div>
  ${UI.invite ? `<div class="flash invite" style="margin-top:18px">🎟️ Você foi convidado para a sala <b>${esc(UI.invite)}</b>. Coloque seu nome e clique em <b>Entrar</b>.</div>` : ""}
  <div class="card col play" id="jogar" style="margin-top:22px">
    <div class="row"><span class="pi">🌐</span><div><h3>Jogar online</h3><span class="muted small">Crie uma sala e mande o link. Cada um escolhe o seu clube.</span></div></div>
    <div class="grid2"><label class="f" for="nm">Seu nome<input type="text" id="nm" maxlength="16" value="${esc(UI.name)}" placeholder="Ex.: Igão" autocomplete="off"></label>
    <div class="f">Sua camisa${kitPicker(store("gc_av"), UI.name)}</div></div>
    ${window.CG_SERVER ? `<div class="row"><button class="btn gold big" data-a="create">Criar sala</button><span class="muted small">ou</span><input type="text" id="code" maxlength="4" placeholder="Código" value="${esc(UI.invite)}" style="max-width:130px;text-transform:uppercase" autocomplete="off"><button class="btn big" data-a="join">Entrar</button></div>
    ${rooms().length ? `<div class="row"><span class="small muted">Voltar para:</span>${rooms().slice(0, 3).map(r => `<button class="btn sm" data-a="rejoin" data-k="${esc(r.code)}">Sala ${esc(r.code)}</button>`).join("")}</div>` : ""}`
    : `<div class="warn">O servidor das salas ainda não foi configurado nesta versão (arquivo <b>config.js</b>).</div>`}
    <div class="err">${esc(UI.err)}</div></div>`;
}

/* ---------- sala ---------- */
function previewSedes() { const taken = new Set(), out = {}; S.players.forEach(p => { const C = cl(p); let u = C.uf; if (taken.has(u)) { const seen = new Set([u]), q = [u]; u = null; while (q.length) { const x = q.shift(); if (!taken.has(x)) { u = x; break; } ADJ[x].forEach(v => { if (!seen.has(v)) { seen.add(v); q.push(v); } }); } } taken.add(u); out[p.pid] = u; }); return out; }
function lobbyView() {
  const st = S.settings, h = isHost(), dis = !h, my = me(), taken = {}; S.players.forEach(p => taken[p.club] = p.pid);
  const sedes = previewSedes();
  const byUF = {}; CLUBES.forEach((c, i) => (byUF[c.uf] = byUF[c.uf] || []).push(i));
  return `<section class="banner"><div><span class="kick">Sala de espera</span><h2>Sala ${esc(S.code)}</h2><p>Manda o link pros amigos: quem abrir entra direto na sala.</p></div><div class="row bx"><button class="btn sm gold icb" data-a="copy">${ic("link")} ${isMobile() ? "Enviar link" : "Copiar link da sala"}</button><button class="btn sm icb" data-a="qr">${ic("qr")} QR code</button><span class="pill">${S.players.length}/8 clubes</span></div></section>
  <div class="side"><div class="col">
    ${my ? `<div class="card col"><h3>Escolha o seu clube</h3><span class="small muted">O clube vem com o elenco de verdade. A sede fica no estado dele. Se dois amigos escolherem clubes do mesmo estado, um sorteio no começo decide quem fica com a sede de verdade: o outro começa no estado vizinho livre mais próximo, ganha R$ 25 a mais e joga com a torcida a favor quando atacar a sua casa original.</span>
      <div class="clubs">${Object.keys(byUF).sort((a, b) => byUF[b].length - byUF[a].length).map(u => `<div class="ufg"><b>${esc(ufN(u))}</b><div>${byUF[u].map(i => { const c = CLUBES[i], by = taken[i], mine = by === MYPID; const ovr = c.sq.map(x => x[2]).sort((a, b) => b - a).slice(0, 11).reduce((a, b) => a + b, 0) / 11; return `<button class="clb ${mine ? "on" : ""}" data-a="club" data-v="${i}" ${by && !mine ? "disabled" : ""}>${crest(c, "md")}<span>${esc(c.n)}</span>${st.bal ? "" : `<small class="ovb">${Math.round(ovr)}</small>`}${by && !mine ? `<em>${esc(pl(by).name)}</em>` : ""}</button>`; }).join("")}</div></div>`).join("")}</div></div>` : ""}
    <div class="card col"><h3>Opções da guerra</h3><div class="grid2">
      <label class="f">Como vencer${seg("win", st.win, [["obj", "🎯 Objetivo secreto"], ["dom", "🗺️ Domínio do mapa"]], dis)}</label>
      ${st.win === "dom" ? `<label class="f">Domínio necessário${seg("dom", st.dom, [[50, "50%"], [60, "60%"], [75, "75%"]], dis)}</label>` : ""}
      <label class="f">Limite de rodadas${seg("rounds", st.rounds, [[8, "8"], [12, "12"], [16, "16"], [0, "Sem limite"]], dis)}</label>
      <label class="f">Tempo por jogada${seg("tTurn", st.tTurn, [[30, "30s"], [45, "45s"], [60, "60s"]], dis)}</label>
      <label class="f">Elencos${seg("bal", st.bal, [[1, "⚖️ Equilibrados"], [0, "Reais (grandes mais fortes)"]], dis)}</label></div>
      <span class="small muted">Equilibrados: a força dos clubes é aproximada, mas cada um mantém os seus craques.</span></div></div>
  <div class="col"><div class="card col"><div class="row"><h3>Clubes na guerra</h3><span class="pill">${S.players.length}/8</span></div>
    <div class="people">${S.players.map(p => `<div class="${online(p.pid) ? "" : "off"}">${crest(cl(p), "sm")}${tag(p.pid, p.pid === S.hostPid ? " 👑" : "")}${p.pid === MYPID ? `<span class="pill you">você</span>` : ""}<span class="spacer"></span><span class="small muted">${esc(cl(p).n)} · sede ${sedes[p.pid] || "?"}</span>${h && p.pid !== MYPID ? `<button class="btn sm ghost" data-a="kick" data-k="${p.pid}">✕</button>` : ""}</div>`).join("")}</div>
    ${my ? `<div class="row"><input type="text" id="rn" maxlength="16" value="${esc(my.name)}" style="flex:1" autocomplete="off"><button class="btn sm" data-a="rename">Trocar nome</button></div>` : ""}
    ${h ? `<button class="btn gold big" data-a="start" ${S.players.length >= 2 ? "" : "disabled"}>${S.players.length >= 2 ? "Começar a guerra" : "Precisa de pelo menos 2 clubes"}</button>` : `<div class="flash small">Esperando o anfitrião começar.</div>`}</div>
    ${chatBox()}</div></div>`;
}

/* ---------- jogo ---------- */
function gameView() {
  const G = S.g, mob = isMobile(), m = me();
  const fight = G.step === "match" || G.step === "pick" ? (G.match || {}).uf : null;
  const map = `<div class="card mapcard">${mapSVG(G.own, { can: G.can, sel: UI.sel, fight })}<div class="mleg"><span>★ sede</span><span>🏟️ estádio gigante (mando +1)</span><span>🌱 celeiro (revela jovens)</span>${G.can && G.can.length ? `<span class="hl">⚔️ estados que você pode atacar brilham</span>` : ""}</div></div>`;
  const panel = actionPanel();
  const clubs = `<div class="clist">${G.order.concat(S.players.filter(p => !G.order.includes(p.pid)).map(p => p.pid)).map(pid => clubCard(pl(pid))).join("")}</div>`;
  const obj = m && m.objTxt ? `<div class="card objc"><span class="kick">🎯 Seu objetivo secreto</span><b>${esc(m.objTxt)}</b></div>` : m && S.settings.win === "dom" ? `<div class="card objc"><span class="kick">🗺️ Objetivo</span><b>Dominar ${S.settings.dom}% do mapa (${Math.ceil(27 * S.settings.dom / 100)} estados)</b></div>` : "";
  const log = `<div class="card col"><h3>Notícias da guerra</h3><div class="log">${S.log.slice(-12).reverse().map(l => `<div>${esc(l.txt)}</div>`).join("")}</div></div>`;
  const host = isHost() ? `<div class="row"><button class="btn sm ghost" data-a="endgame">${UI.endAsk ? "Encerrar mesmo?" : "Encerrar partida"}</button></div>` : "";
  const mySq = m && !m.out ? `<button class="btn" data-a="squad" data-k="${MYPID}">📋 Ver meu elenco (${m.sq.length})</button>` : "";
  if (mob) {
    const tabs = `<div class="tabs3">${[["mapa", "🗺️ Mapa"], ["clubes", "🛡️ Clubes"], ["chat", "💬 Resenha"]].map(([k, n]) => `<button class="${UI.tab === k ? "on" : ""}" data-a="tab" data-k="${k}">${n}</button>`).join("")}</div>`;
    const myTurnNoSel = G.step === "turn" && G.turn === MYPID && !UI.sel;
    return tabs + (UI.tab === "mapa" ? (myTurnNoSel ? map + panel : panel + map) + obj + mySq : UI.tab === "clubes" ? obj + mySq + clubs + log : chatBox() + host);
  }
  return `<div class="gview"><div class="col">${map}${clubs}</div><aside class="col">${panel}${obj}${mySq}${log}${chatBox()}${host}</aside></div>`;
}
function clubCard(p) {
  const C = cl(p), G = S.g, turn = G.turn === p.pid && G.step === "turn";
  return `<div class="ccard ${turn ? "turn" : ""} ${p.out ? "outc" : ""} ${online(p.pid) ? "" : "off"}" style="--c:${p.color};--a:${C.a};--b:${C.b}">
    <div class="ch">${crest(C, "lg")}<div class="cn"><b>${esc(C.n)}</b>${tag(p.pid)}</div><span class="spacer"></span>${p.out ? `<span class="pill bad">eliminado</span>` : `<div class="tc"><b class="num">${p.terr || 0}</b><small>estados</small></div>`}</div>
    ${p.exile && !p.out ? `<div class="sedenote">🏠 Casa original: ${esc(ufN(p.home))} · sede provisória em ${esc(ufN(p.sede))}</div>` : ""}${p.out ? "" : `<div class="cst"><span title="Força do time titular">💪 <b>${p.str || 0}</b></span><span title="Dinheiro">💰 <b>${money(p.money || 0)}</b></span><span title="Renda por rodada">📈 +${p.inc || 0}</span><span>⭐ sede ${esc(p.sede || "")}</span></div>
    <div class="row"><span class="small muted">${p.wins || 0}V ${p.draws || 0}E ${p.losses || 0}D</span><span class="spacer"></span><button class="btn sm ghost" data-a="squad" data-k="${p.pid}">Elenco</button></div>`}</div>`;
}
function squadModal(pid) {
  const p = pl(pid), C = cl(p), sq = (p.sq || []).slice().sort((a, b) => b.ovr - a.ovr);
  return `<div class="modal" data-a="sqclose"><div class="mbox sqbox" data-stop="1"><button class="btn sm ghost mx" data-a="sqclose">${ic("x")}</button><div class="row">${crest(C, "lg")}<div><span class="kick">Elenco</span><h2>${esc(C.n)}</h2></div></div>
    <div class="scroll"><table class="tbl sqt"><tr><th>Jogador</th><th>Pos</th><th>Geral</th><th>Cansaço</th><th></th></tr>${sq.map(x => `<tr class="${x.inj || x.sus ? "dim" : ""}"><td>${esc(x.n)}<small>${x.from && x.from !== C.s ? " · veio do " + esc(x.from) : ""}</small></td><td>${esc(x.pos)}</td><td class="num"><b>${x.ovr}</b></td><td><span class="fat">${[0, 1, 2].map(i => `<i class="${i < (x.fat || 0) ? "on" : ""}"></i>`).join("")}</span></td><td>${x.inj ? `<span class="pill bad">🩹 ${x.inj}</span>` : ""}${x.sus ? `<span class="pill bad">🟥 suspenso</span>` : ""}</td></tr>`).join("")}</table></div>
    <span class="small muted">Cada jogo cansa os titulares (−3 de força por nível). Uma rodada sem jogar recupera um nível. Treinar no lugar de atacar recupera mais um.</span></div></div>`;
}
function myMarket(canBuy) {
  const G = S.g, m = me(); if (!m || m.out) return "";
  const L = (G.mk && G.mk[MYPID]) || [];
  return `<div class="mkt"><div class="row"><b>🛒 Seu mercado da rodada</b><span class="spacer"></span><span class="small">💰 ${money(m.money)}</span></div>${L.length ? L.map(x => `<div class="mk ${x.star ? "star" : ""}"><span class="ov num">${x.ovr}</span><div><b>${x.star ? "⭐ " : ""}${esc(x.n)}</b><small>${esc(x.pos)} · ${x.age} anos · ${esc(x.from)}</small></div><span class="spacer"></span>${canBuy ? `<button class="btn sm ${m.money >= x.price ? "gold" : ""}" data-a="buy" data-k="${x.id}" ${m.money >= x.price ? "" : "disabled"}>${money(x.price)}</button>` : `<span class="small">${money(x.price)}</span>`}</div>`).join("") + (canBuy ? "" : `<span class="small muted">Você contrata na sua vez. Cada clube tem o seu mercado.</span>`) : `<span class="small muted">Mercado vazio nesta rodada.</span>`}</div>`;
}
function preview(uf) {
  const m = me(), d = pl(S.g.own[uf]), u = UFS[UFI[uf]], home = 0.5 + (u[6] ? 1 : 0) + (d.sede === uf ? 1.5 : 0);
  return `<div class="prev"><div class="pv">${crest(cl(m), "lg")}<b>${esc(cl(m).s)}</b><span class="num">${m.str}</span></div><div class="vs"><span class="kick">${esc(u[1])}</span><b>VS</b><small>mando do rival +${home}${d.sede === uf ? " (sede!)" : ""}${u[6] ? " · " + esc(u[6]) : ""}</small></div><div class="pv">${crest(cl(d), "lg")}<b>${esc(cl(d).s)}</b><span class="num">${(d.str + home).toFixed(1)}</span></div></div>
    ${d.sede === uf ? `<div class="flash small">⚠️ É a sede do ${esc(cl(d).n)}: se você vencer, ele está eliminado e você leva 3 jogadores e todos os estados dele.</div>` : ""}`;
}
function actionPanel() {
  const G = S.g, m = me(), mine = G.turn === MYPID && G.step === "turn";
  if (G.step === "order") {
    return `<div class="card col apanel"><div class="ahead"><span class="kick">Rodada ${G.round}</span><span class="spacer"></span>${dlEl(G.dl)}</div><h3 class="center">🎡 A roleta define a ordem</h3>
      <div class="roleta">${G.order.map((pid, i) => { const p = pl(pid); return `<div class="ro" style="${animDelay(G.dl - ORDER_MS + 600 + i * 550)};--c:${p.color}"><span class="num">${i + 1}º</span>${crest(cl(p), "md")}<b>${esc(cl(p).n)}</b>${tag(pid)}</div>`; }).join("")}</div>
      ${(G.inc || []).length ? `<div class="incs">${G.inc.map(x => `<span>${esc(cl(pl(x.pid)).s)} <b>+${x.v}</b>${x.regs.length ? ` <em>${x.regs.map(r => REGIONS[r][0]).join(", ")}</em>` : ""}</span>`).join("")}</div>` : ""}</div>`;
  }
  if (G.step === "turn") {
    const p = pl(G.turn), C = cl(p);
    let body = "";
    if (mine) {
      body = (UI.sel && G.can.includes(UI.sel) ? preview(UI.sel) + `<div class="row"><button class="btn red big grow" data-a="atk">⚔️ Atacar ${esc(ufN(UI.sel))}</button><button class="btn" data-a="unsel">Trocar</button></div>`
        : `<div class="flash small">${G.can.length ? "Toque num estado inimigo que esteja brilhando no mapa para atacar." : "Nenhum estado inimigo faz fronteira com você."}</div>`)
        + `<button class="btn" data-a="pass">🏋️ Treinar (passar a vez e descansar o elenco)</button>`;
      body += myMarket(true);
    } else body = `<div class="flash small center">${esc(C.n)} está decidindo quem atacar…</div>` + myMarket(false);
    return `<div class="card col apanel" style="--c:${p.color}"><div class="ahead">${crest(C, "md")}<b>${esc(C.n)}</b>${tag(G.turn)}<span class="spacer"></span>${dlEl(G.dl)}</div>${body}</div>`;
  }
  if (G.step === "match") return `<div class="card col apanel matchp" id="matchbox">${matchHTML()}</div>`;
  if (G.step === "pick") {
    const X = G.pickS, W = pl(X.by), L = pl(X.from), M = G.match, amW = X.by === MYPID;
    const sq = (L.sq || []).slice().sort((a, b) => b.ovr - a.ovr);
    return `<div class="card col apanel"><div class="ahead"><span class="kick">${M ? `${esc(cl(pl(M.a)).s)} ${M.ga} x ${M.gd} ${esc(cl(pl(M.d)).s)}` : ""}</span><span class="spacer"></span>${dlEl(G.dl)}</div>
      <div class="pickh">${crest(cl(W), "lg")}<div><span class="kick">${M && M.res === "a" ? `Conquistou ${esc(ufN(M.uf))}!` : "Defendeu o território!"}</span><h3>${esc(cl(W).n)} escolhe ${X.n > 1 ? X.n + " jogadores" : "um jogador"} do ${esc(cl(L).n)}</h3></div></div>
      ${X.done.length ? `<div class="row wrapchips">${X.done.map(d => `<span class="pill ok">${esc(d.n)} ${d.ovr}</span>`).join("")}</div>` : ""}
      ${amW ? `<div class="plist">${sq.map(x => `<button class="pk" data-a="pick" data-k="${x.id}"><span class="ov num">${x.ovr}</span><div><b>${esc(x.n)}</b><small>${esc(x.pos)} · ${x.age} anos${x.fat ? ` · cansaço ${x.fat}` : ""}${x.inj ? " · lesionado" : ""}</small></div></button>`).join("")}</div>` : `<div class="flash small center">${esc(W.name)} está escolhendo…</div>`}</div>`;
  }
  return `<div class="card apanel"></div>`;
}
function minuteNow(M) { return Math.max(0, Math.min(96, Math.floor((now() - M.t - M0) / MPM))); }
function matchHTML() {
  const G = S.g, M = G.match; if (!M) return "";
  const A = pl(M.a), D = pl(M.d), CA = cl(A), CD = cl(D), mn = minuteNow(M), done = now() - M.t > M0 + 96 * MPM || (G.skip && Object.keys(G.skip).length);
  const evs = M.ev.filter(e => done || e.m <= mn); const sc = [0, 0]; evs.forEach(e => { if (e.k === "goal") sc[e.s]++; });
  const EI = { goal: "⚽", yel: "🟨", red: "🟥", inj: "🩹" };
  const can = M.a === MYPID || M.d === MYPID;
  const res = done ? (M.res === "a" ? `${CA.n} conquista ${ufN(M.uf)}!` : M.res === "d" ? `${CD.n} defende ${ufN(M.uf)}!` : `Empate: ${CD.n} segura ${ufN(M.uf)}`) : "";
  return `<div class="ahead"><span class="kick">⚔️ Batalha por ${esc(ufN(M.uf))}</span><span class="spacer"></span>${can && !done ? `<button class="btn sm ghost" data-a="skip">Pular ⏩</button>` : ""}</div>
    <div class="tvbar"><span class="live">${done ? "ENCERRADO" : "● AO VIVO"}</span><span>Guerra de Clubes · ${esc(ufN(M.uf))}</span></div><div class="sb" style="--ca:${CA.a};--cd:${CD.a}"><div class="st">${crest(CA, "xl")}<b>${esc(CA.n)}</b><small>ataque · ${M.sa}</small></div><div class="sc"><b class="num">${sc[0]}</b><span>:</span><b class="num">${sc[1]}</b><em class="num ${done ? "end" : ""}">${done ? "FIM" : mn + "'"}</em></div><div class="st">${crest(CD, "xl")}<b>${esc(CD.n)}</b><small>casa · ${M.sd}</small></div></div>
    <div class="mbar"><i style="width:${Math.min(100, mn / 90 * 100)}%"></i></div>
    <div class="evs">${evs.slice().reverse().map(e => `<div class="ev ${e.k} s${e.s} ${!done && mn - e.m < 2 ? "nw" : ""}"><span class="num">${e.m > 90 ? "90+" + (e.m - 90) : e.m}'</span><i>${EI[e.k]}</i><b>${esc(e.n)}</b><small>${e.k === "goal" ? (e.s ? CD.s : CA.s) + " " + e.sc.join("×") : e.k === "red" ? "expulso, suspenso no próximo jogo" : e.k === "inj" ? "lesionado" + (e.r ? ` (${e.r} rod.)` : "") : ""}</small></div>`).join("") || `<div class="small muted center">Bola rolando…</div>`}</div>
    ${done ? `<div class="mres ${M.res}">${esc(res)}</div>` : ""}
    <details class="xis"><summary>Escalações</summary><div class="xi2">${[M.xa, M.xd].map((xi, k) => `<div><b>${esc(k ? CD.s : CA.s)}</b>${xi.map(x => `<span>${esc(x.pos)} ${esc(x.n)} <em>${x.e}</em></span>`).join("")}</div>`).join("")}</div></details>`;
}
let lastMin = -1;
function liveMatch() {
  if (!S || !S.g || S.g.step !== "match") return;
  const el = document.getElementById("matchbox"); if (!el) return;
  const det = el.querySelector("details"), open = det && det.open;
  el.innerHTML = matchHTML(); if (open) el.querySelector("details").open = true;
  const mn = minuteNow(S.g.match);
  if (mn !== lastMin) { const nw = S.g.match.ev.filter(e => e.m > lastMin && e.m <= mn); nw.forEach(e => { if (e.k === "goal") { SFX.goal(); if (e.s === 0 && S.g.match.a === MYPID || e.s === 1 && S.g.match.d === MYPID) confetti(50); } if (e.k === "red") SFX.bad(); }); if (lastMin < 0 && mn < 2) SFX.whistle(); if (mn >= 90 && lastMin < 90) SFX.whistle(); lastMin = mn; }
}
setInterval(liveMatch, 200);

/* ---------- fim ---------- */
function finalView() {
  const w = S.win, W = pl(w.pid), C = cl(W);
  return `<section class="champ2" style="--c:${W.color}">${crest(C, "xxl")}<span class="kick">Campeão da Guerra de Clubes</span><h1>${esc(C.n)}</h1><p>${tag(w.pid)} · ${esc(w.reason)}</p></section>
  <div class="grid2"><div class="card col"><h3>Mapa final</h3>${mapSVG(S.g ? S.g.own : {}, {})}</div>
  <div class="card col"><h3>Classificação</h3><table class="tbl rank"><tr><th>#</th><th>Clube</th><th>Estados</th><th>V-E-D</th><th>💰</th></tr>${w.rank.map((r, k) => { const p = pl(r.pid); return `<tr class="${r.pid === MYPID ? "hum" : ""}"><td class="num">${k + 1}</td><td><span class="row nowrap">${crest(cl(p), "sm")}${esc(cl(p).n)}${r.out ? ` <span class="pill bad">eliminado</span>` : ""}</span><small class="muted">${esc(p.name)}${r.obj ? " · 🎯 " + esc(r.obj) + (r.objOk ? " ✓" : "") : ""}</small></td><td class="num">${r.terr}</td><td class="num">${r.w}-${r.d}-${r.l}</td><td class="num">${money(r.money)}</td></tr>`; }).join("")}</table></div></div>
  ${isHost() ? `<button class="btn gold big" data-a="again">Jogar de novo</button>` : `<span class="muted small">O anfitrião pode começar outra guerra.</span>`}`;
}

/* ---------- regras, QR ---------- */
function rulesModal() {
  return `<div class="modal" data-a="rulesclose"><div class="mbox rules" data-stop="1"><button class="btn sm ghost mx" data-a="rulesclose">${ic("x")}</button><span class="kick">Regras</span><h2>Guerra de Clubes</h2>
    <p>Cada jogador escolhe um clube brasileiro, com o elenco de verdade. A sede fica no estado do clube e o resto do mapa é dividido entre todos, como no War.</p>
    <h4>A rodada</h4><p>No começo de cada rodada todo mundo recebe a renda dos seus estados (regiões completas dão bônus) e uma roleta sorteia a ordem. Na sua vez você pode contratar no mercado e então <b>atacar um estado de um rival que faça fronteira com algum estado seu</b>, ou treinar para descansar o elenco. Só um ataque por rodada.</p>
    <h4>A batalha</h4><p>O ataque é uma partida simulada entre os titulares dos dois clubes. Quem defende tem mando de campo, maior em estádios gigantes 🏟️ e na própria sede. Jogadores cansam a cada jogo, podem ser expulsos (suspensos no jogo seguinte) ou se lesionar.</p>
    <h4>Depois do jogo</h4><p>Se o atacante vence, fica com o estado e escolhe um jogador do elenco rival. Empate: o estado continua com quem defendeu. Se o atacante perde, é o defensor quem leva um jogador dele. Tomou a <b>sede</b> de alguém? Ele está eliminado: você fica com todos os estados dele e escolhe 3 jogadores.</p>
    <h4>Como vencer</h4><p>Objetivo secreto (cada um recebe uma missão: conquistar regiões, dominar X estados ou eliminar um rival) ou domínio do mapa (50, 60 ou 75%). Se acabar o limite de rodadas, vence quem tiver mais estados.</p>
    <h4>Estados especiais</h4><p>🌱 Celeiros revelam jovens da base de vez em quando. Os estados ricos (SP, RJ, MG...) rendem mais dinheiro.</p></div></div>`;
}
function qrModal() { return `<div class="modal" data-a="qrclose"><div class="mbox qrbox" data-stop="1"><button class="btn sm ghost mx" data-a="qrclose">${ic("x")}</button><h3>Aponte a câmera</h3><div id="qrc" class="qrc"><span class="muted">Gerando…</span></div><b class="qrcode num">${esc(S.code)}</b></div></div>`; }
function drawQR() {
  const go = () => { const el = $("#qrc"); if (!el || !window.qrcode) return; const q = qrcode(0, "M"); q.addData(roomLink(S.code)); q.make(); el.innerHTML = q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); };
  if (window.qrcode) return go();
  if (!drawQR.l) { drawQR.l = 1; const sc = document.createElement("script"); sc.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"; sc.onload = go; document.head.appendChild(sc); }
}

/* ---------- relógios, sons, efeitos ---------- */
function clocks() { document.querySelectorAll("[data-dl]").forEach(el => { const s = Math.max(0, Math.ceil((+el.dataset.dl - now()) / 1000)); el.textContent = s; el.classList.toggle("hot", s <= 5); }); }
setInterval(clocks, 250);
function tone(f, d, type, vol, when) { try { if (UI.mute) return; const A = UI.ac || (UI.ac = new (window.AudioContext || window.webkitAudioContext)()); const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + (when || 0); o.type = type || "sine"; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + d + 0.05); } catch (e) { } }
const SFX = { goal: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.25, "square", 0.07, i * 0.07)), win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, "triangle", 0.12, i * 0.09)), bad: () => { tone(220, 0.3, "sawtooth", 0.08); tone(150, 0.4, "sawtooth", 0.08, 0.12); }, whistle: () => { tone(2200, 0.2, "sine", 0.1); tone(2400, 0.35, "sine", 0.1, 0.22); }, turn: () => { tone(660, 0.12, "sine", 0.09); tone(990, 0.2, "sine", 0.09, 0.1); }, tick: () => tone(1200, 0.03, "square", 0.04), coin: () => { tone(988, 0.08, "square", 0.06); tone(1319, 0.2, "square", 0.06, 0.07); } };
function confetti(n) { const box = document.createElement("div"); box.className = "confetti"; const cols = ["#f7c948", "#19c37d", "#3fa9f5", "#ff4d61", "#ffffff"]; box.innerHTML = Array.from({ length: n || 90 }, () => `<i style="left:${Math.random() * 100}%;background:${cols[Math.floor(Math.random() * cols.length)]};--x:${(Math.random() - .5) * 200}px;--r:${Math.random() * 720}deg;animation-delay:${Math.random() * .5}s;animation-duration:${1.8 + Math.random() * 1.4}s"></i>`).join(""); document.body.appendChild(box); setTimeout(() => box.remove(), 4000); }
function banner(html, cls) { const el = document.createElement("div"); el.className = "evb " + (cls || ""); el.innerHTML = html; document.body.appendChild(el); setTimeout(() => el.remove(), 2800); }
function effects(prev) {
  if (!S || !prev) return;
  if (S.phase === "final" && prev.phase !== "final") { setTimeout(() => { SFX.win(); confetti(150); }, 300); return; }
  const G = S.g, PG = prev.g; if (!G || !PG) return;
  if (G.step === "order" && PG.step !== "order") { G.order.forEach((_, i) => setTimeout(SFX.tick, 600 + i * 550)); }
  if (G.step === "match" && PG.step !== "match") lastMin = -1;
  if (G.turn === MYPID && G.step === "turn" && (PG.turn !== MYPID || PG.step !== "turn")) { SFX.turn(); if (isMobile()) { UI.tab = "mapa"; render(); } }
  (S.fxl || []).filter(f => f.id > UI.fxSeen).forEach(f => {
    UI.fxSeen = Math.max(UI.fxSeen, f.id); const p = pl(f.pid), C = cl(p);
    if (f.k === "conq") banner(`⚔️ ${esc(C.n)} conquistou ${esc(ufN(f.uf))}`, "gold");
    if (f.k === "def") banner(`🛡️ ${esc(C.n)} defendeu ${esc(ufN(f.uf))}`);
    if (f.k === "hold") banner(`🤝 Empate: ${esc(C.n)} segura ${esc(ufN(f.uf))}`);
    if (f.k === "elim") { SFX.win(); confetti(120); banner(`💥 ${esc(cl(pl(f.from)).n)} foi eliminado por ${esc(C.n)}!`, "bad"); }
    if (f.k === "pick") banner(`✍️ ${esc(f.n)} (${f.ovr}) agora joga no ${esc(C.n)}`);
    if (f.k === "buy") { SFX.coin(); banner(`🛒 ${esc(C.n)} contratou ${esc(f.n)} (${f.ovr})`, "pay"); }
    if (f.k === "youth") banner(`🌱 ${esc(C.n)} revelou ${esc(f.n)} (${f.ovr}) na base de ${esc(f.uf)}`, "pay");
    if (f.k === "rest") banner(`🏋️ ${esc(C.n)} treinou e descansou o elenco`);
  });
}

/* ---------- cliques ---------- */
document.addEventListener("click", e => {
  const stop = e.target.closest("[data-stop]"), el = e.target.closest("[data-a]");
  if (!el) return; if (stop && stop.classList.contains("mbox") && !stop.contains(el)) return;
  if (el.classList.contains("modal") && e.target !== el) return;
  const a = el.dataset.a, k = el.dataset.k;
  if (a !== "leave") UI.leaveAsk = false; if (a !== "endgame") UI.endAsk = false;
  const r = () => render();
  switch (a) {
    case "home": return;
    case "rules": UI.rules = true; return r(); case "rulesclose": UI.rules = false; return r();
    case "qr": UI.qr = true; return r(); case "qrclose": UI.qr = false; return r();
    case "squad": UI.sqOf = k; return r(); case "sqclose": UI.sqOf = null; return r();
    case "mute": UI.mute = !UI.mute; store("gc_mute", UI.mute ? "1" : null); return r();
    case "copy": return copyLink();
    case "tab": UI.tab = k; return r();
    case "noinv": UI.invite = ""; UI.err = ""; history.replaceState(null, "", location.pathname); return render();
    case "av": store("gc_av", k); if (S && me()) act({ t: "avatar", av: k }); return r();
    case "create": case "join": case "rejoin": {
      const n = ($("#nm") && $("#nm").value.trim()) || UI.name; if (!n) { UI.err = "Coloque seu nome."; return r(); }
      UI.name = n.slice(0, 16); store("gc_name", UI.name); UI.err = "";
      const code = a === "create" ? newCode() : a === "rejoin" ? k : ($("#code").value || "").trim().toUpperCase();
      if (!/^[A-Z]{4}$/.test(code)) { UI.err = "O código da sala tem 4 letras."; return r(); }
      history.replaceState(null, "", "?sala=" + code); srvConnect(code, a === "create"); return;
    }
    case "leave": if (!UI.leaveAsk && S && S.phase === "game" && me()) { UI.leaveAsk = true; return r(); } UI.leaveAsk = false; return leaveRoom();
    case "endgame": if (!UI.endAsk) { UI.endAsk = true; return r(); } UI.endAsk = false; return act({ t: "endgame" });
    case "set": return act({ t: "set", k, v: el.dataset.v });
    case "club": return act({ t: "club", v: el.dataset.v });
    case "kick": return act({ t: "kick", pid: k });
    case "rename": { const v = $("#rn").value.trim(); if (v) { UI.name = v; store("gc_name", v); act({ t: "rename", name: v }); } return; }
    case "start": return act({ t: "start" });
    case "again": return act({ t: "again" });
    case "chat": { const i = $("#chatin"); if (i && i.value.trim()) { act({ t: "chat", txt: i.value }); i.value = ""; } return; }
    case "selUF": UI.sel = k; SFX.tick(); r(); if (isMobile()) { const p = document.querySelector(".apanel"); if (p) p.scrollIntoView({ behavior: "smooth", block: "start" }); } return;
    case "unsel": UI.sel = null; return r();
    case "infoUF": { const o = S && S.g && S.g.own[k]; if (o) toast(`${ufN(k)} · ${cl(pl(o)).n}${UFS[UFI[k]][6] ? " · " + UFS[UFI[k]][6] : ""}`); return; }
    case "atk": if (UI.sel) { act({ t: "atk", uf: UI.sel }); UI.sel = null; } return;
    case "pass": return act({ t: "pass" });
    case "buy": return act({ t: "buy", id: +k });
    case "skip": return act({ t: "skip" });
    case "pick": return act({ t: "pick", id: +k });
  }
}, true);
document.addEventListener("input", e => { if (e.target.id === "nm") UI.name = e.target.value; });
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.id === "chatin") { e.preventDefault(); document.querySelector('[data-a="chat"]').click(); }
  if (e.key === "Escape") { UI.rules = false; UI.qr = false; UI.sqOf = null; render(); }
});
(function boot() {
  if (!/^k\d+$/.test(store("gc_av") || "")) store("gc_av", "k" + Math.floor(Math.random() * AVKITS.length));
  const q = new URLSearchParams(location.search).get("sala");
  if (q && /^[A-Za-z]{4}$/.test(q)) { UI.invite = q.toUpperCase(); if (UI.name) srvConnect(UI.invite, false); }
  render();
  if (UI.invite && !NET.code) setTimeout(() => { const el = $("#jogar"); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }, 200);
})();

document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target && e.target.id === "nm" && !S) { e.preventDefault(); const b = document.querySelector(UI.invite ? '[data-a="join"]' : '[data-a="create"]'); if (b) b.click(); } });
document.addEventListener("input", e => { if (e.target && e.target.id === "nm") document.querySelectorAll(".kits text").forEach(x => { x.textContent = kitIni(e.target.value || "?"); }); });

/* ---------- vibração no celular (segue o botão de som) e vinheta de campeão ---------- */
function buzz(p) { try { if (!UI.mute && navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
(function () {
  if (typeof SFX === "undefined") return;
  const W = { turn: [70, 50, 70], round: [60], win: [120, 60, 120, 60, 240], goal: [90, 40, 90], bad: [180], take: [60, 30, 60] };
  Object.keys(W).forEach(k => { const f = SFX[k]; if (typeof f === "function") SFX[k] = function () { buzz(W[k]); return f.apply(this, arguments); }; });
})();
const VIN = { seen: null };
function vinheta() {
  if (typeof S === "undefined" || !S || S.phase !== "final" || !S.win) return;
  const w = S.win, key = (S.code || "") + ":" + (w.t || w.reason || "");
  if (VIN.seen === key) return; VIN.seen = key;
  if (w.t && Date.now() - w.t > 20000) return; // quem chegou depois não vê a vinheta
  const p = w.pid && S.players ? S.players.find(x => x.pid === w.pid) : null;
  const team = w.team != null && typeof TEAM !== "undefined" ? TEAM[w.team] : null;
  const mine = (p && p.pid === MYPID) || (team && S.players && S.players.some(x => x.pid === MYPID && x.team === w.team));
  const name = p ? p.name : team ? "Time " + team.n : "Fim de jogo";
  const cols = ["var(--acc)", "var(--acc2)", "#ffffff", "var(--acc)"];
  let conf = ""; for (let i = 0; i < 70; i++) conf += `<i style="left:${Math.random() * 100}%;background:${cols[i % 4]};animation-delay:${(Math.random() * 1.2).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 1.6).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg;width:${6 + Math.round(Math.random() * 6)}px"></i>`;
  const el = document.createElement("div"); el.className = "vinheta";
  el.innerHTML = `<div class="vin-conf">${conf}</div><div class="vin-in"><span class="vin-k">${mine ? "Você é o campeão!" : "Fim de jogo"}</span><div class="vin-kit">${p && typeof AV === "function" ? AV(p) : "🏆"}</div><b class="vin-n">${esc(name)}</b><span class="vin-r">${esc(w.reason || "")}</span><span class="vin-tap">toque para ver o resultado</span></div>`;
  document.body.appendChild(el);
  buzz([120, 60, 120, 60, 300]);
  const close = () => { el.classList.add("out"); setTimeout(() => el.remove(), 500); };
  el.onclick = close; setTimeout(close, 4200);
}
setInterval(vinheta, 400);

/* tarja de TV: "sua vez", "começou" */
function tarja(txt, sub) {
  const el = document.createElement("div"); el.className = "tarja";
  el.innerHTML = `<b>${esc(txt)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}`;
  document.body.appendChild(el); setTimeout(() => el.classList.add("out"), 1700); setTimeout(() => el.remove(), 2200);
}
(function () { if (typeof SFX === "undefined" || typeof SFX.turn !== "function") return; const f = SFX.turn; SFX.turn = function () { tarja("Sua vez!", "o jogo está esperando você"); return f.apply(this, arguments); }; })();
const PHW = { last: null };
setInterval(() => { if (typeof S === "undefined" || !S) { PHW.last = null; return; } if (PHW.last === "lobby" && S.phase !== "lobby" && S.phase !== "final") tarja("Bola rolando!", "a partida começou"); PHW.last = S.phase; }, 300);
