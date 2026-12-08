/* Várias fichas. S.plano é a ficha em uso; S.fichas guarda as outras ({id, plano}). Só estado e cálculo, sem tela. */
import type { Cru, Estado, FichaGuardada, Plano, Registros } from './tipos.ts';

export const Fichas=(()=>{
 const lista=(v:Cru):Cru[]=>Array.isArray(v)?v:[];
 const feita=(o:Cru):boolean=>!!(o&&typeof o==='object'&&(o.f||String(o.r||'').trim()));
 const ehData=(k:string):boolean=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&!k.startsWith('0000-');
 const comExercicios=(p:Cru):boolean=>!!p&&lista(p.treinos).some(t=>lista(t.ex).length>0);
 const chaves=(p:Cru):Set<string>=>new Set(lista(p&&p.treinos).flatMap(t=>lista(t.ex).map(e=>t.id+'-'+e.id)));
 const copia=(p:Plano):Plano=>JSON.parse(JSON.stringify(p));

 /* Nome da ficha: o título; sem ele, "Ficha de Fulano"; sem nada, "Minha ficha". */
 const tituloDe=(p:Cru):string=>{const t=String(p&&p.titulo||'').trim();if(t)return t;const n=String(p&&p.nome||'').trim().split(/\s+/)[0];return n?'Ficha de '+n:'Minha ficha'};

 /* Completa os campos novos de um estado já validado. A "ficha anterior" das versões antigas vira uma ficha da lista.
    Quem já tinha ficha com exercícios continua abrindo direto nela. */
 function migra(c:Cru,novoId:()=>string):Cru{
  c.fichas=lista(c.fichas);
  if(c.planoAnterior){if(!c.fichas.length)c.fichas.push({id:novoId(),plano:Object.assign({},c.planoAnterior,{titulo:c.planoAnterior.titulo||'Ficha anterior'})});delete c.planoAnterior}
  if(typeof c.fichaId!=='string'||!/^[a-z0-9]{1,24}$/.test(c.fichaId)||c.fichas.some((f:FichaGuardada)=>f.id===c.fichaId))c.fichaId=novoId();
  if(typeof c.abrirNaFicha!=='boolean')c.abrirNaFicha=true;
  if(typeof c.escolheu!=='boolean')c.escolheu=comExercicios(c.plano)||c.fichas.length>0;
  return c}

 /* Resumo para o cartão da ficha. ultimo = último dia com série feita em algum exercício dela. */
 function resumo(plano:Plano,logs:Registros|undefined){const ch=chaves(plano);let ultimo:string|null=null;
  Object.keys(logs||{}).filter(ehData).sort().reverse().some(date=>{const dia=(logs as Registros)[date];
   if(dia&&typeof dia==='object'&&Object.keys(dia).some(k=>ch.has(k)&&lista(dia[k]).some(feita))){ultimo=date;return true}return false});
  return{titulo:tituloDe(plano),treinos:lista(plano.treinos).map((t:Cru)=>({id:t.id,dia:t.dia,nome:t.nome,c:t.c})),
   nTreinos:lista(plano.treinos).length,nEx:lista(plano.treinos).reduce((a:number,t:Cru)=>a+lista(t.ex).length,0),validade:plano.validade||'',ultimo}}

 /* A ficha em uso primeiro; as outras pelo último treino (mais recente antes), depois pelo título. */
 function ordena(S:Estado){type Item={id:string,plano:Plano,ativa:boolean,r:ReturnType<typeof resumo>};
  const itens:Item[]=[{id:S.fichaId,plano:S.plano,ativa:true,r:resumo(S.plano,S.logs)}]
   .concat(lista(S.fichas).map((f:FichaGuardada)=>({id:f.id,plano:f.plano,ativa:false,r:resumo(f.plano,S.logs)})));
  const [em,...resto]=itens as [Item,...Item[]];
  resto.sort((a,b)=>(b.r.ultimo||'').localeCompare(a.r.ultimo||'')||a.r.titulo.localeCompare(b.r.titulo,'pt-BR'));
  return [em,...resto]}

 const total=(S:Estado):number=>1+lista(S.fichas).length;

 /* Torna outra ficha a em uso; a que estava em uso vai para a lista. */
 function ativa(S:Estado,id:string):boolean{if(id===S.fichaId)return true;const i=S.fichas.findIndex(f=>f.id===id);if(i<0)return false;
  const [entra]=S.fichas.splice(i,1) as [FichaGuardada];S.fichas.push({id:S.fichaId,plano:S.plano});S.plano=entra.plano;S.fichaId=entra.id;return true}

 /* Nova ficha, que passa a ser a em uso. Se a em uso está sem exercícios, ela é preenchida em vez de sobrar vazia na lista. */
 function adiciona(S:Estado,plano:Plano,novoId:()=>string):string|null{
  if(!comExercicios(S.plano)){S.plano=plano;return S.fichaId}
  if(total(S)>=Fichas.MAX)return null;
  S.fichas.push({id:S.fichaId,plano:S.plano});S.plano=plano;S.fichaId=novoId();return S.fichaId}

 /* Cópia na lista (não vira a em uso). Mantém os ids dos treinos e exercícios, então as cargas continuam compartilhadas. */
 function duplica(S:Estado,id:string,novoId:()=>string):string|null{if(total(S)>=Fichas.MAX)return null;
  const p=id===S.fichaId?S.plano:(S.fichas.find(f=>f.id===id)||{} as Partial<FichaGuardada>).plano;if(!p)return null;
  const c=copia(p);c.titulo=(tituloDe(p)+' (cópia)').slice(0,40);const nova={id:novoId(),plano:c};S.fichas.push(nova);return nova.id}

 /* Remove uma ficha. Se era a em uso, a mais recente da lista assume; sem outra, volta ao estado vazio (fabrica()). */
 function exclui(S:Estado,id:string,fabrica:()=>Plano,novoId:()=>string):{removida:Plano,eraAtiva:boolean}|null{
  if(id!==S.fichaId){const i=S.fichas.findIndex(f=>f.id===id);if(i<0)return null;return{removida:(S.fichas.splice(i,1)[0] as FichaGuardada).plano,eraAtiva:false}}
  const removida=S.plano;
  if(S.fichas.length){const prox=ordena(S).find(x=>!x.ativa) as {id:string};const i=S.fichas.findIndex(f=>f.id===prox.id);const [entra]=S.fichas.splice(i,1) as [FichaGuardada];S.plano=entra.plano;S.fichaId=entra.id}
  else{S.plano=fabrica();S.fichaId=novoId();S.escolheu=false}
  return{removida,eraAtiva:true}}

 const todas=(S:Estado):Plano[]=>[S.plano].concat(lista(S.fichas).map(f=>f.plano));
 /* Treinos de todas as fichas (a em uso primeiro), para achar o treino de uma chave de carga. */
 const treinosDeTodas=(S:Estado)=>todas(S).flatMap(p=>lista(p.treinos));
 /* {chave: nome do exercício} de todas as fichas; a ficha em uso vale se o mesmo id aparece em mais de uma. */
 function nomesDeTodas(S:Estado){const m:Record<string,string>={};
  todas(S).forEach(p=>lista(p.treinos).forEach((t:Cru)=>lista(t.ex).forEach((e:Cru)=>{const k=t.id+'-'+e.id;if(!(k in m))m[k]=String(e.n||'').trim()||'Exercício sem nome'})));return m}

 return{MAX:20,tituloDe,comExercicios,migra,resumo,ordena,ativa,adiciona,duplica,exclui,todas,treinosDeTodas,nomesDeTodas,total};
})();
