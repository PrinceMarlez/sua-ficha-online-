const test=require('node:test');
const assert=require('node:assert/strict');
const H=require('../web/model/historico.ts').Historico;

const s=(kg,r,f=1)=>({kg,r,f});
const ex=(id,n)=>({id,s:n});
const plano=(rotulos=['SEG','QUA'])=>({treinos:[
 {id:'seg',dia:rotulos[0],ex:[ex('a',2),ex('b',1)]},   // 3 séries previstas
 {id:'qua',dia:rotulos[1],ex:[ex('a',1)]}              // 1 série prevista
]});
const logs={
 '2026-12-01':{'seg-a':[s('40','10'),s('40','10')],'seg-b':[s('20','12')]},  // seg completo (3/3)
 '2026-12-02':{'qua-a':[s('30','10')]},                                       // qua completo (1/1)
 '2026-12-03':{'seg-a':[{kg:'40',r:'',f:undefined}]},                          // nada feito
 '2026-12-05':{'seg-a':[s('42,5','8')],'ter-x':[s('','',1)]},                  // seg parcial (1/3) + treino removido
 '2026-11-30':{'seg-a':[s('50','5')]},
 '0000-00-01':{'seg-a':[s('10','1')]}                                          // backup antigo, sem data real
};
const P=plano();

test('diasDoMes ignora séries não feitas e separa completo de parcial',()=>{
 const d=H.diasDoMes(logs,'2026-12',P);
 assert.deepEqual(Object.keys(d),['2026-12-01','2026-12-02','2026-12-05']);
 assert.deepEqual(d['2026-12-01'],[{id:'seg',completo:true}]);
 assert.deepEqual(d['2026-12-05'],[{id:'seg',completo:false},{id:'ter',completo:true}]); // treino removido da ficha conta como completo
 assert.deepEqual(H.diasDoMes(logs,'2027-01',P),{});
});

test('resumoMes conta dias, completos, séries, volume, sequência e treinos',()=>{
 const r=H.resumoMes(logs,'2026-12',P);
 assert.equal(r.dias,3);assert.equal(r.completos,2);assert.equal(r.parciais,1);
 assert.equal(r.series,6);
 assert.equal(r.volume,Math.round(40*10*2+20*12+30*10+42.5*8));
 assert.equal(r.sequencia,2);
 assert.deepEqual(r.porTreino,{seg:2,qua:1,ter:1});
});

test('mês sem registro devolve zeros',()=>{
 assert.deepEqual(H.resumoMes(logs,'2026-10',P),{dias:0,completos:0,parciais:0,series:0,volume:0,sequencia:0,porTreino:{}});
});

test('comparaMes calcula a diferença e some quando o mês anterior está vazio',()=>{
 const c=H.comparaMes(logs,'2026-12',P);
 assert.equal(c.dias,3-1);assert.equal(c.series,6-1);
 assert.equal(H.comparaMes(logs,'2026-11',P),null);
});

test('agendaMes com rótulos de dia da semana lista as faltas e não conta hoje antes da hora',()=>{
 // dez/2026: seg 7,14… qua 2,9… ; hoje = sex 2026-12-04 → previstos até o dia 3: qua 2 (treinou) e... seg 7 ainda não chegou
 const a=H.agendaMes(logs,P,'2026-12','2026-12-04');
 assert.deepEqual(a.datas,['2026-12-02']);assert.deepEqual(a.faltando,[]);assert.equal(a.porData,true);
 // hoje = qua 09/12, sem treino hoje: seg 7 é falta, qua 9 ainda não
 const b=H.agendaMes(logs,P,'2026-12','2026-12-09');
 assert.deepEqual(b.faltando,['2026-12-07']);assert.equal(b.previsto,2); // qua 2 (treinou) e seg 7 (falta)
 // treino extra num dia não previsto não altera o previsto
 assert.equal(H.agendaMes(logs,P,'2026-12','2026-12-31').previsto,9); // 4 quartas (2,9,16,23,30 = 5) + segundas (7,14,21,28 = 4)
});

test('agendaMes com rótulos A/B usa treinos por semana e não aponta faltas; mês futuro e vazio dão zero',()=>{
 const a=H.agendaMes(logs,plano(['A','B']),'2026-12','2026-12-14');
 assert.equal(a.previsto,Math.round(2*14/7));assert.deepEqual(a.faltando,[]);assert.equal(a.porData,false);
 assert.equal(H.agendaMes(logs,P,'2027-02','2026-12-14').previsto,0);
 assert.equal(H.agendaMes(logs,{treinos:[]},'2026-12','2026-12-14').previsto,0);
});

test('carga estimada: Epley com vírgula e faixa "8-10"; sem repetições vale a carga',()=>{
 assert.equal(H.e1rm(60,10),80);
 const r=H.melhores({'2026-12-01':{'seg-a':[s('42,5','8-10'),s('40','')]}},{'seg-a':'Supino'});
 assert.equal(r.length,1);assert.equal(r[0].kg,42.5);assert.equal(r[0].reps,8);
 assert.ok(Math.abs(r[0].e1rm-42.5*(1+8/30))<1e-9);
});

test('melhores ordena pela carga estimada e ignora exercício sem nome',()=>{
 const r=H.melhores(logs,{'seg-a':'Supino','seg-b':'Crucifixo','qua-a':'Remada'});
 assert.deepEqual(r.map(x=>x.nome),['Supino','Remada','Crucifixo']);
});

test('recordesDoMes separa batidos de estreias',()=>{
 const L={
  '2026-11-10':{'seg-a':[s('40','10')]},                         // antes: 40×10 → ~53,3
  '2026-12-02':{'seg-a':[s('45','10')],'qua-a':[s('30','10')]},  // supino bateu; remada é estreia
  '2026-12-09':{'seg-b':[s('10','10')]},                         // fora dos nomes: ignorado
 };
 const n={'seg-a':'Supino','qua-a':'Remada'};
 const r=H.recordesDoMes(L,n,'2026-12');
 assert.deepEqual(r.batidos.map(x=>[x.nome,x.kg,x.anterior.kg]),[['Supino',45,40]]);
 assert.deepEqual(r.estreias.map(x=>x.nome),['Remada']);
 assert.deepEqual(H.recordesDoMes(L,n,'2026-10'),{batidos:[],estreias:[]});
 // não bateu: mesma carga
 assert.deepEqual(H.recordesDoMes({'2026-11-10':{'seg-a':[s('40','10')]},'2026-12-02':{'seg-a':[s('40','10')]}},n,'2026-12').batidos,[]);
});

test('statsMedida: faixa, média e variações pelo último registro',()=>{
 const m={'2026-11-01':{peso:'82'},'2026-11-20':{peso:'80,5'},'2026-12-05':{peso:'79'}};
 const st=H.statsMedida(m,'peso','2026-12-08');
 assert.equal(st.min,79);assert.equal(st.max,82);assert.equal(st.ultimo,79);
 assert.equal(st.var7,79-80.5);assert.equal(st.var30,79-82);
 assert.equal(st.diasDesdeUltima,3);
 assert.equal(H.statsMedida(m,'cint'),null);
});

test('statsMedida: média da semana e da semana anterior',()=>{
 const m={'2026-11-25':{peso:'81'},'2026-11-27':{peso:'80'},'2026-12-02':{peso:'79'},'2026-12-04':{peso:'78'}};
 const st=H.statsMedida(m,'peso');
 assert.equal(st.mediaSemana,(79+78)/2);             // 02 e 04/12 (até 6 dias antes do último)
 assert.equal(st.mediaSemanaAnterior,(81+80)/2);     // 25 e 27/11 (7 a 13 dias antes)
 assert.equal(st.diasDesdeUltima,null);              // sem "hoje" não calcula
});

test('statsMedida com um registro real não tem variação; registro antigo fica fora do gráfico',()=>{
 const st=H.statsMedida({'0000-00-01':{peso:'70'},'2026-12-05':{peso:'69'}},'peso');
 assert.equal(st.var7,null);assert.equal(st.pontos.length,1);assert.equal(st.min,69);
});

test('somaMes e primeiroMes',()=>{
 assert.equal(H.somaMes('2026-12',1),'2027-01');
 assert.equal(H.somaMes('2026-01',-1),'2025-12');
 assert.equal(H.primeiroMes(logs),'2026-11');
 assert.equal(H.primeiroMes({}),null);
});

test('precisaBackup: só avisa com registros e backup ausente ou com mais de 14 dias', () => {
  const l = { '2026-12-01': { 'seg-a': [s('40', '10')] } };
  assert.equal(H.precisaBackup({}, '', '2026-12-06'), false);        // nada a perder
  assert.equal(H.precisaBackup(l, '', '2026-12-06'), true);          // nunca fez backup
  assert.equal(H.precisaBackup(l, '2026-12-01', '2026-12-06'), false);
  assert.equal(H.precisaBackup(l, '2026-11-22', '2026-12-06'), false); // 14 dias ainda vale
  assert.equal(H.precisaBackup(l, '2026-11-21', '2026-12-06'), true);
});
