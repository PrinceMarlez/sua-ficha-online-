/* Avaliação física na aba Medidas: registro, resultados, evolução, indicadores e orientação de medida. Só devolve HTML. */
import { dataBR, fmtD } from '../model/util.ts';
import { S, ui } from '../estado.ts';
import { CAMPOS, CAMPO_POR_CHAVE, METRICAS, METRICA_POR_ID, PARES, ROTULO_METODO, datasAvaliacao, indicadores, pontosDaSerie, preenchidos, tabelaEvolucao, valor } from '../model/avaliacao.ts';
import type { DefCampo, GrupoId, Metrica, Ponto } from '../model/avaliacao.ts';
import { aviso, btn, cartaoCx, corpoD, detalhes, entrada, grade, nota, resumoD, resumoInfo, rotuloCampo, rotuloTexto, sub } from './componentes.ts';

export const dataMed = () => ui.dataMed || ui.hoje;
const fmN = (v: number, dec = 1) => v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const sinalN = (v: number, dec: number, un: string) => (v > 0 ? '+' : v < 0 ? '−' : '') + fmN(Math.abs(v), dec) + (un ? ' ' + un : '');
const comUn = (v: number, dec: number, un: string) => fmN(v, dec) + (un ? ' ' + un : '');

/* ---------- Registrar ---------- */
const NUM = 'w-full h-12 pl-3 pr-10 border border-line bg-field text-ink rounded-r1 font-semibold text-[18px] text-right tabular-nums placeholder:text-mut placeholder:font-normal data-[fora]:border-2 data-[fora]:border-aviso';
const campoMed = (data: string, c: DefCampo, rotulo = c.rotulo, aria = c.rotulo) =>
  `<label class="block"><span class="${rotuloTexto}">${rotulo}</span><span class="relative block"><input class="${NUM}" data-k="m|${data}|${c.k}" inputmode="decimal" maxlength="6" autocomplete="off" aria-label="${aria}, em ${c.un}"><em class="absolute right-3 top-1/2 -translate-y-1/2 not-italic text-[14px] text-mut pointer-events-none">${c.un}</em></span></label>`;
const GRID2 = 'grid grid-cols-2 gap-2.5 mt-2.5';
const grupo = (titulo: string, aberto: boolean, corpo: string) =>
  `<details class="${detalhes}"${aberto ? ' open' : ''}><summary class="${resumoD}">${titulo}</summary><div class="${corpoD}">${corpo}</div></details>`;
const doGrupo = (g: GrupoId) => CAMPOS.filter(c => c.grupo === g);

export function vRegistro(): string {
  const data = dataMed(), hoje = data === ui.hoje, m = S.medidas[data];
  const tem = (g: GrupoId) => doGrupo(g).some(c => valor(m, c.k) != null);
  const peso = CAMPO_POR_CHAVE.get('peso') as DefCampo, cint = CAMPO_POR_CHAVE.get('cint') as DefCampo;
  const perfil = `<p class="${nota}">Opcional. Fica só neste celular e vai no backup. Serve para calcular idade, IMC e as faixas de referência.</p>
   <label class="${rotuloCampo}"><span class="${rotuloTexto}">Sexo</span><select class="${entrada}" data-k="p|sexo"><option value="">Prefiro não informar</option><option value="m">Masculino</option><option value="f">Feminino</option></select></label>
   <label class="${rotuloCampo}"><span class="${rotuloTexto}">Data de nascimento</span><input class="${entrada}" type="date" data-k="p|nasc" max="${ui.hoje}"></label>
   <label class="${rotuloCampo}"><span class="${rotuloTexto}">Altura (cm)</span><input class="${entrada}" data-k="p|altura" inputmode="decimal" maxlength="6" autocomplete="off" placeholder="Ex.: 175"></label>`;
  const tronco = `<div class="${GRID2}">${doGrupo('tronco').map(c => campoMed(data, c)).join('')}</div>`;
  const membros = PARES.map(p => `<div class="mt-3"><p class="my-0 font-semibold">${p.rotulo}</p><div class="${GRID2} mt-1.5">${campoMed(data, CAMPO_POR_CHAVE.get(p.d) as DefCampo, 'Direito', p.rotulo + ' direito')}${campoMed(data, CAMPO_POR_CHAVE.get(p.e) as DefCampo, 'Esquerdo', p.rotulo + ' esquerdo')}</div></div>`).join('');
  const larguras = `<p class="${nota}">Distância em linha reta entre os pontos mais laterais, medida com régua ou fita esticada.</p><div class="${GRID2}">${doGrupo('larguras').map(c => campoMed(data, c)).join('')}</div>`;
  const dobras = `<p class="${nota}">Precisa de adipômetro. Meça no lado direito, duas vezes, e anote a média. Com sexo e data de nascimento no perfil o app calcula o % de gordura.</p><div class="${GRID2}">${doGrupo('dobras').map(c => campoMed(data, c)).join('')}</div>`;
  const comp = `<p class="${nota}">Se um avaliador ou uma balança de bioimpedância deu esses valores, anote aqui. O app usa o % de gordura informado no lugar do cálculo.</p><div class="${GRID2}">${doGrupo('composicao').map(c => campoMed(data, c)).join('')}</div>`;
  const outras = datasAvaliacao(S.medidas).filter(d => d !== data).reverse();
  const anteriores = outras.length ? `<details class="${detalhes}"><summary class="${resumoD}">Outras avaliações (${outras.length})</summary><ul class="list-none px-3.5 pb-2">${outras.map(d => {
    const x = S.medidas[d], pe = valor(x, 'peso');
    return `<li class="flex items-center justify-between gap-2.5 py-1.5 border-t border-line"><span><b class="font-cond text-[18px]">${fmtD(d)}</b> <span class="${nota}">${pe != null ? comUn(pe, 1, 'kg') + ' · ' : ''}${preenchidos(x)} ${preenchidos(x) === 1 ? 'medida' : 'medidas'}</span></span><button type="button" class="shrink-0 min-h-11 px-3.5 border border-line rounded-full bg-card font-semibold" data-med-ir="${d}">Abrir<span class="sr-only"> avaliação de ${dataBR(d)}</span></button></li>`;
  }).join('')}</ul></details>` : '';
  return `<div class="${cartaoCx}">
   <label class="block"><span class="${rotuloTexto}">Data da avaliação</span><span class="flex gap-2"><input class="${entrada}" type="date" id="meddata" value="${data}" max="${ui.hoje}">${hoje ? '' : `<button type="button" class="shrink-0 min-h-12 px-4 border border-line rounded-r1 bg-card font-semibold" data-med-ir="">Hoje</button>`}</span></label>
   <div class="${GRID2}">${campoMed(data, peso)}${campoMed(data, cint)}</div>
   <p class="${nota} mt-2.5 mb-0" id="medcont" role="status"></p><p class="mt-1 mb-0 text-[14px] text-aviso" id="medalerta" role="status"></p><p class="${nota} mt-1 mb-0" id="medaviso"></p></div>
  ${grupo('Perfil', !S.perfil.sexo || !S.perfil.nasc || !S.perfil.altura, perfil)}
  ${grupo('Tronco (perímetros)', tem('tronco'), tronco)}
  ${grupo('Braços, coxas e panturrilhas (direito e esquerdo)', tem('membros'), membros)}
  ${grupo('Larguras', tem('larguras'), larguras)}
  ${grupo('Dobras cutâneas', tem('dobras'), dobras)}
  ${grupo('Composição informada (avaliador ou bioimpedância)', tem('composicao'), comp)}
  ${anteriores}`;
}

/* ---------- Resultados ---------- */
const ROTULOS_RESULTADO = ['Peso', '% de gordura', 'Massa magra', 'Cintura', 'Quadril', 'Braço relaxado D', 'Braço relaxado E', 'Coxa D', 'Coxa E'];
export function vResultados(): string {
  const t = tabelaEvolucao(S.medidas, S.perfil, 5);
  const itens = ROTULOS_RESULTADO.map(r => t.linhas.find(l => l.rotulo === r)).filter(l => !!l);
  if (!itens.length) return `<p class="${nota}">Registre a primeira avaliação (peso, cintura e o que mais quiser) para ver aqui o seu ponto de partida e o quanto mudou.</p>`;
  return `<div class="grid grid-cols-2 gap-2.5">${itens.map(l => {
    if (!l) return '';
    const u = l.ultimo as Ponto, p = l.primeiro as Ponto;
    const legenda = l.variacao == null ? `primeiro registro, ${fmtD(u[0])}` : `${sinalN(l.variacao, l.dec, l.un)} desde ${fmtD(p[0])} (${fmN(p[1], l.dec)} → ${fmN(u[1], l.dec)})`;
    return `<div class="${cartaoCx}"><span class="${nota}">${l.rotulo}</span><b class="block font-cond text-[30px] leading-[1.05] font-bold tabular-nums">${comUn(u[1], l.dec, l.un)}</b><span class="${nota}">${legenda}</span></div>`;
  }).join('')}</div>`;
}

/* ---------- Evolução: tabela + gráfico ---------- */
const COR = ['stroke-ink', 'stroke-ac'], PREENCHE = ['bg-ink', 'bg-ac'];
function grafico(m: Metrica): string {
  const series = m.series.map(s => ({ rotulo: s.rotulo, pts: pontosDaSerie(S.medidas, S.perfil, s) })).filter(s => s.pts.length);
  if (!series.length) return '';
  const todos = series.flatMap(s => s.pts), nPts = Math.max(...series.map(s => s.pts.length));
  const ult = series.map(s => `${series.length > 1 ? s.rotulo + ' ' : ''}${fmN((s.pts[s.pts.length - 1] as Ponto)[1], m.dec)}`).join(' · ');
  const cap = `<figcaption class="${nota}">${m.rotulo} <b class="ml-1 font-cond text-[20px] font-bold text-ink">${ult}${m.un ? ' ' + m.un : ''}</b></figcaption>`;
  if (nPts < 2) return `<figure class="mb-3.5">${cap}<p class="${nota}">Com 2 registros ou mais aparece o gráfico.</p></figure>`;
  const ms = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
  const W = 320, H = 140, L = 40, R = 10, T = 12, B = 26, vs = todos.map(x => x[1]), d0 = Math.min(...todos.map(x => ms(x[0]))), d1 = Math.max(...todos.map(x => ms(x[0])));
  let lo = Math.min(...vs), hi = Math.max(...vs); if (hi === lo) { lo -= 1; hi += 1 }
  const X = (d: string) => L + (d1 === d0 ? 0 : (ms(d) - d0) / (d1 - d0)) * (W - L - R), Y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const TX = 'fill-mut font-medium text-[12px]';
  const linhas = series.map((s, i) => `<polyline class="fill-none ${COR[i % 2]} stroke-[2.5] [stroke-linejoin:round] [stroke-linecap:round]" points="${s.pts.map(([d, v]) => X(d).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ')}"/>${s.pts.map(([d, v]) => `<circle class="fill-card ${COR[i % 2]} stroke-2" cx="${X(d).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3"/>`).join('')}`).join('');
  const legenda = series.length > 1 ? `<p class="${nota} mt-0 mb-1 flex gap-3">${series.map((s, i) => `<span class="inline-flex items-center gap-1.5"><i class="size-2.5 rounded-full ${PREENCHE[i % 2]}"></i>${s.rotulo === 'D' ? 'Direito' : s.rotulo === 'E' ? 'Esquerdo' : s.rotulo}</span>`).join('')}</p>` : '';
  const primeira = (todos.map(x => x[0]).sort()[0]) as string, ultima = (todos.map(x => x[0]).sort().pop()) as string;
  return `<figure class="mb-3.5">${cap}${legenda}<svg class="block w-full h-auto overflow-visible" viewBox="0 0 ${W} ${H}" role="img" aria-label="${m.rotulo}: de ${fmN(vs[0] as number, m.dec)} a ${fmN(vs[vs.length - 1] as number, m.dec)}, entre ${fmtD(primeira)} e ${fmtD(ultima)}">
   <line class="stroke-line stroke-1" x1="${L}" x2="${W - R}" y1="${Y(lo)}" y2="${Y(lo)}"/><line class="stroke-line stroke-1" x1="${L}" x2="${W - R}" y1="${Y(hi)}" y2="${Y(hi)}"/>
   <text class="${TX}" x="${L - 6}" y="${Y(hi) + 4}" text-anchor="end">${fmN(hi, m.dec)}</text><text class="${TX}" x="${L - 6}" y="${Y(lo) + 4}" text-anchor="end">${fmN(lo, m.dec)}</text>
   <text class="${TX}" x="${L}" y="${H - 6}">${fmtD(primeira)}</text><text class="${TX}" x="${W - R}" y="${H - 6}" text-anchor="end">${fmtD(ultima)}</text>${linhas}</svg></figure>`;
}
export function metricasComDado(): Metrica[] { return METRICAS.filter(m => m.series.some(s => pontosDaSerie(S.medidas, S.perfil, s).length)) }
export function vEvolucao(): string {
  const t = tabelaEvolucao(S.medidas, S.perfil, 5);
  if (!t.datas.length) return `<p class="${nota}">A tabela e o gráfico aparecem depois da primeira avaliação.</p>`;
  const TH = 'px-2 py-1.5 text-[13px] font-semibold text-right text-mut whitespace-nowrap', TD = 'px-2 py-[7px] border-t border-line text-right tabular-nums whitespace-nowrap';
  const linhas = t.linhas.map(l => `<tr><th class="sticky left-0 z-1 bg-bg px-0 pr-2 py-[7px] border-t border-line text-left font-medium text-[15px] whitespace-nowrap" scope="row">${l.rotulo}${l.un ? ` <small class="text-mut font-normal">${l.un}</small>` : ''}</th>${l.valores.map(v => `<td class="${TD}">${v == null ? '<span class="text-mut">—</span>' : fmN(v, l.dec)}</td>`).join('')}<td class="${TD} font-semibold">${l.variacao == null ? '<span class="text-mut font-normal">—</span>' : sinalN(l.variacao, l.dec, '')}</td></tr>`).join('');
  const tabela = `<div class="overflow-x-auto -mx-4 px-4"><table class="w-full min-w-[400px] border-collapse text-[15px]"><caption class="sr-only">Evolução das medidas nas últimas ${t.datas.length} avaliações</caption><thead><tr><th class="${TH.replace('text-right','text-left')} pl-0" scope="col">Medida</th>${t.datas.map(d => `<th class="${TH}" scope="col">${fmtD(d)}</th>`).join('')}<th class="${TH}" scope="col">Desde o início</th></tr></thead><tbody>${linhas}</tbody></table></div>`;
  const com = metricasComDado(), atual = METRICA_POR_ID.get(ui.metrica) && com.includes(METRICA_POR_ID.get(ui.metrica) as Metrica) ? (METRICA_POR_ID.get(ui.metrica) as Metrica) : (com[0] as Metrica);
  const chips = com.map(m => `<button type="button" class="shrink-0 min-h-11 px-3.5 border border-line rounded-full bg-card font-semibold text-[15px] whitespace-nowrap aria-pressed:bg-ink aria-pressed:text-bg aria-pressed:border-ink" data-met="${m.id}" aria-pressed="${m === atual}">${m.rotulo}</button>`).join('');
  return `${tabela}<button type="button" class="${btn}" id="relpdf">Relatório de avaliação (PDF)</button><h3 class="${sub}">Gráfico</h3><div class="flex gap-2 overflow-x-auto -mx-4 px-4 pb-2 mb-2.5" role="group" aria-label="Medida do gráfico">${chips}</div>${grafico(atual)}`;
}

/* ---------- Composição corporal e indicadores ---------- */
const faixaTxt = (f: { texto: string; alerta: boolean } | null) => f ? `<span class="${f.alerta ? 'font-semibold text-aviso' : 'text-mut'}">${f.texto}</span>` : '<span class="text-mut">informe o sexo no perfil para a faixa</span>';
const cartaoInd = (rotulo: string, valorTxt: string, linhas: string[]) => `<div class="${cartaoCx}"><span class="${nota}">${rotulo}</span><b class="block font-cond text-[30px] leading-[1.05] font-bold tabular-nums">${valorTxt}</b>${linhas.map(l => `<span class="block ${nota}">${l}</span>`).join('')}</div>`;
export function vIndicadores(): string {
  const r = indicadores(S.medidas, S.perfil), cards: string[] = [];
  if (r.gordura) {
    const g = r.gordura;
    cards.push(cartaoInd('% de gordura', fmN(g.g.pct, 1) + '%', [`${ROTULO_METODO[g.g.metodo]}, ${dataBR(g.data)}`, g.gorda != null && g.magra != null ? `massa gorda ${comUn(g.gorda, 1, 'kg')} · massa magra ${comUn(g.magra, 1, 'kg')}` : 'informe o peso na mesma data para ver as massas'].concat(g.g.metodo === 'marinha' ? ['Estimativa pela fita: pode errar vários pontos. Use para ver a tendência, não como valor exato.'] : [])));
  }
  if (r.imc) cards.push(cartaoInd('IMC', fmN(r.imc.v, 1), [faixaTxt(r.imc.faixa), 'Não separa gordura de músculo: em quem treina pode enganar.']));
  if (r.cintura) cards.push(cartaoInd('Cintura', comUn(r.cintura.cm, 1, 'cm'), [faixaTxt(r.cintura.faixa)]));
  if (r.rcq) cards.push(cartaoInd('Cintura ÷ quadril', fmN(r.rcq.v, 2), [faixaTxt(r.rcq.faixa)]));
  if (r.rce) cards.push(cartaoInd('Cintura ÷ altura', fmN(r.rce.v, 2), [faixaTxt(r.rce.faixa), 'Referência geral: manter abaixo de 0,5.']));
  const sim = r.simetrias.length ? `<h3 class="${sub}">Direito × esquerdo</h3><table class="w-full border-collapse text-[15px]"><thead><tr><th class="px-1.5 py-1 text-[13px] font-semibold text-left text-mut" scope="col">Medida</th><th class="px-1.5 py-1 text-[13px] font-semibold text-right text-mut" scope="col">D</th><th class="px-1.5 py-1 text-[13px] font-semibold text-right text-mut" scope="col">E</th><th class="px-1.5 py-1 text-[13px] font-semibold text-right text-mut" scope="col">Diferença</th></tr></thead><tbody>${r.simetrias.map(s => `<tr><th class="px-1.5 py-[7px] border-t border-line text-left font-medium" scope="row">${s.rotulo}</th><td class="px-1.5 py-[7px] border-t border-line text-right tabular-nums">${fmN(s.d, 1)}</td><td class="px-1.5 py-[7px] border-t border-line text-right tabular-nums">${fmN(s.e, 1)}</td><td class="px-1.5 py-[7px] border-t border-line text-right tabular-nums">${s.maior === '=' ? 'igual' : `${fmN(s.dif, 1)} cm (${fmN(s.pct, 1)}%) a mais no ${s.maior === 'D' ? 'direito' : 'esquerdo'}`}</td></tr>`).join('')}</tbody></table><p class="${nota}">Pequenas diferenças entre os lados são comuns. O que importa é como elas mudam ao longo do tempo.</p>` : '';
  const dicas = r.dicas.length ? `<ul class="${nota} list-disc pl-5 my-2.5 [&>li]:my-1">${r.dicas.map(d => `<li>${d}</li>`).join('')}</ul>` : '';
  return `${cards.length ? `<div class="${grade}">${cards.join('')}</div>` : ''}${sim}${dicas}${aviso('Leia com cuidado', 'São estimativas e referências gerais (OMS), não um diagnóstico. Dobras e fita variam com a técnica e com quem mede. Para uma avaliação confiável, procure um profissional de educação física ou de saúde.')}`;
}

/* ---------- Orientação de medida ---------- */
const LI = 'my-1.5', UL = 'list-disc pl-5 my-1.5';
export const vComoMedir = () => `<details class="${detalhes}"><summary class="${resumoD}">Como medir</summary><div class="${corpoD}">
 <h3 class="${sub}">Quando</h3><ul class="${UL}"><li class="${LI}"><b>Peso:</b> uma vez por semana, no mesmo dia, ao acordar, depois de ir ao banheiro e antes de comer. A média da semana vale mais que um dia isolado.</li><li class="${LI}"><b>Perímetros e larguras:</b> a cada 4 semanas, no mesmo horário.</li><li class="${LI}"><b>Dobras e composição:</b> a cada 4 a 6 semanas, sempre com o mesmo avaliador e o mesmo aparelho.</li></ul>
 <h3 class="${sub}">Regras gerais</h3><ul class="${UL}"><li class="${LI}">Meça o lado direito, em pé, relaxado, sem roupa que atrapalhe.</li><li class="${LI}">Fita no plano horizontal, encostada na pele, sem apertar. Leia no fim de uma expiração normal.</li><li class="${LI}">Faça duas medidas e anote a média. Se diferirem muito, faça uma terceira e anote a do meio.</li></ul>
 <h3 class="${sub}">Onde medir</h3><ul class="${UL}">
 <li class="${LI}"><b>Pescoço:</b> logo abaixo do pomo de adão.</li><li class="${LI}"><b>Ombros:</b> maior perímetro sobre os deltoides, braços soltos.</li><li class="${LI}"><b>Tórax:</b> na linha dos mamilos.</li>
 <li class="${LI}"><b>Cintura:</b> a menor circunferência do tronco, entre a última costela e o osso do quadril (crista ilíaca). Sem um ponto mais estreito, meça no meio dos dois.</li><li class="${LI}"><b>Abdômen:</b> na altura do umbigo. É outra medida, não use no lugar da cintura.</li><li class="${LI}"><b>Quadril:</b> maior perímetro sobre os glúteos, pés juntos.</li>
 <li class="${LI}"><b>Braço relaxado:</b> no ponto médio entre o ombro e o cotovelo, braço solto. <b>Contraído:</b> mesmo ponto, cotovelo a 90° e bíceps contraído ao máximo.</li><li class="${LI}"><b>Antebraço:</b> maior perímetro, perto do cotovelo, palma para cima.</li><li class="${LI}"><b>Coxa:</b> ponto médio entre a virilha e o topo do joelho, peso igual nas duas pernas.</li><li class="${LI}"><b>Panturrilha:</b> maior perímetro, em pé.</li>
 <li class="${LI}"><b>Largura dos ombros:</b> entre as pontas dos ombros, de costas. <b>Do quadril:</b> entre os pontos mais laterais dos ossos do quadril.</li></ul>
 <h3 class="${sub}">Dobras cutâneas</h3><p class="${nota}">Pince a dobra com polegar e indicador, cerca de 1 cm do ponto, e leia o adipômetro em 2 segundos. Peitoral: na diagonal, entre a axila e o mamilo. Axilar média: vertical, na linha do meio da axila, na altura do osso do esterno. Tríceps: vertical, no meio da parte de trás do braço. Subescapular: na diagonal, logo abaixo da ponta da omoplata. Abdominal: vertical, uns 3 cm ao lado do umbigo. Suprailíaca: na diagonal, acima do osso do quadril. Coxa: vertical, no meio da frente da coxa. Sem adipômetro, deixe em branco: o app estima pela fita.</p>
 </div></details>`;
