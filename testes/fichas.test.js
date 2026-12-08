const test=require('node:test');
const assert=require('node:assert/strict');
const F=require('../web/model/fichas.ts').Fichas;

const ex=(id,n,s=3)=>({id,n,s});
const plano=(titulo,treinos)=>({titulo,nome:'',validade:'',treinos});
const A=()=>plano('Ficha A',[{id:'seg',dia:'SEG',nome:'Empurrar',c:'#e6261f',ex:[ex('a','Supino'),ex('b','Tríceps')]},{id:'qua',dia:'QUA',nome:'Puxar',c:'#0a5cff',ex:[ex('a','Remada')]}]);
const B=()=>plano('Ficha B',[{id:'x1',dia:'A',nome:'Full body',c:'#00a05a',ex:[ex('p','Agachamento')]}]);
const C=()=>plano('Ficha C',[{id:'c',dia:'C',nome:'C',c:'#000',ex:[ex('z','Remo')]}]);
const vazia=()=>plano('',[{id:'v',dia:'A',nome:'Meu treino',c:'#e6261f',ex:[]}]);
let n=0;const novoId=()=>'n'+(++n);
const estado=(extra={})=>Object.assign({plano:A(),fichaId:'f1',fichas:[],escolheu:true,abrirNaFicha:true,logs:{}},extra);
const s=(kg='40',r='10')=>({kg,r,f:1});

test('migra: planoAnterior vira ficha da lista e quem já tinha ficha abre direto nela',()=>{
 const c=F.migra({plano:A(),planoAnterior:B()},novoId);
 assert.equal(c.planoAnterior,undefined);
 assert.equal(c.fichas.length,1);assert.equal(c.fichas[0].plano.titulo,'Ficha B');
 assert.match(c.fichaId,/^[a-z0-9]+$/);
 assert.equal(c.abrirNaFicha,true);assert.equal(c.escolheu,true);
});

test('migra: instalação nova não escolheu ficha ainda; planoAnterior ganha título se não tinha',()=>{
 const c=F.migra({plano:vazia()},novoId);
 assert.equal(c.escolheu,false);assert.deepEqual(c.fichas,[]);
 const d=F.migra({plano:vazia(),planoAnterior:Object.assign(B(),{titulo:''})},novoId);
 assert.equal(d.fichas[0].plano.titulo,'Ficha anterior');assert.equal(d.escolheu,true);
});

test('migra: respeita o que já estava salvo e troca id repetido da ficha em uso',()=>{
 const c=F.migra({plano:A(),fichaId:'f1',fichas:[{id:'f1',plano:B()}],escolheu:false,abrirNaFicha:false},novoId);
 assert.notEqual(c.fichaId,'f1');assert.equal(c.escolheu,false);assert.equal(c.abrirNaFicha,false);
});

test('tituloDe usa título, depois o primeiro nome, depois um padrão',()=>{
 assert.equal(F.tituloDe({titulo:' Hipertrofia ',nome:'Ana'}),'Hipertrofia');
 assert.equal(F.tituloDe({titulo:'',nome:'Ana Maria'}),'Ficha de Ana');
 assert.equal(F.tituloDe({}),'Minha ficha');
});

test('resumo conta treinos e exercícios e acha o último dia com série feita',()=>{
 const logs={'2026-12-01':{'seg-a':[s()]},'2026-12-03':{'seg-b':[{kg:'20',r:'',f:undefined}]},'2026-12-02':{'qua-a':[s()],'zzz-q':[s()]},'0000-00-01':{'seg-a':[s()]}};
 const r=F.resumo(A(),logs);
 assert.equal(r.nTreinos,2);assert.equal(r.nEx,3);assert.equal(r.ultimo,'2026-12-02');
 assert.equal(F.resumo(B(),logs).ultimo,null);
 assert.deepEqual(r.treinos.map(t=>t.dia),['SEG','QUA']);
});

test('ordena: em uso primeiro, depois o treino mais recente',()=>{
 const S=estado({fichas:[{id:'f2',plano:B()},{id:'f3',plano:C()}],logs:{'2026-12-04':{'c-z':[s()]},'2026-11-01':{'x1-p':[s()]}}});
 assert.deepEqual(F.ordena(S).map(x=>x.id),['f1','f3','f2']);
 assert.equal(F.ordena(S)[0].ativa,true);
});

test('ativa troca de lugar sem perder nenhuma ficha',()=>{
 const S=estado({fichas:[{id:'f2',plano:B()}]});
 assert.equal(F.ativa(S,'f2'),true);
 assert.equal(S.fichaId,'f2');assert.equal(S.plano.titulo,'Ficha B');
 assert.deepEqual(S.fichas.map(f=>[f.id,f.plano.titulo]),[['f1','Ficha A']]);
 assert.equal(F.ativa(S,'nao-existe'),false);assert.equal(F.ativa(S,'f2'),true);
});

test('adiciona guarda a ficha em uso e passa a usar a nova',()=>{
 const S=estado();
 const id=F.adiciona(S,B(),novoId);
 assert.equal(S.plano.titulo,'Ficha B');assert.equal(S.fichaId,id);assert.notEqual(id,'f1');
 assert.deepEqual(S.fichas.map(f=>f.id),['f1']);
});

test('adiciona reaproveita a ficha em uso quando ela está vazia',()=>{
 const S=estado({plano:vazia()});
 const id=F.adiciona(S,B(),novoId);
 assert.equal(id,'f1');assert.equal(S.plano.titulo,'Ficha B');assert.deepEqual(S.fichas,[]);
});

test('adiciona e duplica respeitam o limite de fichas',()=>{
 const S=estado({fichas:Array.from({length:F.MAX-1},(_,i)=>({id:'o'+i,plano:B()}))});
 assert.equal(F.total(S),F.MAX);
 assert.equal(F.adiciona(S,B(),novoId),null);assert.equal(S.plano.titulo,'Ficha A');
 assert.equal(F.duplica(S,'f1',novoId),null);
});

test('duplica copia com título novo, mantém os ids e não muda a ficha em uso',()=>{
 const S=estado();
 const id=F.duplica(S,'f1',novoId);
 assert.equal(S.fichas.length,1);assert.equal(S.fichas[0].id,id);
 assert.equal(S.fichas[0].plano.titulo,'Ficha A (cópia)');
 assert.equal(S.fichas[0].plano.treinos[0].ex[0].id,'a');
 S.fichas[0].plano.treinos[0].ex[0].n='Mudou';assert.equal(S.plano.treinos[0].ex[0].n,'Supino');
 assert.equal(F.duplica(S,'nada',novoId),null);
});

test('exclui uma ficha da lista',()=>{
 const S=estado({fichas:[{id:'f2',plano:B()}]});
 const r=F.exclui(S,'f2',vazia,novoId);
 assert.equal(r.eraAtiva,false);assert.equal(r.removida.titulo,'Ficha B');assert.deepEqual(S.fichas,[]);
 assert.equal(F.exclui(S,'f2',vazia,novoId),null);
});

test('exclui a ficha em uso: a mais recente da lista assume',()=>{
 const S=estado({fichas:[{id:'f2',plano:B()},{id:'f3',plano:C()}],logs:{'2026-12-04':{'c-z':[s()]}}});
 const r=F.exclui(S,'f1',vazia,novoId);
 assert.equal(r.eraAtiva,true);assert.equal(S.fichaId,'f3');assert.deepEqual(S.fichas.map(f=>f.id),['f2']);
});

test('exclui a última ficha: volta ao estado vazio de quem acabou de instalar',()=>{
 const S=estado();
 const r=F.exclui(S,'f1',vazia,novoId);
 assert.equal(r.eraAtiva,true);assert.equal(F.comExercicios(S.plano),false);
 assert.equal(S.escolheu,false);assert.notEqual(S.fichaId,'f1');assert.deepEqual(S.fichas,[]);
});

test('nomesDeTodas e treinosDeTodas juntam as fichas; a em uso vale em caso de id repetido',()=>{
 const dup=plano('Dup',[{id:'seg',dia:'SEG',nome:'Outro',c:'#000',ex:[ex('a','Supino inclinado')]}]);
 const S=estado({fichas:[{id:'f2',plano:B()},{id:'f3',plano:dup}]});
 const nomes=F.nomesDeTodas(S);
 assert.equal(nomes['seg-a'],'Supino');assert.equal(nomes['x1-p'],'Agachamento');
 assert.equal(F.treinosDeTodas(S).find(t=>t.id==='seg').nome,'Empurrar');
 assert.equal(F.treinosDeTodas(S).length,4);
});
