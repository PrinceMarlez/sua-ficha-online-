import { dayKey, fmtD, fmtT, has, mins, num } from '../model/util.ts';
import { S, T } from '../estado.ts';
import { figura } from './componentes.ts';
import { head } from './cabecalho.ts';
import { esc, faixa, nomeEx, nomeTreino, repsTxt, rotulo } from '../model/plano.ts';
import { Desenhos } from '../model/desenhos.ts';
import { prevData } from '../model/registros.ts';

/* Ficha para imprimir ou salvar em PDF: A4 deitado, um treino por página. */
export const COLUNAS_EM_BRANCO=4;

export function ultimaCarga(t,e){const p=prevData(t.id+'-'+e.id,'9999-99-99');if(!p)return '';
 const series=p.a.filter(has).map(o=>(String(o.kg||'').trim()||(e.tipo==='corpo'?'PC':'—'))+(o.r?' × '+o.r:''));
 return `<small>${esc(fmtD(p.d))}:</small> ${series.map(x=>`<span class="serie">${esc(x)}</span>`).join(' · ')}`}

export const REGRAS='<p class="regras"><b>Como progredir:</b> deixe 1 a 2 repetições sobrando (2 a 3 em exercício novo). Bateu o topo da faixa em todas as séries? Suba a carga: 2,5 a 5 kg nos de tronco, 5 a 10 kg nos de perna, 1 pino nos isolados. A cada 7 a 8 semanas, uma semana leve com metade das séries e mesma carga. Dor na articulação (não a queimação do músculo): pare o exercício e fale com o professor.</p>';

/* Imagem da pessoa ou desenho do exercício. */
export const imagemFolha=e=>`<span class="mini">${figura(e)}</span>`;

export function folha(t,i,ultima){const brancos=Array(COLUNAS_EM_BRANCO).fill(0),p=S.plano;
 const linhasEx=t.ex.map((e,n)=>`<tr><td class="c">${n+1}</td><td><div class="fx">${imagemFolha(e)}<div><b>${esc(nomeEx(e))}</b>${e.eq.trim()?`<br>Equipamento: ${esc(e.eq)}`:''}${e.a.trim()?`<br><small>${esc(e.a)}</small>`:''}</div></div></td><td class="c">${e.s} × ${esc(repsTxt(e))}</td><td class="c">${e.p?fmtT(e.p):'sem pausa'}</td><td>${ultimaCarga(t,e)}</td>${brancos.map(()=>'<td></td>').join('')}</tr>`).join('');
 return `<section style="--ac:${t.c}"><header style="border-color:${t.c}"><div><h1>${esc(rotulo(t,i))} · ${esc(nomeTreino(t))}</h1><p>${esc(t.foco)}</p></div><p class="dir">${esc(S.plano.nome.trim())}<br>Ficha de ${esc(dayKey().split('-').reverse().join('/'))} · cerca de ${mins(t)} min</p></header>
 ${p.obs.trim()?`<p><b>Atenção:</b> ${esc(p.obs)}</p>`:''}
 ${t.aq.length?`<p><b>Aquecimento:</b> ${t.aq.map(esc).join(' · ')}</p>`:''}
 <table><colgroup><col style="width:4%"><col style="width:29%"><col style="width:9%"><col style="width:8%"><col style="width:14%">${brancos.map(()=>'<col style="width:9%">').join('')}</colgroup>
 <thead><tr><th>Nº</th><th>Exercício e equipamento</th><th>Séries × reps</th><th>Descanso</th><th>Última carga (kg)</th>${brancos.map(()=>'<th class="c">__/__</th>').join('')}</tr></thead><tbody>${linhasEx}</tbody></table>
 ${t.cardio[1]>0||p.cardioTxt?`<p><b>Cardio:</b> ${esc(p.cardioTxt||faixa(t.cardio[0],t.cardio[1])+' min, num ritmo em que dá para conversar, mas não cantar.')}</p>`:''}
 ${t.al.length?`<p><b>Alongamento:</b> ${t.al.map(esc).join(' · ')}</p>`:''}${ultima?REGRAS:''}</section>`}

export function fichaHTML(){return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Ficha de treino ${dayKey()}</title><style>
@font-face{font-family:Barlow;font-weight:400;src:url(fonts/barlow-400.woff2) format('woff2')}
@font-face{font-family:Barlow;font-weight:700;src:url(fonts/barlow-700.woff2) format('woff2')}
@page{size:A4 landscape;margin:10mm}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;color:#141518;background:#fff;font:9.5pt/1.3 Barlow,Roboto,Arial,sans-serif}
section{break-after:page}section:last-of-type{break-after:auto}
header{display:flex;justify-content:space-between;align-items:flex-end;gap:8mm;border-left:5mm solid;padding-left:3mm;margin-bottom:2mm}
h1{font-size:17pt;margin:0}h2{font-size:12pt;margin:4mm 0 1mm}header p{margin:0}.dir{text-align:right}
p{margin:2mm 0}
table{width:100%;border-collapse:collapse;table-layout:fixed}
th,td{border:.3mm solid #8a8d92;padding:1mm 1.5mm;text-align:left;vertical-align:top;overflow-wrap:anywhere}
th{background:#e9e9e5;font-size:8.5pt}td{height:10mm;font-size:9pt;line-height:1.2}tr{break-inside:avoid}.c{text-align:center}
small{font-size:7.5pt;color:#45484e}.serie{white-space:nowrap}
.regras{break-inside:avoid;font-size:8pt;margin:2mm 0 0}
.fx{display:flex;gap:2mm;align-items:flex-start}.mini{flex:none;width:9mm;height:9mm}.mini img{width:100%;height:100%;object-fit:cover;border-radius:1mm}
${Desenhos.css}
</style></head><body>${T().filter(t=>t.ex.length).map((t,i,l)=>folha(t,i,i===l.length-1)).join('')}</body></html>`}
