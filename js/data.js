'use strict';
// Hungriger Drache – Daten: Seltenheiten, Boxen, Skins, Maps, Modi, Aufgaben, Erfolge, Codes

// c = Farbe, g = Verlauf für die Abzeichen
const RAR={
 common:   {n:'Gewöhnlich',  c:'#8f9aae',g:'#8f9aae',dup:10, o:0},
 uncommon: {n:'Ungewöhnlich',c:'#3fb869',g:'#3fb869',dup:20, o:1},
 rare:     {n:'Selten',      c:'#4596e0',g:'#4596e0',dup:40, o:2},
 epic:     {n:'Episch',      c:'#9a63e6',g:'#9a63e6',dup:80, o:3},
 legendary:{n:'Legendär',    c:'#e2932c',g:'linear-gradient(90deg,#e9ab35,#e87e31)',dup:150,o:4},
 mythic:   {n:'Mythisch',    c:'#e2457a',g:'linear-gradient(90deg,#ed61a4,#ea4362)',dup:0,  o:5}};
const RAR_ORDER=['common','uncommon','rare','epic','legendary','mythic'];

// zwei Lucky Boxen: billig mit viel Gewöhnlichem, teuer (4x) mit besseren Chancen. Nur Skins.
const BOXES=[
 {id:'normal',n:'Normale Box',p:50, odds:{common:55,uncommon:27,rare:12,epic:5, legendary:1}},
 {id:'gold',  n:'Goldene Box',p:200,odds:{common:8, uncommon:22,rare:32,epic:25,legendary:13}}];
const MAP_PRICE={common:60,uncommon:100,rare:150,epic:220,legendary:320};

// i = Symbol aus icons.js, c = Farbe der Kachel
const MODES=[
 {id:'classic',n:'Klassisch', i:'dragon',c:['#7af0a2','#28b458'],d:'Das Original: Wände sind tödlich'},
 {id:'wrap',   n:'Ohne Wände',i:'wrap',  c:['#8cd1f2','#4491ea'],d:'Am Rand geht es drüben weiter'},
 {id:'chess',  n:'Schach',    i:'knight',c:['#cbaff6','#905eed'],d:'Weich den Schachfiguren aus'},
 {id:'time',   n:'Zeitrennen',i:'clock', c:['#f2c98d','#ea993d'],d:'90 Sekunden, so viel wie geht'}];

// t = Bauart der Schlange; je seltener, desto mehr Details
const SKINS=[
 {id:'red',n:'Rubin-Drache',r:'common',t:'dragon',body:'#d7262e',dark:'#6e0b10',hi:'#ff8a80',acc:'#ffc94a',horn:'#1f8a6b',head:['#ff6a6a','#d7262e'],scale:'#a8141b'},
 {id:'garden',n:'Gartenschlange',r:'common',t:'snake',body:'#4fa83a',dark:'#1d4a12',hi:'#b6f08a',pat:'stripe',pc:'#2b6d1b',eye:'#ffd23f'},
 {id:'worm',n:'Regenwurm',r:'common',t:'segs',kind:'worm',body:'#f2a3a8',dark:'#9a4c58',hi:'#ffd9db',band:'#d9707e'},
 {id:'caterpillar',n:'Raupe',r:'common',t:'segs',kind:'cat',body:'#86cf45',dark:'#3a7414',hi:'#dcffa6',spot:'#ffd23f',ant:'#3d2a12'},
 {id:'jade',n:'Jade-Drache',r:'uncommon',t:'dragon',body:'#17a06a',dark:'#063d27',hi:'#8af0c0',acc:'#ffd24a',horn:'#e9f7ef',head:['#5fe6ad','#17a06a'],scale:'#0b6a44'},
 {id:'ice',n:'Eis-Drache',r:'uncommon',t:'dragon',body:'#7cc9f2',dark:'#1d4f78',hi:'#eaf8ff',acc:'#ffffff',horn:'#2f7fb8',head:['#d2f0ff','#6bb8e6'],scale:'#3d86b8'},
 {id:'coral',n:'Korallenschlange',r:'uncommon',t:'snake',body:'#e53935',dark:'#4a0b0b',hi:'#ff9a8a',pat:'bands',bands:['#1a1a1a','#ffd23f'],eye:'#1a1a1a'},
 {id:'ladybug',n:'Marienkäfer',r:'uncommon',t:'segs',kind:'lady',body:'#e8302c',dark:'#5e0c0a',hi:'#ff9a8a',spot:'#151515',ant:'#151515'},
 {id:'cobra',n:'Kobra',r:'rare',t:'snake',body:'#c99a3e',dark:'#4f3a10',hi:'#f6dd9e',pat:'diamond',pc:'#6e4f16',hood:true,eye:'#ff3b30'},
 {id:'train',n:'Lokomotive',r:'rare',t:'train',body:'#2f6fd6',dark:'#132c57',hi:'#9cc2ff',acc:'#ffcc00'},
 {id:'neon',n:'Neon',r:'rare',t:'neon',c1:'#00e5ff',c2:'#ff2bd6'},
 {id:'shadow',n:'Schatten-Drache',r:'epic',t:'dragon',body:'#3d2b63',dark:'#0e0820',hi:'#a184e6',acc:'#d4a6ff',horn:'#ff4fd8',head:['#7258b0','#2f2148'],scale:'#1d1236',glow:'#b44cff'},
 {id:'robot',n:'Roboter',r:'epic',t:'robot',body:'#aab5c3',dark:'#39424f',hi:'#f1f5fa',acc:'#00d4ff',led:'#ff3b30'},
 {id:'fire',n:'Feuer-Drache',r:'epic',t:'dragon',body:'#ff7a1a',dark:'#7a2400',hi:'#ffd890',acc:'#ffe14a',horn:'#7a2400',head:['#ffb35a','#ff6a00'],scale:'#c84400',glow:'#ff5a00',trail:'fire'},
 {id:'rainbow',n:'Regenbogen-Drache',r:'legendary',t:'dragon',rainbow:true,acc:'#ffffff',horn:'#ffd24a',scale:'#00000040'},
 {id:'emperor',n:'Kaiserdrache',r:'legendary',t:'dragon',emperor:true,body:'#f2b820',dark:'#6b4500',hi:'#fff2b0',acc:'#d7262e',horn:'#fff6d6',head:['#ffe680','#e0a010'],scale:'#b07a00',glow:'#ffd24a',trail:'gold'},
 {id:'phoenix',n:'Phönix',r:'legendary',t:'phoenix',glow:'#ff7a00',trail:'fire'},
 {id:'bones',n:'Knochendrache',r:'legendary',t:'bones',glow:'#6dff7a'},
 {id:'galaxy',n:'Galaxie-Schlange',r:'legendary',t:'snake',galaxy:true,body:'#24185e',dark:'#07041c',hi:'#8f7bff',eye:'#7cf6ff',glow:'#7a5cff',trail:'stars'},
 {id:'eggs',n:'Eierkette',r:'mythic',t:'eggs'},
 {id:'pig',n:'Glücksschwein',r:'mythic',t:'pig'}];

// Maps: L/D = Farbverlauf heller/dunkler Felder, t = Muster, fr = Rahmen [oben, unten, Linie]
const MAPS=[
 {id:'mat',n:'Spielmatte',r:'common',t:'mat',pal:['#f49ac1','#f2b18d','#f0d775','#99e6aa','#8cd3f2','#a4aff5','#cfa5f5'],L:['#fde8f1','#fde8f1','#fde8f1'],D:['#f49ac1','#f49ac1','#f49ac1'],hi:['#fff0','#fff0'],lo:['#fff0','#fff0'],seam:'#0000',vig:'#1d1b4c1c',fr:['#f5dc7a','#e99e35','#f9f2ca'],sh:'#2a1a6a',fx:['twinkle'],tw:'#ffffff'},
 {id:'gold',n:'Goldbrett',r:'common',L:['#fff1b8','#f3c95e','#d9a23a'],D:['#b0801f','#8f6113','#6a450b'],t:'brush',hi:['#fffbe6d9','#f0c4664d'],lo:['#7a520e99','#1e1203aa'],seam:'#3a260466',vig:'#2a180050',fr:['#6a4a12','#241603','#ffe39a'],sh:'#2a1800',fx:['glint','twinkle'],tw:'#fffdf0'},
 {id:'garden',n:'Garten',r:'common',L:['#b4ea74','#98d85a','#7cc043'],D:['#5fa431','#4c8f26','#3b771c'],t:'grass',hi:['#efffcfcc','#b4ea7455'],lo:['#3a6a1a99','#1a3308aa'],seam:'#1e3a0c55',vig:'#0f2a0850',fr:['#86603a','#3b2712','#f1ffd6'],sh:'#0f2a08',fx:['butterflies']},
 {id:'tournament',n:'Turnierbrett',r:'common',L:['#f6f3df','#efecd4','#e7e3c6'],D:['#82ab60','#739c53','#648d47'],t:'vinyl',hi:['#ffffffb3','#b8e09a55'],lo:['#b5ae8a66','#3f5e2a88'],seam:'#3f5e2a33',vig:'#23331820',fr:['#f4f4ef','#c4c3b8','#739c53'],sh:'#23331a',fx:[]},
 {id:'wood',n:'Holzschach',r:'uncommon',L:['#f2d6a6','#e8c78e','#dcb77b'],D:['#9c6136','#8a522b','#764422'],t:'wood',hi:['#fff3dcaa','#c98a5a55'],lo:['#a07a4a77','#2e170899'],seam:'#2e170844',vig:'#2a160840',fr:['#7a4422','#3b1e0c','#f2d6a6'],sh:'#2a1608',fx:['glint']},
 {id:'desert',n:'Wüste',r:'uncommon',L:['#fbe7b5','#f5da9b','#ecca80'],D:['#e2b56a','#d6a558','#c9954a'],t:'sand',hi:['#fffbe8cc','#f5da9b66'],lo:['#b8894a77','#7a5424aa'],seam:'#7a542433',vig:'#7a4a1a30',fr:['#d9a85e','#8a5a24','#fff3d0'],sh:'#5a3a14',motif:'cactus',fx:['sand']},
 {id:'ice',n:'Eispalast',r:'uncommon',L:['#ffffff','#e6f5ff','#c9e7fb'],D:['#a6d4f2','#82bde8','#619fd2'],t:'frost',hi:['#ffffffee','#eaf7ff77'],lo:['#7aa8cc99','#2f5f8faa'],seam:'#2a5a8a55',vig:'#0a2a4a40',fr:['#5d93c4','#1f4670','#ffffff'],sh:'#0a2a4a',motif:'frostcorners',fx:['snow','glint','twinkle'],tw:'#ffffff'},
 {id:'ocean',n:'Ozean',r:'rare',L:['#6fdbe6','#45c4d6','#2aa9c2'],D:['#1f84ad','#17709b','#0f5a85'],t:'wave',hi:['#d6faffaa','#6fdbe655'],lo:['#0b4d6e99','#03263caa'],seam:'#06304a55',vig:'#00182a55',fr:['#11618a','#05263a','#c8f8ff'],sh:'#001a33',motif:'rays',fx:['bubbles','fish']},
 {id:'candy',n:'Candy',r:'rare',L:['#fff3f8','#ffe6f0','#ffd8e8'],D:['#ffa3cb','#ff90bf','#f97db1'],t:'sprinkle',hi:['#ffffffdd','#ffd0e466'],lo:['#e7a0bf77','#b84a7f99'],seam:'#b84a7f33',vig:'#b84a7f22',fr:['#ff8fc0','#c2457f','#ffffff'],sh:'#7a1f4a',motif:'lolli',fx:['twinkle'],tw:'#ffffff'},
 {id:'chess',n:'Schach Klassik',r:'rare',L:['#fafaf8','#efefec','#e2e2de'],D:['#3d3d40','#2f2f32','#222225'],t:'marble',hi:['#ffffffee','#6a6a7055'],lo:['#a9a9a477','#000000aa'],seam:'#00000044',vig:'#00000030',fr:['#2c2c2e','#0c0c0d','#d9d9d6'],sh:'#000000',fx:['glint']},
 {id:'marble',n:'Marmor',r:'epic',L:['#ffffff','#f5f3ef','#e9e5df'],D:['#9fb0a8','#8c9e95','#788b82'],t:'marble',hi:['#ffffffee','#d6e2dc66'],lo:['#b9b2a777','#3c4a4499'],seam:'#c9a24a99',vig:'#2a302c25',fr:['#f4efe6','#b9ad98','#c9a24a'],sh:'#2a302c',fx:['glint','twinkle'],tw:'#fff8e0'},
 {id:'sakura',n:'Kirschblüte',r:'epic',L:['#fff5f8','#ffeaf0','#ffdde7'],D:['#f5b3c6','#eca1b7','#e28fa8'],t:'petal',hi:['#ffffffdd','#ffd6e366'],lo:['#e3a3b577','#9c4a6299'],seam:'#9c4a6233',vig:'#9c4a6222',fr:['#5a3a2e','#2e1a12','#ffd6e3'],sh:'#5a2a3a',motif:'branch',fx:['petals']},
 {id:'retro',n:'Retro-Pixel',r:'epic',L:['#9be0ff','#8ad6fb','#79cbf4'],D:['#4a7fe0','#3f6fcc','#355fb8'],t:'pixel',hi:['#ffffffaa','#9cc0ff66'],lo:['#4a8fbf88','#1a2f6aaa'],seam:'#1a2f6a55',vig:'#0a1a4a30',fr:['#2a2a6a','#10103a','#ffe14a'],sh:'#0a1a4a',fx:['pixels']},
 {id:'lava',n:'Vulkan',r:'epic',L:['#5e4f4a','#4c3f3b','#3b302d'],D:['#2b211f','#221917','#191110'],t:'lava',hi:['#94817a77','#5e4f4a66'],lo:['#000000aa','#000000cc'],seam:'#00000088',vig:'#ff3d0a38',fr:['#3a2a22','#0c0605','#ff8a3a'],sh:'#000000',fx:['embers']},
 {id:'neon',n:'Neon-Nacht',r:'legendary',L:['#22123f','#1d0f36','#180c2e'],D:['#100822','#0c061a','#080412'],t:'neon',hi:['#ff4fd855','#00e5ff33'],lo:['#00000099','#000000aa'],seam:'#ff2bd655',vig:'#00000060',fr:['#14072a','#05020c','#ff4fd8'],sh:'#000000',motif:'synth',fx:['neon']},
 {id:'glass',n:'Glasschach',r:'legendary',L:['#f1f9ff','#e1f1fd','#cfe7fa'],D:['#8dbde4','#78aed9','#649fcd'],t:'glass',hi:['#ffffffff','#d6ecff88'],lo:['#9cc3e477','#2f5f8faa'],seam:'#ffffff99',vig:'#1a4a7a25',fr:['#e8f4ff','#9cc3e4','#ffffff'],sh:'#1a4a7a',fx:['glint','twinkle'],tw:'#ffffff'},
 {id:'space',n:'Weltall',r:'legendary',L:['#302b70','#27225e','#1e1a4c'],D:['#161236','#110d2b','#0c0920'],t:'stars',hi:['#8a84e066','#3a348077'],lo:['#00000099','#000000aa'],seam:'#00000066',vig:'#00000066',fr:['#29225c','#06041a','#b3abff'],sh:'#000000',motif:'planet',fx:['twinkle','shoot'],tw:'#e6ecff'}];

// Tagesaufgaben: jeden Tag 3 aus diesem Pool. ev = Ereignis, max = bester Wert einer Runde zählt
const MISSIONS=[
 {id:'doener',t:'Iss {n} Döner',ev:'doener',n:[15,20,25]},
 {id:'ayran',t:'Trink {n} Ayran',ev:'ayran',n:[10,15]},
 {id:'pizza',t:'Iss {n} Pizzen',ev:'pizza',n:[2,3]},
 {id:'score',t:'Schaffe {n} Punkte in einer Runde',ev:'score',n:[15,20,25],max:true},
 {id:'rounds',t:'Spiele {n} Runden',ev:'round',n:[4,6]},
 {id:'wrap',t:'Spiele {n} Runden „Ohne Wände“',ev:'round_wrap',n:[2,3]},
 {id:'chess',t:'Schaffe {n} Punkte im Schach-Modus',ev:'score_chess',n:[8,12],max:true},
 {id:'time',t:'Schaffe {n} Punkte im Zeitrennen',ev:'score_time',n:[12,16],max:true},
 {id:'clean',t:'Schaffe {n} Punkte ohne Jalapeño',ev:'clean',n:[10,14],max:true},
 {id:'long',t:'Werde {n} Felder lang',ev:'length',n:[15,20],max:true},
 {id:'box',t:'Öffne eine Lucky Box',ev:'box',n:[1]},
 {id:'coins',t:'Verdiene {n} Münzen',ev:'coins',n:[40,60]}];

// Erfolge: jeder bringt 25 Münzen
const ACH=[
 {id:'first',i:'f-doener',n:'Erster Bissen',d:'Iss dein erstes Essen',k:'food',v:1},
 {id:'doener100',i:'medal',n:'Döner-Meister',d:'Iss 100 Döner',k:'doener',v:100},
 {id:'ayran100',i:'f-ayran',n:'Ayran-Profi',d:'Trink 100 Ayran',k:'ayran',v:100},
 {id:'pizza25',i:'f-pizza',n:'Pizza-Party',d:'Iss 25 Pizzen',k:'pizza',v:25},
 {id:'hot10',i:'f-chili',n:'Feuerfest',d:'Erwisch 10 Jalapeños',k:'jalapeno',v:10},
 {id:'score30',i:'star',n:'Gut gemacht',d:'30 Punkte in einer Runde',k:'bestAny',v:30},
 {id:'score60',i:'trophy',n:'Drachenmeister',d:'60 Punkte in einer Runde',k:'bestAny',v:60},
 {id:'long30',i:'length',n:'Langer Drache',d:'Werde 30 Felder lang',k:'longest',v:30},
 {id:'games50',i:'dragon',n:'Dauerbrenner',d:'Spiele 50 Runden',k:'games',v:50},
 {id:'modes',i:'wrap',n:'Allrounder',d:'Spiel jeden Modus einmal',k:'modes',v:4},
 {id:'skins10',i:'cards',n:'Sammler',d:'Besitze 10 Skins',k:'skins',v:10},
 {id:'legend',i:'sparkle',n:'Glückspilz',d:'Zieh einen legendären Skin',k:'legendaries',v:1},
 {id:'maps8',i:'map',n:'Weltenbummler',d:'Besitze 8 Maps',k:'maps',v:8},
 {id:'code',i:'key',n:'Code-Knacker',d:'Löse einen Code ein',k:'codes',v:1},
 {id:'streak7',i:'flame',n:'Treue Seele',d:'7 Tage in Folge da',k:'streak',v:7}];

// Codes stehen nur als Prüfsumme hier, damit man sie nicht im Quelltext lesen kann
const CODES={
 '1hp1l4y7hpg':{skin:'eggs',msg:'Mythisch! Die Eierkette gehört dir.'},
 '232szqce41k':{coins:500,msg:'500 Münzen gutgeschrieben!'},
 '27h6qymhnlx':{skin:'pig',msg:'Mythisch! Das Glücksschwein gehört dir.'},
 '2ex3xqaosif':{god:true,msg:'God Mode: Alles ist freigeschaltet!'}};
function cyrb53(str,seed=0){let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;for(let i=0,ch;i<str.length;i++){ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507);h1^=Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507);h2^=Math.imul(h1^(h1>>>13),3266489909);return 4294967296*(2097151&h2)+(h1>>>0)}
const codeKey=s=>cyrb53(String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,''),7).toString(36);

// Online-Bestenliste (Supabase). Leer = aus; dann zählt nur die Liste auf dem Gerät.
const ONLINE={url:'',key:''};
