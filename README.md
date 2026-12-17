# Guerra de Clubes ⚔️🇧🇷

O War do futebol brasileiro. Cada amigo comanda um clube de verdade, com o elenco de verdade, e o mapa do Brasil é o campo de batalha. Online, cada um no próprio celular. De 2 a 8 clubes por sala.

## Como funciona
- Na sala, cada jogador escolhe um dos 40 clubes das Séries A e B. A **sede** fica no estado do clube (se outro amigo já estiver com a sede naquele estado, vai para o estado vizinho livre mais próximo).
- Os outros 27 estados são divididos entre todos, como no War. Sem clubes controlados pelo computador.
- Toda rodada: cada clube recebe a renda dos seus estados (regiões completas dão bônus) e uma **roleta** sorteia a ordem.
- Na sua vez: contrate no mercado (jogadores dos clubes que ninguém escolheu) e **ataque um estado de um rival que faça fronteira com algum estado seu**. Só um ataque por rodada. Se preferir, treine: o elenco descansa.

## A batalha
- É uma **partida simulada** entre os titulares dos dois clubes, minuto a minuto, com gols, cartões, expulsões e lesões.
- Quem defende tem mando de campo, maior nos estádios gigantes 🏟️ e na própria sede.
- Cada jogo cansa os titulares (−3 de força por nível de cansaço). Uma rodada sem jogar recupera um nível. Expulso fica suspenso no jogo seguinte.

## Depois do jogo
- **Atacante venceu**: fica com o estado e escolhe um jogador do elenco do rival.
- **Empate**: o estado continua com quem defendeu.
- **Atacante perdeu**: o defensor escolhe um jogador do atacante.
- **Tomou a sede** de alguém: o rival está eliminado, você leva todos os estados dele e escolhe 3 jogadores.
- Elenco abaixo de 14 jogadores é completado com garotos da base.

## Como vencer
- **Objetivo secreto** (padrão): conquistar o Nordeste e mais 3, conquistar o Sudeste e o Sul, conquistar o Norte e o Centro-Oeste, dominar X estados, conquistar os 5 gigantes (RJ, SP, MG, RS, BA) ou eliminar um rival específico.
- **Domínio do mapa**: 50, 60 ou 75% dos estados.
- **Último de pé**: eliminou todos os outros.
- Se acabar o limite de rodadas, vence quem tiver mais estados.

## Estados especiais
🏟️ Estádios gigantes (mando maior) · 🌱 Celeiros (revelam jovens da base de vez em quando) · estados ricos rendem mais (SP, RJ, MG...).

## Opções da sala
Como vencer, domínio necessário, limite de rodadas (8, 12, 16 ou sem limite), tempo por jogada e elencos equilibrados ou reais.

## Como está organizado
- `src/mapa.js`: clubes e elencos, estados, fronteiras, regiões e objetivos. `src/engine.js`: regras e simulação. `src/app.js`: telas. `src/server.js`: salas. `src/craques.js`: nomes para os garotos da base.
- `python build.py` gera `docs/index.html` (site) e `server/worker.js` (servidor das salas).
- `node tests/test_game.js` roda 150 guerras automáticas.

## Publicar
Igual aos outros jogos: site na Vercel (pasta `docs`), servidor das salas na Cloudflare (`wrangler.jsonc`, Worker `guerra-de-clubes-salas`) e `publicar.bat` para enviar ao GitHub.
