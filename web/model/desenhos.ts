/* Desenhos dos exercícios: um boneco articulado e algumas peças, em SVG, sem imagens externas.
   Sem DOM: roda no app e nos testes.
   Quadro 100×100, chão em y=92. Cada pose lista juntas "nome:x,y":
   h cabeça, s ombro, p quadril, e cotovelo, m mão, k joelho, f pé, t ponta do pé; e2, m2, k2, f2 = outro lado.
   A pose B só repete o que se move. Nos desenhos de frente basta o lado esquerdo: o direito é espelhado. */
export const Desenhos=(()=>{
 const CAT={};
 /* partes: pei peito, cos costas, abd abdômen, omb ombro, bic bíceps, tri tríceps, qua quadríceps, pos posterior, glu glúteo, adu adutores, pan panturrilha */
 const d=(id,nome,m,tipo,partes,a,b,pecas=[],op={})=>{CAT[id]={id,nome,m,tipo,partes:partes.split(' ').filter(Boolean),a,b,pecas,frente:!!op.frente,capa:op.capa==null?1:op.capa}};

 /* Peças: ['l',x1,y1,x2,y2] estofado ou barra fixa; ['r',x,y,l,a] bloco; ['o',x,y,raio] roda.
    Presas a uma junta: anilha, halter (deitado), halterv (em pé), barra (entre as mãos), pega, rolo, placa, cabo. */
 const banco=[['l',14,72,58,72],['l',20,72,20,92],['l',52,72,52,92]];
 const assento=[['l',36,66,64,66],['l',50,66,50,92]];

 /* Peito */
 d('supino','Supino reto','Peito','tronco','pei tri','h:16,63 s:28,66 p:52,67 k:66,53 f:71,90 e:35,76 m:35,62','e:30,53 m:30,40',[...banco,['anilha','m']]);
 d('supino_inclinado','Supino inclinado','Peito','tronco','pei omb','h:25,35 s:33,45 p:50,67 k:68,62 f:72,90 e:43,54 m:45,41','e:40,34 m:45,22',[['l',26,50,48,75],['l',48,75,62,75],['l',50,75,50,92],['anilha','m']]);
 d('crucifixo','Crucifixo (peck deck)','Peito','isolado','pei','h:50,22 s:50,35 p:50,62 e:28,38 m:25,24 k:41,70 f:39,90','e:38,48 m:46,37',[...assento,['pega','m'],['pega','m2']],{frente:1});
 d('crossover','Crossover na polia','Peito','isolado','pei','h:50,18 s:50,31 p:50,56 e:29,27 m:17,17 k:44,73 f:41,90','e:36,45 m:46,55',[['cabo',5,5,'m'],['cabo',95,5,'m2']],{frente:1});
 d('flexao','Flexão de braço','Peito','corpo','pei tri','h:16,54 s:28,60 p:54,70 k:70,77 f:86,85 e:31,74 m:29,88','h:18,70 s:29,76 p:54,80 k:70,83 f:86,86 e:43,76',[]);

 /* Costas */
 d('puxada','Puxada frontal (pulley)','Costas','tronco','cos','h:50,26 s:50,39 p:50,64 e:30,26 m:24,13 k:42,73 f:40,90','e:30,52 m:28,36',[['l',50,2,'barra'],['l',34,70,66,70],['barra']],{frente:1});
 d('remada_baixa','Remada baixa','Costas','tronco','cos bic','h:42,24 s:40,37 p:37,66 k:56,60 f:73,70 e:52,47 m:64,49','h:32,24 s:32,37 e:23,52 m:36,54',[['l',24,71,48,71],['l',36,71,36,92],['l',77,60,77,82],['r',89,40,7,52],['cabo',89,60,'m']]);
 d('remada_curvada','Remada curvada','Costas','tronco','cos bic','h:69,35 s:59,41 p:36,53 k:45,70 f:41,90 e:60,54 m:60,68','e:46,40 m:51,53',[['anilha','m']]);
 d('remada_unilateral','Remada unilateral','Costas','tronco','cos bic','h:73,35 s:62,40 p:37,49 k:46,67 f:31,68 k2:30,70 f2:27,90 e2:70,52 m2:72,66 e:59,54 m:59,68','e:47,38 m:53,51',[['l',26,71,82,71],['l',76,71,76,92],['halter','m']]);
 d('barra_fixa','Barra fixa','Costas','corpo','cos bic','h:50,30 s:50,41 p:50,67 e:36,26 m:32,10 k:46,80 f:45,91','h:50,13 s:50,26 p:50,52 e:27,31 k:46,66 f:45,78',[['l',14,10,86,10]],{frente:1});
 d('pulldown_braco_reto','Pulldown com braço estendido','Costas','isolado','cos','h:47,17 s:44,29 p:37,54 k:42,72 f:39,90 e:56,25 m:68,19','e:50,41 m:54,54',[['r',86,4,8,88],['cabo',86,8,'m']]);
 d('crucifixo_inverso','Crucifixo inverso','Ombro posterior','isolado','omb cos','h:50,22 s:50,35 p:50,62 e:40,46 m:47,36 k:41,70 f:39,90','e:25,36 m:12,35',[...assento,['pega','m'],['pega','m2']],{frente:1});
 d('face_pull','Face pull','Ombro posterior','isolado','omb cos','h:40,18 s:40,31 p:40,56 k:43,73 f:40,90 e:53,31 m:66,27','e:29,25 m:44,19',[['r',86,4,8,88],['cabo',86,26,'m']]);

 /* Ombros */
 d('desenvolvimento','Desenvolvimento','Ombro anterior','tronco','omb tri','h:50,27 s:50,39 p:50,65 e:30,46 m:30,30 k:41,73 f:39,90','e:35,26 m:38,12',[...assento.map(p=>[p[0],p[1],p[2]+3,p[3],p[4]+(p[2]===p[4]?3:0)]),['barra']],{frente:1});
 d('elevacao_lateral','Elevação lateral','Ombro lateral','isolado','omb','h:50,16 s:50,29 p:50,55 e:39,42 m:35,55 k:45,73 f:43,90','e:28,30 m:14,29',[['halter','m'],['halter','m2']],{frente:1});
 d('elevacao_frontal','Elevação frontal','Ombro anterior','isolado','omb','h:44,16 s:44,29 p:44,55 k:46,73 f:44,90 e:47,42 m:51,54','e:57,31 m:71,29',[['halter','m']]);
 d('remada_alta','Remada alta','Ombro lateral','isolado','omb','h:50,18 s:50,31 p:50,56 e:39,44 m:45,55 k:45,73 f:43,90','e:27,28 m:44,36',[['barra']],{frente:1});
 d('encolhimento','Encolhimento','Costas','halter','cos omb','h:50,19 s:50,33 p:50,56 e:39,46 m:37,59 k:45,73 f:43,90','h:50,15 s:50,28 e:39,41 m:37,54',[['halter','m'],['halter','m2']],{frente:1});

 /* Braços */
 d('rosca_direta','Rosca direta','Bíceps','isolado','bic','h:44,16 s:44,29 p:44,55 k:46,73 f:44,90 e:46,43 m:51,55','m:55,32',[['anilha','m']]);
 d('rosca_martelo','Rosca martelo','Bíceps','halter','bic','h:44,16 s:44,29 p:44,55 k:46,73 f:44,90 e:46,43 m:51,55','m:56,33',[['halterv','m']]);
 d('rosca_polia','Rosca na polia','Bíceps','isolado','bic','h:40,16 s:40,29 p:40,55 k:42,73 f:40,90 e:42,43 m:48,55','m:52,32',[['r',86,4,8,88],['cabo',86,84,'m']]);
 d('rosca_scott','Rosca Scott','Bíceps','isolado','bic','h:34,26 s:36,39 p:33,66 k:52,68 f:54,90 e:51,52 m:64,59','m:55,39',[['l',41,47,59,60],['l',52,56,52,92],['l',24,71,42,71],['l',32,71,32,92],['anilha','m']]);
 d('triceps_polia','Tríceps na polia','Tríceps','isolado','tri','h:43,17 s:42,30 p:39,55 k:43,73 f:40,90 e:46,43 m:58,37','m:50,56',[['r',86,4,8,88],['l',70,6,86,6],['cabo',70,6,'m'],['pega','m']]);
 d('triceps_frances','Tríceps francês','Tríceps','isolado','tri','h:50,25 s:46,36 p:44,60 k:47,75 f:45,90 e:43,21 m:31,27','m:46,8',[['halterv','m']]);
 d('triceps_testa','Tríceps testa','Tríceps','isolado','tri','h:16,63 s:28,66 p:52,67 k:66,53 f:71,90 e:29,53 m:17,50','m:31,40',[...banco,['anilha','m']],{capa:0});
 d('triceps_banco','Tríceps no banco (mergulho)','Tríceps','corpo','tri','h:38,28 s:36,40 p:38,64 k:60,66 f:76,88 e:28,52 m:28,66','h:38,40 s:36,52 p:38,76 k:60,70 e:22,56',[['l',10,68,30,68],['l',14,68,14,92],['l',27,68,27,92]]);

 /* Pernas e glúteos */
 d('agachamento','Agachamento','Quadríceps','perna','qua glu','h:53,16 s:50,29 p:49,54 k:51,72 f:50,90 e:42,40 m:50,29','h:57,39 s:49,49 p:35,70 k:55,70 e:41,59 m:49,49',[['anilha','s']]);
 d('agachamento_calice','Agachamento cálice','Quadríceps','halter','qua glu','h:49,16 s:49,29 p:50,54 k:52,72 f:51,87 t:60,91 e:53,42 m:60,36','h:49,33 s:46,46 p:37,68 k:57,70 e:53,58 m:60,50',[['l',46,91,52,91],['halterv','m']]);
 d('hack','Hack machine','Quadríceps','perna','qua glu','h:27,25 s:32,36 p:46,57 k:58,71 f:66,87 t:76,87 e:40,40 m:34,30','h:34,42 s:39,52 p:50,73 k:70,69 e:48,56 m:42,46',[['l',18,24,52,76],['l',58,92,86,84],['rolo','s']]);
 d('leg_press','Leg press 45°','Quadríceps','perna','qua glu','h:13,50 s:22,59 p:39,76 k:42,55 f:60,56 e:28,72 m:38,76','k:55,61 f:71,47',[['l',10,63,28,82],['l',28,82,48,82],['l',46,92,92,46],['placa','f']]);
 d('cadeira_extensora','Cadeira extensora','Quadríceps','isolado','qua','h:33,21 s:34,34 p:37,59 k:58,60 f:59,80 e:39,48 m:46,58','f:78,55',[['l',28,30,29,64],['l',28,65,56,65],['l',36,65,36,92],['rolo','f']]);
 d('cadeira_flexora','Cadeira flexora','Posterior de coxa','isolado','pos','h:33,21 s:34,34 p:37,59 k:58,60 f:79,57 e:39,48 m:48,56','f:55,81',[['l',28,30,29,64],['l',28,65,50,65],['l',36,65,36,92],['l',50,52,60,52],['rolo','f']]);
 d('mesa_flexora','Mesa flexora','Posterior de coxa','isolado','pos','h:13,52 s:25,57 p:49,59 k:68,61 f:88,61 e:21,70 m:13,67','f:73,41',[['l',17,64,66,65],['l',26,64,26,92],['l',58,65,58,92],['rolo','f']]);
 d('afundo','Afundo / passada','Quadríceps','halter','qua glu','h:49,15 s:49,28 p:48,52 k:58,70 f:63,89 k2:40,70 f2:29,88 e:50,41 m:50,54','h:49,28 s:49,41 p:47,65 k:65,70 f:63,89 k2:40,85 f2:24,86 e:50,54 m:50,67',[['halter','m']]);
 d('afundo_bulgaro','Afundo búlgaro','Quadríceps','halter','qua glu','h:56,15 s:55,28 p:51,52 k:58,71 f:61,90 k2:38,66 f2:22,67 e:56,41 m:56,54','h:56,29 s:54,42 p:47,66 k:66,71 k2:38,83 e:55,55 m:55,68',[['l',10,70,28,70],['l',15,70,15,92],['halter','m']]);
 d('stiff','Stiff / romeno','Posterior de coxa','perna','pos glu','h:50,16 s:50,29 p:50,54 k:50,72 f:50,90 e:52,42 m:53,55','h:73,57 s:62,53 p:39,56 k:48,72 e:63,66 m:63,79',[['anilha','m']]);
 d('bom_dia','Bom dia','Posterior de coxa','perna','pos glu','h:53,16 s:50,29 p:50,54 k:50,72 f:50,90 e:42,40 m:50,29','h:75,53 s:63,50 p:39,56 k:48,72 e:52,57 m:63,50',[['anilha','s']]);
 d('terra','Levantamento terra','Posterior de coxa','perna','pos glu cos','h:68,41 s:58,47 p:36,63 k:55,70 f:50,90 e:58,61 m:58,76','h:50,16 s:50,29 p:50,54 k:50,72 e:52,42 m:53,55',[['anilha','m']],{capa:0});
 d('elevacao_pelvica','Elevação pélvica','Glúteo','perna','glu pos','h:13,52 s:24,60 p:42,80 k:60,64 f:66,90 e:34,70 m:42,74','p:47,61 k:65,64 e:36,66 m:46,57',[['r',9,64,15,28],['anilha','p']]);
 d('gluteo_coice','Coice (glúteo)','Glúteo','isolado','glu','h:70,28 s:60,36 p:45,54 k2:50,72 f2:48,90 k:47,72 f:40,88 e:69,48 m:78,52','k:27,62 f:12,52',[['l',79,40,79,92],['l',72,52,86,52]]);
 d('cadeira_abdutora','Cadeira abdutora','Glúteo','isolado','glu','h:50,19 s:50,32 p:50,58 e:38,45 m:40,58 k:45,70 f:45,90','k:24,66 f:24,87',[...assento.map(p=>[p[0],p[1],p[2]-3,p[3],p[2]===p[4]?p[4]-3:p[4]]),['rolo','k',-5,0],['rolo','k2',5,0]],{frente:1});
 d('cadeira_adutora','Cadeira adutora','Adutores','isolado','adu','h:50,19 s:50,32 p:50,58 e:38,45 m:40,58 k:24,66 f:24,87','k:45,70 f:45,90',[...assento.map(p=>[p[0],p[1],p[2]-3,p[3],p[2]===p[4]?p[4]-3:p[4]]),['rolo','k',5,0],['rolo','k2',-5,0]],{frente:1});
 d('panturrilha_em_pe','Panturrilha em pé','Panturrilha','isolado','pan','h:53,19 s:50,32 p:50,57 k:50,73 f:49,89 t:61,86 e:52,45 m:55,33','h:53,12 s:50,25 p:50,50 k:50,66 f:49,80 e:52,38 m:55,26',[['r',57,87,15,5],['rolo','s',0,-5]]);
 d('panturrilha_sentado','Panturrilha sentado','Panturrilha','isolado','pan','h:35,23 s:36,36 p:37,62 k:61,62 f:60,86 t:72,86 e:44,50 m:57,56','k:61,55 f:60,79 m:57,49',[['l',24,67,46,67],['l',35,67,35,92],['r',67,88,14,4],['rolo','k',0,-6]]);

 /* Abdômen */
 d('prancha','Prancha','Abdômen','corpo','abd','h:15,58 s:27,63 p:53,70 k:70,76 f:87,85 e:28,82 m:15,83','h:15,57 s:27,62 p:53,68',[],{capa:0});
 d('abdominal_supra','Abdominal supra','Abdômen','corpo','abd','h:13,80 s:25,83 p:51,84 k:65,66 f:77,87 e:18,69 m:12,75','h:26,60 s:33,70 e:37,55 m:27,55',[]);
 d('abdominal_infra','Abdominal infra','Abdômen','corpo','abd','h:13,80 s:25,83 p:50,83 k:69,81 f:87,79 e:36,87 m:48,86','k:58,63 f:63,45',[]);
 d('abdominal_remador','Abdominal remador','Abdômen','corpo','abd','h:12,79 s:24,81 p:49,84 k:67,83 f:86,81 e:14,72 m:5,67','h:32,50 s:36,62 k:60,67 f:77,57 e:49,59 m:61,58',[]);
 d('abdominal_bicicleta','Abdominal bicicleta','Abdômen','corpo','abd','h:20,68 s:29,75 p:51,84 k:57,60 f:73,64 k2:70,79 f2:89,74 e:26,60 m:20,63','k:70,79 f:89,74 k2:57,60 f2:73,64',[]);
 d('abdominal_polia','Abdominal na polia','Abdômen','isolado','abd','h:49,32 s:46,44 p:44,68 k:50,88 f:31,89 e:58,45 m:55,33','h:68,66 s:58,60 p:43,70 e:67,75 m:70,63',[['r',86,4,8,88],['l',70,5,86,5],['cabo',70,5,'m']]);

 /* Cardio e genérico */
 d('esteira','Esteira (caminhada ou corrida)','Outro','corpo','qua pan','h:54,15 s:52,28 p:48,51 k:61,65 f:65,83 k2:40,68 f2:27,77 e:60,39 m:69,33 e2:42,39 m2:37,50','k:40,68 f:27,77 k2:61,65 f2:65,83 e:42,39 m:37,50 e2:60,39 m2:69,33',[['l',16,89,84,89],['l',82,89,76,40],['l',70,40,80,38]]);
 d('bicicleta','Bicicleta ergométrica','Outro','corpo','qua','h:60,22 s:53,33 p:37,54 k:57,60 f:56,79 k2:52,49 f2:62,64 e:62,45 m:73,47','k:52,49 f:62,64 k2:57,60 f2:56,79',[['o',59,71,12],['l',28,57,42,57],['l',35,57,50,90],['l',74,47,66,90],['l',28,90,76,90]]);
 CAT.generico={id:'generico',nome:'Outro exercício',m:'Outro',tipo:'isolado',partes:[],a:'',b:'',pecas:[],frente:false,capa:0};

 /* ---------- Reconhecimento pelo nome ---------- */
 const normaliza=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')
  .replace(/\babs?\b\.?|\babd\b\.?|\babdom\b\.?/g,'abdominal ').replace(/\bdesenv\b\.?/g,'desenvolvimento ').replace(/\belev\b\.?/g,'elevacao ')
  .replace(/\bpant\b\.?/g,'panturrilha ').replace(/\bunil\b\.?/g,'unilateral ').replace(/\bext\b\.?/g,'extensora ').replace(/[^a-z0-9]+/g,' ').trim();
 /* Do mais específico para o mais geral: vale a primeira regra que combinar. */
 const REGRAS=[
  [/(crucifixo|peck ?deck|voador|fly).*invers|invers.*(crucifixo|peck|voador)|reverse (fly|peck)/,'crucifixo_inverso'],
  [/face ?pull/,'face_pull'],
  [/abdominal.*remador|remador abdominal|canivete|\bv up/,'abdominal_remador'],
  [/abdominal.*bicicleta|bicicleta no solo/,'abdominal_bicicleta'],
  [/abdominal.*(polia|corda|cabo|crossover)/,'abdominal_polia'],
  [/abdominal.*(infra|paralela)|elevacao de (pernas|joelhos)|\binfra\b/,'abdominal_infra'],
  [/prancha/,'prancha'],
  [/abdominal|crunch|\bsupra\b/,'abdominal_supra'],
  [/supino.*inclinad|inclinad.*supino/,'supino_inclinado'],
  [/supino|chest press/,'supino'],
  [/cross ?over/,'crossover'],
  [/crucifixo|peck ?deck|voador|\bfly\b/,'crucifixo'],
  [/flexao de brac|^flexao$|apoio de frente|push ?up/,'flexao'],
  [/(pull ?down|puxada|pulley).*(braco(s)? (estendid|reto))|pull ?over (na )?(polia|corda)/,'pulldown_braco_reto'],
  [/barra fixa|pull ?up|chin ?up|graviton/,'barra_fixa'],
  [/remada alta/,'remada_alta'],
  [/remada.*(curvada|cavalinho|livre|barra|pendlay)|cavalinho/,'remada_curvada'],
  [/remada.*(unilateral|serrote)|serrote/,'remada_unilateral'],
  [/remada/,'remada_baixa'],
  [/triceps.*frances|frances/,'triceps_frances'],
  [/triceps.*testa|\btesta\b/,'triceps_testa'],
  [/triceps.*banco|mergulho|paralelas?/,'triceps_banco'],
  [/triceps|pushdown/,'triceps_polia'],
  [/puxada|puxador|pull ?down|pulley|\bpulldown/,'puxada'],
  [/elevacao lateral|deltoide lateral|crucifixo em pe/,'elevacao_lateral'],
  [/elevacao frontal/,'elevacao_frontal'],
  [/pelvic|elevacao (de )?quadril|hip ?thrust|ponte (de )?gluteo|^ponte$/,'elevacao_pelvica'],
  [/desenvolvimento|militar|arnold|shoulder press/,'desenvolvimento'],
  [/encolhimento/,'encolhimento'],
  [/rosca.*scott|scott/,'rosca_scott'],
  [/rosca.*martelo|martelo/,'rosca_martelo'],
  [/rosca.*(punho)/,'rosca_direta'],
  [/rosca.*(polia|cabo|corda|crossover)/,'rosca_polia'],
  [/(mesa|deitad).*flexor|flexor.*(mesa|deitad)|mesa flexora/,'mesa_flexora'],
  [/flexor.*(quadril)/,'abdominal_infra'],
  [/flexora|flexao de (joelho|perna)/,'cadeira_flexora'],
  [/rosca|biceps/,'rosca_direta'],
  [/extensora|extensao de (joelho|perna)/,'cadeira_extensora'],
  [/abdutor|abducao/,'cadeira_abdutora'],
  [/adutor|aducao/,'cadeira_adutora'],
  [/(panturrilha|gemeos|solear).*sentad|banco solear/,'panturrilha_sentado'],
  [/panturrilha|gemeos|solear|calf/,'panturrilha_em_pe'],
  [/\bhack\b/,'hack'],
  [/leg ?press|\bleg\b/,'leg_press'],
  [/bulgar/,'afundo_bulgaro'],
  [/afundo|passada|avanco|lunge|step up|subida no (banco|step)/,'afundo'],
  [/calice|goblet/,'agachamento_calice'],
  [/agachamento|squat/,'agachamento'],
  [/bom dia|good ?morning/,'bom_dia'],
  [/stiff|romeno|\brdl\b/,'stiff'],
  [/\bterra\b|deadlift/,'terra'],
  [/coice|gluteo|4 apoios|quatro apoios|kick ?back/,'gluteo_coice'],
  [/esteira|corrida|caminhada|eliptico|transport/,'esteira'],
  [/bike|bicicleta|spinning|ergometric/,'bicicleta']];
 const acha=texto=>{const t=normaliza(texto);if(!t)return'';const r=REGRAS.find(([re])=>re.test(t));return r?r[1]:''};
 /* O nome decide; o equipamento só ajuda quando o nome não diz nada. */
 const reconhece=(nome,equip='')=>acha(nome)||acha(equip)||'generico';
 const existe=id=>Object.prototype.hasOwnProperty.call(CAT,id);
 const idDe=e=>e.img&&existe(e.img)?e.img:reconhece(e.n,e.eq);

 /* ---------- Desenho ---------- */
 const ler=s=>Object.fromEntries(s.split(' ').filter(Boolean).map(j=>{const[n,v]=j.split(':');return[n,v.split(',').map(Number)]}));
 /* t: 0 = pose A, 1 = pose B. */
 function pose(c,t){const a=ler(c.a),b=Object.assign({},a,ler(c.b)),j={};
  Object.keys(a).forEach(n=>j[n]=[a[n][0]+(b[n][0]-a[n][0])*t,a[n][1]+(b[n][1]-a[n][1])*t]);
  if(c.frente){const lado=(x,dx)=>[x[0]+dx,x[1]],espelho=x=>[100-x[0],x[1]];
   ['e','m','k','f'].forEach(n=>{if(!j[n+'2'])j[n+'2']=espelho(j[n])});
   j.sl=lado(j.s,-8);j.sr=lado(j.s,8);j.pl=lado(j.p,-5);j.pr=lado(j.p,5)}
  return j}
 const n1=v=>Math.round(v*10)/10;
 const linha=(cl,...p)=>`<polyline class="${cl}" points="${p.map(q=>n1(q[0])+','+n1(q[1])).join(' ')}"/>`;
 const circ=(cl,p,r)=>`<circle class="${cl}" cx="${n1(p[0])}" cy="${n1(p[1])}" r="${r}"/>`;
 const entre=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

 function peca(p,j){const[tipo,a,b,c,e]=p;
  if(tipo==='l'){/* ['l',x,y,'barra']: cabo do alto até o meio da barra */
   if(c==='barra')return{atras:linha('fio',[a,b],entre(j.m,j.m2,.5))};
   return{atras:linha('apoio',[a,b],[c,e])}}
  if(tipo==='r')return{atras:`<rect class="bloco" x="${a}" y="${b}" width="${c}" height="${e}" rx="2"/>`};
  if(tipo==='o')return{atras:circ('aro',[a,b],c)};
  if(tipo==='cabo')return{atras:linha('fio',[a,b],j[c])};
  if(tipo==='barra'){const y=j.m[1],x1=j.m[0]-9,x2=j.m2[0]+9;return{frente:linha('ferro',[x1,y],[x2,y])+linha('anilha',[x1,y-6],[x1,y+6])+linha('anilha',[x2,y-6],[x2,y+6])}}
  const q=[j[a][0]+(b||0),j[a][1]+(c||0)];
  if(tipo==='anilha')return{frente:circ('disco',q,7.5)+circ('furo',q,1.8)};
  if(tipo==='halter')return{frente:linha('ferro',[q[0]-5,q[1]],[q[0]+5,q[1]])+linha('anilha',[q[0]-5,q[1]-3.5],[q[0]-5,q[1]+3.5])+linha('anilha',[q[0]+5,q[1]-3.5],[q[0]+5,q[1]+3.5])};
  if(tipo==='halterv')return{frente:linha('ferro',[q[0],q[1]-5],[q[0],q[1]+5])+linha('anilha',[q[0]-3.5,q[1]-5],[q[0]+3.5,q[1]-5])+linha('anilha',[q[0]-3.5,q[1]+5],[q[0]+3.5,q[1]+5])};
  if(tipo==='pega')return{frente:linha('anilha',[q[0],q[1]-4],[q[0],q[1]+4])};
  if(tipo==='rolo')return{frente:circ('rolo',q,4)};
  if(tipo==='placa')return{frente:linha('anilha',[q[0]-6,q[1]-8],[q[0]+8,q[1]+6])};
  return{}}

 /* Trecho do corpo que trabalha, pintado por cima na cor do treino. */
 function musculo(parte,j,frente){
  const bracos=frente?[[j.sl,j.e,j.m],[j.sr,j.e2,j.m2]]:[[j.s,j.e,j.m]],pernas=frente?[[j.pl,j.k,j.f],[j.pr,j.k2,j.f2]]:[[j.p,j.k,j.f]];
  const trecho=(a,b,de=.1,ate=.9)=>linha('mus',entre(a,b,de),entre(a,b,ate));
  if(parte==='pei')return trecho(j.s,j.p,.08,.42);
  if(parte==='cos')return trecho(j.s,j.p,.1,.7);
  if(parte==='abd')return trecho(j.s,j.p,.4,.9);
  if(parte==='omb')return(frente?[j.sl,j.sr]:[j.s]).map(p=>circ('musc',p,4.2)).join('');
  if(parte==='glu')return(frente?[j.pl,j.pr]:[j.p]).map(p=>circ('musc',p,4.6)).join('');
  if(parte==='bic'||parte==='tri')return bracos.map(l=>trecho(l[0],l[1],.15,.95)).join('');
  if(parte==='qua'||parte==='pos'||parte==='adu')return pernas.map(l=>trecho(l[0],l[1],.15,.9)).join('');
  if(parte==='pan')return pernas.map(l=>trecho(l[1],l[2],.1,.7)).join('');
  return''}

 const HALTERE='<polyline class="ferro" points="30,50 70,50"/><polyline class="anilha" points="30,34 30,66"/><polyline class="anilha" points="70,34 70,66"/><polyline class="anilha" points="21,40 21,60"/><polyline class="anilha" points="79,40 79,60"/>';

 function svg(id,t){const c=CAT[existe(id)?id:'generico'];
  const abre='<svg class="fig" viewBox="0 0 100 100" aria-hidden="true" focusable="false">';
  if(c.id==='generico')return abre+HALTERE+'</svg>';
  const j=pose(c,t==null?c.capa:t),partes=c.pecas.map(p=>peca(p,j));
  const membro=(cl,...p)=>p.every(Boolean)?linha(cl,...p):'';
  let corpo='';
  if(c.frente)corpo+=membro('corpo',j.pl,j.k,j.f)+membro('corpo',j.pr,j.k2,j.f2)+linha('corpo',j.pl,j.pr)+linha('tronco',j.s,j.p)+linha('corpo',j.sl,j.sr)+membro('corpo',j.sl,j.e,j.m)+membro('corpo',j.sr,j.e2,j.m2);
  else corpo+=membro('corpo longe',j.s,j.e2,j.m2)+membro('corpo longe',j.p,j.k2,j.f2)+linha('tronco',j.s,j.p)+membro('corpo',j.p,j.k,j.f)+(j.t?linha('corpo',j.f,j.t):'');
  const musc=c.partes.map(p=>musculo(p,j,c.frente)).join('');
  const braco=c.frente?'':membro('corpo',j.s,j.e,j.m),muscBraco=c.frente?'':c.partes.filter(p=>p==='bic'||p==='tri').map(p=>musculo(p,j,false)).join('');
  return abre+linha('chao',[4,94],[96,94])+partes.map(p=>p.atras||'').join('')+corpo+musc+braco+muscBraco+circ('cabeca',j.h,6.5)+partes.map(p=>p.frente||'').join('')+'</svg>'}

 /* Mesmas cores no app e na ficha impressa; --fig-* podem ser trocadas por quem usa. */
 const CSS='.fig{display:block;width:100%;height:100%;fill:none;stroke-linecap:round;stroke-linejoin:round}'+
  '.fig .chao{stroke:var(--fig-apoio,#c4c6c0);stroke-width:1.5}.fig .apoio{stroke:var(--fig-apoio,#c4c6c0);stroke-width:4.5}.fig .bloco{fill:var(--fig-apoio,#c4c6c0)}'+
  '.fig .aro{stroke:var(--fig-apoio,#c4c6c0);stroke-width:3}.fig .fio{stroke:var(--fig-ferro,#7b8088);stroke-width:1.2}'+
  '.fig .corpo{stroke:var(--fig-corpo,#25282c);stroke-width:5}.fig .tronco{stroke:var(--fig-corpo,#25282c);stroke-width:8.5}.fig .longe{opacity:.38}'+
  '.fig .cabeca{fill:var(--fig-corpo,#25282c)}.fig .mus{stroke:var(--ac,#e6261f);stroke-width:5.4}.fig .musc{fill:var(--ac,#e6261f)}'+
  '.fig .ferro{stroke:var(--fig-ferro,#7b8088);stroke-width:2.4}.fig .anilha{stroke:var(--fig-ferro,#7b8088);stroke-width:4}'+
  '.fig .disco{fill:var(--fig-ferro,#7b8088);fill-opacity:.35;stroke:var(--fig-ferro,#7b8088);stroke-width:2}.fig .furo{fill:var(--fig-ferro,#7b8088)}'+
  '.fig .rolo{fill:var(--fig-ferro,#7b8088)}';

 const lista=()=>Object.values(CAT);
 return{svg,css:CSS,reconhece,idDe,existe,lista,normaliza,item:id=>CAT[existe(id)?id:'generico'],anima:id=>existe(id)&&!!CAT[id].b}})();
