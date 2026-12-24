# Velas do Abismo

Jogo idle de piratas, de navegador, separado do Grimório Errante. Abra `index.html`.

## Como se joga
- Escolha um capitão (Kaio, Iara ou Sálvio). Cada personagem **nasce com o seu Fruto Estelar** (poder) ou, sem fruto, com um **estilo de luta** (espadachim, espadas gêmeas, lutador, atirador, arpoador).
- **Ilhas:** cada ilha é um mapa em blocos visto de cima. A tripulação desembarca no **cais** (seguro, cura rápido) e anda pela ilha: Área 1 → Área 2 → Área 3 → **covil do chefe**. Cada paliçada entre as áreas cai depois de 20 vitórias na área anterior.
- **Um pirata em campo por vez:** a equipe tem até 3, mas só um anda e luta. Troque pelo painel da ilha ou nas teclas 1, 2 e 3 (espera de 2 s). Quem está na reserva se cura aos poucos (a Enfermaria acelera). Se quem está em campo cair, entra o próximo; se todos caírem, voltam ao cais.
- **Aba Caça auto:** regras do automático (alvo, distância, avançar de área, enfrentar o chefe, trocar de pirata com vida baixa, descansar no cais, recuar) e 3 perfis prontos. Espaço liga e desliga.
- **Aba Mapa:** visão de cada ilha com as áreas, inimigos, níveis e progresso; botão para caçar numa área ou zarpar para outra ilha.
- O pirata em campo ataca com o seu poder: espadas, punhos e garras de perto; o resto de longe. Toque no chão para andar, num inimigo para atacar, ou deixe no **automático**.
- **Navegação:** 3 mares × 5 ilhas. O barco não luta: só leva a tripulação de uma ilha a outra. Vencer o chefe abre a rota para a próxima ilha; a viagem leva um tempo (as Velas encurtam).
- **Estaleiro:** casco (vida), cozinha (recupera vida fora de luta), velas (velocidade), enfermaria (cura da reserva), porão (horas offline e saque), carranca (dano).
- **Taverna:** recruta com pérolas. Repetidos ganham estrela (até 5, +25% cada).
- **Offline:** ao voltar, ganha dobrões e materiais pelo ritmo que você tinha (até 2 h + 1 h por nível de porão).

## Arquivos
| arquivo | o que tem |
|---|---|
| `js/dados.js` | **tudo que se troca**: nomes, frutos, estilos, poderes e cores das animações, personagens, inimigos, ilhas, barco, chances e equilíbrio |
| `js/motor.js` | regras, números e recompensas, sem tocar na página (pode ir para um servidor depois) |
| `js/ilha.js` | gera o mapa de cada ilha e move tripulação e inimigos (também sem tocar na página) |
| `js/folhas.js` | lê e limpa as folhas de sprites 4×4 e escolhe o quadro da animação |
| `js/desenho-ilha.js` | desenha a ilha, árvores, personagens e o minimapa |
| `js/efeitos.js` | as animações de cada tipo de poder |
| `js/arte.js` | desenhos SVG (retratos, inimigos, barco, ilhas) usados quando não há imagem |
| `img/inimigos/` | folhas de sprites dos inimigos (4×5, padrão em `docs/PADRAO-INIMIGOS.md`; referências: Grumete rival, Caranguejo-pedra e Javali selvagem) |
| `fontes/`, `css/fontes.css` | fontes locais da interface (Cinzel, Inter e Pirata One no logotipo); identidade visual oficial e histórico das etapas em `docs/IDENTIDADE-VISUAL.md` |
| `js/telas.js` | as telas e o laço do jogo |
| `js/salvar.js` | onde o progresso fica (hoje no navegador) |

## Folha de sprites do personagem (animação no mapa)
Formato: **4 colunas × 4 linhas**, personagem virado para a **direita**. Linha 1 parado, linha 2 andando, linha 3 atacando, linha 4 caindo. Fundo branco (ou transparente) e linhas de grade saem sozinhos, e os pés de todos os quadros são alinhados.
- **Pelo jogo:** aba Tripulação → escolha o personagem → **Enviar folha de sprites**. Fica salva neste navegador.
- **No código (para todos os jogadores):** ponha o arquivo em `img/personagens/` e preencha `folha:'img/personagens/arquivo.png'` no personagem em `js/dados.js`.
Sem `imagem`, o retrato do personagem passa a ser o rosto recortado do primeiro quadro da folha.

**Folha 5×5 com tudo junto:** linha 1 parado (4 quadros + 1 gesto à toa que aparece de vez em quando), 2 andando, 3 golpe normal, 4 habilidade Q, 5: transformação da forma (2 quadros), dor e queda (2). Envie pelo botão **Enviar folha 5×5 (tudo junto)** ou use `formato:'5x5'` com `folha` em dados.js. Com ela, a habilidade Q e a transformação da forma (R) usam os próprios quadros da folha, sem precisar de outra. A sombra cinza do chão sai sozinha. Os quadros de cada animação ficam em `FOLHA.modelos` (dá para criar outros formatos ali).

**Folha completa 5×8:** linhas: parado, andando de lado, de costas, golpe, habilidades Q, E e F, ativação da forma. Escolha **Formato: 5×8 completa** na ficha antes de enviar (ou `formato:'5x8'`). Pode enviar a folha inteira ou as duas metades 5×4, uma depois da outra (cima, depois baixo): o jogo junta. Na sprite da forma o mesmo formato vale: enquanto a forma dura, as habilidades usam as linhas dela. Sem linha de queda: o personagem deita o 1º quadro. Prompt em PROMPTS-GEMINI.md, parte 2d.

**Fundo verde (chroma key):** se os cantos da imagem forem de uma cor chapada e forte (verde #00FF00, magenta…), o jogo apaga essa cor em toda a folha, inclusive nos buracos fechados, e tira o tom dela da borda. Com fundo branco, só o branco ligado à borda e os buracos brancos grandes somem.

**Folha de 4 direções (4×6):** linha 1 parado de frente, 2 andando de frente (descendo), 3 andando de costas (subindo), 4 andando de lado (direita), 5 ataque de lado, 6 queda. O jogo reconhece pelo formato (mais alta que larga) e escolhe a linha pela direção do movimento; a esquerda é a linha de lado espelhada. Prompt em PROMPTS-GEMINI.md, parte 2c.

**Animação da habilidade especial:** outra folha 4×4 com 16 quadros, tocados em ordem (linha por linha) quando o personagem usa a habilidade especial (a cada 7 s). Envie pela ficha (**Enviar animação da habilidade**) ou preencha `especial:'img/personagens/arquivo.png'` em `js/dados.js`. A velocidade fica em `FOLHA.fps.especial`. As folhas enviadas ficam no IndexedDB do navegador (cabe muito mais que o localStorage); folhas antigas do localStorage são movidas para lá sozinhas.

## Personagem salvo (pacote)

Na ficha, a caixa **Personagem salvo** guarda nome, título e os nomes das habilidades (Q, E, F e forma R) neste navegador. **Exportar personagem** gera `<id>.json` com tudo: nomes, distância de luta e todas as folhas (mapa, habilidades e forma), já limpas e com o formato. **Importar personagem** carrega esse arquivo de volta no personagem aberto.

Para valer para todos os jogadores: ponha o arquivo no repositório (ex.: `personagens/kaio.json`) e preencha `pacote:'personagens/kaio.json'` no personagem em `js/dados.js`. O que o jogador salvar no navegador tem prioridade sobre o pacote. (O pacote é lido pela rede, então só funciona com a página servida por um servidor, não aberta direto do disco.)

**Retrato:** ao enviar a folha do mapa, o jogo recorta um busto em alta da imagem original (cabeça e ombros, fundo removido) e mostra sobre um fundo na cor da raridade. Para usar outra imagem, **Enviar retrato** na ficha (o fundo branco ou verde sai sozinho).

**Fruta própria:** na ficha, a caixa **Fruta própria** cria a fruta do personagem: nome, tipo, descrição, nome do poder, animação do golpe (10 tipos), cores, se a habilidade Q acerta em área e uma imagem da fruta. Ela substitui o fruto/estilo do personagem e vai junto no **Exportar personagem** (campo `fruto` do pacote).

**Nome dos golpes:** se as habilidades tiverem nome (Personagem salvo), o personagem grita o nome num balão ao usar; com **Voz: ligada** (Configurações), o navegador também fala.

## Luta de perto ou de longe e botão da habilidade

- **Distância de luta:** na ficha do personagem (aba Tripulação) escolha **De perto** (corpo a corpo, encosta no inimigo), **De longe** ou **Pelo poder** (decide pelo tipo do fruto). No código, use `luta:'perto'` ou `luta:'longe'` no personagem em `js/dados.js`.
- **Botão de habilidade:** no canto de baixo à direita do mapa da ilha, ou a tecla **Q**. O anel mostra a recarga.
- **Segunda habilidade (tecla E):** botão ao lado do Q. Golpe em área (`HAB2` em dados.js: recarga 15 s, 4× o ataque, raio 3). Nome no campo `hab2` do personagem; animação própria pela ficha (**Enviar animação da 2ª habilidade**, folha 4×4 de 16 quadros) ou no campo `especial2`.
- **Quem luta de perto não lança nada:** o ataque normal é um impacto simples no alvo; as habilidades viram um impacto grande na cor do poder. Uma habilidade com sprite própria mostra só a sprite e um impacto no alvo, sem a bola do poder (vale para qualquer personagem).
- **Ícones:** os botões de habilidade são quadrados e usam o quadro mais cheio da folha da habilidade (o do golpe), recortado. Sem folha, aparece o ícone do poder.
- **Parado ao usar:** enquanto a animação da habilidade toca (16 quadros em `FOLHA.fps.especial`), o personagem não anda nem dá ataque normal.
- **Terceira habilidade (tecla F):** golpe único muito forte (`HAB3` em dados.js: recarga 25 s, 6× o ataque). Nome no campo `hab3`; animação pela ficha (**Enviar animação da 3ª habilidade**) ou no campo `especial3`.
- **Forma / buff (tecla R):** por `BUFF.dura` s o personagem fica mais forte (`BUFF` em dados.js: ataque, velocidade de ataque, passo, recarga). Se tiver a sprite da forma (ficha → **Enviar sprite da forma**, ou o campo `forma`), ela substitui a sprite normal enquanto dura; a linha 1 toca como transformação ao ativar e o personagem fica parado nesse momento. Durante a forma, parado usa só os quadros 2 a 4 da linha 1 (o quadro 1, o da ativação, não se repete). Ao acabar, volta à sprite normal. Nome no campo `buff`.
- **Caça auto:** a opção **Usar as habilidades sozinho** liga o uso automático das habilidades e da forma. Desligada, elas só saem pelos botões ou pelas teclas Q e E.

## Trocar personagens e arte
Em `js/dados.js`, cada personagem tem `nome`, `titulo`, `r` (raridade 0–4), `fruto` **ou** `estilo`, `papel` e `imagem`. Ponha a imagem em `img/personagens/` e escreva o caminho em `imagem`. O mesmo vale para `INIMIGOS[...].imagem`.

Para um personagem novo, copie uma linha de `PERSONAGENS` e mude o `id`. Para um fruto novo, crie um poder em `PODERES` (escolha `anim`: projetil, raio, onda, corte, impacto, espinhos, nuvem, garra, corrente ou esfera, e as cores) e um fruto em `FRUTOS` que aponte para ele. Para usar a sua própria animação, preencha `PODERES.<id>.efeito` com uma folha de sprites (veja PROMPTS-GEMINI.md, parte 4).

`MODO_TESTE = true` mostra em Configurações um botão que dá recursos; troque para `false` antes de lançar.

Cores, árvores e nomes das áreas de cada mar ficam em `TEMAS_ILHA` em `js/dados.js`.

## Kit de habilidades
Na ficha do personagem, a caixa **Kit de habilidades** define os números de Q, E, F e da forma R:
tipo (um alvo, área em volta do alvo, ou linha de projéteis que atravessa os inimigos), dano em % do ATQ,
máximo de alvos, golpes/projéteis por alvo, recarga, efeito (sangramento ou redução de defesa) e chance.
Na forma: ATQ a mais, dano crítico a mais, golpes mais rápidos, duração, recarga e bônus do próximo golpe.
Campo vazio usa o padrão. Também dá para escrever em dados.js (`kit`) e vai junto no pacote exportado.
Dá também para colar a ficha escrita em texto ("Colar ficha em texto"): o jogo lê habilidades numeradas, dano em %, alvos, projéteis, efeitos, duração e bônus.
Os efeitos e o alcance da linha ficam em `EFEITOS_HAB` e `LINHA` (dados.js).

## Elenco
`ELENCO` em dados.js lista os ids que existem no jogo (vazio = todos). Cada jogador também escolhe em
Configurações → Personagens no jogo. Sem escolha salva, o jogo fica com os personagens que já foram
personalizados (nomes ou folhas) naquele navegador. Quem sai do elenco não é apagado: volta ao marcar de novo.

## Tiers, estrelas e fragmentos
Tiers: Comum, Incomum, Raro, Épico, Lendário e Mítico (RARIDADES em dados.js, `mult` = força do tier).
Cada tier vai de 1★ a 5★ (+6% por estrela, `estrelaBonus`). O personagem chega no tier `r` de PERSONAGENS.
Fragmentos sobem estrelas e, de 5★, o tier (volta a 1★). Custos e ganhos em `FRAGMENTOS`:
repetido na taverna, chefes (alguém da equipe) e, raro, inimigos comuns (quem está em campo).
Botão "Subir estrela"/"Subir para <tier>" na ficha da Tripulação.

## Tela do personagem (js/personagem.js)
Tripulação mostra a coleção; tocar num personagem recrutado abre a tela dele: palco com a sprite animada
(Parado, Andar, Golpe, cada habilidade e a forma), identidade (versão, classe, tripulação, recompensa, traços,
fruto ou estilo), poder de combate, atributos (base + equipamentos), as 4 habilidades (clique abre a janela
com descrição, números do kit e prévia), equipamentos e evolução (nível, estrelas e tier). Setas ‹ › ou as
teclas ← → trocam de personagem. "Editar personagem" no fim guarda a ficha antiga (nomes, identidade, kit,
fruta, folhas, exportar). Tudo vem dos dados do personagem: um personagem novo aparece sem mexer no código.

## Equipamentos
SLOTS_EQUIP, ITENS, TIPOS_ARMA, ARMAS_ESTILO e EQUIP_CFG em dados.js. Cada personagem tem 0 a 3 armas do tipo
que usa (padrão pelo estilo; troque em Editar personagem → "Arma que usa" / "Quantas armas", ou `armas`/`nArmas`
em dados.js), chapéu, camisa, calça, sapato e escudo, mostrados em volta do personagem na tela dele. Itens caem de chefes e, às vezes, de inimigos; melhoram com dobrões.
Atributos novos: chance e dano crítico (ATRIB_BASE) e velocidade de golpe; o combate usa todos.

## XP
Cada personagem sobe de nível com XP (XP_CFG em dados.js): quem derrota o inimigo ganha tudo e o resto da equipe
ganha 50%. Chefes valem 10×. O tempo fora (offline) também dá XP.

Curva 2 (decisão do usuário, ritmo B):
- XP de um monstro de nível L: `10 × 1,2^(L−1)` (10, 12, 14, 17 e 21 nos níveis 1 a 5).
- XP para subir do nível nv: `10 × 1,2^(nv−1) × 5 × 1,11^(nv−1)`, ou seja, "quantos abates de um monstro do seu nível" (5 no nível 1, cada vez mais depois). Nível 2 pede 50, nível 10 pede 660.
- Cada monstro tem o próprio nível, sorteado ao nascer e ao renascer (faixa e pesos no arquivo do mapa: `niveis`, `pesosNivel`). Vida, ataque, defesa, dobrões e XP seguem esse nível. Materiais, itens, fragmentos e pérolas não dependem do nível.
- Caça automática: "mais forte" e "mais fraco" escolhem pelo nível do monstro (depois pela vida); sem ninguém no raio de busca, procuram no mapa inteiro com a mesma regra.
- Caça offline: XP médio de um abate pela distribuição real de níveis do mapa (13,45 na Vila).
- Saves antigos são convertidos uma única vez (`S.curvaXp = 2`): o nível fica igual e a barra de XP fica na mesma porcentagem.
- Testes: `node ferramentas/testar-niveis.js 8765`.

## Mochila (js/mochila.js)
Aba com todos os itens: filtro por tipo, ordem (raridade, nível, força, mais novos), detalhe do item com atributos
e o ganho do próximo nível, quem usa, equipar em qualquer personagem que tenha espaço compatível (mostra a troca),
melhorar e vender (EQUIP_CFG.venda). Embaixo: materiais e fragmentos de cada personagem.

## Interface estilo MMORPG (js/janelas.js)
- O mundo (a ilha) fica sempre na tela, em tela cheia. Tudo o resto abre como **janela flutuante** por cima: Tripulação/Personagem, Mochila, Mapa, Navegação, Caça automática, Taverna, Estaleiro e Configurações.
- Janelas: arraste pelo cabeçalho (a posição fica salva em `velas-do-abismo-v1-janelas`), minimize (botão – ou duplo clique no cabeçalho), feche no X ou com **Esc** (fecha a de cima). Várias podem ficar abertas; clicar numa traz para a frente. Em telas estreitas (< 760 px) a janela ocupa a tela toda.
- O endereço (`#mochila`, `#tripulacao`...) segue a janela da frente, então recarregar reabre a mesma janela. `#ilha` fecha todas.
- **Visual do HUD**: molduras de madeira escura e metal dourado com interior azul profundo (`img/ui/moldura/`). Concluídos: tipografia, menu superior e recursos, painéis do personagem e da equipe (retrato redondo com aro dourado, selo de nível, cartões com estados em campo, disponível e caído). Próximas peças em `docs/IDENTIDADE-VISUAL.md`.
- **HUD fixo**: status de quem está em campo (retrato, nome, tier, nível, vida, XP, poder, ATQ/DEF/velocidade) e equipe à esquerda; barra de atalhos e recursos no topo; local, minimapa, coordenadas, área e chefe à direita; **monitor de farm** abaixo (tempo, XP, XP/h, abates, abates/min, dobrões, dobrões/h, itens, quedas, tempo no automático, materiais; ↺ zera a sessão); diário embaixo à esquerda; barra de habilidades R F E Q, equipe e botões rápidos embaixo no centro. Diário e monitor podem ser recolhidos (fica salvo em `velas-do-abismo-v1-hud`).
- Teclas: C personagem, H tripulação, B mochila, M mapa, N navegação, U caça automática, T taverna, Y estaleiro, O configurações; Q E F R habilidades; 1 2 3 troca de personagem; Esc fecha.
- A tela do personagem dentro da janela usa 3 colunas (boneco com equipamentos e palco | identidade e atributos | habilidades e evolução) e se reorganiza sozinha quando a janela fica estreita (container queries).
- Tudo no HUD vem de dados reais do jogo (`Motor.sess`, `atributos`, `Ilha.lider`). Sistemas que ainda não existem (missões, eventos, loja, jogadores online, canais) não aparecem.

## Inventário (janela "Mochila", js/mochila.js)
- É uma visão sobre os dados que já existem no save: equipamentos (`S.itens`), materiais (`S.mat`) e fragmentos de personagem (`S.pers[id].frag`). Não há um segundo inventário.
- Abas em `CATEG_INV` (dados.js): Todos, Recursos, Equipamentos, Frutas, Consumíveis, Tesouros. Para uma categoria nova, acrescente-a ali e marque as entradas com `cat` em `entradasInv`. Abas sem itens mostram um texto próprio (frutas, consumíveis e tesouros ainda não existem como item).
- Busca por nome (sem acento), filtro por raridade e por tipo (`TIPOS_INV`), ordem por raridade, nome, quantidade, nível ou mais novos, com seta para inverter.
- Capacidade em `INVENTARIO` (140 espaços, 48 por página). Cada pilha ocupa 1 espaço. Com a mochila cheia, equipamento novo é vendido na hora e o diário avisa.
- Painel de detalhes com só as ações que cabem: equipamento (equipar em quem pode usar, desequipar, melhorar, vender, descartar, bloquear, ver no personagem), material (usar no Estaleiro), fragmento (utilizar para evoluir quando dá, ver personagem). Item bloqueado (`it.trava`) não pode ser vendido nem descartado.

## Mapas autorais (primeira ilha: Vila do Moinho)
- **Padrão definitivo para todas as ilhas: [docs/PADRAO-MAPAS.md](docs/PADRAO-MAPAS.md).** Toda ilha nova segue as mesmas regras (escala, camadas, caminhos, colisões, áreas de caça, desempenho) e só é entregue depois de passar em `node ferramentas/validar-mapa.js`.
- Uma ilha com entrada em `MAPAS_AUTORAIS` deixa de ser sorteada e passa a usar arte própria. A primeira ilha usa `js/mapas/vila-do-moinho.js`: 48 linhas de terreno (uma letra por bloco: `~` água, `.` areia, `,` grama, `:` terra, `=` calçamento, `^` penhasco, `F` mata, `D` doca, `o` pedra), a lista de objetos `{s, x, y}` e os retângulos `combate` onde os inimigos nascem (uma só área).
- `js/mapa-autoral.js` tem o catálogo das peças (`MAPA_SPRITES`: arquivo, escala, base de colisão em blocos, `plano` para peças no chão, `passa` para capim) e o desenho do chão em camadas: água com parte rasa e espuma, areia, grama com manchas, terra, calçamento, penhascos, peças planas e sombras. As bordas entre terrenos são orgânicas (máscaras suavizadas com ruído), sem emendas de bloco.
- Refinamento (atlas de vegetação, terrenos, água, sombras e pedras/madeira): os atlas brutos ficam intactos em `img/mapas/vila-do-moinho/brutos/`; `ferramentas/numerar-atlas.py` gera a folha numerada de conferência e `ferramentas/recortar-pecas.py` recorta as peças nas pastas `vegetacao/`, `terreno/` (prefixo `t-`), `agua/`, `pedras/`, `madeira/`, `penhascos/` (`pen-*`), `sombras/`, `cercas/` e `decoracao/`.
- Chão: mar fundo com ondas ao largo, água rasa transparente perto da costa, espuma, areia molhada junto à água, areia ondulada, manchas de pedrinhas e conchas; grama lisa com manchas grandes de grama seca, trevos, flores, pedrinhas e galhos (quebra a repetição); trilhas com borda gasta e cascalho; calçamento com meio-fio de terra; leve variação de luz.
- Penhascos usam as peças do atlas em faixas (bordas esfumadas para casar com a grama); rampas viram escada. Sombras projetadas vêm do atlas de sombras (`MAPA_SOMBRAS`, alinhadas pelo pé da silhueta); o que não tem sombra própria ganha uma elipse suave. Chão, peças planas e sombras são pintados uma vez só (cache), então não pesam a cada quadro.
- **Mapa único:** cada mapa autoral é uma só área de caça (`unico: true`). A Vila inteira é livre para caçar: sem paliçadas, portões, contadores, nomes de área nem chefe; cada monstro tem o próprio nível dentro da faixa do mapa (Vila: 1 a 5). A dificuldade sobe de mapa para mapa. Com `EQ.mapaMeta` (60) abates o mapa fica vencido e a rota para a próxima ilha abre. O HUD e a janela do mapa mostram "Vila do Moinho · caça livre" e o progresso até abrir a rota.
- Água animada: reflexo que "respira", espuma da costa indo e voltando e ondulações/espuma do atlas aparecendo e sumindo (`aguaAnimada`), desenhado só na faixa de mar visível.
- Padrão de qualidade (revisão da vila, vale para os próximos mapas): trilha nunca termina dentro de casa ou horta (só na porta); enfeite de chão nunca fica no caminho nem dentro de horta; objeto sólido em cima de trilha ou de outra base é empurrado para o lugar livre mais perto (`montar-vila.py`, fim do arquivo); copa da mata não cobre hortas; nenhuma colisão sem peça visível; nenhum bolsão andável sem saída fora das hortas; inimigos só em blocos alcançáveis das áreas de combate. As máscaras do chão ficam pequenas (6 px por bloco) e são ampliadas na hora de pintar, com uma tela de trabalho reaproveitada.
- Peças novas no catálogo: `V(...)` bloqueia a base, `P(...)` é plana (flores, tufos, trevos, pedrinhas, galhos). As peças desenhadas a cada quadro usam uma cópia já reduzida ao tamanho da tela.
- Casas, árvores, cercas e enfeites entram na ordem de profundidade com personagens e inimigos; quem passa atrás de uma casa ou árvore deixa a peça translúcida.
- Colisão: a base de cada peça bloqueia (árvores e palmeiras só no tronco). Água, penhasco, mata, muros e pedras bloqueiam. A doca e a praia são andáveis.
- Arte em `img/mapas/vila-do-moinho/` (terreno, penhascos, construcoes, vegetacao, plantacoes, cercas, docas, barcos, decoracao), recortada do atlas com `ferramentas/recortar-atlas.py` (acha cada peça pelo alfa, preserva a transparência, tira resíduos). `ferramentas/montar-vila.py` gerou a primeira versão do mapa; depois disso dá para editar o `.js` direto.
- Nova ilha com arte própria: recorte o atlas dela numa pasta nova, crie `js/mapas/<nome>.js` com `MAPAS_AUTORAIS[<número da ilha>] = {...}` e inclua o script no `index.html`. As outras ilhas continuam sorteadas.
