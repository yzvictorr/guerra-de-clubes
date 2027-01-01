// quem ganhou, para o ranking da resenha: null enquanto não acabou, [] se acabou sem valer. Quem cumpriu o objetivo fica em 1º mesmo com menos estados
const JOGO_CONTA = "guerra";
function resultado(S) {
  if (S.phase !== "final" || !S.win) return null;
  const R = S.win.rank.slice().sort((a, b) => (b.pid === S.win.pid) - (a.pid === S.win.pid));
  return R.map((r, i) => ({ pid: r.pid, nome: (P(S, r.pid) || {}).name, pos: i + 1 }));
}
