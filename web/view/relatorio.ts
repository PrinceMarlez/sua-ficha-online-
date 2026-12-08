/* Relatório de avaliação para imprimir ou salvar em PDF. Mesmo caminho da ficha: HTML completo com CSS próprio. */
import { dataBR, dayKey } from '../model/util.ts';
import { S } from '../estado.ts';
import { esc } from '../model/plano.ts';
import { ROTULO_METODO, idadeEm, indicadores, tabelaEvolucao } from '../model/avaliacao.ts';

const fm = (v: number, d: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
export function relatorioHTML(): string {
  const t = tabelaEvolucao(S.medidas, S.perfil, 6), r = indicadores(S.medidas, S.perfil), p = S.perfil;
  const idade = t.datas.length ? idadeEm(p.nasc, t.datas[t.datas.length - 1] as string) : null;
  const perfil = [p.sexo === 'm' ? 'Masculino' : p.sexo === 'f' ? 'Feminino' : '', idade != null ? idade + ' anos' : '', p.altura ? p.altura + ' cm' : ''].filter(Boolean).join(' · ');
  const linhas = t.linhas.map(l => `<tr><th>${esc(l.rotulo)}${l.un ? ' <small>' + l.un + '</small>' : ''}</th>${l.valores.map(v => `<td>${v == null ? '—' : fm(v, l.dec)}</td>`).join('')}<td><b>${l.variacao == null ? '—' : (l.variacao > 0 ? '+' : l.variacao < 0 ? '−' : '') + fm(Math.abs(l.variacao), l.dec)}</b></td></tr>`).join('');
  const ind: string[] = [];
  if (r.gordura) ind.push(`% de gordura: <b>${fm(r.gordura.g.pct, 1)}%</b> (${ROTULO_METODO[r.gordura.g.metodo]}, ${dataBR(r.gordura.data)})` + (r.gordura.gorda != null && r.gordura.magra != null ? ` · massa gorda ${fm(r.gordura.gorda, 1)} kg · massa magra ${fm(r.gordura.magra, 1)} kg` : ''));
  if (r.imc) ind.push(`IMC: <b>${fm(r.imc.v, 1)}</b> (${r.imc.faixa.texto})`);
  if (r.cintura) ind.push(`Cintura: <b>${fm(r.cintura.cm, 1)} cm</b>${r.cintura.faixa ? ' (' + r.cintura.faixa.texto + ')' : ''}`);
  if (r.rcq) ind.push(`Cintura ÷ quadril: <b>${fm(r.rcq.v, 2)}</b>${r.rcq.faixa ? ' (' + r.rcq.faixa.texto + ')' : ''}`);
  if (r.rce) ind.push(`Cintura ÷ altura: <b>${fm(r.rce.v, 2)}</b> (${r.rce.faixa.texto})`);
  r.simetrias.forEach(s => ind.push(`${s.rotulo}: D ${fm(s.d, 1)} · E ${fm(s.e, 1)} cm${s.maior === '=' ? '' : ' (' + fm(s.pct, 1) + '% a mais no ' + (s.maior === 'D' ? 'direito' : 'esquerdo') + ')'}`));
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Avaliação física ${dayKey()}</title><style>
@page{size:A4 portrait;margin:12mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;color:#141518;background:#fff;font:10pt/1.35 Arial,sans-serif}h1{font-size:18pt;margin:0}h2{font-size:12pt;margin:6mm 0 2mm}p{margin:1mm 0}
table{width:100%;border-collapse:collapse;font-size:9.5pt}th,td{padding:1.4mm 2mm;border-bottom:.3mm solid #ccc;text-align:right}th:first-child{text-align:left;font-weight:600}thead th{font-size:8.5pt;color:#555}small{color:#666;font-weight:400}
ul{margin:0;padding-left:5mm}li{margin:1mm 0}.aviso{margin-top:6mm;font-size:8.5pt;color:#555;border-left:1.2mm solid #8a5300;padding-left:3mm}</style></head><body>
<h1>Avaliação física</h1><p>${esc(S.plano.nome.trim() || 'Treino')} · emitido em ${dataBR(dayKey())}${perfil ? ' · ' + perfil : ''}</p>
${t.datas.length ? `<h2>Evolução</h2><table><thead><tr><th>Medida</th>${t.datas.map(d => `<th>${dataBR(d)}</th>`).join('')}<th>Desde o início</th></tr></thead><tbody>${linhas}</tbody></table>` : '<p>Nenhuma avaliação registrada.</p>'}
${ind.length ? `<h2>Composição corporal e indicadores</h2><ul>${ind.map(i => `<li>${i}</li>`).join('')}</ul>` : ''}
<p class="aviso">Estimativas e referências gerais (OMS), não um diagnóstico. Dobras e fita variam com a técnica e com quem mede. Para uma avaliação confiável, procure um profissional de educação física ou de saúde.</p></body></html>`;
}
