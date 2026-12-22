# Identidade visual oficial — Proposta 3

Aprovada em 22/12/2026: anime sofisticado + MMORPG clássico + identidade pirata.
Referência visual: canvas "Velas do Abismo: nova direção artística da HUD", página "Proposta 3".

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

- Títulos, cabeçalhos e nomes: `--f-tit` = Saira Semi Condensed (500/600/700). Cabeçalhos em caixa alta espaçada.
- Textos e números: `--f-txt` = Barlow (400–700 e 700 itálico), números com `tabular-nums`.
- Arquivos locais em `fontes/` (SIL Open Font License 1.1), declarados em `css/fontes.css`.
- Cinzel e Alegreya Sans ainda são carregadas só para os textos desenhados no canvas; saem na etapa 4.

## Componentes-base

`.mmo` (painel), `.mmo-cab` (cabeçalho com losango vinho), `.mmo-x`/`.jan-bt` (botões pequenos),
`.mmo-bt` e `.bt` (ações: navy, `.on` turquesa, `.perigo` vinho, `.dourado` champagne),
`.janela`/`.jan-cab`/`.jan-tit` (janelas), `.card`/`.pt-painel` (painéis internos), `.st-bar` (barras).

## Etapas

1. Base (feito). 2. Menu superior e recursos (feito: ícones em `img/ui/icones/`, nomes nos botões a partir de 1600 px). 3. Painéis laterais. 4. Barra inferior e combate. 5. Janelas.
Cada janela pode ter personalidade própria, respeitando estes tokens.
