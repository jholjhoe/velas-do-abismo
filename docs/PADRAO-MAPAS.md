# Padrão de mapas autorais — Velas do Abismo

Este documento é o padrão definitivo para todas as ilhas com arte própria. Ele foi fechado na revisão da
primeira ilha, a **Vila do Moinho** (no código: `MAPAS_AUTORAIS[0]`). Toda ilha nova segue as mesmas regras
e só é dada como pronta quando passa em `ferramentas/validar-mapa.js`. A Vila do Moinho é o mapa de
referência: em caso de dúvida, faça como ela.

---

## 1. Estrutura fixa (não muda de ilha para ilha)

| Item | Valor | Onde |
|---|---|---|
| Grade | 80 × 48 blocos (`IW`, `IH`) | `js/ilha.js` |
| Tamanho do bloco | 40 px (`TL`) | `js/ilha.js` |
| Cais (entrada, descanso) | `CAIS_POS` (7.5, 24.5); a área de caça começa em x = 11 (`ZX[0]`) | `js/ilha.js` |
| Mapa único | `unico: true` no arquivo do mapa | arquivo do mapa |
| Movimento | grade de 4 direções (o caminho pode cortar canto só se os dois lados estiverem livres) | `js/ilha.js` |

**Regra de jogo (decisão do usuário): cada mapa é uma só área de caça.** O mapa inteiro é livre para caçar, sem
paliçadas, portões, contadores de área, nomes de área no chão nem névoa de área fechada, e não há chefe.
A dificuldade sobe de um mapa para o outro.

**Nível dos monstros (decisão do usuário):** cada monstro sorteia o próprio nível quando nasce e de novo ao renascer,
dentro da faixa do mapa e pelos pesos do mapa, sem relação com o lugar nem com o nível do personagem. No arquivo do
mapa: `niveis: [mín, máx]` e `pesosNivel: [...]` (chance de cada nível, do menor para o maior). Faixas: Vila 1–5,
segunda ilha 6–10, terceira 11–15, quarta 16–20, quinta 21–25 (padrão sem configuração: ilha i = 5i+1 a 5i+5).
Pesos da Vila: 30, 25, 20, 15 e 10%. O nível define vida, ataque, defesa, dobrões (`inimigoStats`) e XP (`xpMob`).
Depois de `EQ.mapaMeta` abates (60) o mapa fica vencido (`S.conc[i]`) e a rota para a próxima ilha abre.
Não usar as letras `W`, `G` nem `A` num mapa único (o validador reprova muro ou portão).

As ilhas ainda sorteadas (sem mapa autoral) continuam com o formato antigo de 3 áreas, paliçadas e chefe.

## 2. Arquivos de cada ilha

```
js/mapas/<ilha>.js                 terreno (48 linhas de letras) + objetos + áreas de combate (gerado, editável)
ferramentas/montar-<ilha>.py       gerador do arquivo acima (copiar de montar-vila.py)
img/mapas/<ilha>/brutos/           atlas originais, NUNCA alterados
img/mapas/<ilha>/<categoria>/      peças recortadas (PNG com transparência)
```

Categorias de pasta: `terreno/` (texturas, prefixo `t-`), `agua/`, `vegetacao/`, `pedras/`, `madeira/`,
`penhascos/` (`pen-*`), `sombras/`, `construcoes/`, `docas/`, `barcos/`, `cercas/`, `decoracao/`, `plantacoes/`.
Nomes de arquivo em português, minúsculos e com hífen (`arvore-laranja.png`). **Nunca** use nomes de obras de
terceiros nos arquivos, no código ou nos prompts. O nome de uma ilha no código é sempre genérico.

Letras do terreno: `~` água, `.` areia, `,` grama, `:` terra, `=` calçamento, `^` penhasco, `F` mata fechada,
`D` doca, `o` pedra solta. (`W` muro, `G` portão e `A` arena só existem nas ilhas antigas, não em mapa único.)

## 3. Assets: recorte e organização

1. Guarde o atlas recebido em `brutos/` sem mexer nele.
2. Rode `python3 ferramentas/numerar-atlas.py brutos/<atlas>.png /tmp/conf.jpg` e abra a folha numerada.
3. Preencha a tabela do atlas em `ferramentas/recortar-pecas.py` (número → `pasta/nome`). Para juntar partes
   soltas numa peça só (pedrinhas, ondulações), use uma tupla de números.
4. Rode `python3 ferramentas/recortar-pecas.py img/mapas/<ilha>`. O alfa original é preservado e só os resíduos
   quase invisíveis são zerados.
5. Sombras: o atlas de sombras traz a silhueta e a sombra juntas. O script remove a silhueta e imprime a largura
   e o pé da silhueta, que vão para `MAPA_SOMBRAS`.
6. Texturas de chão opacas só entram como **miolo recortado** (`MAPA_CHAO`: recorte em fração da imagem). Nunca
   ladrilhe um bloco que tenha borda de outro terreno.
7. Peça opaca e quadrada que precisa ficar solta no cenário (exemplo: "pedras submersas") **não entra**. Ela vira
   um retângulo visível.

## 4. Escala (aprovada pelo usuário)

O personagem tem cerca de 60–80 px de altura. As construções precisam ficar claramente maiores que ele.

| Tipo | `esc` | Base (`pe`, blocos) |
|---|---|---|
| Casas, taverna, moinho, galpão, telheiro | 0.9 | casa 6×3, taverna 7×3, moinho 7×4, pequenas 4×2 |
| Poço | 0.7 | 2×1 |
| Árvores do atlas antigo / novo | 0.7 / 0.52–0.6 | 1×1 (as grandes 2×1) |
| Palmeiras | 0.36–0.6 | 1×1 (dupla 2×1) |
| Arbustos | 0.3–0.45 | 1×1 (largo 2×1) |
| Rochas | 0.26–0.3 | 1×1 ou 2×1 |
| Flores, tufos, trevos, pedrinhas (planas) | 0.24–0.32 | — |
| Decoração (barril, caixa, placa, lampião) | 0.5–0.55 | 1×1 ou 2×1 |

A base (`pe`) é a área de colisão e deve cobrir **só o pé** do objeto (paredes, tronco), nunca o telhado ou a copa.
O personagem precisa conseguir passar atrás do telhado e da copa.

## 5. Catálogo de peças (`MAPA_SPRITES` em `js/mapa-autoral.js`)

- `V(arq, esc, pe, {...})`: peça sólida. A base bloqueia, e árvores viram `ARVORE` e o resto `OBJ`.
- `P(arq, esc, area)`: peça plana, pintada no chão uma vez só. Não bloqueia e fica sempre atrás dos personagens.
  Use para flores, tufos, trevos, musgo, pedrinhas, galhos, hortas, docas e barcos.
- `passa: true`: peça alta que não bloqueia (capim alto, samambaia) e entra na ordem de profundidade.
- `sombra: 'sombra-x'`: usa a sombra do atlas. Uma peça sólida sem sombra própria ganha uma elipse suave automática.
- `dy`: ajuste fino para o pé da imagem encostar no chão (o objeto não pode parecer flutuar nem afundar).
- `ox`/`oy` no objeto do mapa: deslocamento em px para quebrar alinhamentos retos (limites, sebes).

## 6. Camadas de desenho (ordem fixa)

Pintadas **uma vez** no chão em cache (`fundoAutoral`):
1. Mar fundo → ondas ao largo → água rasa transparente perto da costa → espuma.
2. Areia lisa → areia molhada junto à água → ondulada → manchas de pedrinhas e conchas.
3. Grama lisa + segunda passada girada 90° em manchas (quebra o espelhamento) + manchas grandes de grama seca,
   trevos, flores, pedrinhas e galhos + sombra da mata.
4. Caminhos: borda gasta → cor média da terra → textura com 60% → cascalho em manchas → variação de luz.
5. Calçamento por cima da terra, com meio-fio de terra.
6. Luz e sombra suaves de baixa frequência.
7. Penhascos (faixas de peças do atlas, topo e pé esfumados; rampa de terra vira escada).
8. Peças planas.
9. Sombras projetadas (com desfoque leve; as das casas mais fracas).

A cada quadro:
10. Água animada (`aguaAnimada`): só na faixa de mar visível.
11. Ordem de profundidade: peças altas, inimigos e personagem ordenados pela linha do pé (`y` da base). Se o
    personagem está atrás de uma peça que o cobre, a peça fica com 50% de opacidade.
12. Efeitos, nomes e HUD.

Regras de borda: toda transição entre terrenos usa máscara suavizada com ruído (`mascaraMapa`), nunca um
quadrado de bloco. Trilhas e calçamento usam `blur` na máscara para não sair em degrau nas diagonais.
Áreas grandes de terra (arena) usam cor média por baixo e a textura com contraste reduzido.

## 7. Composição: regras que já resolveram problemas

**Caminhos**
- Toda trilha liga dois lugares (cais, portão, praça, borda da mata). Ela só pode terminar dentro de uma construção
  se for a porta (moinho, taverna e casa na Vila do Moinho).
- Nenhuma trilha passa por dentro de uma horta cercada ou de uma casa. Se uma construção mudar de lugar, refaça a trilha.
- Trilha com largura 0 (1 bloco) é para caminhos secundários. As ruas principais têm largura 1 (3 blocos).
- Nenhum enfeite de chão (flor, galho, montinho) no meio do caminho, nem dentro de horta.

**Objetos**
- Nenhum objeto sólido em cima de trilha ou de outra base. O gerador move para o lugar livre mais perto, ou descarta.
- Decoração solta (mesa, barril) não pode ficar atrás da parede de uma casa, cortada pelo telhado.
- A copa da mata não pode cobrir hortas nem cercas: a mata recua em volta delas.
- Construções com pelo menos 1 bloco livre entre si e das trilhas (o gerador usa margem 1).
- Palmeiras e rochas não podem fechar pedaços da praia (cria bolsão sem saída).

**Limites**
- Nada de muro reto artificial nem divisão interna: o mapa é um espaço contínuo. O limite do mapa é natural
  (mar, mata fechada, penhascos).
- Mata fechada (`F`) nas bordas do mapa, sempre com árvores desenhadas (nenhuma colisão sem peça visível).
- Penhascos (`^`) sempre com pelo menos 2 linhas, com escada onde uma trilha cruza.

**Áreas de caça**
- Uma só lista de retângulos `combate` (`combate: [[...]]`) cobrindo os campos do mapa inteiro. Peças sólidas grandes
  ficam fora deles; só peças planas e capim entram, de leve.
- Os inimigos só nascem em grama, areia ou terra alcançáveis do cais, com vizinhança livre de obstáculo
  (filtro em `gerarAutoral`).
- O mapa precisa de pelo menos 90 pontos de nascimento (a Vila do Moinho tem 1362), espalhados por todo o mapa.
- Os inimigos andam e perseguem em qualquer lugar fora do cais (`zonaI` em `js/ilha.js`).

## 8. Desempenho

- Cada imagem é carregada uma vez (`imgMapa`, cache por caminho).
- Peças desenhadas a cada quadro usam uma cópia já reduzida ao tamanho da tela (cache `esc:`). Reduzir a imagem
  grande em todo quadro custava cerca de 15 ms.
- As máscaras ficam pequenas (6 px por bloco) e são ampliadas na hora de pintar, com uma tela de trabalho reaproveitada.
- Chão, peças planas, penhascos e sombras ficam em cache: são pintados uma vez por ilha.
- Animação da água só na faixa que tem mar.
- Meta: desenhar um quadro em menos de 2 ms longe do mar e menos de 8 ms com o mar na tela (navegador sem placa de vídeo).

## 9. HUD

Mapa novo não mexe no HUD. Painel do jogador, equipe, barra de atalhos, minimapa, monitor de farm, diário e barra
de habilidades continuam iguais. O minimapa e a visão do mapa saem automaticamente do mesmo chão em cache
(`miniAutoral`).

## 10. Validação (obrigatória antes de entregar uma ilha)

```
python3 -m http.server 8765          # na pasta do jogo
node ferramentas/validar-mapa.js 8765 <número da ilha>
```

O script reprova se encontrar qualquer um destes problemas:
- buraco transparente no chão;
- bases sobrepostas;
- enfeite no caminho;
- colisão sem peça visível;
- penhasco andável;
- ponto de nascimento inválido, ou menos de 90 no mapa;
- mapa único com muro, portão, chefe ou monstro fora da faixa de níveis;
- imagem que não carrega, ou peça desconhecida no mapa;
- passo da caça automática em bloco proibido, ou nenhum abate;
- erro no console.

O script também informa, sem reprovar:
- trilhas que terminam numa construção (conferir se é a porta);
- bolsões sem saída (só são aceitos dentro de horta cercada);
- tempo de desenho por quadro.

Conferência visual, além do script:
1. Imagem do mapa inteiro em tamanho real (`miniAutoral(Ilha.m, 40)`), olhando em quadrantes: emendas, repetição,
   objetos flutuando ou cortados.
2. Personagem atrás e na frente de casa, árvore, taverna e poço: a peça precisa ficar translúcida quando cobre o personagem.
3. Câmera nos 4 cantos do mapa.
4. Comparação de antes e depois.

## 11. Fluxo para uma ilha nova

1. O usuário envia os atlas (não pedir arte ao gerador de imagens sem o usuário pedir).
2. Atlas em `brutos/`, numerar, recortar (seção 3).
3. Copiar `montar-vila.py` para `montar-<ilha>.py`, desenhar a costa, a mata, os penhascos, as trilhas e as
   construções, e posicionar respeitando a seção 7.
4. Gerar `js/mapas/<ilha>.js`, registrar `MAPAS_AUTORAIS[i]` e incluir o script no `index.html`.
5. Validar (seção 10), corrigir e repetir até passar.
6. Commit, sincronizar a pasta do projeto e atualizar o artifact com os arquivos novos.
