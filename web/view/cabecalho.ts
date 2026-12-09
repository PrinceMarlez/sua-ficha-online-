import { NOME_APP } from '../model/util.ts';
import { S, T, ui } from '../estado.ts';
import { marca } from './medidas.ts';
import { corTexto, esc, rotulo, semExercicios } from '../model/plano.ts';
import { Fichas } from '../model/fichas.ts';
import { temaAtual } from '../model/tema.ts';
import { WRAP, marcaSvg } from './componentes.ts';

export const MARCA=marcaSvg('size-6 shrink-0 fill-ac [&_circle:nth-child(2)]:fill-bg [&_circle:nth-child(3)]:fill-ink');
/* Mesma marca, girando na tela de leitura do PDF: o ponto do meio sai do centro. */
export const MARCA_GIRO=marcaSvg('size-full fill-ac [&_circle:nth-child(2)]:fill-bg [&_circle:nth-child(3)]:fill-ink [&_circle:nth-child(3)]:-translate-y-[5px]');
export const telaInicial=()=>ui.tab==='treino'&&!ui.edit&&!ui.importar&&(ui.home||semExercicios(S.plano));
export function head(){
 /* Sol no modo escuro (leva ao claro), lua no claro (leva ao escuro). */
 const escuro=temaAtual()==='dark',ICONE=escuro
  ?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
  :'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  tema=`<button type="button" class="grid place-items-center size-11 ml-1 border border-line rounded-r1 bg-card text-ink transition-[background-color,transform] duration-150 active:bg-press active:scale-[.97]" data-tema aria-label="${escuro?'Mudar para o modo claro':'Mudar para o modo escuro'}"><svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONE}</svg></button>`;
 let h=`<div class="${WRAP}"><div class="flex items-center gap-2 pt-2.5 pb-2">${MARCA}<b class="mr-auto font-cond text-[21px] leading-[1.1] font-bold">${NOME_APP}</b><span id="st" class="text-[12px] leading-[1.2] text-right text-mut data-[erro]:text-perigo data-[erro]:font-semibold"></span>${tema}</div>`;
 if(ui.tab==='treino'&&!ui.importar&&!telaInicial())h+=`<div class="grid gap-1.5 pb-2.5" role="group" aria-label="Treino" style="grid-template-columns:repeat(${T().length},minmax(0,1fr))">`+T().map((d,i)=>`<button type="button" class="group grid content-center min-h-[54px] px-0.5 py-1 rounded-r1 border-b-5 border-b-(--c) bg-card font-cond text-[18px] leading-[1.05] font-bold aria-pressed:bg-(--c) aria-pressed:text-(--o)" data-d="${i}" aria-pressed="${i===ui.d}" style="--c:${d.c};--o:${corTexto(d.c)}">${esc(rotulo(d,i))}<small class="font-sans text-[12px] font-medium truncate text-mut group-aria-pressed:text-inherit">${esc(d.nome)}</small></button>`).join('')+'</div>';
 return h+'</div>'}
