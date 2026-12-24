# Identidade visual oficial

Direção atual (aprovada em 22/12/2026): **madeira escura, metal dourado, interior azul profundo e tipografia Cinzel + Inter**,
a partir da referência visual feita pelo autor no Gemini (`piratas-imagens/referencia-nova/`, só como guia estético:
nenhum personagem ou nome dela entra no jogo). Os tokens da Proposta 3 (abaixo) continuam valendo para os interiores,
textos e estados; a nova referência acrescenta o material das molduras.

## Tokens (css/jogo.css, bloco "PROPOSTA 3 — base visual oficial")

| Token | Valor | Uso |
|---|---|---|
| `--p3-fundo` | #0A1A33 | azul-marinho profundo, fundos |
| `--p3-navy` / `--p3-navy2` | #1F416F / #10264A | botões e placas |
| `--p3-turq` / `--p3-turq-cl` | #3BB5C4 / #8FDCE4 | automático, prontidão, foco |
| `--p3-champ` / `--p3-champ-cl` / `--p3-champ-esc` | #D9C08A / #F1E2B8 / #9C8455 | bordas, selecionado, números de destaque |
| `--p3-vinho` / `--p3-vinho-cl` | #9A2A40 / #D0566B | alertas, alvo, nível |
| `--p3-marfim` | #F3EDE0 | texto principal |
| `--p3-nevoa` | #8FA6C4 | texto secundário |
| `--p3-vida1` / `--p3-vida2` | #86E3B0 / #36A56F | barra de vida |

- Bordas: 1 px (`--p3-borda`, `--p3-borda-suave`, `--p3-borda-fraca`).
- Cantos: `--p3-raio-s` 7 px, `--p3-raio` 10 px, `--p3-raio-l` 12 px. Só botões de golpe são redondos.
- Sombras suaves (`--p3-sombra`, `--p3-sombra-s`) e brilho fino no topo (`--p3-brilho`). Nada de sombra dura.
- Textura: `--p3-textura` (ladrilho SVG de 8 px). Não use `repeating-linear-gradient` em painéis sobre o canvas.

## Tipografia

Padrão oficial desde 22/12/2026: **Cinzel + Inter** (todas locais, SIL Open Font License 1.1, licenças em `fontes/licencas/`, declaradas em `css/fontes.css`; nada é carregado da internet).

| Papel | Fonte | Uso |
|---|---|---|
| `--f-tit` | Cinzel 600/700, caixa alta | títulos de painel (12 px, 0,06em; 11,5 px abaixo de 1400 px), títulos de janela (15 px), seções (13 px), nome e poder do personagem, placas e avisos do canvas, falas de habilidade |
| `--f-txt` | Inter 400/500/600/700 (+ 400 itálico) | todo o resto: textos, botões, números, atributos, recursos, dano no canvas, nomes e níveis dos inimigos |
| logotipo | Pirata One | só no `.logo` |

Regras:
- Peso máximo 700. Números que precisam alinhar usam `tabular-nums`.
- A Inter usa `font-size-adjust: ex-height .5` (mesma altura de minúsculas da fonte anterior) e `line-height` 1,5 no corpo, para nenhuma peça mudar de tamanho.
- Mínimo de 11 px. Exceções, até as peças serem redesenhadas: letras das teclas, números de recarga e o XP dentro da barra.
- Canvas: `desenho-ilha.js` espera as fontes carregarem e refaz os chãos já desenhados.

## Molduras de madeira e metal (`img/ui/moldura/`)

| Peça | Arquivo | Uso |
|---|---|---|
| Textura de madeira | `madeira.svg` (240×48, ladrilhável) | faixa entre o aro dourado e o interior |
| Cantos entalhados | `canto-se/sd/ie/id.svg` (30×30) | quatro cantos das molduras (24 px nos painéis laterais) |
| Placa de título | `placa.svg` (196×20) | "Velas do Abismo" sob o leme |
| Aro do retrato | `aro-retrato.svg` (80×80) | retrato redondo do painel do personagem |

Tokens: `--m-ouro` (aro dourado), `--m-madeira`, `--m-azul` (interior), `--m-escuro` (filete escuro).
Receita da moldura: `border:2px solid transparent` + fundo em camadas (azul em `content-box`, madeira em `padding-box`,
ouro em `border-box`), filete dourado interno em `::before` e cantos em `::after`. Ícones do menu continuam em `img/ui/icones/`.

## Componentes-base

`.mmo` (painel), `.mmo-cab` (cabeçalho com losango vinho), `.mmo-x`/`.jan-bt` (botões pequenos),
`.mmo-bt` e `.bt` (ações: navy, `.on` turquesa, `.perigo` vinho, `.dourado` champagne),
`.janela`/`.jan-cab`/`.jan-tit` (janelas), `.card`/`.pt-painel` (painéis internos), `.st-bar` (barras).

## Etapas

Proposta 3 (concluída): base de tokens e componentes (119ea29); primeiro menu superior (30b0899).

Nova referência (madeira e metal):

| Etapa | Situação | Commit |
|---|---|---|
| 1. Tipografia Cinzel + Inter em toda a interface, inclusive canvas | concluída, 23/12/2026 | fede3fd |
| 2. Menu superior e recursos: moldura dourada sobre madeira, placa sob o leme, divisórias, cápsulas com aro | concluída, 23/12/2026 | 3481e44 |
| 3. Painel do personagem (retrato redondo com aro, selo de nível, barras com moldura) e painel da equipe (moeda da tecla, retrato redondo, estados em campo, disponível e caído) | concluída, 24/12/2026 | 0819d34 |
| 4. Minimapa circular e monitor de farm | a definir | |
| 5. Diário, barra de habilidades e indicadores de combate | a definir | |
| 6. Janelas | a definir | |

Cada etapa é validada no jogo (1920, 1600, 1366 e 1280 px) e pelos testes `ferramentas/testar-hud.js`, `testar-inimigos.js`,
`testar-niveis.js` e `validar-mapa.js` antes da próxima. Cada janela pode ter personalidade própria, respeitando estes tokens.
