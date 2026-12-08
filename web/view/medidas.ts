import { dataBR, fm, fmtD, pad } from '../model/util.ts';
import { S, T, ui } from '../estado.ts';
import { corTexto, esc, linhas, nomeTreino, rotulo, txt } from '../model/plano.ts';
import { Fichas } from '../model/fichas.ts';
import { Historico } from '../model/historico.ts';
import { Fotos } from '../model/fotos.ts';
import { btn, cartao, cartaoCx, detalhes, grade, h1Sec, h2Sec, marcadorDe, nota, resumoD, secao, sub } from './componentes.ts';
import { vComoMedir, vRegistro } from './avaliacao.ts';

/* Marcador do treino: cor e rótulo da ficha; treino que saiu da ficha aparece cinza com "?". */
export const nomeMes=mes=>{const[a,m]=mes.split('-').map(Number);return new Date(a,m-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'})};
/* Cheio = treino completo; vazado (parcial) = faltaram séries da ficha. */
/* O treino de um id, em qualquer ficha (a em uso primeiro), e a posição dele na ficha. */
export function achaTreino(id){for(const p of Fichas.todas(S)){const i=p.treinos.findIndex(t=>t.id===id);if(i>=0)return[p.treinos[i],i]}return[null,0]}
export const planoDeTodas=()=>({treinos:Fichas.treinosDeTodas(S)});
export function marca(id,completo=true,solto=false){const [d,i]=achaTreino(id),cls=marcadorDe(completo,solto),est=completo?'':', parcial';
 return d?`<i class="${cls}" style="--c:${d.c};--o:${corTexto(d.c)}">${esc(rotulo(d,i))}<span class="sr-only"> treino ${esc(nomeTreino(d))}${est}</span></i>`:`<i class="${cls}">?<span class="sr-only"> treino removido da ficha</span></i>`}
/* Calendário do mês: um marcador por treino feito no dia, adesão à ficha e totais do mês. */
export function vMes(mes){const todas=planoDeTodas(),R=Historico.resumoMes(S.logs,mes,todas),dias=Historico.diasDoMes(S.logs,mes,todas),ag=Historico.agendaMes(S.logs,S.plano,mes,ui.hoje),cmp=Historico.comparaMes(S.logs,mes,todas),[a,m]=mes.split('-').map(Number);
 const ini=new Date(a,m-1,1).getDay(),n=new Date(a,m,0).getDate(),atual=ui.hoje.slice(0,7),primeiro=Historico.primeiroMes(S.logs)||atual;
 const titulo=nomeMes(mes);
 let cel='<tr>'+'<td class="h-14 rounded-r1 border border-transparent"></td>'.repeat(ini);
 for(let d=1;d<=n;d++){const k=mes+'-'+pad(d);if((ini+d-1)%7===0&&d>1)cel+='</tr><tr>';
  const falta=ag.faltando.includes(k),hj=k===ui.hoje;
  cel+=`<td class="h-14 align-top px-0.5 pt-1 pb-[3px] rounded-r1 bg-card text-center overflow-hidden empty:bg-transparent empty:border-transparent ${hj?'border-2 border-ink':falta?'border border-dashed border-mut':'border border-line'}"${hj?' aria-current="date"':''}><span class="block mb-[3px] text-[13px] leading-none tabular-nums ${hj?'font-bold text-ink':'font-semibold text-mut'}">${d}</span>${(dias[k]||[]).map(x=>marca(x.id,x.completo)).join('')}${falta?'<span class="sr-only">treino previsto, sem registro</span>':''}</td>`}
 cel+='</tr>';
 const ids=T().map(d=>d.id),extra=Object.keys(R.porTreino).filter(id=>!ids.includes(id));
 const leg=ids.concat(extra).map(id=>{const c=R.porTreino[id]||0,d=achaTreino(id)[0];return `<li class="grid grid-cols-[auto_1fr_auto] gap-2.5 items-center py-[7px] border-b border-line text-[15px] ${c?'':'text-mut'}"><span class="${c?'':'opacity-50'}">${marca(id,true,true)}</span><span>${d?esc(nomeTreino(d)):'Treino removido'}</span><b class="font-cond text-[20px] font-bold tabular-nums">${c}×</b></li>`}).join('');
 const card=cartao;
 const pct=ag.previsto?Math.min(100,Math.round(R.dias/ag.previsto*100)):0;
 const meta=ag.previsto?`<div class="${cartaoCx} col-span-full"><b class="block font-cond text-[30px] leading-[1.05] font-bold tabular-nums">${Math.min(R.dias,ag.previsto)} de ${ag.previsto} <small class="ml-1 font-sans text-[15px] font-medium text-mut">treinos previstos${ag.porData?'':' (estimado)'}</small></b><span class="block relative h-2.5 mt-2.5 mb-2 bg-field rounded-full" role="img" aria-label="${pct}% dos treinos previstos"><i class="absolute inset-y-0 left-0 bg-ink rounded-full" style="width:${pct}%"></i></span><span class="text-[14px] text-mut">${pct}% de adesão até hoje${R.dias>ag.previsto?` · ${R.dias-ag.previsto} a mais que o previsto`:''}</span></div>`:card(R.dias,R.dias===1?'dia treinado':'dias treinados');
 const qualidade=R.dias?`${R.completos} ${R.completos===1?'completo':'completos'}${R.parciais?` · ${R.parciais} ${R.parciais===1?'parcial':'parciais'}`:''}`:'';
 const ref=cmp?`Em relação a ${nomeMes(Historico.somaMes(mes,-1))}: ${sinal(cmp.dias,Math.abs(cmp.dias)===1?'dia':'dias')} · ${sinal(cmp.series,Math.abs(cmp.series)===1?'série':'séries')} · ${sinal(cmp.volume,'kg')}`:'';
 return `<div class="grid grid-cols-[48px_1fr_48px] items-center gap-2 mb-2.5"><button type="button" class="min-h-12 border border-line rounded-r1 bg-card text-ink font-semibold text-[26px] leading-none transition-[background-color,transform] duration-100 enabled:active:bg-press enabled:active:scale-[.96] disabled:opacity-35" data-mes="-1" aria-label="Mês anterior"${mes<=primeiro?' disabled':''}>‹</button><h3 class="text-center font-cond text-[22px] leading-[1.1] font-bold first-letter:uppercase" aria-live="polite">${titulo}</h3><button type="button" class="min-h-12 border border-line rounded-r1 bg-card text-ink font-semibold text-[26px] leading-none transition-[background-color,transform] duration-100 enabled:active:bg-press enabled:active:scale-[.96] disabled:opacity-35" data-mes="1" aria-label="Próximo mês"${mes>=atual?' disabled':''}>›</button></div>
 <div class="${grade}">${meta}${card(R.series,'séries feitas')}${card(R.volume.toLocaleString('pt-BR')+' kg','carga somada (kg × reps)')}</div>
 ${qualidade||ref?`<p class="mt-2.5 mb-0 ${nota}">${[ag.previsto?R.dias+' '+(R.dias===1?'dia treinado':'dias treinados'):'',qualidade,R.sequencia>1?'maior sequência: '+R.sequencia+' dias seguidos':'',ref].filter(Boolean).join(' · ')}</p>`:''}
 <table class="w-full border-separate border-spacing-[3px] table-fixed mt-3 mb-1"><caption class="sr-only">Treinos feitos em ${titulo}</caption><thead><tr>${['dom','seg','ter','qua','qui','sex','sáb'].map(x=>`<th class="py-0.5 text-[12px] font-semibold text-center uppercase text-mut" scope="col" abbr="${x}">${x.slice(0,3)}</th>`).join('')}</tr></thead><tbody>${cel}</tbody></table>
 ${R.dias?'':`<p class="${nota}">Nenhum treino marcado neste mês.</p>`}<ul class="mt-2.5">${leg}</ul>
 <p class="${nota}">Marcador cheio: treino completo. Vazado: faltaram séries da ficha.${ag.porData?' Tracejado: treino previsto sem registro.':''}</p>`}
/* Recordes do mês (batidos e estreias) e a melhor série de cada exercício, pela carga estimada para 1 repetição. */
export function vRecordes(mes){const nomes=Fichas.nomesDeTodas(S);Object.keys(S.arquivo).forEach(k=>{if(!nomes[k])nomes[k]=S.arquivo[k]});
 const r=Historico.melhores(S.logs,nomes);if(!r.length)return `<p class="${nota}">Aparecem depois do primeiro treino com carga anotada.</p>`;
 const kr=x=>fm(x.kg)+' kg'+(x.reps?' × '+fm(x.reps):''),rm=Historico.recordesDoMes(S.logs,nomes,mes);
 const LI='grid items-baseline gap-2 py-2 border-b border-line text-[15px]',B='font-cond text-[20px] font-bold tabular-nums',NUM=`${LI} grid-cols-[1.6em_minmax(0,1fr)_auto_auto] [counter-increment:r] before:content-[counter(r)] before:font-cond before:text-[18px] before:font-bold before:text-mut`;
 const li=x=>`<li class="${NUM}"><span>${esc(x.nome)}</span><b class="${B}">${kr(x)}</b><small class="min-w-[3.2em] text-right text-mut">${fmtD(x.data)}</small></li>`;
 const novo=(x,txt)=>`<li class="${LI} grid-cols-[minmax(0,1fr)_auto] pl-2.5 border-l-4 border-l-ac"><span>${esc(x.nome)}</span><b class="${B}">${kr(x)}</b><small class="col-span-full -mt-1 text-mut">${txt}</small></li>`;
 const itens=rm.batidos.map(x=>novo(x,'antes '+kr(x.anterior))).concat(rm.estreias.map(x=>novo(x,'estreia')));
 const lista=itens.slice(0,5).join(''),resto=itens.slice(5).join('');
 const UL='m-0 p-0 list-none';
 return `<h3 class="${sub}">Em ${nomeMes(mes)}${itens.length?` · ${itens.length} ${itens.length===1?'marca nova':'marcas novas'}`:''}</h3>${lista?`<ul class="${UL}">${lista}</ul>${resto?`<details class="${detalhes}"><summary class="${resumoD}">Ver todas (${itens.length})</summary><ul class="${UL} px-3">${resto}</ul></details>`:''}`:`<p class="${nota}">Nenhuma carga nova neste mês. Quando uma série passar da melhor marca anterior do exercício, ela aparece aqui.</p>`}
 <h3 class="${sub}">Melhores cargas</h3><p class="${nota}">Ordenadas pela carga estimada para 1 repetição, que leva em conta as repetições.</p>
 <ol class="${UL} [counter-reset:r]">${r.slice(0,5).map(li).join('')}</ol>${r.length>5?`<details class="${detalhes}"><summary class="${resumoD}">Ver todos (${r.length})</summary><ol class="${UL} px-3" style="counter-reset:r 5">${r.slice(5).map(li).join('')}</ol></details>`:''}`}
export function vMedidas(){const mes=ui.mes||ui.hoje.slice(0,7);
 const h2=`<h2 class="${h2Sec}">`;
 return `<section class="${secao}"><h1 class="${h1Sec}">Medidas</h1>
 ${h2}Treinos do mês</h2>${vMes(mes)}
 ${h2}Seus resultados</h2><div id="medres"></div>
 ${h2}Registrar avaliação</h2>${vRegistro()}
 ${h2}Evolução</h2><div id="medevo"></div>
 <details class="${detalhes}"><summary class="${resumoD}">Média da semana (peso e cintura)</summary><div class="px-3.5 pb-3.5" id="medest"></div></details>
 ${h2}Composição corporal e indicadores</h2><div id="medind"></div>
 ${h2}Recordes de carga</h2>${vRecordes(mes)}
 ${vComoMedir()}
 ${h2}Backup</h2><p class="${nota}">Os dados ficam só neste celular. Uma vez por semana, salve um backup: se desinstalar o app, limpar os dados ou trocar de celular, é só restaurar. O arquivo inclui as suas imagens. Restaurar substitui os dados atuais.</p>
 <p class="${nota}" id="bkultimo">${S.ultimoBackup?'Último backup: '+dataBR(S.ultimoBackup)+'.':'Você ainda não fez backup.'}</p>
 <button type="button" class="${btn}" id="bkp">Salvar backup (arquivo)</button><button type="button" class="${btn}" id="rstbtn">Restaurar backup</button><input type="file" id="rst" accept=".json,application/json" hidden><p class="${nota}" id="bkmsg" role="status"></p></section>`}

/* Variação com sinal: "−1,5 kg". */
export const sinal=(x,u)=>x==null?'—':(x>0?'+':x<0?'−':'')+fm(Math.abs(x))+' '+u;
/* Quadro de peso e cintura. Linha sem valor para nenhuma das duas medidas não aparece, e mínimo/máximo só quando diferem do atual. */
const TD='px-1.5 py-[7px] border-t border-line text-[17px] font-semibold tabular-nums',TH2='px-1.5 py-1 text-[14px] font-medium text-left text-mut';
export function detalheMed(){const ps=Historico.statsMedida(S.medidas,'peso',ui.hoje),cs=Historico.statsMedida(S.medidas,'cint',ui.hoje);
 if(!ps&&!cs)return `<p class="${nota}">Aparece depois do primeiro registro de peso ou cintura.</p>`;
 const lin=[['Atual',(s,u)=>fm(s.ultimo)+' '+u],
  ['Média da semana',(s,u)=>s.mediaSemana==null?null:fm(s.mediaSemana)+' '+u+(s.mediaSemanaAnterior==null?'':' ('+sinal(s.mediaSemana-s.mediaSemanaAnterior,u)+')')],
  ['Mínimo',(s,u)=>s.min===s.ultimo?null:fm(s.min)+' '+u],['Máximo',(s,u)=>s.max===s.ultimo?null:fm(s.max)+' '+u],
  ['Desde o início',(s,u)=>s.n>1?sinal(s.ultimo-s.primeiro,u):null],['Últimos 7 dias',(s,u)=>s.var7==null?null:sinal(s.var7,u)],['Últimos 30 dias',(s,u)=>s.var30==null?null:sinal(s.var30,u)]];
 const linhas=lin.map(([r,fn])=>{const a=ps?fn(ps,'kg'):null,b=cs?fn(cs,'cm'):null;return a==null&&b==null?'':`<tr><th class="w-[42%] px-1.5 py-[7px] border-t border-line font-sans text-[15px] font-medium text-left text-mut" scope="row">${r}</th><td class="${TD}">${a==null?'—':a}</td><td class="${TD}">${b==null?'—':b}</td></tr>`}).join('');
 return `<table class="w-full border-collapse"><thead><tr><th></th><th class="${TH2}">Peso</th><th class="${TH2}">Cintura</th></tr></thead><tbody>${linhas}</tbody></table>`}
