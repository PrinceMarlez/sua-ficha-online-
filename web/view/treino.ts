import { dataBR, fmtT, mins } from '../model/util.ts';
import { S, T, ui } from '../estado.ts';
import { CHECK_EX, CHECK_SET, acoes, aviso, btn, btnFim, caixa, caixaInfo, detalhes, miniatura, nota, pilula, resumoD, resumoInfo } from './componentes.ts';
import { esc, faixa, nomeEx, nomeTreino, porTempo, repsTxt } from '../model/plano.ts';
import { Historico } from '../model/historico.ts';

/* Séries diretas por músculo, somando todos os treinos da ficha. Fica recolhido na tela de Treino. */
function volumeSemanal(){const vol={};T().forEach(d=>d.ex.forEach(e=>vol[e.m]=(vol[e.m]||0)+e.s));
 const lista=Object.entries(vol);if(!lista.length)return '';const maior=Math.max(20,...Object.values(vol));
 const linhas=lista.sort((a,b)=>b[1]-a[1]).map(([m,v])=>`<div class="grid grid-cols-[8.6em_minmax(0,1fr)_5.8em] gap-2.5 items-center py-[7px] border-b border-line text-[15px]"><span>${esc(m)}</span><span class="relative h-2.5 bg-field rounded-full"><i class="absolute inset-y-0 left-0 bg-ink rounded-full" style="width:${v/maior*100}%"></i></span><b class="text-right whitespace-nowrap tabular-nums">${v} <small class="font-normal text-mut">séries</small></b></div>`).join('');
 return `<details class="${detalhes}"><summary class="${resumoD}">Volume semanal<span class="${resumoInfo}">da ficha toda</span></summary><div class="px-3.5 pb-2.5"><p class="${nota} mt-0">Séries diretas por músculo na sua ficha.</p>${linhas}</div></details>`}

/* Restrições anotadas na ficha e prazo de validade. */
export function avisos(){const p=S.plano;let h='';
 if(p.validade){const dias=Math.round((Date.parse(p.validade)-Date.parse(ui.hoje))/864e5);
  if(dias<0)h+=aviso('Ficha vencida',`Valia até ${dataBR(p.validade)}. Peça a nova ao seu professor.`);
  else if(dias<=14)h+=aviso('Ficha perto do fim',`Vale até ${dataBR(p.validade)} (${dias===0?'termina hoje':dias===1?'falta 1 dia':'faltam '+dias+' dias'}).`)}
 if(Historico.precisaBackup(S.logs,S.ultimoBackup,ui.hoje))h+=aviso('Faça um backup',`${S.ultimoBackup?'Último backup em '+dataBR(S.ultimoBackup)+'.':'Você ainda não fez backup.'} Se desinstalar o app ou trocar de celular, as cargas se perdem. Em Medidas → Salvar backup (arquivo).`);
 if(p.obs.trim())h+=aviso('Atenção ao treinar',esc(p.obs));
 return h}

/* Bolinhas de série: cheia = feita; com anel = a atual. O "group-active/rcb" inverte as cores enquanto o botão é pressionado. */
const PONTO='<i class="size-3 rounded-full border-2 border-ac data-[on]:bg-ac data-[atual]:bg-ac data-[atual]:shadow-[0_0_0_2px_var(--field),0_0_0_4px_var(--ac)] group-active/rcb:border-current group-active/rcb:data-[on]:bg-current group-active/rcb:data-[atual]:bg-current group-active/rcb:data-[atual]:shadow-[0_0_0_2px_var(--ac),0_0_0_4px_currentColor]"></i>';
/* Exercício feito encolhe (data-fechado): só ficam o título, o resumo e o botão Reabrir. */
const SOME='group-data-[fechado]/ex:hidden';
const CAMPO_KG='w-full h-12 pl-2 pr-[34px] border border-line bg-field text-ink rounded-r1 font-semibold text-[18px] text-right tabular-nums group-data-[atual]/set:border-ac group-data-[atual]/set:shadow-[inset_0_0_0_1px_var(--ac)]';
export function vTreino(){const d=T()[ui.d],sets=d.ex.reduce((t,e)=>t+e.s,0),nome=S.plano.nome.trim().split(/\s+/)[0];
 const ex=d.ex.map(e=>{const key=d.id+'-'+e.id,rotuloEx=esc(nomeEx(e));let rows='';
  for(let j=0;j<e.s;j++)rows+=`<div class="set group/set grid grid-cols-[1.1em_minmax(0,1fr)_20px] gap-1.5 items-center"><span class="font-cond text-[17px] font-bold text-center text-mut" aria-hidden="true">${j+1}</span><label class="relative block"><input class="${CAMPO_KG}" data-k="s|${ui.hoje}|${key}|${j}|kg" inputmode="decimal" maxlength="6" autocomplete="off" aria-label="${rotuloEx}, série ${j+1}, carga em kg"><em class="absolute right-2.5 top-1/2 -translate-y-1/2 not-italic text-[14px] text-mut pointer-events-none">kg</em></label>${CHECK_SET}</div>`;
  return `<article class="group/ex ${caixa} p-3.5 my-3 shadow-sombra transition-colors duration-200 data-[done]:border-ac data-[fechado]:grid data-[fechado]:grid-cols-[minmax(0,1fr)_auto] data-[fechado]:gap-x-3 data-[fechado]:items-center" id="e-${key}">
  <div class="flex items-center gap-3 group-data-[fechado]/ex:col-span-full">${miniatura(e,`data-fig="${key}"`,'Ver imagem de '+nomeEx(e),'size-20 max-[359px]:size-16 group-data-[fechado]/ex:size-[52px]')}<div class="flex-1"><h2 class="font-semibold text-[18px] leading-[1.25] [overflow-wrap:anywhere]">${rotuloEx}${e.nv?'<span class="ml-1.5 px-1.5 border border-line rounded-md text-[13px] font-semibold whitespace-nowrap align-[2px]">novo</span>':''}</h2><p class="${SOME} mt-1.5 mb-0 text-[15px] text-mut"><b class="font-cond text-[28px] leading-none font-bold text-ink tabular-nums">${e.s} × ${esc(repsTxt(e))}</b>${porTempo(e)||/falha/i.test(e.rt)?'':' reps'}</p></div>${CHECK_EX}<span class="hidden group-data-[done]/ex:block sr-only">Feito</span></div><p class="resumo m-0 hidden group-data-[fechado]/ex:block group-data-[fechado]/ex:mt-1.5 font-semibold text-[15px]"></p>
  ${e.eq.trim()?`<p class="${SOME} mt-2 mb-0 text-[14px] text-mut">Equipamento: <b class="font-semibold text-ink">${esc(e.eq)}</b></p>`:''}${e.a.trim()?`<p class="${SOME} mt-2 mb-0 text-[14px] text-mut">${esc(e.a)}</p>`:''}
  <div class="${SOME} mt-3 mb-1"><button type="button" class="rcb group/rcb grid place-items-center w-full min-h-[100px] border-2 border-ac rounded-r2 bg-field select-none active:bg-ac active:text-on disabled:opacity-55" data-serie="${key}"><b class="rcs font-cond text-[40px] leading-none font-bold tabular-nums" aria-live="polite"></b><span class="dots flex flex-wrap justify-center gap-2 mt-2.5 mb-1.5" aria-hidden="true">${PONTO.repeat(e.s)}</span><small class="text-[14px] text-mut group-active/rcb:text-inherit">toque ao terminar a série</small></button>
  <div class="grid grid-cols-2 gap-2 mt-2">${e.p?`<button type="button" class="${pilula}" data-rest="${e.p}">Descanso ${fmtT(e.p)}</button>`:'<span class="grid place-items-center min-h-12 border border-dashed border-line rounded-full px-3 py-1.5 font-semibold leading-[1.2] text-mut">Sem pausa</span>'}<button type="button" class="${pilula}" data-desfaz="${key}">Desfazer série</button></div></div>
  <div class="${SOME} grid grid-cols-2 max-[359px]:grid-cols-1 gap-x-3 gap-y-2 mt-2.5">${rows}</div><p class="${SOME} mt-2.5 mb-0 text-[14px] text-mut"><span class="hp"></span><strong class="hs font-semibold text-ink"></strong></p><button type="button" class="abre ${pilula} hidden group-data-[done]/ex:block mt-3 ml-auto px-4 group-data-[fechado]/ex:mt-1.5 group-data-[fechado]/ex:ml-0" data-abre="${key}" aria-expanded="true">Fechar</button></article>`}).join('');
 const itens=l=>l.map(x=>`<li class="my-[3px]">${esc(x)}</li>`).join(''),temCardio=d.cardio[1]>0||!!S.plano.cardioTxt;
 const LISTA='pr-3.5 pb-3.5 pl-[34px]',P_DET='m-0 px-3.5 pb-2.5';
 return `<section class="pt-5 pb-1">${nome?`<p class="mt-0 mb-0.5 text-[14px] font-semibold text-mut">Ficha de ${esc(nome)}</p>`:''}<h1 class="font-cond text-[clamp(40px,12vw,52px)] leading-none font-bold text-balance">${esc(nomeTreino(d))}</h1>${d.foco?`<p class="mt-1 mb-0 text-mut">${esc(d.foco)}</p>`:''}<p class="mt-1 mb-0 text-mut">${d.ex.length} ${d.ex.length===1?'exercício':'exercícios'}, ${sets} séries, cerca de ${mins(d)} min</p><div class="h-2 mt-3.5 bg-field rounded-full overflow-hidden shadow-[inset_0_0_0_1px_var(--line)]"><i id="prog" class="block h-full w-0 bg-ac transition-[width] duration-300"></i></div><div id="progt" class="mt-1 text-[14px] text-mut tabular-nums"></div><p id="fimmsg" class="mt-1 mb-0 font-semibold text-ink empty:hidden" role="status"></p>
 <div class="${acoes}"><button type="button" class="${btn}" data-act="editar">Editar treino</button><button type="button" class="${btn}" data-act="importar">Importar PDF</button></div></section>
 ${avisos()}
 ${caixaInfo('Como treinar','Deixe 1 a 2 repetições sobrando. Completou todas as repetições em todas as séries? Suba a carga no próximo treino.')}
 ${d.aq.length?`<details class="${detalhes}"><summary class="${resumoD}">Aquecimento<span class="${resumoInfo}">8 min</span></summary><ol class="list-decimal ${LISTA}">${itens(d.aq)}</ol></details>`:''}
 ${ex||`<p class="${nota}">Este treino ainda não tem exercícios. Toque em “Editar treino” para adicionar.</p>`}
 ${volumeSemanal()}
 ${temCardio||d.al.length?`<details class="${detalhes}"><summary class="${resumoD}">Cardio e alongamento<span class="${resumoInfo}">${d.cardio[1]>0?faixa(d.cardio[0],d.cardio[1])+' min':''}</span></summary>${temCardio?`<p class="${P_DET}"><b>Cardio:</b> ${esc(S.plano.cardioTxt||'esteira, bicicleta ou elíptico, num ritmo em que dá para conversar, mas não cantar.')}</p>`:''}${d.al.length?`<p class="${P_DET}"><b>Alongamento:</b></p><ul class="list-disc ${LISTA}">${itens(d.al)}</ul>`:''}</details>`:''}
 ${ex?`<button type="button" class="${btnFim}" id="fim">Concluir treino</button>`:''}
 <button type="button" class="${btn}" data-act="pdf">Gerar PDF para imprimir</button>
 <button type="button" class="${btn}" id="copy">Copiar resumo dos últimos 7 dias</button><div id="copyout"></div>`}
