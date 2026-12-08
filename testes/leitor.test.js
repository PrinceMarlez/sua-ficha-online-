/* Rode na pasta app: node --test testes/*.test.js   (dados fictícios; estes arquivos não entram no APK) */
const test=require('node:test');
const assert=require('node:assert/strict');
const L=require('../web/model/leitor.ts').Leitor;

const item=(str,x,y)=>({str,x,y,w:str.length*5.5,h:11});
const ler=texto=>L.lerFicha(L.itensDeTexto(texto));
const nomes=t=>t.ex.map(e=>e.n);

test('tabelas lado a lado e uma terceira centralizada embaixo',()=>{
 const itens=[
  item('FICHA DE TREINO',215,160),item('Aluno: Maria Exemplo',55,233),
  item('Patologia:',55,257),item('Data da Avaliação: 01/02/2026',490,257),
  item('Dor/Lesão: Dor no ombro.',55,282),item('Validade do Treino: 01/04/2026',490,282),
  item('Alongamentos: Mobilidade geral.',55,331),item('Cardio: 20 a 30 minutos (esteira)',55,355),
  item('TREINO A',142,415),item('SERIE',365,415),item('TREINO B',590,415),item('SERIE',805,415),
  item('1',47,442),item('Agachamento livre',81,442),item('3x15',382,441),item('1',487,443),item('Supino reto',521,442),item('3x12',822,442),
  item('2',47,469),item('Afundo',81,469),item('3x12',382,468),item('2',487,470),item('Rosca + Tríceps corda',521,469),item('3x12+10',812,469),
  item('TREINO C',392,730),item('SERIE',582,730),
  item('1',265,758),item('Mesa flexora',300,757),item('3x12/10/8',582,757),
  item('@personal.exemplo (11) 99999-0000',257,1289)];
 const f=L.lerFicha([itens]);
 assert.equal(f.nome,'Maria Exemplo');
 assert.equal(f.validade,'2026-04-01');
 assert.match(f.obs,/Dor no ombro/);
 assert.deepEqual(f.treinos.map(t=>t.dia),['A','B','C']);
 assert.deepEqual(nomes(f.treinos[0]),['Agachamento livre','Afundo']);
 assert.deepEqual(nomes(f.treinos[1]),['Supino reto','Rosca','Tríceps corda']);
 assert.deepEqual(nomes(f.treinos[2]),['Mesa flexora']);
 assert.deepEqual(f.treinos[0].cardio,[20,30]);
 assert.deepEqual(f.treinos[0].al,['Mobilidade geral.']);
 const[,rosca,triceps]=f.treinos[1].ex;
 assert.deepEqual([rosca.reps,rosca.p,triceps.reps],['12',0,'10']);
 assert.equal(f.treinos[2].ex[0].reps,'12/10/8');
 assert.deepEqual(f.sobras,[]);
});

test('lista simples em uma coluna, com descanso na linha',()=>{
 const f=ler('Treino A - Peito e tríceps\n1. Supino reto 4x8-10\n2. Crucifixo 3 x 10 a 12 - 60s\n\nTreino B\nAgachamento 4 séries de 8 repetições\nCadeira extensora 3x15 descanso 45s');
 assert.equal(f.treinos.length,2);
 assert.equal(f.treinos[0].foco,'Peito e tríceps');
 assert.deepEqual(nomes(f.treinos[0]),['Supino reto','Crucifixo']);
 assert.equal(f.treinos[0].ex[0].reps,'8-10');
 assert.equal(f.treinos[0].ex[1].p,60);
 assert.equal(f.treinos[1].ex[0].s,4);
 assert.equal(f.treinos[1].ex[0].reps,'8');
 assert.equal(f.treinos[1].ex[1].p,45);
});

test('colunas separadas de séries, repetições e descanso (texto colado)',()=>{
 const f=ler('Segunda-feira\nExercício | Séries | Repetições | Descanso\nLeg press 45 | 4 | 10-12 | 90s\nPanturrilha em pé | 3 | 15 | 45s\nQuarta-feira\nPuxada frontal\t3\t12\t60s');
 assert.deepEqual(f.treinos.map(t=>t.dia),['SEG','QUA']);
 assert.deepEqual(nomes(f.treinos[0]),['Leg press 45','Panturrilha em pé']);
 assert.deepEqual([f.treinos[0].ex[0].s,f.treinos[0].ex[0].reps,f.treinos[0].ex[0].p],[4,'10-12',90]);
 assert.deepEqual(nomes(f.treinos[1]),['Puxada frontal']);
});

test('colunas separadas com posições do PDF',()=>{
 const itens=[item('Dia 1',60,100),item('Exercício',60,130),item('Séries',300,130),item('Reps',380,130),item('Descanso',460,130),
  item('Remada baixa',60,160),item('4',312,160),item('10',388,160),item('1 min',470,160),
  item('Rosca direta',60,185),item('3',312,185),item('8 a 12',378,185),item('45',478,185)];
 const f=L.lerFicha([itens]);
 assert.equal(f.treinos.length,1);
 assert.deepEqual(f.treinos[0].ex.map(e=>[e.n,e.s,e.reps,e.p]),[['Remada baixa',4,'10',60],['Rosca direta',3,'8 a 12',45]]);
});

test('série antes do nome e título por grupo muscular',()=>{
 const f=ler('Peito e Tríceps\n3x12 Supino inclinado\n4x10 Tríceps testa\nCostas e Bíceps\n3x12 Remada curvada');
 assert.deepEqual(f.treinos.map(t=>[t.dia,t.nome]),[['A','Peito e tríceps'],['B','Costas e bíceps']]);
 assert.deepEqual(nomes(f.treinos[0]),['Supino inclinado','Tríceps testa']);
});

test('texto colado com duas tabelas na mesma linha',()=>{
 const f=ler('TREINO A SERIE TREINO B SERIE\n1 Cálice 3x15 1 Supino reto 3x12\n2 Afundo 3x12 2 Pulldown 3x10');
 assert.deepEqual(f.treinos.map(nomes),[['Cálice','Afundo'],['Supino reto','Pulldown']]);
});

test('ficha sem títulos vira um único Treino A',()=>{
 const f=ler('Supino reto 3x12\nPrancha 3x30s');
 assert.equal(f.treinos.length,1);
 assert.equal(f.treinos[0].nome,'Treino A');
 assert.equal(f.treinos[0].ex[1].reps,'30s');
});

test('linha sem séries aparece nas sobras',()=>{
 const f=ler('Treino A\nSupino reto 3x12\nCorrida leve ao final');
 assert.deepEqual(f.sobras,['Corrida leve ao final']);
});

test('texto sem treino não inventa exercícios',()=>{
 const f=ler('Avaliação física\nPeso: 70 kg\nAltura: 1,70 m\nPollock 7 dobras');
 assert.equal(f.treinos.length,0);
 assert.equal(L.lerFicha([[]]).treinos.length,0);
});

test('repetições: faixa, pirâmide, tempo e falha',()=>{
 assert.deepEqual(L.lerReps('12'),{r:[12,12],rt:''});
 assert.deepEqual(L.lerReps('8-12'),{r:[8,12],rt:''});
 assert.deepEqual(L.lerReps('8 a 10'),{r:[8,10],rt:''});
 assert.deepEqual(L.lerReps('12/10/8'),{r:[8,12],rt:'12/10/8'});
 assert.deepEqual(L.lerReps('10.10.10'),{r:[10,10],rt:'10.10.10'});
 assert.deepEqual(L.lerReps('1min'),{r:[1,1],rt:'1 min'});
 assert.deepEqual(L.lerReps('30s'),{r:[30,30],rt:'30 s'});
 assert.deepEqual(L.lerReps('45"'),{r:[45,45],rt:'45 s'});
 assert.deepEqual(L.lerReps('falha'),{r:[8,12],rt:'até a falha'});
 assert.deepEqual(L.lerReps(''),{r:[10,12],rt:''});
});

/* Ficha "revisada": um bloco por dia ("SEGUNDA · INFERIOR A"), subtítulo, selo NOVO, descrição sob cada exercício e seções sem dois-pontos.
   As posições imitam as de um PDF real (x, y, altura da letra); os nomes e textos são fictícios. */
const t=(str,x,y,h=10,w)=>({str,x,y,h,w:w==null?str.length*5:w});
function fichaRevisada(dorLonga=false){
 const dor=dorLonga?' '+'Se continuar doendo, troque o exercício por outro que poupe o joelho e avise o professor.'.repeat(6):'';
 const p1=[t('FICHA DE TREINO · VERSÃO REVISADA · DEZEMBRO DE 2026',36,44,9),t('Maria Exemplo',36,90,40,295),t('Silva Santos',36,112,13,85),
  t('Objetivo: coxas mais fortes · Cuidado com o joelho',36,150),
  t('Semana de treino',36,200,15),t('SEG',45,230,9),t('Inferior A',45,244,9),
  t('Dor no joelho: como treinar',50,474,14,151),
  t('Dor até 3 de 10',62,490,9,64),t('durante o exercício, que passa até o dia seguinte, pode. Mais que isso: diminua a carga.'+dor,129,490,9,387),
  t('Aquecimento (8 min, antes de todo treino)',36,580,15,246),
  t('Pernas: 5 min de bike leve · ponte de glúteo no chão 2 × 15 · abdutora leve 1 × 20 · 2 séries leves do 1º exercício (12 e',48,596),t('8 reps).',48,609),
  t('Superiores: 5 min de bike ou elíptico · rotação de ombro na polia 2 × 15',48,624),
  t('Esta revisão não substitui o acompanhamento presencial.',36,798,8),t('Maria Exemplo · Ficha de treino revisada · Resumo',36,824,8),t('1 / 5',544,824,8)];
 const cab=(y,titulo,sub)=>[t(titulo,48,y,8,93),t(sub,48,y+18,17,176),t('6 exercícios · 19 séries',444,y+2,10),t('cerca de 52 min + cardio',454,y+16,9),
  t('EXERCÍCIO',60,y+39,7),t('SÉRIES × REPS',354,y+39,7),t('DESCANSO',424,y+39,7),t('CARGA (KG)',482,y+39,7)];
 const ex=(y,n,nome,serie,desc,desc2,nova)=>[t(n,44,y,10,5),t(nome,60,y,10,nome.length*5),...(nova?[t('NOVO',60+nome.length*5+10,y,6,19)]:[]),
  t(serie[0],354,y,10,39),t(serie[1],424,y,10,24),t(desc,60,y+12,8,268),...(desc2?[t(desc2,60,y+22,8,24)]:[])];
 const p2=[...cab(55,'SEGUNDA · INFERIOR A','Glúteo e posterior de coxa'),
  ...ex(119,'1','Elevação pélvica na máquina',['4 × 8–12','2 min'],'Ou no Smith com banco. Queixo para baixo, segure 1 s no alto','apertando o glúteo.'),
  ...ex(165,'2','Stiff no Smith',['3 × 8–10','2 min'],'Joelhos levemente dobrados, quadril para trás.',null,true),
  ...cab(260,'TERÇA · SUPERIOR A','Costas, peito e ombros'),
  ...ex(324,'1','Puxada frontal (pulldown)',['3 × 10–12','1:30'],'Pegada aberta, puxe até a parte de cima do peito.'),
  ...ex(370,'2','Bi-set: rosca na polia + tríceps corda',['3 × 12 + 12','1 min'],'Faça um e emende no outro, sem pausa.'),
  t('Maria Exemplo · Ficha de treino revisada · Segunda e Terça',36,824,8),t('2 / 5',544,824,8)];
 const p3=[t('Cardio',36,340,15),t('20 a 30 min, todos os dias, como na ficha anterior.',48,356),
  t('Alongamento e mobilidade (5 min, no fim)',36,420,15,245),
  t('Pernas: flexor do quadril em passada, quadríceps em pé. 2 × 30 s por lado.',48,436),
  t('Superiores: peitoral no espaldar, ombro com braço cruzado. 2 × 30 s por lado.',48,452),
  t('Maria Exemplo · Ficha de treino revisada · Sexta',36,824,8),t('4 / 5',544,824,8)];
 return L.lerFicha([p1,p2,p3])}

test('ficha revisada: dias com ponto no título, subtítulo, selo NOVO e descrição',()=>{
 const f=fichaRevisada();
 assert.deepEqual(f.treinos.map(x=>[x.dia,x.nome,x.foco]),[['SEG','Inferior A','Glúteo e posterior de coxa'],['TER','Superior A','Costas, peito e ombros']]);
 const [e1,e2]=f.treinos[0].ex;
 assert.deepEqual([e1.n,e1.s,e1.reps,e1.p,e1.nv],['Elevação pélvica na máquina',4,'8–12',120,0]);
 assert.equal(e1.a,'Ou no Smith com banco. Queixo para baixo, segure 1 s no alto apertando o glúteo.');
 assert.deepEqual([e2.n,e2.nv,e2.p],['Stiff no Smith',1,120]);
 assert.equal(e2.a,'Joelhos levemente dobrados, quadril para trás.');
});

test('ficha revisada: aquecimento, cardio e alongamento não viram exercício nem treino, e vão para o tipo certo de treino',()=>{
 const f=fichaRevisada();
 assert.equal(f.treinos.length,2);
 assert.ok(f.treinos.every(x=>x.ex.every(e=>!/ponte|abdutora|flexor|peitoral/i.test(e.n))));
 assert.deepEqual(f.treinos[0].aq,['5 min de bike leve','ponte de glúteo no chão 2 × 15','abdutora leve 1 × 20','2 séries leves do 1º exercício (12 e 8 reps).']);
 assert.deepEqual(f.treinos[1].aq,['5 min de bike ou elíptico','rotação de ombro na polia 2 × 15']);
 assert.deepEqual(f.treinos[0].al,['flexor do quadril em passada, quadríceps em pé. 2 × 30 s por lado.']);
 assert.deepEqual(f.treinos[1].al,['peitoral no espaldar, ombro com braço cruzado. 2 × 30 s por lado.']);
 assert.deepEqual(f.treinos[0].cardio,[20,30]);
 assert.match(f.cardioTxt,/^20 a 30 min, todos os dias/);
});

test('ficha revisada: bi-set com prefixo, nome em destaque, avisos e sem sobras de cabeçalho ou rodapé',()=>{
 const f=fichaRevisada();
 const [a,b]=f.treinos[1].ex.slice(-2);
 assert.deepEqual([a.n,a.p,b.n,b.p],['rosca na polia',0,'tríceps corda',60]);
 assert.equal(f.nome,'Maria Exemplo Silva Santos');
 assert.match(f.obs,/^Objetivo: coxas mais fortes · Cuidado com o joelho · Dor no joelho: Dor até 3 de 10 durante o exercício/);
 assert.deepEqual(f.sobras,[]);
});

test('ficha revisada: regra de dor muito longa é cortada na última frase inteira dentro de 400 caracteres',()=>{
 const f=fichaRevisada(true);
 assert.ok(f.obs.length<=400,String(f.obs.length));
 assert.match(f.obs,/\.$/);
});

test('título do dia: separadores, nome a partir do texto e nome do dia quando não há texto',()=>{
 assert.deepEqual(L.cabecalho('SEGUNDA · INFERIOR A'),{dia:'SEG',nome:'Inferior A',foco:''});
 assert.deepEqual(L.cabecalho('Quarta-feira: Costas e bíceps'),{dia:'QUA',nome:'Costas e bíceps',foco:''});
 assert.deepEqual(L.cabecalho('Sexta — Glúteo'),{dia:'SEX',nome:'Glúteo',foco:''});
 assert.equal(L.cabecalho('Segunda-feira').nome,'Segunda');
 assert.deepEqual(L.cabecalho('Treino A · Peito'),{dia:'A',nome:'Treino A',foco:'Peito'});
});

test('descanso em vários formatos',()=>{
 assert.equal(L.segundos('60s'),60);
 assert.equal(L.segundos('Intervalo: 1 min'),60);
 assert.equal(L.segundos("1'30"),90);
 assert.equal(L.segundos('45"'),45);
 assert.equal(L.segundos('Supino'),null);
});
