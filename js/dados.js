// =====================================================================
// VELAS DO ABISMO — DADOS DO JOGO
// Todos os nomes, textos, números de equilíbrio e imagens ficam aqui.
// "imagem": deixe "" para usar o desenho do jogo, ou coloque um arquivo
// enviado junto com a página, como "img/personagens/kaio.png".
// "folha": folha de sprites 4×4 do personagem no mapa (veja FOLHA abaixo),
// como "img/personagens/kaio-folha.png". Também dá para enviar uma folha pela
// ficha do personagem (aba Tripulação); ela fica salva no navegador.
// "especial": folha 4×4 (16 quadros) da habilidade especial (tecla Q).
// "hab2": nome da segunda habilidade (tecla E); "especial2": a folha 4×4 dela.
// "hab3": nome da terceira habilidade (tecla F); "especial3": a folha 4×4 dela.
// "pacote": arquivo .json exportado pela ficha (Exportar personagem), como "personagens/kaio.json":
//   traz nome, título, nomes das habilidades, distância de luta e todas as folhas, para todos os jogadores.
// "hab1": nome da habilidade especial (tecla Q).
// "formato": deixe "" (o jogo reconhece 4×4 e 4×6) ou "5x5" (tudo junto) ou "5x8" (completa) (veja FOLHA.modelos).
// "buff": nome da forma/buff (tecla R); "forma": folha 4×4 ou 4×6 usada enquanto a forma dura
//   (a linha 1 toca como transformação quando a forma é ativada).
// =====================================================================
const MODO_TESTE = true; // mostra em Configurações um botão que dá pérolas e dobrões. Troque para false antes de lançar.

const JOGO = {
  nome: 'Velas do Abismo',
  moeda: 'Dobrões', premium: 'Pérolas',
  frutoNome: 'Fruto Estelar',            // como o jogo chama as frutas de poder
  frutoLenda: 'Dizem que os Frutos Estelares caíram de uma chuva de estrelas no mar. Quem nasce sob uma delas já vem ao mundo com o poder do fruto no sangue.'
};

// Folha de sprites dos personagens: 4 colunas × 4 linhas, todos virados para a DIREITA.
// Linha 1 parado, linha 2 andando, linha 3 atacando, linha 4 caindo/derrotado.
// Fundo branco (ou transparente) e linhas de grade são removidos sozinhos.
const FOLHA = {cols:4, linhas:4, parado:0, anda:1, ataque:2, derrota:3, fps:{parado:5, anda:10, ataque:12, derrota:8, especial:14}, altura:96,
  // folha de 4 direções: 4 colunas × 6 linhas (parado de frente, andando de frente, de costas, de lado, ataque de lado, queda)
  dir4:{linhas:6, parado:0, frente:1, costas:2, lado:3, ataque:4, derrota:5},
  // "gesto": quadros de um gesto à toa (coçar a cabeça…) que aparece só de vez em quando, parado (GESTO).
  // Formatos de folha aceitos: quais quadros (contados da esquerda para a direita, linha por linha, a partir de 0)
  // formam cada animação. "anda" vale para todas as direções que não tiverem a sua.
  modelos:{
    '4x4':{cols:4, linhas:4, parado:[0,1,2,3], anda:[4,5,6,7], ataque:[8,9,10,11], derrota:[12,13,14,15]},
    '4x6':{cols:4, linhas:6, parado:[0,1,2,3], frente:[4,5,6,7], costas:[8,9,10,11], lado:[12,13,14,15], ataque:[16,17,18,19], derrota:[20,21,22,23], semVirar:['parado','frente','costas']},
    // tudo junto: parado, andando, golpe, habilidade (Q), transformação da forma, dor e queda
    '5x5':{cols:5, linhas:5, parado:[0,1,2,3], gesto:[4], anda:[5,6,7,8,9], ataque:[10,11,12,13,14], esp:[15,16,17,18,19], trans:[20,21], dor:[22], derrota:[23,24]},
    // completa: parado, andando de lado, de costas, golpe, habilidades Q, E e F, ativação da forma (R).
    // Não tem linha de queda: ao cair, o jogo deita o 1º quadro de "parado" (deitar:true).
    '5x8':{cols:5, linhas:8, parado:[0,1,4,1], gesto:[3], lado:[5,6,7,8,9], costas:[10,11,12,13,14], ataque:[15,16,17,18,19], esp:[20,21,22,23,24], esp2:[25,26,27,28,29], esp3:[30,31,32,33,34], trans:[35,36,37,38,39], derrota:[0], deitar:true, semVirar:['costas']}
  }};
// "kit": números das habilidades (opcional; também editável na ficha, caixa "Kit de habilidades").
//   kit:{q:{tipo:'alvo'|'area'|'linha', dano:250 (% do ATQ), alvos:5, proj:3, recarga:7, efeito:'sangra'|'quebra', chance:30},
//        e:{...}, f:{...}, r:{atk:35, crit:20, vel:0, dura:8, recarga:30, prox:25}}
// "luta": 'perto' (corpo a corpo) ou 'longe'. Vazio = decide pelo tipo do poder.
//   Também dá para escolher na ficha do personagem.
// "especial": outra folha 4×4 só da habilidade especial. Os 16 quadros tocam em ordem
// (linha por linha, da esquerda para a direita) quando o personagem usa a habilidade.

// Equipe: até 3 piratas, mas só um em campo por vez (troca no painel da ilha ou nas teclas 1, 2 e 3).
// Segunda habilidade (tecla E): recarga maior, golpe em área mais forte.
const HAB2 = {recarga:15, mult:4, raio:3};
// Terceira habilidade (tecla F): golpe único muito forte, recarga longa (raio 0 = um alvo só).
const HAB3 = {recarga:25, mult:6, raio:0};
// Forma/buff (tecla R): dura `dura` s; ataque ×atk, ataques mais rápidos ×vel, anda ×anda.
// Gesto à toa quando parado: a cada `cada` s, dura `dura` s.
const GESTO = {cada:9, dura:1.4};
const BUFF = {dura:20, recarga:45, atk:1.5, vel:1.4, anda:1.25, transforma:1.2};
// Efeitos que um golpe pode causar (kit do personagem): sangramento tira `porSeg`×ATQ por segundo;
// reduzir defesa deixa a defesa do alvo em `def` (0,6 = 40% menor).
const EFEITOS_HAB = {sangra:{dura:4, porSeg:.25, nome:'Sangrando'}, quebra:{dura:6, def:.6, nome:'Defesa reduzida'}};
// Golpe em linha (projéteis): alcance em blocos e largura do corredor.
const LINHA = {alc:6.5, larg:.9};
// Elenco: ids dos personagens que existem no jogo (taverna, tripulação, início). Vazio = todos.
// Cada jogador também escolhe em Configurações → Personagens no jogo (vale só no navegador dele).
const ELENCO = [];
// Momento do impacto (s depois do início da animação): o dano só cai aí, junto com o golpe na tela.
// golpe = ataque normal; hab = habilidade; entre = intervalo entre golpes/projéteis repetidos.
const IMPACTO = {golpe:.25, hab:.62, entre:.12};
// XP (curva 2): cada monstro dá mob × mobCresce^(nível do monstro − 1) (chefe ×chefe). Quem derrota ganha tudo;
// os outros da equipe (em campo ou na reserva) ganham a parte "equipe".
// Para subir do nível nv: XP de um monstro do mesmo nível × a × r^(nv−1) ("quantos abates de um monstro do seu nível").
const XP_CFG = {mob:10, mobCresce:1.2, a:5, r:1.11, chefe:10, equipe:.5};
// Curva antiga (versão 1): usada só para converter saves antigos uma única vez (migrar em motor.js).
const XP_ANTIGA = {base:10, cresce:1.11};
// Nível dos monstros: cada ilha tem uma faixa (padrão: ilha i = 5i+1 a 5i+5). Um mapa autoral pode trocar
// com niveis:[mín, máx] e pesosNivel:[...] (chance de cada nível, do menor para o maior).
const NIVEIS_POR_ILHA = 5;
const PESOS_NIVEL = [30, 25, 20, 15, 10];
const EQUIPE_MAX = 3;

// Tiers (comum → mítico). mult = força base do tier; cor e brilho (0 a 1) = moldura e efeito na tela do personagem.
// Para criar mais um tier (ex.: Supremo), acrescente uma linha aqui e um número em FRAGMENTOS.base. Cada tier tem de 1 a 5 estrelas (+estrelaBonus cada).
// O "r" do personagem em PERSONAGENS é o tier em que ele chega; com fragmentos sobe estrelas e tiers.
// Balanço: 5★ de um tier fica um pouco abaixo de 1★ do próximo (1 + 4×0,06 = 1,24× o tier).
const RARIDADES = [
  {nome:'Comum',    cor:'#b9c3cc', mult:1, brilho:0},
  {nome:'Incomum',  cor:'#5fd08a', mult:1.35, brilho:0.15},
  {nome:'Raro',     cor:'#4ea8ff', mult:1.8, brilho:0.3},
  {nome:'Épico',    cor:'#b884ff', mult:2.4, brilho:0.5},
  {nome:'Lendário', cor:'#ffc53d', mult:3.2, brilho:0.75},
  {nome:'Mítico',   cor:'#ff4f6d', mult:4.3, brilho:1}
];
// Fragmentos: custo para subir de estrela = base[tier] × estrela[estrela atual − 1];
// de 5★ para o próximo tier (volta a 1★) = base[tier] × tier.
// Ganho: repetido na taverna, chefes (para quem está na equipe) e, raro, inimigos comuns (para quem está em campo).
const FRAGMENTOS = {base:[5, 10, 20, 40, 80, 150], estrela:[1, 1.5, 2, 3], tier:4,
  repetido:10, chefe:[1, 3], chefePrimeira:10, abate:.01};

// Tipos de poder. Cada tipo diz COMO a animação de ataque é desenhada:
//  anim: projetil | raio | onda | corte | impacto | espinhos | nuvem | garra | corrente | esfera
//  cor / cor2: cores do efeito. area: a habilidade especial acerta todos os inimigos.
//  efeito: deixe "" ou coloque uma folha de sprites sua (veja PROMPTS-GEMINI.md, parte 4).
const PODERES = {
  brasa:    {nome:'Brasa',     anim:'projetil', cor:'#ff7a2e', cor2:'#ffd166', area:true,  efeito:''},
  geada:    {nome:'Geada',     anim:'espinhos', cor:'#9fe8ff', cor2:'#ffffff', area:true,  efeito:''},
  trovao:   {nome:'Trovão',    anim:'raio',     cor:'#fff36b', cor2:'#7fd3ff', area:true,  efeito:''},
  nevoa:    {nome:'Névoa',     anim:'nuvem',    cor:'#c9d6e3', cor2:'#7d8ea3', area:true,  efeito:''},
  vidro:    {nome:'Vidro',     anim:'espinhos', cor:'#b6fff1', cor2:'#ff9de2', area:false, efeito:''},
  eco:      {nome:'Eco',       anim:'onda',     cor:'#ffb86b', cor2:'#fff1c1', area:true,  efeito:''},
  ima:      {nome:'Ímã',       anim:'corrente', cor:'#ff5d5d', cor2:'#6b8cff', area:false, efeito:''},
  coral:    {nome:'Coral',     anim:'espinhos', cor:'#ff8a7a', cor2:'#ffe0d1', area:true,  efeito:''},
  tinta:    {nome:'Tinta',     anim:'projetil', cor:'#2b2140', cor2:'#8a5cff', area:false, efeito:''},
  gravidade:{nome:'Gravidade', anim:'esfera',   cor:'#6a3cff', cor2:'#1a0b3d', area:true,  efeito:''},
  lince:    {nome:'Lince',     anim:'garra',    cor:'#ffcf5a', cor2:'#ffffff', area:false, efeito:''},
  baleia:   {nome:'Baleia-fantasma', anim:'onda', cor:'#7ff0ff', cor2:'#2a6cff', area:true, efeito:''},
  // estilos de luta (personagens sem fruto)
  espada:   {nome:'Espada',    anim:'corte',    cor:'#e8f1ff', cor2:'#8fb7ff', area:false, efeito:''},
  espada2:  {nome:'Duas espadas', anim:'corte', cor:'#ffe7a8', cor2:'#ff6b6b', area:true,  efeito:''},
  punho:    {nome:'Punhos',    anim:'impacto',  cor:'#ffe08a', cor2:'#ff8a3d', area:false, efeito:''},
  tiro:     {nome:'Pistola',   anim:'projetil', cor:'#fff7c2', cor2:'#9aa3ad', area:false, efeito:''},
  arpao:    {nome:'Arpão',     anim:'corrente', cor:'#c7d2db', cor2:'#7a5a3a', area:false, efeito:''}
};

// Frutos Estelares: cada personagem com fruto nasce com o seu (não se troca).
const FRUTOS = {
  brasa:    {nome:'Fruto da Brasa',     poder:'brasa',     forma:'Elemento', desc:'O corpo vira carvão em brasa e as mãos lançam bolas de fogo.'},
  geada:    {nome:'Fruto da Geada',     poder:'geada',     forma:'Elemento', desc:'Congela o ar e faz brotar lanças de gelo do chão.'},
  trovao:   {nome:'Fruto do Trovão',    poder:'trovao',    forma:'Elemento', desc:'Chama raios do céu limpo, mesmo em alto-mar.'},
  nevoa:    {nome:'Fruto da Névoa',     poder:'nevoa',     forma:'Elemento', desc:'Some numa névoa espessa que sufoca e confunde.'},
  vidro:    {nome:'Fruto do Vidro',     poder:'vidro',     forma:'Forma',    desc:'Transforma o que toca em vidro afiado e colorido.'},
  eco:      {nome:'Fruto do Eco',       poder:'eco',       forma:'Forma',    desc:'Devolve cada som multiplicado em ondas de choque.'},
  ima:      {nome:'Fruto do Ímã',       poder:'ima',       forma:'Forma',    desc:'Puxa e arremessa tudo que é de metal: âncoras, canhões, espadas.'},
  coral:    {nome:'Fruto do Coral',     poder:'coral',     forma:'Forma',    desc:'Faz crescer recifes de coral afiado onde pisa.'},
  tinta:    {nome:'Fruto da Tinta',     poder:'tinta',     forma:'Forma',    desc:'Cospe tinta viva que prende e cega os inimigos.'},
  gravidade:{nome:'Fruto da Gravidade', poder:'gravidade', forma:'Elemento', desc:'Esmaga o inimigo com uma esfera de peso puro.'},
  lince:    {nome:'Fruto do Lince',     poder:'lince',     forma:'Fera',     desc:'Vira um lince dourado de garras rápidas.'},
  baleia:   {nome:'Fruto da Baleia-fantasma', poder:'baleia', forma:'Fera',  desc:'Assume a forma de uma baleia de luz que engole ondas inteiras.'}
};

// Estilos de luta de quem não tem fruto.
const ESTILOS = {
  espada:  {nome:'Espadachim',       poder:'espada',  desc:'Uma lâmina, cortes precisos.'},
  espada2: {nome:'Espadas gêmeas',   poder:'espada2', desc:'Duas lâminas, cortes em cruz que acertam todos.'},
  punho:   {nome:'Lutador',          poder:'punho',   desc:'Punhos e chutes que racham cascos.'},
  tiro:    {nome:'Atirador',         poder:'tiro',    desc:'Pistolas de pederneira, tiro certeiro.'},
  arpao:   {nome:'Arpoador',         poder:'arpao',   desc:'Arpão com corrente: fisga e puxa.'}
};

// ---------------- EQUIPAMENTOS ----------------
// Slots de cada personagem: armas (0 a 3, do tipo que ele usa), chapéu, camisa, calça, sapato e escudo.
// O padrão sai do estilo de luta (ou "luva" para quem tem fruto); cada personagem pode trocar na ficha
// (Editar personagem → Personagem salvo: "Arma que usa" e "Quantas armas") ou em dados.js: armas:'espada', nArmas:3.
const TIPOS_ARMA = {espada:'Espada', luva:'Luvas e faixas', pistola:'Pistola', lanca:'Lança e arpão', bastao:'Bastão'};
const ARMAS_ESTILO = {espada:['espada', 1], espada2:['espada', 2], punho:['luva', 1], tiro:['pistola', 2], arpao:['lanca', 1], _fruto:['luva', 1]};
const SLOTS_EQUIP = [
  {k:'arma1', nome:'Arma', cat:'arma'}, {k:'arma2', nome:'Segunda arma', cat:'arma'}, {k:'arma3', nome:'Terceira arma', cat:'arma'},
  {k:'chapeu', nome:'Chapéu', cat:'chapeu'}, {k:'camisa', nome:'Camisa', cat:'camisa'}, {k:'calca', nome:'Calça', cat:'calca'},
  {k:'sapato', nome:'Sapato', cat:'sapato'}, {k:'escudo', nome:'Escudo', cat:'escudo'}];
// Itens. st = atributos no nível 1 de um item Comum. atk/def/hp somam; crit, critDano e vel são em %.
// Cada tier do item multiplica atk/def/hp pelo mult do tier e os % por (1 + 0,25 × tier); cada nível do item +8% (os % +3%).
const ITENS = {
  sabre:     {nome:'Sabre de Convés',        cat:'arma', tipo:'espada',  st:{atk:6}},
  nevoeiro:  {nome:'Lâmina do Nevoeiro',     cat:'arma', tipo:'espada',  st:{atk:5, critDano:12}},
  cutelo:    {nome:'Cutelo Serrilhado',      cat:'arma', tipo:'espada',  st:{atk:4, crit:4}},
  faixas:    {nome:'Faixas de Punho',        cat:'arma', tipo:'luva',    st:{atk:5, vel:4}},
  manoplas:  {nome:'Manoplas de Âncora',     cat:'arma', tipo:'luva',    st:{atk:5, def:3}},
  pederneira:{nome:'Pistola de Pederneira',  cat:'arma', tipo:'pistola', st:{atk:6, crit:3}},
  bacamarte: {nome:'Bacamarte Curto',        cat:'arma', tipo:'pistola', st:{atk:8}},
  farpado:   {nome:'Arpão Farpado',          cat:'arma', tipo:'lanca',   st:{atk:7}},
  bastao:    {nome:'Bastão de Ferro Leve',   cat:'arma', tipo:'bastao',  st:{atk:5, crit:3}},
  tricornio: {nome:'Tricórnio Gasto',        cat:'chapeu', st:{crit:5}},
  bandana:   {nome:'Bandana Vermelha',       cat:'chapeu', st:{critDano:20}},
  palha:     {nome:'Chapéu de Aba Larga',    cat:'chapeu', st:{hp:15, crit:3}},
  colete:    {nome:'Camisa de Lona',         cat:'camisa', st:{hp:30, def:3}},
  casaco:    {nome:'Casaco de Capitão',      cat:'camisa', st:{hp:20, def:4, crit:2}},
  marujo:    {nome:'Calça de Marujo',        cat:'calca',  st:{hp:25, def:2}},
  bermuda:   {nome:'Bermuda Remendada',      cat:'calca',  st:{hp:15, vel:3}},
  botas:     {nome:'Botas de Convés',        cat:'sapato', st:{def:3, hp:15}},
  alpargata: {nome:'Alpargatas Leves',       cat:'sapato', st:{vel:6}},
  broquel:   {nome:'Broquel de Tampa',       cat:'escudo', st:{def:5, hp:20}},
  couraca:   {nome:'Escudo de Casco',        cat:'escudo', st:{def:7, hp:35, vel:-3}}
};
// Itens antigos que mudaram de tipo (para saves de antes): base antiga → nova.
const ITENS_ANTIGOS = {bussola:'tricornio', brinco:'bandana', anel:'botas', talisma:'alpargata'};
// Drops: chance por chefe e por inimigo comum; pesos de tier (Comum → Mítico), puxados para cima a cada mar.
// Subir o nível do item custa dobrões: custo × crescimento^nível × (tier + 1).
const EQUIP_CFG = {venda:6, chefe:.5, abate:.025, pesos:[60, 27, 9, 3, 1, 0], nivelMax:50, custo:20, custoCresce:1.15};
const ATRIB_BASE = {crit:10, critDano:180}; // chance e dano crítico de todo personagem, em %

// Papéis: multiplicadores de vida, ataque e defesa. suporte cura a tripulação na habilidade.
const PAPEIS = {
  atacante:{nome:'Atacante', hp:1.0, atk:1.3, def:.8},
  tanque:  {nome:'Tanque',   hp:1.7, atk:.75, def:1.5},
  suporte: {nome:'Suporte',  hp:1.1, atk:.9,  def:1.0}
};

// Personagens. Quem tem "fruto" usa o poder do fruto; quem tem "estilo" luta com o estilo.
// visual: pele, cabelo, roupa, chapeu (tricorne | bandana | chapeu | nenhum), cab (0-3, corte de cabelo).
const PERSONAGENS = [
  {id:'tino',   nome:'Tino Remendo',     titulo:'o cozinheiro brigão',  r:0, estilo:'punho',  papel:'tanque',   imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#e0ac7e',cabelo:'#3b2a1a',roupa:'#d9d2c3',chapeu:'bandana',cab:1}},
  {id:'bia',    nome:'Bia Corda',        titulo:'a gajeira',            r:0, estilo:'arpao',  papel:'atacante', imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#8d5a3b',cabelo:'#1b1410',roupa:'#4b7a5a',chapeu:'nenhum',cab:2}},
  {id:'duda',   nome:'Duda Pólvora',     titulo:'o canhoneiro',         r:0, estilo:'tiro',   papel:'atacante', imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#f1c9a5',cabelo:'#c4692e',roupa:'#6b4a35',chapeu:'chapeu',cab:0}},
  {id:'gaspar', nome:'Gaspar Lasca',     titulo:'o carpinteiro',        r:0, estilo:'espada', papel:'tanque',   imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#c68a5e',cabelo:'#5a5a5a',roupa:'#8a6a40',chapeu:'nenhum',cab:3}},
  {id:'nara',   nome:'Nara Brisa',       titulo:'a navegadora',         r:1, fruto:'nevoa',   papel:'suporte',  imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#f4d2b8',cabelo:'#9fb6d6',roupa:'#2f4a6d',chapeu:'nenhum',cab:2}},
  {id:'otto',   nome:'Otto Ferrugem',    titulo:'o ferreiro do convés', r:1, fruto:'ima',     papel:'tanque',   imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#d49a6a',cabelo:'#7a3b22',roupa:'#59606a',chapeu:'bandana',cab:0}},
  {id:'lia',    nome:'Lia Garra',        titulo:'a caçadora',           r:1, fruto:'lince',   papel:'atacante', imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#a86b45',cabelo:'#e3b04b',roupa:'#7a4a2a',chapeu:'nenhum',cab:1}},
  {id:'rufo',   nome:'Rufo Casco',       titulo:'o muro do porto',      r:1, estilo:'punho',  papel:'tanque',   imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#6e4630',cabelo:'#141414',roupa:'#9c3b3b',chapeu:'nenhum',cab:3}},
  {id:'kaio',   nome:'Kaio Brandão',     titulo:'o Sem-Âncora',         r:2, fruto:'brasa',   papel:'atacante', imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#e7b48b',cabelo:'#2a1810',roupa:'#b8322a',chapeu:'tricorne',cab:1}, inicial:true},
  {id:'iara',   nome:'Iara Geada',       titulo:'a Rainha do Inverno',  r:2, fruto:'geada',   papel:'suporte',  imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#f6dccb',cabelo:'#e8f6ff',roupa:'#3a6fa8',chapeu:'nenhum',cab:2}, inicial:true},
  {id:'salvio', nome:'Sálvio Dente-Fino',titulo:'o duelista',           r:2, estilo:'espada2',papel:'atacante', imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#c98f63',cabelo:'#1f3b2a',roupa:'#1d2430',chapeu:'bandana',cab:0}, inicial:true},
  {id:'mel',    nome:'Mel Coral',        titulo:'a mergulhadora',       r:2, fruto:'coral',   papel:'tanque',   imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#7a4a33',cabelo:'#ff7f6e',roupa:'#1f6f78',chapeu:'nenhum',cab:2}},
  {id:'ravi',   nome:'Ravi Tormenta',    titulo:'o Céu Partido',        r:3, fruto:'trovao',  papel:'atacante', imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#b37850',cabelo:'#f2f2f2',roupa:'#2b2f6b',chapeu:'tricorne',cab:1}},
  {id:'odete',  nome:'Odete Vitral',     titulo:'a artesã de vidro',    r:3, fruto:'vidro',   papel:'suporte',  imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#f0c6a8',cabelo:'#c45ab3',roupa:'#e8e3d3',chapeu:'chapeu',cab:2}},
  {id:'bento',  nome:'Bento Sino',       titulo:'o tocador de sinos',   r:3, fruto:'eco',     papel:'tanque',   imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#8a5a3c',cabelo:'#d9a441',roupa:'#6b2f5a',chapeu:'chapeu',cab:3}},
  {id:'selene', nome:'Selene Abissal',   titulo:'a Âncora do Céu',      r:4, fruto:'gravidade',papel:'atacante',imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#d8b4a0',cabelo:'#3a1f5c',roupa:'#14112a',chapeu:'tricorne',cab:2}},
  {id:'toran',  nome:'Toran Maré-Negra', titulo:'o Gigante das Ondas',  r:4, fruto:'baleia',  papel:'tanque',   imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#5d3b2a',cabelo:'#0e2a3a',roupa:'#1c4b5e',chapeu:'nenhum',cab:3}},
  {id:'vesper', nome:'Vesper Lâmina-Rubra', titulo:'a espada sem bandeira', r:4, estilo:'espada', papel:'atacante', imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#efd0bb',cabelo:'#a3121f',roupa:'#2a2a2a',chapeu:'chapeu',cab:1}},
  {id:'quim',   nome:'Quim Borrão',      titulo:'o escriba fugitivo',   r:3, fruto:'tinta',   papel:'atacante', imagem:'', folha:'', especial:'', hab2:'', especial2:'', hab3:'', especial3:'', buff:'', forma:'', luta:'', visual:{pele:'#e6be98',cabelo:'#101010',roupa:'#3d3326',chapeu:'nenhum',cab:0}}
];

// Inimigos. corpo: pirata | caranguejo | enguia | polvo | tubarao | esqueleto. poder: animação do ataque.
const INIMIGOS = {
  grumete:   {nome:'Grumete rival',      corpo:'pirata',     poder:'porretada', cor:'#7a5a3a', imagem:'', folha:'img/inimigos/grumete-folha.png', altura:100},
  pistoleiro:{nome:'Pistoleiro do cais', corpo:'pirata',     poder:'tiro',   cor:'#4a5a6a', imagem:''},
  caranguejo:{nome:'Caranguejo-pedra',   corpo:'caranguejo', poder:'impactoInim', cor:'#c4553a', imagem:'', folha:'img/inimigos/caranguejo-folha.png', altura:50, quadros:{derrota:[16,17,18]}},
  javali:    {nome:'Javali selvagem',    corpo:'pirata',     poder:'investidaInim', cor:'#6a4a2a', imagem:'', folha:'img/inimigos/javali-folha.png', altura:70}, // corpo: só reserva até a folha carregar
  enguia:    {nome:'Enguia-faísca',      corpo:'enguia',     poder:'trovao', cor:'#3aa88a', imagem:''},
  cacador:   {nome:'Caçador de recompensas', corpo:'pirata', poder:'espada', cor:'#2b3a2a', imagem:''},
  polvo:     {nome:'Polvo-tinteiro',     corpo:'polvo',      poder:'tinta',  cor:'#8a3a7a', imagem:''},
  tubarao:   {nome:'Tubarão-serra',      corpo:'tubarao',    poder:'corteInim', cor:'#5a7a8a', imagem:''},
  esqueleto: {nome:'Marujo afogado',     corpo:'esqueleto',  poder:'espada', cor:'#cfd8c0', imagem:''},
  bruxo:     {nome:'Corsário da névoa',  corpo:'pirata',     poder:'nevoa',  cor:'#3a3a5a', imagem:''},
  // chefes
  gralha:    {nome:'Capitã Gralha',      corpo:'pirata',     poder:'tiro',   cor:'#1a1a1a', chefe:true, imagem:''},
  ossobranco:{nome:'Comodoro Ossobranco',corpo:'esqueleto',  poder:'espada2',cor:'#e8e2d0', chefe:true, imagem:''},
  kraken:    {nome:'Mãe-dos-Tentáculos', corpo:'polvo',      poder:'tinta',  cor:'#5a1f4a', chefe:true, imagem:''},
  serpe:     {nome:'Serpe da Tempestade',corpo:'enguia',     poder:'trovao', cor:'#1f4a6a', chefe:true, imagem:''},
  afogado:   {nome:'Rei Afogado',        corpo:'esqueleto',  poder:'gravidade', cor:'#3a6a6a', chefe:true, imagem:''},
  bazar:     {nome:'Mestre Zarolho',     corpo:'pirata',     poder:'ima',    cor:'#6a4a1a', chefe:true, imagem:''},
  cascalho:  {nome:'Barão Cascalho',     corpo:'caranguejo', poder:'impactoInim', cor:'#8a4a2a', chefe:true, imagem:''}
};
// Poderes que só inimigos usam (reaproveitam as animações).
PODERES.impactoInim = {nome:'Pinça',  anim:'impacto', cor:'#ffb38a', cor2:'#c4553a', area:false, efeito:''};
PODERES.corteInim   = {nome:'Mordida',anim:'garra',   cor:'#ffffff', cor2:'#8ab0c0', area:false, efeito:''};
PODERES.investidaInim = {nome:'Investida', anim:'impacto', cor:'#ffd9a8', cor2:'#7a5a3a', area:false, efeito:''};
PODERES.porretada   = {nome:'Porretada', anim:'impacto', cor:'#ffe08a', cor2:'#a8743a', area:false, efeito:''};

// Folhas de sprites dos inimigos (padrão oficial; referências: Grumete rival e Caranguejo-pedra, docs/PADRAO-INIMIGOS.md).
// Arquivo img/inimigos/<id>-folha.png: 4 colunas × 5 linhas, células de 256 px (1024 × 1280), fundo verde chapado,
// virado para a DIREITA. Linhas: parado, andando, ataque, dor, queda. No cadastro do inimigo:
//   quadros (opcional): troca os quadros de uma animação só deste inimigo, ex. {derrota:[16,17,18]}.
//   folha: caminho do arquivo · altura: altura do CORPO na tela, em px, medida no 1º quadro parado (o vazio da célula não conta).
const FOLHA_INIM = {cel:256, cols:4, linhas:5,
  quadros:{parado:[0,1,2,3], anda:[4,5,6,7], ataque:[8,9,10,11], dor:[12,13,14,15], derrota:[16,17,18,19]},
  fps:{parado:5, anda:10, ataque:12, dor:12, derrota:8},
  morte:.8,   // segundos que o corpo fica na tela depois de cair (a queda toca e o último quadro some aos poucos)
  chefe:1.8}; // chefe com folha: altura × este valor

// Mares e ilhas. x,y: posição no mapa de navegação (0-1000 × 0-600).
// inimigos: quem aparece nas etapas; chefe: quem guarda a etapa 10.
const MARES = [
  {nome:'Mar das Gaivotas', cor:'#2f8fb8', desc:'Águas calmas, portos pequenos e piratas de primeira viagem.', ilhas:[
    {nome:'Porto Salgado',       x:110, y:420, inimigos:['grumete','caranguejo','javali'], chefe:'grumete'},
    {nome:'Farol Torto',         x:290, y:300, inimigos:['grumete','pistoleiro'],          chefe:'pistoleiro'},
    {nome:'Recife das Garrafas', x:470, y:430, inimigos:['caranguejo','enguia'],           chefe:'cascalho'},
    {nome:'Vila Maré-Baixa',     x:660, y:250, inimigos:['pistoleiro','cacador'],          chefe:'cacador'},
    {nome:'Forte Cascalho',      x:860, y:360, inimigos:['cacador','caranguejo','pistoleiro'], chefe:'gralha'}
  ]},
  {nome:'Mar Esmeralda', cor:'#1f9e86', desc:'Selvas, mercados flutuantes e feras que nadam fundo.', ilhas:[
    {nome:'Selva Verdeluz',      x:120, y:250, inimigos:['enguia','cacador'],              chefe:'enguia'},
    {nome:'Ilha dos Sinos',      x:300, y:440, inimigos:['polvo','pistoleiro'],            chefe:'polvo'},
    {nome:'Bazar Azul',          x:500, y:220, inimigos:['cacador','pistoleiro','bruxo'],  chefe:'bazar'},
    {nome:'Pântano Fumegante',   x:690, y:430, inimigos:['bruxo','enguia','polvo'],        chefe:'bruxo'},
    {nome:'Fortaleza Dente-de-Tubarão', x:880, y:260, inimigos:['tubarao','cacador','bruxo'], chefe:'ossobranco'}
  ]},
  {nome:'Mar do Abismo', cor:'#26407a', desc:'Onde a água fica preta e os mortos ainda navegam.', ilhas:[
    {nome:'Arquipélago Cinzento',x:120, y:380, inimigos:['esqueleto','tubarao'],           chefe:'tubarao'},
    {nome:'Templo Submerso',     x:310, y:200, inimigos:['polvo','esqueleto','bruxo'],     chefe:'kraken'},
    {nome:'Cemitério de Navios', x:500, y:430, inimigos:['esqueleto','bruxo','tubarao'],   chefe:'esqueleto'},
    {nome:'Tempestade Eterna',   x:700, y:230, inimigos:['enguia','tubarao','bruxo'],      chefe:'serpe'},
    {nome:'Trono do Abismo',     x:890, y:400, inimigos:['esqueleto','polvo','tubarao'],   chefe:'afogado'}
  ]}
];

// Estaleiro: melhorias do barco. custo = base × cresce^nível (dobrões) + material.
// O barco só leva a tripulação de uma ilha a outra; as lutas são em terra.
const BARCO = {
  casco:     {nome:'Casco',        desc:'+10% de vida da tripulação por nível.',          max:30, base:60,  cresce:1.32, mat:'madeira'},
  cozinha:   {nome:'Cozinha',      desc:'+1% de vida recuperada por segundo fora de luta, por nível.', max:20, base:80, cresce:1.36, mat:'ferro'},
  velas:     {nome:'Velas',        desc:'+25% de velocidade de viagem por nível.',        max:15, base:50,  cresce:1.40, mat:'lona'},
  enfermaria:{nome:'Enfermaria',   desc:'Quem está na reserva recupera +2% de vida por segundo a mais, por nível.', max:10, base:100, cresce:1.5, mat:'lona'},
  porao:     {nome:'Porão',        desc:'+1 h de ganho offline e +5% de saque por nível.', max:10, base:120, cresce:1.55, mat:'madeira'},
  carranca:  {nome:'Carranca',     desc:'+6% de dano da tripulação por nível.',           max:20, base:150, cresce:1.38, mat:'ferro'}
};
// Ilhas montadas à mão (arquivos em js/mapas/, um por ilha, índice = número da ilha em ILHAS).
const MAPAS_AUTORAIS = [];
// Inventário (js/mochila.js): espaços totais e espaços por página. Cada pilha ocupa 1 espaço
// (cada equipamento, cada material com quantidade > 0, os fragmentos de cada personagem).
// Mochila cheia: equipamento novo é vendido na hora (vira dobrões).
const INVENTARIO = {capacidade:140, porPagina:48};
// Abas do inventário, na ordem. Para uma categoria nova: acrescente aqui e marque as entradas com cat em entradasInv (js/mochila.js).
// vazio = texto quando a aba não tem nada.
const CATEG_INV = [
  {k:'todos', nome:'Todos', vazio:'A mochila está vazia. Derrote inimigos e chefes para encontrar itens.'},
  {k:'recursos', nome:'Recursos', vazio:'Nenhum recurso. Materiais caem dos inimigos e fragmentos vêm de chefes e da taverna.'},
  {k:'equipamentos', nome:'Equipamentos', vazio:'Nenhum equipamento. Eles caem dos chefes e, às vezes, de inimigos comuns.'},
  {k:'frutas', nome:'Frutas', vazio:'Frutas ainda não caem como item: cada personagem nasce com a sua (veja na tela do personagem).'},
  {k:'consumiveis', nome:'Consumíveis', vazio:'O jogo ainda não tem consumíveis.'},
  {k:'tesouros', nome:'Tesouros', vazio:'Nenhum tesouro ainda. Dobrões e pérolas aparecem no rodapé da mochila.'}
];
const TIPOS_INV = {arma:'Armas', chapeu:'Chapéus', camisa:'Camisas', calca:'Calças', sapato:'Sapatos', escudo:'Escudos', material:'Materiais', fragmento:'Fragmentos'};
const MATERIAIS = {madeira:{nome:'Madeira', cor:'#b7814a'}, ferro:{nome:'Ferro', cor:'#9aa7b3'}, lona:{nome:'Lona', cor:'#e8dcc0'}};

// Taverna (recrutar). Pesos por raridade e custo em pérolas.
const TAVERNA = {recrutar1:10, recrutar10:90, pesos:[55,28,12,4,1], repetidoPerolas:[1,2,4,8,20]};

// Equilíbrio geral.
const EQUILIBRIO = {
  mapaMeta:60,               // mapa único: abates para vencer o mapa e abrir a rota da próxima ilha
  zonaMeta:20,               // inimigos derrotados numa área para abrir a paliçada da próxima
  porZona:6,                 // inimigos ao mesmo tempo em cada área
  renasce:8,                 // segundos para um inimigo voltar
  chefeRenasce:60,
  perolasInicio:30, dobroesInicio:50,
  offlineHoras:2,            // horas de ganho offline sem porão
  offlineFator:.6,           // fração do ritmo real que rende offline
  inimCresce:1.075,          // quanto os inimigos crescem por etapa
  nivelCresce:1.065,         // quanto o personagem cresce por nível
  nivelCusto:8, nivelCustoCresce:1.085,
  estrelaBonus:.06           // +6% de força por estrela extra (dentro do tier)
};

// Mapas das ilhas: cada ilha é um mapa retangular em blocos, gerado sempre igual a partir do número da ilha.
// Da esquerda para a direita: cais (seguro, onde o barco atraca) → Área 1 → Área 2 → Área 3 → covil do chefe.
// Entre as áreas há paliçadas que abrem depois de ZONA_META vitórias na área anterior.
const TEMAS_ILHA = [ // um por mar
  {chao:'#6aa84f', chao2:'#5c9a42', areia:'#ead39a', trilha:'#c8a46a', rocha:'#8a7d6a', copa:'#3f8f3a', arvore:'palmeira', densidade:.10, agua:'#2a8fc0', agua2:'#1d6f9a',
   zonas:['Praia das Conchas','Coqueiral','Morro do Vigia','Covil']},
  {chao:'#3f8f4a', chao2:'#347a3e', areia:'#d9c48a', trilha:'#9a7a4a', rocha:'#5e6a52', copa:'#1f6a35', arvore:'selva',    densidade:.20, agua:'#1f9e86', agua2:'#157a68',
   zonas:['Mangue','Selva Fechada','Templo Coberto','Covil']},
  {chao:'#4d5560', chao2:'#424a54', areia:'#9a9484', trilha:'#6a6258', rocha:'#33383f', copa:'#2a2f36', arvore:'morta',    densidade:.09, agua:'#26407a', agua2:'#18295a',
   zonas:['Costa dos Ossos','Brejo Negro','Catacumbas','Covil']}
];
