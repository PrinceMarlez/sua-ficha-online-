import { dayKey, feita, fmtD, has, marcada, meia, temKg } from './util.ts';
import { S, T, save, ui } from '../estado.ts';
import { TIPOS, arr, isObj, nomeEx, nomeTreino, porTempo, repsTxt } from './plano.ts';
import { Fichas } from './fichas.ts';
import { campo } from '../view/editor.ts';
import { CAMPOS, CAMPO_POR_CHAVE, gordura, limpaPerfil, temValor, valor } from './avaliacao.ts';

/* Estado, telas e eventos. */


export const setsOf=(date,key)=>arr((S.logs[date]||{})[key]);
export const exDe=key=>{const d=T()[ui.d];return d.ex.find(x=>d.id+'-'+x.id===key)};
export const serieAtual=(e,key)=>{const cur=setsOf(ui.hoje,key);for(let j=0;j<e.s;j++)if(!marcada(cur[j]))return j;return -1};
/* Lado da série atual de um exercício unilateral: 'D' (direito, vem primeiro) ou 'E' (esquerdo). null se não for unilateral ou não houver série por fazer. */
export const ladoAtual=(e,key)=>{const j=serieAtual(e,key);return !e.uni||j<0?null:meia(setsOf(ui.hoje,key)[j])?'E':'D'};
export const serieTxt=(e,o,un)=>{const kg=String(o.kg||'').trim(),r=String(o.r||'').trim();return (kg?kg+un:e.tipo==='corpo'?'PC':'—')+(r?' × '+r:'')};
/* "4 séries: 40, 40, 42,5, 42,5 kg" (só "4 séries" se nenhuma carga foi anotada). */
export const listaSeries=(e,a)=>{const s=a.some(feita)?a.filter(feita):a.filter(has),tem=s.some(o=>String(o.kg||'').trim()||String(o.r||'').trim());
 const comReps=s.some(o=>String(o.r||'').trim()),kg=s.some(o=>String(o.kg||'').trim());
 return s.length+(s.length===1?' série':' séries')+(tem?': '+s.map(o=>serieTxt(e,o,comReps?' kg':'')).join(', ')+(kg&&!comReps?' kg':''):'')};
export function getK(k){const p=k.split('|');
 if(p[0]==='s'){const o=setsOf(p[1],p[2])[+p[3]];return o&&o[p[4]]!=null?String(o[p[4]]):''}
 if(p[0]==='m'){const o=S.medidas[p[1]];return isObj(o)&&o[p[2]]!=null?String(o[p[2]]):''}
 if(p[0]==='p')return S.perfil[p[1]]||''
 return !!S.config.check[p[1]]}
export function setK(k,v){const p=k.split('|');
 if(p[0]==='s'){const date=p[1],key=p[2],i=+p[3],day=Object.assign({},S.logs[date]),a=setsOf(date,key).slice();
  for(let j=0;j<=i;j++)if(!isObj(a[j]))a[j]={};a[i]=Object.assign({},a[i],{[p[4]]:v});
  if(a.some(has))day[key]=a;else delete day[key];
  if(Object.keys(day).length)S.logs[date]=day;else delete S.logs[date]}
 else if(p[0]==='m'){if(!CAMPO_POR_CHAVE.has(p[2]))return;const o=Object.assign({},S.medidas[p[1]],{[p[2]]:v});if(temValor(o))S.medidas[p[1]]=o;else delete S.medidas[p[1]]}
 else if(p[0]==='p')S.perfil=limpaPerfil(Object.assign({},S.perfil,{[p[1]]:v}))
 else S.config.check=Object.assign({},S.config.check,{[p[1]]:v});
 save()}

export function prevData(key,date){const ds=Object.keys(S.logs).filter(k=>k<date).sort().reverse();
 for(const d of ds){const a=setsOf(d,key);if(a.some(has))return{d,a}}return null}
/* Carga da série j no último treino que anotou carga (se ele não teve a série j, a última daquele dia). */
export function anterior(key,j){const ds=Object.keys(S.logs).filter(k=>k<ui.hoje).sort().reverse();
 for(const d of ds){const a=setsOf(d,key),c=a.filter(temKg);if(c.length)return String((temKg(a[j])?a[j]:c[c.length-1]).kg)}
 return ''}
/* Carga que preenche um campo vazio: a do último treino, a não ser que a carga tenha mudado numa série anterior de hoje. */
export function sugestao(key,j){const cur=setsOf(ui.hoje,key);
 for(let i=j-1;i>=0;i--)if(temKg(cur[i])){const kg=String(cur[i].kg);if(kg!==anterior(key,i))return kg;break}
 return anterior(key,j)}
/* Textos de ajuda de um exercício, conforme o jeito de contar as repetições. */
export function dicaPrimeira(e){if(porTempo(e))return 'Primeira vez: mantenha a postura durante o tempo indicado. ';
 return e.tipo==='corpo'?'Primeira vez: faça '+repsTxt(e)+' repetições por série. ':'Primeira vez: use a carga que deixar 2 a 3 repetições sobrando. '}
export function dicaProgresso(e){if(porTempo(e))return 'Segurou o tempo em todas as séries com boa postura? Aumente alguns segundos.';
 const sobe=e.tipo==='corpo'?'Segure 1 s no alto ou segure um peso.':'Suba '+TIPOS[e.tipo][1]+'.';
 return (e.rt?'Completou '+e.rt+' em todas as séries? ':'Fez '+e.r[1]+' repetições em todas as séries? ')+sobe}

export function resumo(){const hj=dayKey(),ini=dayKey(Date.now()-6*864e5),inRange=k=>k>=ini&&k<=hj;
 const linha=(nome,a,e)=>'- '+nome+': '+listaSeries(e||{},a);
 let t='';
 Object.keys(S.logs).filter(inRange).sort().forEach(date=>{const vistos=new Set();
  const bloco=(titulo,l)=>{if(l.length)t+='\n'+fmtD(date)+' · '+titulo+'\n'+l.join('\n')+'\n'};
  /* Treinos de todas as fichas (a em uso primeiro), um por id, para o resumo incluir o que foi feito em outra ficha. */
  const ids=new Set();Fichas.treinosDeTodas(S).filter(d=>!ids.has(d.id)&&ids.add(d.id)).forEach(d=>{const l=[];d.ex.forEach(e=>{const key=d.id+'-'+e.id,a=setsOf(date,key).filter(has);vistos.add(key);if(a.length)l.push(linha(nomeEx(e),a,e))});bloco(nomeTreino(d),l)});
  bloco('Exercícios removidos da ficha',Object.keys(S.logs[date]).filter(k=>!vistos.has(k)&&S.arquivo[k]&&setsOf(date,k).some(has)).map(k=>linha(S.arquivo[k],setsOf(date,k).filter(has))))});
 Object.keys(S.medidas).filter(inRange).sort().forEach(date=>{const m=S.medidas[date],l=CAMPOS.filter(c=>valor(m,c.k)!=null).map(c=>c.rotulo.toLowerCase()+' '+m[c.k]+' '+c.un),g=gordura(m,S.perfil,date);
  if(g&&!valor(m,'gord'))l.push('gordura estimada '+g.pct.toFixed(1).replace('.',',')+'% ('+(g.metodo==='jp7'?'7 dobras':g.metodo==='jp3'?'3 dobras':'fita')+')');
  if(l.length)t+='\nMedidas '+fmtD(date)+': '+l.join(' · ')+'\n'});
 return (S.plano.nome.trim()||'Treino')+' · '+fmtD(ini)+' a '+fmtD(hj)+'\n'+(t||'\nSem registros.\n')}
