import { dataBR, fm, fmtD } from '../model/util.ts';
import { S, ui } from '../estado.ts';
import { marca } from './medidas.ts';
import { corTexto, esc } from '../model/plano.ts';
import { Fichas } from '../model/fichas.ts';
import { Desenhos } from '../model/desenhos.ts';
import { btn, btnP, btnPerigo, corpoD, detalhes, entrada, h1Sec, h2Sec, marcaCheck, marcadorDe, nota, resumoD, rotuloCampo, rotuloTexto, secao } from './componentes.ts';

export function vInicio(){const hero=['supino','agachamento','puxada'].map((id,i)=>`<span class="block aspect-square p-1.5 bg-card border border-line rounded-r3 shadow-sombra ${i===1?'[--ac:#0a5cff]':i===2?'[--ac:#00a05a]':''}">${Desenhos.svg(id)}</span>`).join('');
 return `<section class="py-5"><div class="grid grid-cols-3 gap-2" aria-hidden="true">${hero}</div><h1 class="mt-[18px] mb-2.5 font-cond text-[clamp(40px,12vw,56px)] leading-none font-bold text-balance">Sua ficha de treino no bolso</h1>
 <p class="mt-0 mb-1.5 text-pretty">Importe o PDF que o seu professor enviou, confira os exercícios e registre cargas e séries na academia.</p>
 <button type="button" class="${btnP}" data-act="importar">Importar ficha em PDF</button>
 <button type="button" class="${btn}" data-act="editar">Criar meu treino</button>
 <button type="button" class="${btn}" data-act="exemplo">Usar uma ficha de exemplo</button>
 <p class="mt-3.5 text-center ${nota}">Funciona sem internet. Nada da sua ficha sai do celular.</p></section>`}
/* Minhas fichas: um cartão por ficha. Sem nenhuma ficha com exercícios, mostra a apresentação (vInicio). */
export const fimFicha=v=>{if(!v)return '';const d=Math.round((Date.parse(v)-Date.parse(ui.hoje))/864e5);return d<0?` · venceu em ${dataBR(v)}`:` · vale até ${dataBR(v)}`};
export function cartaoFicha(x){const r=x.r,id=x.id;
 const chips=r.treinos.map((t,i)=>`<span class="inline-flex items-center gap-1.5 text-[14px] text-mut"><i class="${marcadorDe(true,true)}" style="--c:${t.c};--o:${corTexto(t.c)}">${esc(t.dia.trim()||String(i+1))}</i>${esc(t.nome.trim()||'Treino')}</span>`).join('');
 const FM='my-0.5 text-[14px] text-mut';
 return `<article class="bg-card rounded-r2 p-3.5 my-3 ${x.ativa?'border-2 border-ink':'border border-line'}" aria-labelledby="ft-${id}"><div class="flex items-center gap-2.5"><h2 class="font-cond text-[26px] leading-[1.1] font-bold [overflow-wrap:anywhere]" id="ft-${id}">${esc(r.titulo)}</h2>${x.ativa?'<span class="ml-auto shrink-0 rounded-full bg-ink text-bg px-[9px] py-[3px] text-[12px] leading-[1.2] font-bold uppercase tracking-[.04em]">Em uso</span>':''}</div>
 <div class="flex flex-wrap gap-x-3 gap-y-1.5 mt-2.5 mb-1">${chips}</div>
 <p class="${FM}">${r.nTreinos} ${r.nTreinos===1?'treino':'treinos'} · ${r.nEx} ${r.nEx===1?'exercício':'exercícios'}${fimFicha(r.validade)}</p>
 <p class="${FM}">${r.ultimo?'Último treino: '+fmtD(r.ultimo):'Nenhum treino registrado ainda'}</p>
 <button type="button" class="${(x.ativa?btnP:btn).replace('mt-2.5','mt-3')}" data-act="abrirFicha" data-id="${id}">${x.ativa?'Continuar nesta ficha':'Abrir esta ficha'}</button>
 <details class="${detalhes} mt-2.5 mb-0"><summary class="${resumoD}">Opções</summary><div class="${corpoD}"><label class="${rotuloCampo}"><span class="${rotuloTexto}">Nome da ficha</span><input class="${entrada}" data-ficha="${id}" value="${esc(x.plano.titulo||'')}" maxlength="40" placeholder="${esc(r.titulo)}" autocomplete="off"></label>
 <button type="button" class="${btn}" data-act="dupFicha" data-id="${id}">Duplicar</button>
 <button type="button" class="${btnPerigo}" data-act="delFicha" data-id="${id}">Excluir esta ficha</button>
 <p class="${nota} mt-2.5">Excluir a ficha não apaga as cargas já anotadas.</p></div></details></article>`}
export function vFichas(){if(Fichas.total(S)===1&&!Fichas.comExercicios(S.plano))return vInicio();
 const cheio=Fichas.total(S)>=Fichas.MAX;
 return `<section class="${secao}"><h1 class="${h1Sec}" tabindex="-1">Minhas fichas</h1><p class="${nota}">Toque numa ficha para treinar. As cargas dos exercícios com o mesmo nome valem em todas as fichas.</p>
 ${Fichas.ordena(S).map(cartaoFicha).join('')}
 <h2 class="${h2Sec}">Adicionar</h2>
 <button type="button" class="${btnP}" data-act="importar"${cheio?' disabled':''}>Importar ficha em PDF</button>
 <button type="button" class="${btn}" data-act="novaFicha"${cheio?' disabled':''}>Criar nova ficha</button>
 <button type="button" class="${btn}" data-act="exemplo"${cheio?' disabled':''}>Adicionar ficha de exemplo</button>
 ${cheio?`<p class="${nota} mt-2.5">Limite de ${Fichas.MAX} fichas. Exclua uma para adicionar outra.</p>`:''}
 <label class="${marcaCheck} mt-4"><input type="checkbox" id="abrirNaFicha"${S.abrirNaFicha?' checked':''}><span class="leading-[1.3]">Abrir direto na ficha em uso<small class="block mt-0.5 ${nota}">Desligado, o app abre sempre nesta tela.</small></span></label></section>`}
