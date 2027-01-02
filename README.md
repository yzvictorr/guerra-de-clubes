# Guerra de Clubes ⚔️🇧🇷

O War do futebol brasileiro. Cada amigo comanda um clube de verdade, com o elenco de verdade, e o mapa do Brasil é o campo de batalha. Online, cada um no próprio celular. De 2 a 16 clubes por sala.

🌐 **Jogar:** https://guerra-de-clubes.vercel.app

🧱 **Todos os jogos da turma:** https://central-da-resenha.vercel.app (o botão no topo da página inicial leva até lá)

## Como funciona
- Na sala, cada jogador escolhe um de **54 clubes**: os 40 das Séries A e B ou um dos 14 dos outros estados (Sampaio Corrêa, Brasiliense, Amazonas...). Todos os estados têm pelo menos um clube para escolher. A **sede** fica no estado do clube.
- Se dois amigos escolherem clubes do mesmo estado, um sorteio decide quem fica com a sede de verdade. O outro começa no estado vizinho livre mais próximo, ganha R$ 25 a mais e joga com a torcida a favor quando atacar a sua casa original.
- Cada um começa **só com a sede**. Os outros estados são defendidos por um clube de lá, com o elenco de verdade, e se conquistam jogando. Acre e Roraima são mais fáceis; São Paulo e Rio são os mais difíceis e os que mais rendem.
- **2 ataques por rodada** enquanto houver estado sem dono. Contra o time local, o computador escolhe o estilo e o jogo passa mais rápido.
- **Trégua das sedes** nas 3 primeiras rodadas. Quem ficar cercado pode ir de voo fretado ao estado sem dono mais próximo.
- A sede rende o mesmo para todos (R$ 32).
- Na sala dá para trocar para o **mapa dividido**, em que os 27 estados já começam repartidos, como no War.
- Toda rodada: cada clube recebe a renda dos seus estados e a **ordem de ataque é sorteada**. Todos os clubes jogam em toda rodada.
- Na sua vez: contrate no **seu mercado** e **ataque um estado que faça fronteira com algum estado seu**. Quando acabarem os estados sem dono, é um ataque por rodada (com o **embalo** ligado, quem conquista um estado pode atacar mais uma vez). Se preferir, treine: o elenco descansa.

- Cada um monta o seu **personagem** (rosto, cabelo, barba e acessórios) e veste a camisa do clube que escolher. É o mesmo editor do Traíra FC.
- Quando alguém conquista um estado, o personagem finca a bandeira do clube no mapa e a cor dele se espalha pelo território.

## Mercado
Cada clube tem o seu mercado, renovado toda rodada: 3 agentes livres (jogadores dos clubes que ninguém escolheu) e 1 **estrela internacional** ⭐ de um grande clube do mundo.

## A batalha
- Antes do jogo, os dois técnicos escolhem o estilo em segredo: **Pressão** ganha de **Posse**, **Posse** ganha de **Contra-ataque** e **Contra-ataque** ganha de **Pressão**.
- No **intervalo**, dá para mudar o estilo e fazer até **3 substituições**. Quem entra vem com gás novo, e lesionado que fica em campo rende menos.
- É uma **partida simulada** entre os titulares dos dois clubes, minuto a minuto, com gols, cartões, expulsões e lesões. Qualquer um dos dois pode apertar **Pular** para ver o resultado.
- Quem defende tem mando de campo, maior nos estádios gigantes 🏟️ e na própria sede.
- Cada jogo cansa os titulares (−3 de força por nível de cansaço). Uma rodada sem jogar recupera um nível. Expulso fica suspenso no jogo seguinte.

## Depois do jogo
- **Atacante venceu**: fica com o estado e escolhe um jogador do elenco derrotado.
- **Empate**: o estado continua com quem defendeu.
- **Atacante perdeu**: o defensor escolhe um jogador do atacante (o time de um estado sem dono não leva ninguém).
- **Tomou a sede** de alguém: o rival está eliminado, você leva todos os estados dele e escolhe 3 jogadores.
- Elenco abaixo de 14 jogadores é completado com garotos da base.

## Como vencer
- **Objetivo secreto** (padrão): conquistar boa parte de uma região (Nordeste, Sudeste e Sul, ou Norte e Centro-Oeste), 3 dos 5 gigantes (RJ, SP, MG, RS, BA) mais alguns estados, dominar X estados ou eliminar um rival. O tamanho da meta depende de quantos jogam. Os estados do seu objetivo ficam marcados no mapa.
- **Dominação total**: ficar com os 27 estados.
- Nos dois modos, quem eliminar todos os rivais também vence.
- Não tem limite de rodadas: a guerra só acaba quando alguém vence.

## Alianças e mata-mata
- Dá para propor aliança a um rival por 2 rodadas. Aliados não se atacam; quem trai entra em campo com desvantagem.
- Com o mata-mata ligado, quando sobram 2 clubes eles decidem tudo num jogo em campo neutro (pênaltis se empatar). Quem vencer fica com o mapa inteiro.

## Eventos aleatórios
Com a opção ligada, algumas rodadas começam com um evento: **Copa do Brasil** (dois clubes sorteados jogam em campo neutro valendo R$ 60 mi), **janela de transferências** (mercado maior e 25% mais barato), **crise no clube** que lidera (elenco cansado e multa) ou **patrocínio master** para quem tem menos estados.

## Estados especiais
🏟️ Estádios gigantes (mando maior) · 🌱 Celeiros (revelam jovens da base de vez em quando) · estados ricos rendem mais (SP, RJ, MG...).

## O mapa
O contorno de cada estado é o real, e cada região tem a sua cor na borda. O escudo de quem domina aparece dentro do estado, e a sede tem um estádio nas cores do jogador. O mapa tem relevo, mar com navios, os países vizinhos e a vegetação de cada região (o desenho fica em `src/relevo.js`). Desenho dos estados: [svg-maps/brazil](https://github.com/VictorCazanave/svg-maps) (CC BY 4.0).

## Opções da sala
Como vencer (objetivo secreto ou dominação total), começo do mapa (só a sede ou dividido), embalo, tempo por jogada, elencos (equilibrados, reais ou sorteados), alianças, mata-mata final e eventos aleatórios.

## Elencos
Os 40 clubes das Séries A e B vêm do mesmo banco do Prancheta FC. Os 14 times dos estados sem clube nessas séries (São Raimundo-RR, Trem, Amazonas, Sampaio Corrêa, ABC, Galvez, Porto Velho, Altos, Botafogo-PB, Tocantinópolis, Confiança, Brasiliense, Operário-MS e Rio Branco-ES) usam os elencos de 2026 do Transfermarkt. Nome, posição e idade são reais; a nota é estimada por minutos jogados, gols e idade. Esses 14 times defendem o estado deles quando ninguém os escolhe, e também podem ser o seu clube: com elencos equilibrados, ganham um reforço na força.

## Fim da partida
Os momentos grandes param a tela por alguns segundos: **eliminação** (o escudo racha ao meio), **traição de aliança** (um escudo derruba o outro), **grande final** e **título**. Um toque pula a cena.

No fim da partida, o botão **Mandar o resultado no WhatsApp** gera uma imagem com o mapa final e a classificação. Na primeira partida, dicas curtas aparecem na hora certa (dá para desligar).

## Modo claro e escuro
Modo claro e modo escuro: o botão fica no topo, também no celular e durante a partida. A escolha fica guardada no aparelho.

## Como jogar e novidades 📖
O botão de regras abre o guia do jogo: a partida passo a passo, um exemplo, dicas e as regras completas. O megafone no topo da página inicial mostra o que mudou em cada atualização, com um ponto vermelho enquanto houver novidade não vista.
- `src/guia-texto.js`: os textos do guia deste jogo.
- `src/novidades.json`: a lista de atualizações, da mais nova para a mais antiga. **Toda publicação ganha uma entrada aqui**: `d` é a data, `t` o título e `i` os itens. O `build.py` copia para `docs/novidades.json`, que a Central da Resenha lê.
- `src/guia.js`: a janela, igual nos 9 jogos. Mudou num, copie para os outros.

## Conta e ranking da resenha 🏅
O login (Discord ou Google) é feito uma vez na Central e vale aqui. Quando a partida acaba, o servidor da sala manda o resultado para o servidor de contas, que fica no Prancheta, e a tela mostra os pontos. Sem conta dá para jogar igual, só não pontua.
- `src/placar.js`: diz quem ganhou neste jogo. `src/conta-sala.js` (servidor) e `src/conta.js` (site) são iguais nos jogos com conta: mudou num, copie para os outros.
- A ligação com o Prancheta é interna do Cloudflare (`services`, no `wrangler.jsonc`), sem endereço na internet. **O servidor do Prancheta precisa ser publicado antes**, senão a publicação deste falha.
- As regras dos pontos estão no README do Prancheta. Teste: `node tests/test_contas.js`, lá.

## Logo
O Brasil dividido em estados coloridos dentro de um escudo de clube, entre duas bandeiras. O desenho fica em `src/app.js` (`MARCA` e `LOGO`) e os ícones em `src/icons/` e `docs/`.

## Visual, sala de espera e modo streamer 🎨
- O visual novo fica em `src/pele.css` e `src/pele.js`, por cima do estilo de base. O outro modo de luz mantém o visual antigo.
- **Personagem:** montado na página inicial (`src/personagem.js`). Na sala de espera, cada pessoa tem uma barraca com a bandeira da sua cor (`src/espera.js`).
- A sala de espera não repete a lista de nomes: coroa, clube e o botão de tirar ficam junto de cada pessoa.
- **Modo streamer:** além do código da sala, cobre o objetivo secreto e o estilo de jogo. Tocar na tampa mostra por 3 segundos. A lista fica em `src/segredos-lista.js` e o resto em `src/segredo.js`, igual nos jogos que usam.

## Leveza no celular 📱
- `temhas.py` troca, na hora do build, cada regra `:has()` do CSS por uma classe posta por um script pequeno. Com `:has()`, até o relógio andando fazia o celular recalcular a página inteira.
- A largura da tela fica guardada em `LARG` e só muda no `resize`. Não leia `innerWidth` dentro de timer.
- Brilhos e barras que se repetem animam com `translate` e `scale`, nunca com `left` ou `width`.
- Abaixo de 900 px os barcos do mapa não balançam, porque isso redesenhava o mapa inteiro.
- Mensagens acumuladas da sala viram um desenho só (`chegaS`), e as caixas com rolagem própria ficam onde estavam (`setApp`, em `src/app.js`).
