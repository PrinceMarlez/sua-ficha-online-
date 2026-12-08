import { esc } from '../model/plano.ts';
import { Desenhos } from '../model/desenhos.ts';
import { Fotos } from '../model/fotos.ts';

/* Classes do Tailwind repetidas nas telas ficam aqui, num lugar só. O Tailwind lê estas strings no build. */
const TOQUE='active:bg-[linear-gradient(var(--press),var(--press))] transition-[background-color,box-shadow] duration-100';
const CAIXA='bg-card border rounded-r2';
export const WRAP='mx-auto w-full max-w-[640px] px-4';
export const caixa=`${CAIXA} border-line`;

/* Botões de largura total. A cor (primário, perigo) muda; o tamanho do toque (52 px) não. */
const BOTAO='block w-full min-h-[52px] rounded-xl border px-3 py-2 mt-2.5 text-center font-semibold leading-[1.25] disabled:opacity-40 '+TOQUE;
export const btn=`${BOTAO} border-line bg-card text-ink`;
export const btnP=`${BOTAO} border-transparent bg-ac text-on text-[18px]`;
export const btnFim=btnP.replace('mt-2.5','mt-4');
export const btnPerigo=`${BOTAO} border-line bg-card text-perigo`;
/* Botão de "pílula" (descanso, desfazer, reabrir). */
export const pilula=`min-h-12 border border-line bg-field rounded-full px-3 py-1.5 font-semibold leading-[1.2] tabular-nums disabled:opacity-40 ${TOQUE}`;

export const nota='text-[14px] text-mut';
export const acoes='grid grid-cols-2 gap-2 mt-3 [&>*]:m-0';
export const duas='grid grid-cols-2 gap-2 items-end';
export const tres='grid grid-cols-3 max-[359px]:grid-cols-2 gap-2 items-end';
export const grade='grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-2.5';
export const lista='list-disc pl-5 my-1.5 [&>li]:my-1.5';

/* Títulos de tela (Medidas, Guia, Editor...). */
export const secao='pt-5 pb-1';
export const h1Sec='font-cond font-bold text-[clamp(36px,10vw,48px)] leading-[1.05] mb-1.5';
export const h2Sec='font-cond font-bold text-[26px] leading-[1.1] mt-[22px] mb-2';
export const sub='font-cond font-bold text-[20px] leading-[1.1] mt-4 mb-1.5';

/* Campos de formulário. */
export const entrada='w-full min-h-12 border border-line bg-field text-ink rounded-r1 font-medium text-base px-3 py-2 placeholder:text-mut placeholder:opacity-100';
export const rotuloCampo='block mt-2.5';
export const rotuloTexto='block text-[14px] leading-[1.3] text-mut mb-[3px]';
export const marcaCheck='flex gap-3 items-center min-h-12 mt-2.5 [&>input]:size-[22px] [&>input]:accent-ac [&>input]:shrink-0';

/* Cartões e blocos de informação. */
export const cartaoCx=`${caixa} px-3.5 py-3`;
export const cartao=(valor,legenda,extra='')=>`<div class="${cartaoCx} ${extra}"><b class="block font-cond text-[30px] leading-[1.05] font-bold tabular-nums">${valor}</b><span class="text-[14px] text-mut">${legenda}</span></div>`;
export const tituloBox='font-cond text-[19px] font-bold';
export const caixaInfo=(titulo,corpo)=>`<div class="${cartaoCx} my-3"><b class="${tituloBox}">${titulo}</b><p class="mt-1 mb-0">${corpo}</p></div>`;
/* Aviso: borda lateral na cor de atenção. */
export const aviso=(titulo,corpo,atributos='')=>`<div class="${CAIXA} border-aviso border-l-5 px-3.5 py-3 my-3"${atributos}>${titulo?`<b class="${tituloBox} text-aviso">${titulo}</b>`:''}<p class="mb-0 ${titulo?'mt-1':'mt-0'}">${corpo}</p></div>`;

/* Sanfona (details/summary) com "+" e "−" no canto. */
export const detalhes=`group ${caixa} my-2.5`;
export const resumoD=`flex items-center gap-2.5 min-h-[52px] px-3.5 py-3 font-cond text-[19px] font-bold cursor-pointer list-none [&::-webkit-details-marker]:hidden after:content-['+'] after:w-[1em] after:shrink-0 after:text-center after:ml-auto after:text-mut group-open:after:content-['−']`;
export const resumoInfo='font-sans text-[15px] font-normal text-mut';
export const corpoD='px-3.5 pb-3.5';

/* Marcador de treino (cor do dia). Cheio = completo; vazado = parcial. */
const MK='block w-fit max-w-full px-[5px] py-0.5 rounded-md border-2 border-(--c,var(--fig-ferro)) font-cond text-[12px] leading-[1.15] font-bold not-italic tracking-[.02em] uppercase';
/* No calendário o marcador fica centrado na célula; em listas e legendas fica solto, com largura mínima. */
export const marcadorDe=(completo=true,solto=false)=>`${MK} ${solto?'min-w-11 text-center':'mx-auto mt-0.5'} ${completo?'bg-(--c,var(--fig-ferro)) text-(--o,#fff)':'bg-transparent text-ink'}`;

/* Marca da barra do app: três círculos. */
export const marcaSvg=(cls)=>`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.6"/></svg>`;

const TRACO='fill-none stroke-ac stroke-3 [stroke-linecap:round] [stroke-linejoin:round]';
const svgCheck=(cls)=>`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
/* Visto do exercício (aparece quando todas as séries estão feitas) e da série. */
export const CHECK_EX=svgCheck(`hidden group-data-[done]/ex:block size-7 shrink-0 ${TRACO}`);
export const CHECK_SET=svgCheck(`invisible group-data-[feita]/set:visible size-5 shrink-0 ${TRACO}`);

/* A imagem da própria pessoa vale mais que o desenho. */
export const figura=e=>{const url=e.foto&&Fotos.url(e.foto);return url?`<img class="block size-full object-cover rounded-lg outline outline-1 -outline-offset-1 outline-[light-dark(rgb(0_0_0/.1),rgb(255_255_255/.12))]" src="${url}" alt="">`:Desenhos.svg(Desenhos.idDe(e))};
export const miniatura=(e,atributos,rotuloBotao,tam='size-20 max-[359px]:size-16')=>`<button type="button" class="thumb grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] shrink-0 p-[3px] border border-line rounded-xl bg-palco overflow-hidden ${tam}" ${atributos} aria-label="${esc(rotuloBotao)}">${figura(e)}</button>`;
