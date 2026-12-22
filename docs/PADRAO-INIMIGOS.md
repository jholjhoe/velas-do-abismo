# Padrão das folhas de sprites dos inimigos

**Referências oficiais de qualidade** (todo inimigo novo segue uma delas na grade, no enquadramento, no fundo,
no acabamento e na ordem das animações):

| Tipo | Referência | Arquivo | Altura | Observações |
| --- | --- | --- | --- | --- |
| Humanoides | Grumete rival | `img/inimigos/grumete-folha.png` | 100 px | de lado, virado para a direita; corpo ocupa ~82% da célula |
| Criaturas | Caranguejo-pedra | `img/inimigos/caranguejo-folha.png` | 50 px | de frente (natural para criatura larga); altura baixada porque é largo (~77 px de largura); queda termina no 3º quadro, de barriga para cima |
| Quadrúpedes | Javali selvagem | `img/inimigos/javali-folha.png` | 70 px | de perfil, virado para a direita; ~90 px de largura; queda padrão de 4 quadros |

## Chance de nascimento na Vila

O tipo de cada monstro é sorteado com chance igual entre os tipos da lista `inimigos` da ilha (`ILHAS` em `js/dados.js`).
Elenco definitivo da Vila do Moinho: Grumete rival, Caranguejo-pedra e Javali selvagem, 1/3 cada (~33,33%).
Em outra ilha, basta incluir o ID na lista dela: a chance fica igual entre todos os tipos listados.
O nível (1–5) é sorteado à parte, pelos pesos do mapa, igual para todos os tipos. O teste confere as duas coisas.

Criaturas largas: escolha a `altura` olhando a largura também, para não ficarem com mais volume que um humanoide. A especificação completa (prompt base do Gemini
e checklist) está no documento "Especificação dos inimigos da Vila do Moinho".

## Arquivo

| Item | Valor |
| --- | --- |
| Caminho | `img/inimigos/<id>-folha.png` (PNG de preferência) |
| Tamanho | 1024 × 1280 px (outra resolução na mesma proporção 4:5 também serve; o jogo redimensiona) |
| Grade | 4 colunas × 5 linhas, células de 256 px; linhas divisórias finas são removidas pelo recorte interno de 2% |
| Fundo | verde chapado (#00FF00); sem sombra no chão (o jogo desenha a sombra) |
| Direção | virado para a **direita** (o jogo espelha para a esquerda) |
| Enquadramento | corpo inteiro, sem encostar nas bordas da célula; no Grumete o corpo ocupa ~82% da altura da célula |

## Linhas (FOLHA_INIM.quadros em `js/dados.js`)

| Linha | Animação | Quadros | fps | Quando toca |
| --- | --- | --- | --- | --- |
| 1 | parado | 0–3 | 5 | sem fazer nada (em laço) |
| 2 | andando | 4–7 | pela distância andada | andando ou perseguindo |
| 3 | ataque | 8–11 | 12 | a cada golpe (preparo, golpe, golpe, volta); tem prioridade sobre dor |
| 4 | dor | 12–15 | 12 | ao levar dano (reação e volta à guarda) |
| 5 | queda | 16–19 | 8 | ao morrer; o último quadro fica e some aos poucos até 0,8 s (`FOLHA_INIM.morte`); dá para encurtar por inimigo com `quadros` |

## Cadastro (INIMIGOS em `js/dados.js`)

```js
grumete: {nome:'Grumete rival', corpo:'pirata', poder:'porretada', cor:'#7a5a3a', imagem:'',
          folha:'img/inimigos/grumete-folha.png', altura:100},
```

- `altura`: altura do **corpo** na tela, em px, medida no 1º quadro parado. O vazio da célula não conta, então
  inimigos gerados com enquadramentos diferentes ficam proporcionais entre si.
- `quadros` (opcional): troca os quadros de uma animação só deste inimigo, sem mexer nos outros.
  Ex.: `quadros:{derrota:[16,17,18]}` faz a queda parar no 3º quadro (o Caranguejo-pedra usa). Sem o campo, valem os 4.
- Chefe com folha: altura × `FOLHA_INIM.chefe` (1,8).
- Sem `folha` (ou enquanto carrega), o inimigo usa o desenho SVG de `corpo`, como antes.
- O ícone das janelas (aba Mapa e informações da ilha) sai do 1º quadro parado.

## Como o jogo trata a folha (`js/folhas.js`)

1. Corta cada célula com 2% de margem interna (some com as linhas de grade).
2. Apaga o fundo com a mesma remoção de chroma key dos personagens (borda suave, sem reflexo verde).
3. Alinha os pés: a linha mais baixa do desenho de cada quadro vai para y = 252 da célula.
4. Mede o corpo no 1º quadro parado e escala para `altura`.

## Validação

```
python3 -m http.server 8765
node ferramentas/testar-inimigos.js 8765
```

Testa cada inimigo com `folha`: tamanho, pés nos 20 quadros, verde que sobrou, restos de grade, altura na tela,
espelho, linha de cada estado, ordem do ataque e da queda, tempo da queda, ícone, e a janela Mapa.
Resultado com Grumete, Caranguejo-pedra e Javali selvagem: 43/43 (inclui morte e renascimento ao vivo de cada um).
Uma ponta de pinça ou arma encostando na borda da célula é aceita; só uma faixa contínua (resto de linha) reprova.
