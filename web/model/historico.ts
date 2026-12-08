/* Resumos do histórico (mês, adesão, medidas, recordes). Só cálculo, sem tela: roda no navegador e no Node. */
import type { CampoMedida, Cru, Medidas, Plano, Registros } from './tipos.ts';

type Melhor={key:string,nome:string,kg:number,reps:number|null,e1rm:number,data:string};

export const Historico=(()=>{
 const num=(v:Cru):number|null=>{const x=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(x)?x:null};
 const feita=(o:Cru):boolean=>!!(o&&typeof o==='object'&&(o.f||String(o.r||'').trim()));
 const isOld=(k:string):boolean=>k.startsWith('0000-00-0');
 const ehData=(k:string):boolean=>/^\d{4}-\d{2}-\d{2}$/.test(k);
 const pad=(n:number):string=>String(n).padStart(2,'0');
 const ms=(k:string):number=>Date.UTC(+k.slice(0,4),+k.slice(5,7)-1,+k.slice(8,10));
 const treinoDe=(key:string):string=>key.split('-')[0] as string;
 const lista=(v:Cru):Cru[]=>Array.isArray(v)?v:[];
 const doMes=(k:string,mes:string):boolean=>k.slice(0,7)===mes&&ehData(k);
 const SEMANA:Record<string,number>={DOM:0,SEG:1,TER:2,QUA:3,QUI:4,SEX:5,SAB:6,'SÁB':6};
 const diaDaSemana=(t:Cru):number|null=>{const k=String(t&&t.dia||'').trim().toUpperCase();return k in SEMANA?SEMANA[k] as number:null};

 /* Séries feitas de um dia, com o treino a que pertencem (a chave é treinoId-exercicioId). */
 function seriesDoDia(logs:Registros,date:string){const dia:Cru=logs[date]&&typeof logs[date]==='object'?logs[date]:{},out:{key:string,treino:string,o:Cru}[]=[];
  Object.keys(dia).forEach(key=>lista(dia[key]).forEach((o:Cru)=>{if(feita(o))out.push({key,treino:treinoDe(key),o})}));return out}

 /* Séries previstas na ficha para um treino. 0 = treino que não está mais na ficha. */
 const seriesPrevistas=(plano:Cru,id:string):number=>{const t=lista(plano&&plano.treinos).find((x:Cru)=>x.id===id);return t?lista(t.ex).reduce((a:number,e:Cru)=>a+(+e.s||0),0):0};

 /* {'2026-12-05':[{id:'seg',completo:true}]}: só dias com pelo menos uma série feita.
    Completo = todas as séries previstas na ficha; treino que saiu da ficha conta como completo. */
 function diasDoMes(logs:Registros,mes:string,plano:Cru){const out:Record<string,{id:string,completo:boolean}[]>={};
  Object.keys(logs).filter(k=>doMes(k,mes)).sort().forEach(date=>{const s=seriesDoDia(logs,date);if(!s.length)return;
   const cont:Record<string,number>={};s.forEach(x=>{cont[x.treino]=(cont[x.treino]||0)+1});
   out[date]=Object.keys(cont).map(id=>{const p=seriesPrevistas(plano,id);return{id,completo:p===0||(cont[id] as number)>=p}})});return out}

 function resumoMes(logs:Registros,mes:string,plano:Cru){const dias=diasDoMes(logs,mes,plano),datas=Object.keys(dias).sort(),porTreino:Record<string,number>={};
  let series=0,volume=0,sequencia=0,atual=0,ant:string|null=null,completos=0;
  datas.forEach(date=>{
   (dias[date] as {id:string,completo:boolean}[]).forEach(({id})=>{porTreino[id]=(porTreino[id]||0)+1});
   if((dias[date] as {id:string,completo:boolean}[]).every(x=>x.completo))completos++;
   seriesDoDia(logs,date).forEach(({o})=>{series++;const kg=num(o.kg),r=num(o.r);if(kg!=null&&r!=null)volume+=kg*r});
   atual=ant!=null&&ms(date)-ms(ant)===864e5?atual+1:1;ant=date;sequencia=Math.max(sequencia,atual)});
  return{dias:datas.length,completos,parciais:datas.length-completos,series,volume:Math.round(volume),sequencia,porTreino}}

 const somaMes=(mes:string,d:number):string=>{const x=new Date(+mes.slice(0,4),+mes.slice(5,7)-1+d,1);return x.getFullYear()+'-'+pad(x.getMonth()+1)};

 /* Diferença para o mês anterior; null se o mês anterior não teve treino (nada para comparar). */
 function comparaMes(logs:Registros,mes:string,plano:Cru){const a=resumoMes(logs,mes,plano),b=resumoMes(logs,somaMes(mes,-1),plano);
  return b.dias?{dias:a.dias-b.dias,series:a.series-b.series,volume:a.volume-b.volume}:null}

 /* Treinos previstos no mês, até hoje. Rótulos de dia da semana (SEG, QUA…) dão as datas; com outros rótulos (A, B…) o previsto é
    treinos × semanas decorridas e não há dias em falta. O dia de hoje só entra se já houve treino, para não contar falta antes da hora. */
 function agendaMes(logs:Registros,plano:Cru,mes:string,hoje:string){
  const ts=lista(plano&&plano.treinos),a=+mes.slice(0,4),m=+mes.slice(5,7),n=new Date(a,m,0).getDate(),vazio={previsto:0,datas:[] as string[],faltando:[] as string[],porData:false};
  if(!ts.length||!ehData(hoje))return vazio;
  const mh=hoje.slice(0,7),ate=mh===mes?+hoje.slice(8,10):mh>mes?n:0;if(!ate)return vazio;
  const dias=ts.map(diaDaSemana);
  if(dias.some(d=>d==null))return{previsto:Math.round(ts.length*ate/7),datas:[],faltando:[],porData:false};
  const treinou=(k:string)=>seriesDoDia(logs,k).length>0,datas:string[]=[];
  for(let d=1;d<=ate;d++){const k=mes+'-'+pad(d);if(dias.includes(new Date(a,m-1,d).getDay())&&(k<hoje||treinou(k)))datas.push(k)}
  return{previsto:datas.length,datas,faltando:datas.filter(k=>!treinou(k)),porData:true}}

 /* Carga estimada para 1 repetição (Epley). Sem repetições anotadas, vale a própria carga. */
 const e1rm=(kg:number,r:number|null):number=>r!=null&&r>0?kg*(1+r/30):kg;
 function melhorPorExercicio(logs:Registros,nomes:Record<string,string>,antesDe?:string,ate?:string){const best:Record<string,Melhor>={};
  Object.keys(logs).filter(k=>ehData(k)&&(!antesDe||k<antesDe)&&(!ate||k<=ate)).sort().forEach(date=>seriesDoDia(logs,date).forEach(({key,o})=>{
   const kg=num(o.kg);if(kg==null||kg<=0||!nomes[key])return;const r=num(o.r),e=e1rm(kg,r);
   if(!best[key]||e>(best[key] as Melhor).e1rm)best[key]={key,nome:nomes[key] as string,kg,reps:r,e1rm:e,data:date}}));return best}

 /* Melhor série de cada exercício com nome conhecido, pela carga estimada. nomes: {chave: nome}. */
 const melhores=(logs:Registros,nomes:Record<string,string>)=>Object.values(melhorPorExercicio(logs,nomes)).sort((a,b)=>b.e1rm-a.e1rm||a.nome.localeCompare(b.nome,'pt-BR'));

 /* Recordes do mês: batidos (já havia marca antes) e estreias (primeira marca do exercício). */
 function recordesDoMes(logs:Registros,nomes:Record<string,string>,mes:string){
  const antes=melhorPorExercicio(logs,nomes,mes+'-01'),noMes=melhorPorExercicio(Object.fromEntries(Object.entries(logs).filter(([k])=>doMes(k,mes))),nomes),batidos:(Melhor&{anterior:{kg:number,reps:number|null,e1rm:number}})[]=[],estreias:Melhor[]=[];
  Object.keys(noMes).forEach(key=>{const m=noMes[key] as Melhor,a=antes[key];
   if(!a)estreias.push(m);else if(m.e1rm>a.e1rm)batidos.push(Object.assign({},m,{anterior:{kg:a.kg,reps:a.reps,e1rm:a.e1rm}}))});
  return{batidos:batidos.sort((x,y)=>y.e1rm/y.anterior.e1rm-x.e1rm/x.anterior.e1rm),estreias:estreias.sort((x,y)=>x.nome.localeCompare(y.nome,'pt-BR'))}}

 /* Peso ou cintura: faixa, média e variação em relação ao último registro. Datas antigas (sem dia real) só entram em mín, máx e média. */
 function statsMedida(medidas:Medidas,campo:CampoMedida,hoje?:string){
  const p=Object.keys(medidas).sort().map(d=>[d,num(medidas[d]&&(medidas[d] as Cru)[campo])] as [string,number]).filter(x=>x[1]!=null);
  if(!p.length)return null;
  const vs=p.map(x=>x[1]),ult=p[p.length-1] as [string,number],reais=p.filter(x=>!isOld(x[0]));
  const varDe=(dias:number)=>{if(isOld(ult[0]))return null;const lim=ms(ult[0])-dias*864e5;let ref:[string,number]|null=null;reais.forEach(x=>{if(ms(x[0])<=lim)ref=x});return ref?ult[1]-ref[1]:null};
  const media=(a:[string,number][])=>a.length?a.reduce((s,x)=>s+x[1],0)/a.length:null;
  const faixa=(de:number,ate:number)=>isOld(ult[0])?null:media(reais.filter(x=>{const t=ms(ult[0])-ms(x[0]);return t>=de*864e5&&t<ate*864e5}));
  return{n:p.length,min:Math.min(...vs),max:Math.max(...vs),media:media(p),primeiro:(p[0] as [string,number])[1],ultimo:ult[1],dataUltimo:ult[0],
   var7:varDe(7),var30:varDe(30),mediaSemana:faixa(0,7),mediaSemanaAnterior:faixa(7,14),
   diasDesdeUltima:hoje&&ehData(hoje)&&!isOld(ult[0])?Math.max(0,Math.round((ms(hoje)-ms(ult[0]))/864e5)):null,pontos:reais}}

 /* Primeiro mês com algum treino registrado, ou null. */
 const primeiroMes=(logs:Registros):string|null=>{const m=Object.keys(logs).filter(k=>ehData(k)&&!isOld(k)&&seriesDoDia(logs,k).length).sort()[0];return m?m.slice(0,7):null};

 /* Hora de lembrar do backup: há registros de carga e o último backup (AAAA-MM-DD) não existe ou tem mais de 'dias' dias. */
 const precisaBackup=(logs:Registros,ultimo:string|undefined,hoje:string,dias=14):boolean=>{
  if(!Object.keys(logs).some(k=>ehData(k)&&!isOld(k)&&seriesDoDia(logs,k).length))return false;
  if(!ultimo||!ehData(ultimo))return true;
  return Math.round((Date.parse(hoje)-Date.parse(ultimo))/864e5)>dias};

 return{precisaBackup,diasDoMes,resumoMes,comparaMes,agendaMes,melhores,recordesDoMes,statsMedida,somaMes,primeiroMes,ms,e1rm};
})();
