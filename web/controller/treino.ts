import { dataBR, feita, fm, fmtD, isOld, marcada, meia, num } from '../model/util.ts';
import { S, T, ui } from '../estado.ts';
import { detalheMed } from '../view/medidas.ts';
import { dataMed, vEvolucao, vIndicadores, vResultados } from '../view/avaliacao.ts';
import { CAMPOS, CAMPO_POR_CHAVE, datasAvaliacao, foraDaFaixa, preenchidos } from '../model/avaliacao.ts';
import { Historico } from '../model/historico.ts';
import { dicaPrimeira, dicaProgresso, getK, ladoAtual, listaSeries, prevData, serieAtual, setK, setsOf, sugestao } from '../model/registros.ts';
import { render } from './render.ts';
import { stopT } from './cronometro.ts';
import { confirmado } from './editor.ts';
import { mostra } from './importar.ts';

export let reabertos=new Set(); // exercícios feitos que a pessoa reabriu hoje
export function fill(){document.querySelectorAll('[data-k]').forEach(el=>{if(el===document.activeElement)return;const v=getK(el.dataset.k);if(el.type==='checkbox')el.checked=v;else el.value=v})}
export function derive(){
 if(ui.tab==='medidas')return deriveMed();if(ui.tab!=='treino'||ui.edit||ui.importar)return;
 const d=T()[ui.d];let tot=0,done=0;
 d.ex.forEach(e=>{const key=d.id+'-'+e.id,n=e.s,cur=setsOf(ui.hoje,key);let dn=0;
  for(let j=0;j<n;j++)if(marcada(cur[j]))dn++;
  tot+=n;done+=dn;const card=document.getElementById('e-'+key);if(!card)return;card.toggleAttribute('data-done',dn===n);
  const sa=serieAtual(e,key);card.querySelectorAll('.set').forEach((row,j)=>{row.toggleAttribute('data-atual',j===sa);row.toggleAttribute('data-feita',!!marcada(cur[j]))});
  const lado=ladoAtual(e,key),nomeLado=lado==='D'?'direito':'esquerdo';
  card.querySelector('.rcs').textContent=sa<0?(n===1?'Série feita':'Todas as '+n+' feitas'):'Série '+(sa+1)+' de '+n+(lado?' · '+nomeLado:'');
  card.querySelector('[data-serie]').disabled=sa<0;if(dn<n)reabertos.delete(key);
  card.querySelector('.rcb small').textContent=sa<0?'errou? use Desfazer':lado?'toque ao terminar o lado '+nomeLado:'toque ao terminar a série';
  /* Bolinhas: feita = cheia; atual = cheia com anel (em "Série 4 de 4" as 4 ficam pintadas). */
  card.querySelectorAll('.dots i').forEach((dot,j)=>{dot.toggleAttribute('data-on',!!marcada(cur[j]));dot.toggleAttribute('data-atual',j===sa)});
  card.querySelector('[data-desfaz]').disabled=!cur.some(o=>marcada(o)||meia(o));
  /* Exercício feito encolhe, a não ser que tenha sido reaberto ou que a pessoa ainda esteja digitando nele. */
  const ae=document.activeElement,digitando=ae&&ae.tagName==='INPUT'&&card.contains(ae),fechado=dn===n&&!reabertos.has(key)&&!digitando;
  card.toggleAttribute('data-fechado',fechado);const ab=card.querySelector('.abre');ab.textContent=fechado?'Reabrir':'Fechar';ab.setAttribute('aria-expanded',String(!fechado));
  card.querySelector('.resumo').textContent=dn===n?listaSeries(e,cur.slice(0,n)):'';
  const pv=prevData(key,ui.hoje);
  /* Série por fazer já vem com a carga (gravada só ao marcar); série marcada mostra o que foi gravado. */
  card.querySelectorAll('input[data-k]').forEach(inp=>{const j=+inp.dataset.k.split('|')[3];
   inp.placeholder=e.tipo==='corpo'?'PC':'—';if(inp!==ae)inp.value=getK(inp.dataset.k)||(marcada(cur[j])?'':sugestao(key,j))});
  const hp=card.querySelector('.hp'),hs=card.querySelector('.hs');
  if(!pv){hp.textContent=dicaPrimeira(e);hs.textContent=''}
  else{hp.textContent=(isOld(pv.d)?'Registro antigo':'Último ('+fmtD(pv.d)+')')+': '+listaSeries(e,pv.a)+'. ';hs.textContent=dicaProgresso(e)}});
 const pr=document.getElementById('prog');if(pr)pr.style.width=(tot?done/tot*100:0)+'%';
 const pt=document.getElementById('progt');if(pt)pt.textContent=done+' de '+tot+' séries feitas hoje';
 const fim=document.getElementById('fim');if(fim)fim.disabled=!done;}
/* Reabre os exercícios do treino atual sem apagar nada: as séries marcadas passam a ser histórico. */
export function concluirTreino(b){const d=T()[ui.d],keys=d.ex.map(e=>d.id+'-'+e.id);
 const falta=d.ex.some(e=>serieAtual(e,d.id+'-'+e.id)>=0);if(falta&&!confirmado(b))return;
 /* O lado direito pendente (d) não passa para o próximo treino. */
 keys.forEach(key=>{setsOf(ui.hoje,key).forEach((o,j)=>{const p='s|'+ui.hoje+'|'+key+'|'+j+'|';if(marcada(o))setK(p+'c','1');if(o.d)setK(p+'d','')});reabertos.delete(key)});
 stopT();render();scrollTo(0,0);avisa('Treino concluído e salvo. Exercícios reabertos com os seus pesos.')}
export function avisa(t){const m=document.getElementById('fimmsg');if(m)m.textContent=t}
export function deriveMed(){if(!document.getElementById('medres'))return;
 const set=(id,h)=>{const el=document.getElementById(id);if(el)el.innerHTML=h};
 set('medres',vResultados());set('medevo',vEvolucao());set('medind',vIndicadores());set('medest',detalheMed());
 const data=dataMed(),m=S.medidas[data],ds=datasAvaliacao(S.medidas);
 const c=document.getElementById('medcont');if(c)c.textContent=preenchidos(m)+' de '+CAMPOS.length+' medidas anotadas em '+(data===ui.hoje?'hoje':dataBR(data))+'.';
 /* Valor fora do comum: só avisa, não bloqueia. */
 const fora=[];document.querySelectorAll('input[data-k]').forEach(inp=>{const p=inp.dataset.k.split('|');let ruim=false,nome='';
  if(p[0]==='m'){const def=CAMPO_POR_CHAVE.get(p[2]),v=num(inp.value);ruim=!!def&&v!=null&&foraDaFaixa(p[2],v);nome=def?def.rotulo+' '+inp.value+' '+def.un:''}
  else if(p[0]==='p'&&p[1]==='altura'){const v=num(inp.value);ruim=v!=null&&(v<100||v>230);nome='Altura '+inp.value+' cm'}
  inp.toggleAttribute('data-fora',ruim);if(ruim)fora.push(nome)});
 const al=document.getElementById('medalerta');if(al)al.textContent=fora.length?'Confira: '+fora.join('; ')+' parece fora do comum. Pode ter sido um erro de digitação.':'';
 const av=document.getElementById('medaviso');
 if(av){const u=ds.length?ds[ds.length-1]:null,d=u?Math.max(0,Math.round((Date.parse(ui.hoje)-Date.parse(u))/864e5)):null;
  av.textContent=d==null?'':d===0?'Medida de hoje registrada.':'Última avaliação há '+d+(d===1?' dia.':' dias.')+(d>=7?' Já dá para pesar de novo.':'')}}
