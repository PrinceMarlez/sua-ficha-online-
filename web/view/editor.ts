import { MAX_EX } from '../model/plano.ts';
import { S, T, ui } from '../estado.ts';
import { btn, btnP, btnPerigo, cartaoCx, corpoD, detalhes, duas, entrada, figura, h1Sec, h2Sec, marcaCheck, miniatura, nota, resumoD, rotuloCampo, rotuloTexto, secao, tres } from './componentes.ts';
import { avisos } from './treino.ts';
import { marca } from './medidas.ts';
import { CORES, MAX_TREINOS, MUSCULOS, TIPOS, esc, nomeEx } from '../model/plano.ts';
import { resumo } from '../model/registros.ts';

export const NUMERICOS=['t.cmin','t.cmax','e.s','e.rmin','e.rmax','e.p'];

export const campo=(titulo,controle)=>`<label class="${rotuloCampo}"><span class="${rotuloTexto}">${titulo}</span>${controle}</label>`;
export const texto=(f,v,max,dica='')=>`<input class="${entrada}" data-f="${f}" value="${esc(v)}" maxlength="${max}" placeholder="${esc(dica)}" autocomplete="off">`;
export const numero=(f,v)=>`<input class="${entrada}" data-f="${f}" value="${v}" inputmode="numeric" maxlength="3" autocomplete="off">`;
export const area=(f,l)=>`<textarea class="${entrada} min-h-28 resize-y" data-f="${f}">${esc(l.join('\n'))}</textarea>`;
export const opcoes=(f,lista,atual)=>`<select class="${entrada}" data-f="${f}">${lista.map(([v,t])=>`<option value="${esc(v)}"${v===atual?' selected':''}>${esc(t)}</option>`).join('')}</select>`;
export const botao=(act,titulo,desligado,classe='')=>`<button type="button" class="${classe==='primario'?btnP:classe==='perigo'?btnPerigo:btn}" data-act="${act}"${desligado?' disabled':''}>${titulo}</button>`;

export function edEx(e,i,total){return `<details class="${detalhes}" data-id="${e.id}"${e.id===ui.aberto?' open':''}><summary class="${resumoD.replace('py-3','py-2')}"><span class="mini shrink-0 block size-10 p-px rounded-r1 bg-palco" aria-hidden="true">${figura(e)}</span><span class="nm leading-[1.15] [overflow-wrap:anywhere]">${esc(nomeEx(e))}</span></summary><div class="${corpoD}">
 <div class="flex items-center gap-3">${miniatura(e,'data-act="figura"','Trocar a imagem de '+nomeEx(e))}<p class="m-0 ${nota}">Toque na imagem para usar a sua ou escolher outro desenho.</p></div>
 ${campo('Nome do exercício',texto('e.n',e.n,80))}
 ${campo('Equipamento',texto('e.eq',e.eq,80,'Ex.: máquina articulada, banco no 4'))}
 ${campo('Observação ou alternativa',texto('e.a',e.a,240))}
 <div class="${tres}">${campo('Séries',numero('e.s',e.s))}${campo('Reps de',numero('e.rmin',e.r[0]))}${campo('Reps até',numero('e.rmax',e.r[1]))}</div>
 ${campo('Repetições como na ficha (opcional)',texto('e.rt',e.rt,24,'Ex.: 12/10/8 ou 1 min'))}
 ${campo('Descanso em segundos (0 = sem pausa, para bi-set)',numero('e.p',e.p))}
 ${campo('Músculo principal',opcoes('e.m',MUSCULOS.map(m=>[m,m]),e.m))}
 ${campo('Tipo (define quanto subir a carga)',opcoes('e.tipo',Object.entries(TIPOS).map(([k,v])=>[k,v[0]]),e.tipo))}
 <label class="${marcaCheck}"><input type="checkbox" data-f="e.uni"${e.uni?' checked':''}><span>Um lado de cada vez (dois toques por série, com descanso após cada lado)</span></label>
 <div class="${duas}">${botao('sobe','Subir',i===0)}${botao('desce','Descer',i===total-1)}</div>
 ${botao('delEx','Excluir exercício',false,'perigo')}</div></details>`}

export function vEditor(){const t=T()[ui.d],n=T().length,p=S.plano;
 return `<div><section class="${secao}"><h1 class="${h1Sec}">Editar treino</h1><p class="${nota}">As mudanças são salvas na hora.</p>${botao('concluir','Concluir',false,'primario')}</section>
 <div class="card ${cartaoCx} my-3">
  <div class="${duas}">${campo('Rótulo (SEG, SÁB, A…)',texto('t.dia',t.dia,4))}${campo('Nome do treino',texto('t.nome',t.nome,40))}</div>
  ${campo('Foco',texto('t.foco',t.foco,100,'Ex.: Peito + Ombros + Tríceps'))}
  <div class="${rotuloCampo}"><span class="${rotuloTexto}">Cor</span><div class="grid grid-cols-4 min-[520px]:grid-cols-8 gap-1.5" role="group" aria-label="Cor do treino">${CORES.map(([c,,nome],i)=>`<button type="button" class="h-12 border-[3px] border-transparent rounded-r1 bg-(--c) aria-pressed:border-ink" data-act="cor" data-v="${i}" aria-pressed="${c===t.c}" aria-label="Cor ${nome}" style="--c:${c}"></button>`).join('')}</div></div>
  <div class="${duas}">${campo('Cardio, mínimo (min)',numero('t.cmin',t.cardio[0]))}${campo('Cardio, máximo (min)',numero('t.cmax',t.cardio[1]))}</div>
  ${campo('Aquecimento (um item por linha)',area('t.aq',t.aq))}
  ${campo('Alongamento (um item por linha)',area('t.al',t.al))}
 </div>
 <section class="${secao}"><h2 class="${h2Sec}">Exercícios</h2><p class="${nota}">Vai trocar de exercício? Exclua e adicione outro, para não misturar as cargas.</p></section>
 ${t.ex.map((e,i)=>edEx(e,i,t.ex.length)).join('')}
 ${botao('addEx','+ Adicionar exercício',t.ex.length>=MAX_EX)}
 <section class="${secao}"><h2 class="${h2Sec}">Este treino</h2></section>
 <div class="${duas}">${botao('esq','Mover para antes',ui.d===0)}${botao('dir','Mover para depois',ui.d===n-1)}</div>
 ${botao('addT','+ Novo treino',n>=MAX_TREINOS)}
 ${botao('delT','Excluir este treino',n<=1,'perigo')}
 <section class="${secao}"><h2 class="${h2Sec}">Ficha inteira</h2></section>
 ${campo('Nome da ficha (aparece em Minhas fichas)',texto('p.titulo',p.titulo,40,'Ex.: Hipertrofia 2026'))}
 ${campo('Seu nome (aparece no treino, no resumo e no PDF)',texto('p.nome',p.nome,60))}
 ${campo('Dores, lesões e outros avisos',texto('p.obs',p.obs,400,'Ex.: dor no joelho'))}
 ${campo('Orientação de cardio',texto('p.cardioTxt',p.cardioTxt,200,'Ex.: 25 min de esteira ou bike'))}
 ${campo('Validade da ficha',`<input class="${entrada}" type="date" data-f="p.validade" value="${esc(p.validade)}">`)}
 ${botao('importar','Importar ficha em PDF')}
 ${botao('fichas','Ver minhas fichas')}
 <button type="button" class="${btnPerigo}" data-act="delFicha" data-id="${S.fichaId}">Excluir esta ficha</button>
 <p class="${nota} mt-2.5">Importar uma ficha adiciona uma nova, e esta continua em Minhas fichas. Excluir uma ficha não apaga as cargas já anotadas.</p>
 ${botao('concluir','Concluir',false,'primario')}</div>`}
