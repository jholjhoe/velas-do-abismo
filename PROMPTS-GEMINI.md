# Velas do Abismo — prompts para gerar a arte no Gemini

Cada imagem tem um lugar certo no jogo. Gere, salve com o nome indicado dentro da pasta `img/`, e preencha o campo `imagem` (ou `efeito`) em `js/dados.js`. Enquanto o campo estiver vazio (`''`), o jogo usa o desenho próprio dele.

**Personagens de outra obra:** se quiser trocar um personagem por arte sua, troque `nome`, `titulo` e `imagem` daquele personagem em `js/dados.js` (e o `fruto` ou `estilo`, se quiser outro poder). Os prompts abaixo são só para os personagens originais deste jogo; não incluí prompts de personagens de One Piece.

## 1. Estilo base (cole no começo de todo prompt)

`{ESTILO}` =
```
Original character art for a pirate adventure idle game. Painterly anime-inspired style, bold clean line art, warm saturated colours, soft rim light, ocean-blue and gold palette. Square 1:1 image, 1024x1024. Centered subject, no text, no logos, no watermark, no frame. Do not imitate any existing anime or manga character.
```

Para personagens e inimigos peça fundo transparente (ou fundo azul liso e depois remova). O jogo recorta o retrato num quadrado com cantos arredondados, então deixe a cabeça e os ombros dentro do quadro.

## 2. Personagens (retrato de busto)

### Tino Remendo — o cozinheiro brigão (Comum)
Arquivo: `img/personagens/tino.png` · em dados.js: `imagem:'img/personagens/tino.png'`
```
[ESTILO] Character: an original pirate, tanque of the crew. Skin #e0ac7e, hair #3b2a1a, outfit main colour #d9d2c3, a bandana, holding wrapped fists. Bust portrait, facing slightly right, confident expression.
```

### Bia Corda — a gajeira (Comum)
Arquivo: `img/personagens/bia.png` · em dados.js: `imagem:'img/personagens/bia.png'`
```
[ESTILO] Character: an original pirate, atacante of the crew. Skin #8d5a3b, hair #1b1410, outfit main colour #4b7a5a, no hat, holding a harpoon with a chain. Bust portrait, facing slightly right, confident expression.
```

### Duda Pólvora — o canhoneiro (Comum)
Arquivo: `img/personagens/duda.png` · em dados.js: `imagem:'img/personagens/duda.png'`
```
[ESTILO] Character: an original pirate, atacante of the crew. Skin #f1c9a5, hair #c4692e, outfit main colour #6b4a35, a wide-brimmed hat, holding flintlock pistols. Bust portrait, facing slightly right, confident expression.
```

### Gaspar Lasca — o carpinteiro (Comum)
Arquivo: `img/personagens/gaspar.png` · em dados.js: `imagem:'img/personagens/gaspar.png'`
```
[ESTILO] Character: an original pirate, tanque of the crew. Skin #c68a5e, hair #5a5a5a, outfit main colour #8a6a40, no hat, holding a single steel sword. Bust portrait, facing slightly right, confident expression.
```

### Nara Brisa — a navegadora (Incomum)
Arquivo: `img/personagens/nara.png` · em dados.js: `imagem:'img/personagens/nara.png'`
```
[ESTILO] Character: an original pirate, suporte of the crew. Skin #f4d2b8, hair #9fb6d6, outfit main colour #2f4a6d, no hat, aura of swirling grey mist around them. Bust portrait, facing slightly right, confident expression.
```

### Otto Ferrugem — o ferreiro do convés (Incomum)
Arquivo: `img/personagens/otto.png` · em dados.js: `imagem:'img/personagens/otto.png'`
```
[ESTILO] Character: an original pirate, tanque of the crew. Skin #d49a6a, hair #7a3b22, outfit main colour #59606a, a bandana, aura of red and blue magnetic sparks around them. Bust portrait, facing slightly right, confident expression.
```

### Lia Garra — a caçadora (Incomum)
Arquivo: `img/personagens/lia.png` · em dados.js: `imagem:'img/personagens/lia.png'`
```
[ESTILO] Character: an original pirate, atacante of the crew. Skin #a86b45, hair #e3b04b, outfit main colour #7a4a2a, no hat, aura of golden lynx claws and spots around them. Bust portrait, facing slightly right, confident expression.
```

### Rufo Casco — o muro do porto (Incomum)
Arquivo: `img/personagens/rufo.png` · em dados.js: `imagem:'img/personagens/rufo.png'`
```
[ESTILO] Character: an original pirate, tanque of the crew. Skin #6e4630, hair #141414, outfit main colour #9c3b3b, no hat, holding wrapped fists. Bust portrait, facing slightly right, confident expression.
```

### Kaio Brandão — o Sem-Âncora (Raro)
Arquivo: `img/personagens/kaio.png` · em dados.js: `imagem:'img/personagens/kaio.png'`
```
[ESTILO] Character: an original pirate, atacante of the crew. Skin #e7b48b, hair #2a1810, outfit main colour #b8322a, a black tricorn hat, aura of fire and glowing embers around them. Bust portrait, facing slightly right, confident expression.
```

### Iara Geada — a Rainha do Inverno (Raro)
Arquivo: `img/personagens/iara.png` · em dados.js: `imagem:'img/personagens/iara.png'`
```
[ESTILO] Character: an original pirate, suporte of the crew. Skin #f6dccb, hair #e8f6ff, outfit main colour #3a6fa8, no hat, aura of ice crystals and frost around them. Bust portrait, facing slightly right, confident expression.
```

### Sálvio Dente-Fino — o duelista (Raro)
Arquivo: `img/personagens/salvio.png` · em dados.js: `imagem:'img/personagens/salvio.png'`
```
[ESTILO] Character: an original pirate, atacante of the crew. Skin #c98f63, hair #1f3b2a, outfit main colour #1d2430, a bandana, holding two curved swords. Bust portrait, facing slightly right, confident expression.
```

### Mel Coral — a mergulhadora (Raro)
Arquivo: `img/personagens/mel.png` · em dados.js: `imagem:'img/personagens/mel.png'`
```
[ESTILO] Character: an original pirate, tanque of the crew. Skin #7a4a33, hair #ff7f6e, outfit main colour #1f6f78, no hat, aura of sharp pink coral around them. Bust portrait, facing slightly right, confident expression.
```

### Ravi Tormenta — o Céu Partido (Épico)
Arquivo: `img/personagens/ravi.png` · em dados.js: `imagem:'img/personagens/ravi.png'`
```
[ESTILO] Character: an original pirate, atacante of the crew. Skin #b37850, hair #f2f2f2, outfit main colour #2b2f6b, a black tricorn hat, aura of crackling lightning around them. Bust portrait, facing slightly right, confident expression.
```

### Odete Vitral — a artesã de vidro (Épico)
Arquivo: `img/personagens/odete.png` · em dados.js: `imagem:'img/personagens/odete.png'`
```
[ESTILO] Character: an original pirate, suporte of the crew. Skin #f0c6a8, hair #c45ab3, outfit main colour #e8e3d3, a wide-brimmed hat, aura of sharp stained-glass shards around them. Bust portrait, facing slightly right, confident expression.
```

### Bento Sino — o tocador de sinos (Épico)
Arquivo: `img/personagens/bento.png` · em dados.js: `imagem:'img/personagens/bento.png'`
```
[ESTILO] Character: an original pirate, tanque of the crew. Skin #8a5a3c, hair #d9a441, outfit main colour #6b2f5a, a wide-brimmed hat, aura of golden sound-wave rings around them. Bust portrait, facing slightly right, confident expression.
```

### Selene Abissal — a Âncora do Céu (Lendário)
Arquivo: `img/personagens/selene.png` · em dados.js: `imagem:'img/personagens/selene.png'`
```
[ESTILO] Character: an original pirate, atacante of the crew. Skin #d8b4a0, hair #3a1f5c, outfit main colour #14112a, a black tricorn hat, aura of a dark purple gravity sphere around them. Bust portrait, facing slightly right, confident expression.
```

### Toran Maré-Negra — o Gigante das Ondas (Lendário)
Arquivo: `img/personagens/toran.png` · em dados.js: `imagem:'img/personagens/toran.png'`
```
[ESTILO] Character: an original pirate, tanque of the crew. Skin #5d3b2a, hair #0e2a3a, outfit main colour #1c4b5e, no hat, aura of a translucent cyan ghost whale around them. Bust portrait, facing slightly right, confident expression.
```

### Vesper Lâmina-Rubra — a espada sem bandeira (Lendário)
Arquivo: `img/personagens/vesper.png` · em dados.js: `imagem:'img/personagens/vesper.png'`
```
[ESTILO] Character: an original pirate, atacante of the crew. Skin #efd0bb, hair #a3121f, outfit main colour #2a2a2a, a wide-brimmed hat, holding a single steel sword. Bust portrait, facing slightly right, confident expression.
```

### Quim Borrão — o escriba fugitivo (Épico)
Arquivo: `img/personagens/quim.png` · em dados.js: `imagem:'img/personagens/quim.png'`
```
[ESTILO] Character: an original pirate, atacante of the crew. Skin #e6be98, hair #101010, outfit main colour #3d3326, no hat, aura of living dark-violet ink around them. Bust portrait, facing slightly right, confident expression.
```

## 2b. Folha de sprites de um personagem (4×4)

```
[ESTILO] Sprite sheet of ONE original character, 4 columns x 4 rows grid, white background, same character in every frame, full body, facing RIGHT. Row 1: idle stance (4 frames, slight breathing). Row 2: running cycle (4 frames). Row 3: attack (4 frames: wind-up, strike, impact with effect, recover). Row 4: hit and fall (4 frames: hurt, stagger, falling, lying on the ground). Consistent size and position in every cell. Character: ...
```
Depois envie na aba Tripulação (botão **Enviar folha de sprites**) ou preencha `folha` em dados.js.

## 2c. Folha de sprites em 4 direções (4×6) — recomendada

Com ela o personagem anda de frente quando desce, de costas quando sobe e de lado quando vai para os lados. O jogo reconhece a folha 4×6 sozinho (é mais alta que larga).

```
[ESTILO] Top-down RPG character sprite sheet, 3/4 overhead view like a classic action RPG, ONE character repeated in every frame. Exact grid: 4 columns x 6 rows, 24 equal square cells, no borders, no grid lines, no text, no numbers, plain pure white background. Full body in every cell, same size, same scale, feet at the same height near the bottom of each cell, nothing touching the cell edges.
Row 1: idle, facing the camera (front view), 4 frames of subtle breathing.
Row 2: walking DOWN toward the camera (front view), 4-frame walk cycle, alternating legs and arms.
Row 3: walking UP away from the camera (back view, we see the back of the head and the back), 4-frame walk cycle.
Row 4: walking to the RIGHT (side view, profile facing right), 4-frame walk cycle.
Row 5: attack facing RIGHT (side view): wind-up, strike, impact, recover.
Row 6: hit and fall facing RIGHT: hurt, stagger, falling, lying on the ground.
Same outfit, colors and proportions in all 24 frames. Character: [descreva aqui o seu personagem: corpo, roupa, cores, cabelo, arma ou estilo de luta]
```

Dicas:
- Se o Gemini errar a grade, peça de novo dizendo "exactly 4 columns and 6 rows, 24 frames".
- Se ele insistir em errar, gere em duas partes (linhas 1 a 3 e linhas 4 a 6, cada uma com 4×3) e junte uma embaixo da outra num editor de imagem.
- Não precisa da linha andando para a esquerda: o jogo espelha a linha de lado.
- Se ela vier com linhas de grade fracas, tudo bem: o jogo apara as bordas de cada quadro.

## 2d. Folha completa 5×8 (movimento, golpe, 3 habilidades e ativação da forma)

No jogo: ficha do personagem → **Formato: 5×8 completa** → **Enviar folha de sprites**. Para a versão com a forma ativa, use o mesmo formato em **Enviar sprite da forma**.

| Linha | O que é | Quando o jogo usa |
|---|---|---|
| 1 | Parado (5 quadros, com um gesto à toa, como coçar a cabeça) | parado |
| 2 | Andando de lado, virado para a direita | andando (espelhada para a esquerda; também ao descer) |
| 3 | Andando de costas | subindo |
| 4 | Golpe normal | ataque normal |
| 5 | Habilidade 1 | tecla Q |
| 6 | Habilidade 2 | tecla E |
| 7 | Habilidade 3 | tecla F |
| 8 | Ativação da forma | tecla R (toca uma vez, na folha normal) |

Na folha da forma ativa, as linhas 1 a 7 são usadas enquanto a forma dura; a linha 8 dela não é usada (pode repetir a pose da forma).

**Fundo verde:** os prompts pedem fundo verde chapado (#00FF00). Com ele o jogo apaga o fundo em qualquer lugar, até nos buracos entre o braço e o corpo, sem mexer nos brancos do desenho (olhos, dentes, vapor). Se o personagem tiver verde na roupa, troque por magenta (#FF00FF). Fundo branco também funciona, mas pode deixar algum buraco branco.

O Gemini erra grades muito grandes. O mais seguro é pedir **duas metades de 5×4** e juntar uma embaixo da outra num editor (linhas 1–4 em cima, 5–8 embaixo).

**Metade de cima (linhas 1–4):**
```
[ESTILO] Game character sprite sheet, ONE character repeated in every frame. Exact grid: 5 columns x 4 rows, 20 equal square cells, no borders, no grid lines, no text, no numbers, solid flat pure green (#00FF00) background filling every cell, no floor shadow, no green anywhere on the character. Full body in every cell, same size and scale, feet at the same height near the bottom of each cell, nothing touching the cell edges. 3/4 view.
Row 1: idle, facing the camera, 5 frames: relaxed fighting stance, slight breathing, and one casual gesture such as scratching the head.
Row 2: walking to the RIGHT (side view, profile facing right), 5-frame walk cycle.
Row 3: walking UP away from the camera (back view), 5-frame walk cycle.
Row 4: basic punch facing RIGHT, 5 frames: wind-up, strike, impact flash, follow-through, recover.
Same outfit, colors and proportions in all 20 frames. Character: [descreva o personagem]
```

**Metade de baixo (linhas 5–8):**
```
[ESTILO] Game character sprite sheet, the SAME character as before, repeated in every frame. Exact grid: 5 columns x 4 rows, 20 equal square cells, no borders, no grid lines, no text, no numbers, solid flat pure green (#00FF00) background filling every cell, no floor shadow, no green anywhere on the character. Full body in every cell, same size and scale, feet at the same height near the bottom of each cell, effects may extend sideways but must stay inside their cell. Facing RIGHT.
Row 1 (skill 1): [descreva o golpe; ex.: wind-up, then a single long-range punch with the arm extending far to the right, impact burst, recoil, recover].
Row 2 (skill 2): [descreva o golpe; ex.: rapid barrage of many fists blurring forward, motion lines, multiple impact sparks].
Row 3 (skill 3): [descreva o golpe; ex.: both arms pulled back, then a two-palm push forward with a large shockwave].
Row 4 (power-up activation): [descreva a ativação; ex.: crouching and gathering energy, skin turning red, thick steam bursting around the body, standing up powered].
Same outfit, colors and proportions in all 20 frames. Character: [descreva o personagem]
```

**Versão com a forma ativa:** use os mesmos dois prompts e acrescente no fim de cada um:
```
Powered-up state in EVERY frame: [descreva a forma; ex.: reddish skin, glowing red aura outline and white steam rising around the body].
```

## 3. Inimigos (corpo inteiro, virado para a ESQUERDA, fundo transparente)

Arquivo `img/inimigos/<id>.png` · em dados.js, dentro de `INIMIGOS.<id>`: `imagem:'img/inimigos/<id>.png'`

| id | Prompt (depois do estilo base) |
|---|---|
| grumete | A scrappy young rival pirate deckhand with a torn striped shirt and bare fists, facing left, full body. |
| pistoleiro | A dockside gunslinger pirate with a long coat and two flintlock pistols, facing left. |
| caranguejo | A giant stone-shelled red crab with huge pincers, facing left. |
| enguia | A glowing green electric eel coiled in the air, sparks along its body, facing left. |
| cacador | A grim bounty hunter in a dark green cloak holding a sabre, facing left. |
| polvo | A purple octopus with ink dripping from its tentacles, angry yellow eyes, facing left. |
| tubarao | A grey saw-snouted shark leaping from the water, facing left. |
| esqueleto | A drowned skeleton sailor in rotten clothes with seaweed, glowing teal eyes, rusty sword, facing left. |
| bruxo | A mysterious mist corsair in a hooded navy coat, grey fog swirling from his hands, facing left. |
| gralha | Boss: Captain Gralha, a tall female pirate captain with black crow feathers on her coat and hat, long rifle, facing left. |
| cascalho | Boss: Baron Cascalho, an enormous armoured hermit crab wearing a tiny crown, facing left. |
| bazar | Boss: Master Zarolho, a one-eyed merchant pirate with gold chains and a magnet-shaped anchor, facing left. |
| ossobranco | Boss: Commodore Ossobranco, a skeleton officer in a white naval coat with two sabres, facing left. |
| kraken | Boss: Mother-of-Tentacles, a colossal dark magenta octopus rising from the sea, facing left. |
| serpe | Boss: Storm Serpent, a huge sea serpent made of storm clouds and lightning, facing left. |
| afogado | Boss: the Drowned King, a giant crowned skeleton king covered in coral, crushing a dark gravity orb, facing left. |

## 4. Animações dos poderes (folhas de sprites)

Cada tipo de poder tem uma animação desenhada pelo jogo (veja `js/efeitos.js`). Para usar a sua, gere uma **folha horizontal de 8 quadros quadrados lado a lado** (por exemplo 2048×256), fundo transparente, e coloque em `PODERES.<id>.efeito` em `js/dados.js`. O jogo toca os quadros da esquerda para a direita sobre o alvo.

Prompt base:
```
Sprite sheet for a 2D game visual effect, 8 square frames in a single horizontal row, transparent background, each frame 256x256, the effect grows from frame 1, peaks around frame 4-5 and fades out by frame 8. No characters, no text. Effect: ...
```

| id | Efeito (complete o "Effect:") |
|---|---|
| brasa | a fireball exploding into orange embers and smoke |
| geada | ice spikes bursting up from the ground, frost mist |
| trovao | a lightning bolt striking down with a bright flash and sparks |
| nevoa | a thick grey mist cloud swirling and engulfing |
| vidro | stained-glass shards erupting in pink and cyan, sparkles |
| eco | golden concentric sound-wave rings expanding |
| ima | red and blue magnetic field lines pulling metal shards inward |
| coral | sharp pink coral spikes growing out of the ground |
| tinta | a splash of living dark-violet ink with tendrils |
| gravidade | a dark purple sphere crushing down, shockwave ring on the ground |
| lince | three golden claw slashes with light trails |
| baleia | a translucent cyan ghost whale bursting through a wave |
| espada | a single silver-blue crescent sword slash |
| espada2 | two crossed crescent sword slashes in gold and red, X shape |
| punho | a punch impact star burst with orange shock ring |
| tiro | a pistol muzzle flash and bullet impact spark |
| arpao | a harpoon striking with a chain whip and sparks |

## 5. Barco e mapa (opcional, para uma próxima versão)

- Barco (`img/barco.png`): `[ESTILO] A small pirate sloop seen from the side, wooden hull, one cream sail with an original golden diamond emblem, transparent background.`
- Fundo do mapa (`img/mapa-gaivotas.jpg`, 1600×960): `Hand-painted nautical sea chart of a calm turquoise sea with five small islands, compass rose, parchment edges, top-down, no text.`
