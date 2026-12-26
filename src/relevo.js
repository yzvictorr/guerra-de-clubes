/* ---------- mapa da guerra: mar com profundidade, vizinhos, relevo e vegetação de cada região ---------- */
const RELEVO = (() => {
  const barco = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="navio"><path d="M-34 9q17 6 34 0t34 0" stroke="#cfeaf7" stroke-width="1.6" fill="none" opacity=".55"/><path d="M-30 -2H30L22 9H-22Z" fill="#33435a" stroke="#0a1626" stroke-width="1.6" stroke-linejoin="round"/><path d="M-27 1H27" stroke="${c}" stroke-width="2.4"/><path d="M-14-2V-9H10V-2Z" fill="#d9dfe7" stroke="#0a1626" stroke-width="1.4"/><path d="M-9-9V-15H1V-9Z" fill="#aeb9c7" stroke="#0a1626" stroke-width="1.4"/><path d="M-4-15V-24" stroke="#0a1626" stroke-width="1.6"/><path d="M-4-24h10v6h-10z" fill="${c}" stroke="#0a1626" stroke-width="1"/><circle cx="17" cy="-6" r="4" fill="#fff" stroke="#0a1626" stroke-width="1.3"/><path d="M17-8l2 1.500-.8 2.200h-2.400l-.8-2.200z" fill="#0a1626"/></g></g>`;
  // porta-aviões com um campo no convés
  const porta = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="navio n2"><path d="M-52 20q26 7 52 0t52 0" stroke="#cfeaf7" stroke-width="1.8" fill="none" opacity=".55"/><path d="M-50 0L-38-16H44L52 0L42 16H-42Z" fill="#26344a" stroke="#0a1626" stroke-width="1.8" stroke-linejoin="round"/><path d="M-50 0L-38-16H44L52 0Z" fill="#4a5a70"/><path d="M-32-13H32L37-3H-38Z" fill="#3f9b54" stroke="#fff" stroke-width="1.300"/><path d="M0-13V-3M-33-10.500H-26V-5.500H-36M31.500-10.500H25V-5.500H35.500" stroke="#fff" stroke-width="1" fill="none"/><ellipse cx="0" cy="-8" rx="6" ry="2.600" fill="none" stroke="#fff" stroke-width="1"/><path d="M34-16V-27H42V-16Z" fill="#c3ccd8" stroke="#0a1626" stroke-width="1.400"/><path d="M38-27V-34" stroke="#0a1626" stroke-width="1.500"/></g></g>`;
  const onda = (x, y) => `<path d="M${x} ${y}q5-5 10 0t10 0" />`;
  const gl = (id, w, h, d) => `<pattern id="bio${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${d}</pattern>`;
  const arv = (x, y, r) => `<path d="M${x} ${y}v3" stroke="#0b2a16" stroke-width="1.200"/><circle cx="${x}" cy="${y - r * .6}" r="${r}" fill="#0b2a16"/><circle cx="${x - r * .3}" cy="${y - r * .9}" r="${r * .45}" fill="#fff" opacity=".35"/>`;
  const DEFS = `<radialGradient id="sea" cx=".62" cy=".45" r=".85"><stop offset="0" stop-color="#1f6f9c"/><stop offset=".55" stop-color="#15507c"/><stop offset="1" stop-color="#0b2c4e"/></radialGradient>
    <pattern id="viz" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="9" height="9" fill="#4b5542"/><path d="M0 0H9" stroke="#3f4937" stroke-width="3"/></pattern>
    <linearGradient id="stg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
    ${gl("N", 26, 22, arv(6, 9, 4) + arv(18, 7, 3.4) + arv(12, 19, 4) + arv(24, 18, 3.2))}
    ${gl("NE", 34, 30, `<path d="M9 13V3M9 9H5V6M9 7h4V4" stroke="#4a2d08" stroke-width="2.200" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 24q4-4 8 0M1 26q3-3 6 0" stroke="#4a2d08" stroke-width="1.400" fill="none"/>`)}
    ${gl("CO", 34, 26, `<path d="M8 13V8M8 9L5 6M8 9l3-3" stroke="#2c2a10" stroke-width="1.300" fill="none"/><path d="M2 6q6-6 12 0z" fill="#2c2a10"/><path d="M20 21l1-5 1 5 1.500-4M28 11l1-5 1 5 1.500-4" stroke="#2c2a10" stroke-width="1.200" fill="none"/>`)}
    ${gl("SE", 38, 28, `<path d="M2 14L10 3L18 14Z" fill="#1b2433"/><path d="M10 3L13 7.200L10.500 8.500L8 6Z" fill="#fff" opacity=".6"/><path d="M20 26L27 16L34 26Z" fill="#1b2433"/><path d="M27 16l2.600 3.800-2.400.8-2-2z" fill="#fff" opacity=".6"/>`)}
    ${gl("S", 28, 26, `<path d="M8 14V5M3 5q5 5 10 0M4.500 2q3.500 3.500 7 0" stroke="#10281a" stroke-width="1.700" fill="none" stroke-linecap="round"/><path d="M21 26V18M17 18q4 4 8 0" stroke="#10281a" stroke-width="1.500" fill="none" stroke-linecap="round"/>`)}`;
  function mar(W, H) {
    let o = ""; [[600, 210], [560, 60], [470, 40], [620, 330], [590, 560], [500, 640], [420, 610], [630, 440], [520, 575], [440, 662], [610, 120]].forEach(([x, y]) => o += onda(x, y));
    let g = ""; for (let i = 1; i < 7; i++) g += `<path d="M${i * 100} 0V${H}M0 ${i * 100}H${W}"/>`;
    const nome = (x, y, t, r) => `<text x="${x}" y="${y}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ""}>${t}</text>`;
    return `<rect width="${W}" height="${H}" rx="22" fill="url(#sea)"/><g stroke="#bfe6ff" stroke-width="1" opacity=".09" fill="none">${g}</g><g stroke="#cfeaf7" stroke-width="1.800" fill="none" opacity=".34" stroke-linecap="round">${o}</g>
      <path d="M470 676Q600 610 636 470T604 60" stroke="#fff" stroke-width="1.600" stroke-dasharray="2 8" stroke-linecap="round" fill="none" opacity=".4"/>`;
  }
  const VIZ = "M22 0H286Q318 4 338 14L372 34L330 330L352 664L340 683H22Q0 683 0 661V22Q0 0 22 0Z";
  const vizinhos = () => `<g class="vizi"><path d="${VIZ}" fill="none" stroke="#5fb9d8" stroke-width="16" opacity=".22"/><path d="${VIZ}" transform="translate(0 6)" fill="#2a3024"/><path d="${VIZ}" fill="url(#viz)" stroke="#727d63" stroke-width="1.500"/><g class="vizn">${[[58, 62, "COLÔMBIA"], [96, 312, "PERU"], [150, 408, "BOLÍVIA"], [222, 528, "PARAGUAI"], [120, 610, "ARGENTINA"], [292, 664, "URUGUAI"]].map(([x, y, t]) => `<text x="${x}" y="${y}">${t}</text>`).join("")}</g></g>`;
  const frota = () => barco(560, 42, .72, "#ffd23f") + porta(588, 556, .82) + barco(470, 632, .7, "#ff5a4d");
  return { DEFS, mar, vizinhos, frota };
})();
/* estádio-sede em miniatura, nas cores do clube */
const sedeArt = (() => { const m = {}; return (a, b) => m[a + b] || (m[a + b] = EST.nivel(3, a, b, "", "").replace(/^<svg[^>]*>/, '<svg x="-31" y="-14" width="62" height="44" viewBox="2 -4 116 82" overflow="visible">')); })();
