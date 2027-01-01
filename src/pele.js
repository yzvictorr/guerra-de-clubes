window.PELE_BASE="light";
window.PINTA_NOVO=function(D){
  D.querySelectorAll(".gmap .pin:not(.tiny)").forEach(function(p){if(p.dataset.h)return;p.dataset.h=1;var n=D.createElementNS("http://www.w3.org/2000/svg","g");n.innerHTML='<ellipse cx="5" cy="37" rx="8" ry="2.6" fill="#000" opacity=".3"/>';p.insertBefore(n,p.firstChild)});
  D.querySelectorAll(".gmap .regl").forEach(function(t){if(!t._n&&t.textContent.trim().toUpperCase()==="NORTE"){t._n=1;t.style.transform="translate(-105px,0)"}});
};
// pele: o visual novo do jogo. Vale no modo em que ela foi desenhada (PELE_BASE); no outro modo de luz fica o visual antigo.
(function () {
  const H = document.documentElement, B = window.PELE_BASE;
  const liga = () => H.classList.toggle("nova", !B || H.classList.contains("light") === (B === "light"));
  liga(); new MutationObserver(() => { const a = H.classList.contains("nova"), b = !B || H.classList.contains("light") === (B === "light"); if (a !== b) liga(); }).observe(H, { attributes: true, attributeFilter: ["class"] });
  let oc = 0; const pinta = () => { oc = 0; if (H.classList.contains("nova") && window.PINTA_NOVO) try { PINTA_NOVO(document); } catch (e) { console.error("pele", e); } };
  new MutationObserver(() => { if (!oc) { oc = 1; (document.hidden ? setTimeout : requestAnimationFrame)(pinta, 16); } }).observe(document.body, { childList: true, subtree: true }); pinta();
})();
