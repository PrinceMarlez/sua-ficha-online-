import { MAX_EX } from '../model/plano.ts';
import { ui } from '../estado.ts';
import { aviso, btn, btnP, btnPerigo, cartaoCx, corpoD, detalhes, duas, entrada, h1Sec, h2Sec, miniatura, nota, resumoD, resumoInfo, rotuloCampo, rotuloTexto, secao, tres } from './componentes.ts';
import { MARCA_GIRO } from './cabecalho.ts';
import { avisos } from './treino.ts';
import { CORES, esc } from '../model/plano.ts';
import { texto } from './editor.ts';

const ARQ=btnP.replace('block ','relative grid place-items-center cursor-pointer ');
export function vImportar(){const i=ui.importar;
 if(i.estado==='lendo')return `<div class="imp"><section class="${secao} pt-12 text-center"><h1 class="${h1Sec}" tabindex="-1">Lendo a ficha…</h1><div class="size-[72px] mx-auto my-6 animate-giro" aria-hidden="true">${MARCA_GIRO}</div><p role="status">Isso leva alguns segundos.</p><button type="button" class="${btn}" data-imp="cancelar">Cancelar</button></section></div>`;
 if(i.estado==='revisar')return vRevisao(i);
 return `<div class="imp"><section class="${secao}"><h1 class="${h1Sec}" tabindex="-1">Importar ficha</h1><p>Escolha o PDF que o seu professor enviou. Antes de usar, você confere e corrige tudo.</p></section>
 ${i.estado==='erro'?aviso('',esc(i.msg),' role="alert"'):''}
 <label class="${ARQ}">Escolher o PDF<input class="absolute inset-0 size-full opacity-0 cursor-pointer text-[0px]" type="file" id="pdfin" accept=".pdf,application/pdf"></label>
 <p class="${nota} mt-2.5">O arquivo é lido no próprio celular e não é enviado para lugar nenhum.</p>
 <details class="${detalhes}"${i.estado==='erro'?' open':''}><summary class="${resumoD}">Colar o texto da ficha</summary><div class="${corpoD}">
 <label class="${rotuloCampo}"><span class="${rotuloTexto}">Um exercício por linha</span><textarea class="${entrada} resize-y" id="colado" rows="9" placeholder="Treino A&#10;Supino reto 3x12&#10;Remada baixa 4x10&#10;&#10;Treino B&#10;Leg press 3x15">${esc(i.texto)}</textarea></label>
 <button type="button" class="${btn}" data-imp="ler-texto">Ler texto</button><p class="${nota} mt-2.5" id="textomsg" role="status"></p></div></details>
 <button type="button" class="${btn}" data-imp="cancelar">Cancelar</button></div>`}

export const campoR=(titulo,r,v,max,extra='',dica='')=>`<label class="${rotuloCampo}"><span class="${rotuloTexto}">${titulo}</span><input class="${entrada}" data-r="${r}" value="${esc(v)}" maxlength="${max}" placeholder="${esc(dica)}" autocomplete="off" ${extra}></label>`;
export function linhaRevisao(e,t,j){const pos=`data-t="${t}" data-j="${j}"`;
 return `<li class="card ${cartaoCx} my-3"><div class="flex gap-3 items-end [&>label]:flex-1">${miniatura(e,`data-imp="figura" ${pos}`,'Trocar a imagem de '+(e.n.trim()||'exercício '+(j+1)),'size-16')}${campoR('Exercício '+(j+1),'n',e.n,80,pos)}</div>
 <div class="${tres}">${campoR('Séries','s',e.s,2,pos+' inputmode="numeric"')}${campoR('Repetições','reps',e.reps,24,pos,'12 ou 8-12')}${campoR('Descanso (s)','p',e.p,3,pos+' inputmode="numeric"')}</div>
 ${e.a?campoR('Observação','a',e.a,240,pos):''}
 <button type="button" class="block min-h-12 mt-1 -mr-1.5 -mb-2 ml-auto px-2.5 py-1.5 rounded-r1 bg-transparent text-perigo font-semibold" data-imp="del-ex" ${pos}>Remover<span class="sr-only"> ${esc(e.n)}</span></button></li>`}
export function vRevisao(i){const f=i.f,total=f.treinos.reduce((n,t)=>n+t.ex.length,0),nt=f.treinos.length;
 return `<div class="imp"><section class="${secao}"><h1 class="${h1Sec}" tabindex="-1">Confira a ficha</h1><p role="status">Encontrei ${nt} ${nt===1?'treino':'treinos'} e ${total} ${total===1?'exercício':'exercícios'}. Corrija o que estiver errado. Nada muda antes de tocar em “Usar esta ficha”.</p></section>
 ${f.cortes?aviso('',esc(f.cortes)):''}
 <details class="${detalhes}"><summary class="${resumoD}">Dados da ficha<span class="${resumoInfo}">${esc(f.nome.split(/\s+/)[0])}</span></summary><div class="${corpoD}">
 ${campoR('Nome','nome',f.nome,60)}${campoR('Dores, lesões e outros avisos','obs',f.obs,400)}${campoR('Orientação de cardio','cardioTxt',f.cardioTxt,200)}${campoR('Validade','validade',f.validade,10,'type="date"')}</div></details>
 ${f.treinos.map((t,ti)=>`<section class="timp" style="--ac:${CORES[ti%CORES.length][0]}"><h2 class="flex justify-between items-baseline gap-2.5 mt-[26px] pl-2.5 border-l-8 border-ac font-cond text-[28px] leading-[1.1] font-bold">${esc(t.nome||'Treino')}<small class="font-sans text-[14px] font-medium whitespace-nowrap text-mut">${t.ex.length} ${t.ex.length===1?'exercício':'exercícios'}</small></h2>
  <div class="${duas}">${campoR('Rótulo','dia',t.dia,4,`data-t="${ti}"`)}${campoR('Nome do treino','nome',t.nome,40,`data-t="${ti}"`)}</div>
  <ol class="list-none">${t.ex.map((e,j)=>linhaRevisao(e,ti,j)).join('')}</ol>
  <div class="${duas}"><button type="button" class="${btn}" data-imp="add-ex" data-t="${ti}"${t.ex.length>=MAX_EX?' disabled':''}>+ Exercício</button><button type="button" class="${btnPerigo}" data-imp="del-t" data-t="${ti}">Remover treino</button></div></section>`).join('')}
 ${f.sobras.length&&nt?`<section class="${secao}"><h2 class="${h2Sec}">Linhas que não reconheci</h2><p class="${nota}">Se alguma for um exercício, adicione e ajuste as séries.</p>
  <label class="${rotuloCampo}"><span class="${rotuloTexto}">Adicionar em</span><select class="${entrada}" id="destino">${f.treinos.map((t,ti)=>`<option value="${ti}"${ti===i.destino?' selected':''}>${esc(t.nome||'Treino '+(ti+1))}</option>`).join('')}</select></label>
  <ul class="mt-2 list-none">${f.sobras.map((s,k)=>`<li class="flex gap-2.5 items-center justify-between py-1.5 border-b border-line"><span class="[overflow-wrap:anywhere]">${esc(s)}</span><button type="button" class="shrink-0 min-h-12 px-3.5 py-1.5 border border-line bg-card rounded-full font-semibold" data-imp="sobra" data-j="${k}">Adicionar<span class="sr-only"> ${esc(s)}</span></button></li>`).join('')}</ul></section>`:''}
 <div class="sticky bottom-[calc(63px+env(safe-area-inset-bottom))] group-data-[tm]/body:bottom-[calc(128px+env(safe-area-inset-bottom))] z-3 grid grid-cols-[2fr_1fr] gap-x-2 mt-5 pb-2.5 border-t border-line bg-bg"><p id="impmsg" class="col-span-full mt-1.5 mb-0 font-semibold text-perigo empty:hidden" role="alert"></p><button type="button" class="${btnP}" data-imp="usar">Usar esta ficha</button>
 <button type="button" class="${btn}" data-imp="cancelar">Cancelar</button></div></div>`}
