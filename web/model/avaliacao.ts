/* Avaliação física: campos, perímetros, dobras, composição e indicadores. Só cálculo, sem tela: roda no navegador e no Node.
   Os valores calculados nunca são salvos; só o que a pessoa digitou (ver README, Dados). */
import type { CampoMedida, Cru, Medida, Medidas, Perfil, Sexo } from './tipos.ts';

export type GrupoId = 'basico' | 'tronco' | 'membros' | 'larguras' | 'dobras' | 'composicao';
export interface DefCampo { k: CampoMedida; rotulo: string; un: 'kg' | 'cm' | 'mm' | '%'; min: number; max: number; grupo: GrupoId }

const C = (k: CampoMedida, rotulo: string, un: DefCampo['un'], min: number, max: number, grupo: GrupoId): DefCampo => ({ k, rotulo, un, min, max, grupo });
/* min/max são só para avisar de digitação errada (por exemplo 900 em vez de 90); nada é bloqueado. */
export const CAMPOS: DefCampo[] = [
  C('peso', 'Peso', 'kg', 20, 400, 'basico'), C('cint', 'Cintura', 'cm', 40, 250, 'basico'),
  C('pesc', 'Pescoço', 'cm', 20, 70, 'tronco'), C('omb', 'Ombros', 'cm', 70, 200, 'tronco'), C('torax', 'Tórax', 'cm', 50, 200, 'tronco'),
  C('abd', 'Abdômen', 'cm', 40, 250, 'tronco'), C('quad', 'Quadril', 'cm', 50, 250, 'tronco'),
  C('braRD', 'Braço relaxado D', 'cm', 15, 70, 'membros'), C('braRE', 'Braço relaxado E', 'cm', 15, 70, 'membros'),
  C('braCD', 'Braço contraído D', 'cm', 15, 80, 'membros'), C('braCE', 'Braço contraído E', 'cm', 15, 80, 'membros'),
  C('antD', 'Antebraço D', 'cm', 12, 50, 'membros'), C('antE', 'Antebraço E', 'cm', 12, 50, 'membros'),
  C('coxaD', 'Coxa D', 'cm', 25, 100, 'membros'), C('coxaE', 'Coxa E', 'cm', 25, 100, 'membros'),
  C('panD', 'Panturrilha D', 'cm', 20, 70, 'membros'), C('panE', 'Panturrilha E', 'cm', 20, 70, 'membros'),
  C('lomb', 'Largura dos ombros', 'cm', 25, 60, 'larguras'), C('lquad', 'Largura do quadril', 'cm', 20, 60, 'larguras'),
  C('dpeit', 'Peitoral', 'mm', 2, 80, 'dobras'), C('daxil', 'Axilar média', 'mm', 2, 80, 'dobras'), C('dtric', 'Tríceps', 'mm', 2, 80, 'dobras'),
  C('dsub', 'Subescapular', 'mm', 2, 80, 'dobras'), C('dabd', 'Abdominal', 'mm', 2, 80, 'dobras'), C('dsup', 'Suprailíaca', 'mm', 2, 80, 'dobras'),
  C('dcoxa', 'Coxa (dobra)', 'mm', 2, 80, 'dobras'),
  C('gord', '% de gordura', '%', 2, 70, 'composicao'), C('mmag', 'Massa magra', 'kg', 10, 200, 'composicao'), C('agua', '% de água', '%', 20, 80, 'composicao'),
];
export const CAMPO_POR_CHAVE = new Map<CampoMedida, DefCampo>(CAMPOS.map(c => [c.k, c]));
/** Pares direito/esquerdo, lado a lado na tela. */
export const PARES: { rotulo: string; d: CampoMedida; e: CampoMedida }[] = [
  { rotulo: 'Braço relaxado', d: 'braRD', e: 'braRE' }, { rotulo: 'Braço contraído', d: 'braCD', e: 'braCE' },
  { rotulo: 'Antebraço', d: 'antD', e: 'antE' }, { rotulo: 'Coxa', d: 'coxaD', e: 'coxaE' }, { rotulo: 'Panturrilha', d: 'panD', e: 'panE' },
];

const num = (v: Cru): number | null => { const x = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(x) ? x : null };
/** Valor digitado, ou null se vazio, inválido ou não positivo. */
export const valor = (m: Medida | undefined, k: CampoMedida): number | null => { const x = m ? num(m[k]) : null; return x != null && x > 0 ? x : null };
export const temValor = (m: Medida | undefined): boolean => !!m && CAMPOS.some(c => valor(m, c.k) != null);
export const preenchidos = (m: Medida | undefined): number => CAMPOS.filter(c => valor(m, c.k) != null).length;
/** Fora da faixa plausível? (só para avisar) */
export const foraDaFaixa = (k: CampoMedida, v: number | null): boolean => { const c = CAMPO_POR_CHAVE.get(k); return !!c && v != null && (v < c.min || v > c.max) };

/* Dado de fora (backup, localStorage): só as chaves conhecidas, como texto curto. */
export function limpaMedida(raw: Cru): Medida {
  const out: Medida = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const c of CAMPOS) { const v = raw[c.k]; if ((typeof v === 'string' || typeof v === 'number') && String(v).trim()) out[c.k] = String(v).trim().slice(0, 8) }
  return out;
}
export const perfilVazio = (): Perfil => ({ sexo: '', nasc: '', altura: '' });
export function limpaPerfil(raw: Cru): Perfil {
  const p = perfilVazio();
  if (!raw || typeof raw !== 'object') return p;
  if (raw.sexo === 'm' || raw.sexo === 'f') p.sexo = raw.sexo;
  if (typeof raw.nasc === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.nasc)) p.nasc = raw.nasc;
  if ((typeof raw.altura === 'string' || typeof raw.altura === 'number') && String(raw.altura).trim()) p.altura = String(raw.altura).trim().slice(0, 6);
  return p;
}

/** Idade completa em anos na data dada, ou null sem nascimento válido. */
export function idadeEm(nasc: string, data: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nasc) || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return null;
  let i = +data.slice(0, 4) - +nasc.slice(0, 4);
  if (data.slice(5) < nasc.slice(5)) i--;
  return i >= 0 && i < 120 ? i : null;
}
export const alturaCm = (p: Perfil): number | null => { const h = num(p.altura); return h != null && h >= 100 && h <= 230 ? h : null };

/* ---------- Indicadores (referências da OMS; não são diagnóstico) ---------- */
export interface Faixa { texto: string; alerta: boolean }
export const imc = (peso: number, altCm: number): number => peso / ((altCm / 100) ** 2);
export function classeImc(v: number): Faixa {
  if (v < 18.5) return { texto: 'abaixo da faixa normal', alerta: true };
  if (v < 25) return { texto: 'faixa normal', alerta: false };
  if (v < 30) return { texto: 'sobrepeso', alerta: true };
  if (v < 35) return { texto: 'obesidade grau I', alerta: true };
  if (v < 40) return { texto: 'obesidade grau II', alerta: true };
  return { texto: 'obesidade grau III', alerta: true };
}
export const rcq = (cint: number, quad: number): number => cint / quad;
export function classeRcq(v: number, sexo: Sexo): Faixa | null {
  if (!sexo) return null;
  const alerta = v >= (sexo === 'm' ? 0.90 : 0.85);
  return { texto: alerta ? 'acima do limite da OMS' : 'dentro do limite da OMS', alerta };
}
export const rce = (cint: number, altCm: number): number => cint / altCm;
export const classeRce = (v: number): Faixa => v >= 0.5 ? { texto: 'acima de 0,5', alerta: true } : { texto: 'abaixo de 0,5', alerta: false };
export function classeCintura(cm: number, sexo: Sexo): Faixa | null {
  if (!sexo) return null;
  const [a, b] = sexo === 'm' ? [94, 102] : [80, 88];
  if (cm >= b) return { texto: 'risco muito aumentado (OMS)', alerta: true };
  if (cm >= a) return { texto: 'risco aumentado (OMS)', alerta: true };
  return { texto: 'sem risco aumentado (OMS)', alerta: false };
}
/** Diferença entre o lado direito e o esquerdo. pct é sobre o lado maior. */
export function simetria(d: number, e: number): { dif: number; pct: number; maior: 'D' | 'E' | '=' } {
  const dif = Math.abs(d - e), mx = Math.max(d, e);
  return { dif, pct: mx > 0 ? dif / mx * 100 : 0, maior: d > e ? 'D' : e > d ? 'E' : '=' };
}

/* ---------- Gordura corporal ---------- */
export type MetodoGordura = 'informado' | 'jp7' | 'jp3' | 'marinha';
export interface Gordura { pct: number; metodo: MetodoGordura; rotulo: string }
/** Equação de Siri: % de gordura a partir da densidade corporal. */
export const siri = (dc: number): number => 495 / dc - 450;
const quad2 = (s: number) => s * s;
/** Densidade corporal, Jackson & Pollock com 7 dobras (Jackson e Pollock, 1978; mulheres: Jackson, Pollock e Ward, 1980). */
export const densidadeJP7 = (sexo: 'm' | 'f', idade: number, soma: number): number => sexo === 'm'
  ? 1.112 - 0.00043499 * soma + 0.00000055 * quad2(soma) - 0.00028826 * idade
  : 1.097 - 0.00046971 * soma + 0.00000056 * quad2(soma) - 0.00012828 * idade;
/** Densidade corporal, Jackson & Pollock com 3 dobras (homens: peitoral, abdominal, coxa; mulheres: tríceps, suprailíaca, coxa). */
export const densidadeJP3 = (sexo: 'm' | 'f', idade: number, soma: number): number => sexo === 'm'
  ? 1.10938 - 0.0008267 * soma + 0.0000016 * quad2(soma) - 0.0002574 * idade
  : 1.0994921 - 0.0009929 * soma + 0.0000023 * quad2(soma) - 0.0001392 * idade;
const DOBRAS7: CampoMedida[] = ['dpeit', 'daxil', 'dtric', 'dsub', 'dabd', 'dsup', 'dcoxa'];
const DOBRAS3: Record<'m' | 'f', CampoMedida[]> = { m: ['dpeit', 'dabd', 'dcoxa'], f: ['dtric', 'dsup', 'dcoxa'] };
/** Soma de dobras, ou null se faltar alguma. */
export function somaDobras(m: Medida | undefined, ks: CampoMedida[]): number | null {
  let t = 0;
  for (const k of ks) { const v = valor(m, k); if (v == null) return null; t += v }
  return t;
}
export const somaDe7 = (m: Medida | undefined): number | null => somaDobras(m, DOBRAS7);
/** Método da Marinha dos EUA (medidas em cm). Estimativa só com fita; serve como tendência. */
export function gorduraMarinha(sexo: 'm' | 'f', altCm: number, pesc: number, cint: number, quad: number | null): number | null {
  let r: number;
  if (sexo === 'm') {
    if (cint - pesc <= 0) return null;
    r = 495 / (1.0324 - 0.19077 * Math.log10(cint - pesc) + 0.15456 * Math.log10(altCm)) - 450;
  } else {
    if (quad == null || cint + quad - pesc <= 0) return null;
    r = 495 / (1.29579 - 0.35004 * Math.log10(cint + quad - pesc) + 0.22100 * Math.log10(altCm)) - 450;
  }
  return isFinite(r) ? r : null;
}
export const ROTULO_METODO: Record<MetodoGordura, string> = {
  informado: 'informado por avaliador ou bioimpedância', jp7: 'dobras cutâneas, Jackson & Pollock (7 dobras)',
  jp3: 'dobras cutâneas, Jackson & Pollock (3 dobras)', marinha: 'estimativa pela fita (método da Marinha dos EUA)',
};
/** Melhor estimativa de % de gordura para uma avaliação: informado > 7 dobras > 3 dobras > Marinha. */
export function gordura(m: Medida | undefined, p: Perfil, data: string): Gordura | null {
  const g = (pct: number | null, metodo: MetodoGordura): Gordura | null => pct != null && isFinite(pct) && pct > 0 && pct < 80 ? { pct, metodo, rotulo: ROTULO_METODO[metodo] } : null;
  const inf = valor(m, 'gord'); if (inf != null) return g(inf, 'informado');
  const idade = idadeEm(p.nasc, data), sx = p.sexo;
  if (sx && idade != null) {
    const s7 = somaDe7(m); if (s7 != null) { const r = g(siri(densidadeJP7(sx, idade, s7)), 'jp7'); if (r) return r }
    const s3 = somaDobras(m, DOBRAS3[sx]); if (s3 != null) { const r = g(siri(densidadeJP3(sx, idade, s3)), 'jp3'); if (r) return r }
  }
  const h = alturaCm(p), pesc = valor(m, 'pesc'), cint = valor(m, 'cint');
  if (sx && h != null && pesc != null && cint != null) return g(gorduraMarinha(sx, h, pesc, cint, valor(m, 'quad')), 'marinha');
  return null;
}
/** Massa gorda e massa magra (kg) a partir do peso e do % de gordura. */
export const composicao = (peso: number, pct: number): { gorda: number; magra: number } => ({ gorda: peso * pct / 100, magra: peso - peso * pct / 100 });

/* ---------- Métricas para tabela e gráfico ---------- */
type Obter = (m: Medida | undefined, p: Perfil, data: string) => number | null;
export interface Serie { rotulo: string; obter: Obter }
export interface Metrica { id: string; rotulo: string; un: string; dec: number; series: Serie[] }
const direto = (k: CampoMedida): Obter => (m) => valor(m, k);
const peso: Obter = direto('peso');
const massaMagra: Obter = (m, p, d) => { const i = valor(m, 'mmag'); if (i != null) return i; const pe = valor(m, 'peso'), g = gordura(m, p, d); return pe != null && g ? composicao(pe, g.pct).magra : null };
const massaGorda: Obter = (m, p, d) => { const pe = valor(m, 'peso'), g = gordura(m, p, d); return pe != null && g ? composicao(pe, g.pct).gorda : null };
const un = (k: CampoMedida, rotulo: string): Metrica => ({ id: k, rotulo, un: CAMPO_POR_CHAVE.get(k)?.un ?? '', dec: 1, series: [{ rotulo, obter: direto(k) }] });
const par = (id: string, rotulo: string, d: CampoMedida, e: CampoMedida): Metrica => ({ id, rotulo, un: 'cm', dec: 1, series: [{ rotulo: 'D', obter: direto(d) }, { rotulo: 'E', obter: direto(e) }] });
export const METRICAS: Metrica[] = [
  un('peso', 'Peso'),
  { id: 'gord', rotulo: '% de gordura', un: '%', dec: 1, series: [{ rotulo: '% de gordura', obter: (m, p, d) => gordura(m, p, d)?.pct ?? null }] },
  { id: 'mmag', rotulo: 'Massa magra', un: 'kg', dec: 1, series: [{ rotulo: 'Massa magra', obter: massaMagra }] },
  { id: 'mgor', rotulo: 'Massa gorda', un: 'kg', dec: 1, series: [{ rotulo: 'Massa gorda', obter: massaGorda }] },
  { id: 'imc', rotulo: 'IMC', un: 'kg/m²', dec: 1, series: [{ rotulo: 'IMC', obter: (m, p) => { const pe = peso(m, p, ''), h = alturaCm(p); return pe != null && h != null ? imc(pe, h) : null } }] },
  un('cint', 'Cintura'), un('abd', 'Abdômen'), un('quad', 'Quadril'), un('torax', 'Tórax'), un('omb', 'Ombros'), un('pesc', 'Pescoço'),
  par('braR', 'Braço relaxado', 'braRD', 'braRE'), par('braC', 'Braço contraído', 'braCD', 'braCE'), par('ant', 'Antebraço', 'antD', 'antE'),
  par('coxa', 'Coxa', 'coxaD', 'coxaE'), par('pan', 'Panturrilha', 'panD', 'panE'),
  un('lomb', 'Largura dos ombros'), un('lquad', 'Largura do quadril'),
  { id: 'dobras', rotulo: 'Soma das 7 dobras', un: 'mm', dec: 0, series: [{ rotulo: 'Soma das 7 dobras', obter: (m) => somaDe7(m) }] },
  { id: 'rcq', rotulo: 'Relação cintura-quadril', un: '', dec: 2, series: [{ rotulo: 'RCQ', obter: (m) => { const c = valor(m, 'cint'), q = valor(m, 'quad'); return c != null && q != null ? rcq(c, q) : null } }] },
  { id: 'rce', rotulo: 'Relação cintura-estatura', un: '', dec: 2, series: [{ rotulo: 'RCE', obter: (m, p) => { const c = valor(m, 'cint'), h = alturaCm(p); return c != null && h != null ? rce(c, h) : null } }] },
];
export const METRICA_POR_ID = new Map<string, Metrica>(METRICAS.map(m => [m.id, m]));

/** Datas com alguma medida (sem os registros "antigos"), em ordem. */
export const datasAvaliacao = (medidas: Medidas): string[] => Object.keys(medidas).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d) && !d.startsWith('0000-00-0') && temValor(medidas[d])).sort();
export type Ponto = [string, number];
/** Pontos de uma série, na ordem das datas. */
export function pontosDaSerie(medidas: Medidas, p: Perfil, s: Serie): Ponto[] {
  const out: Ponto[] = [];
  for (const d of datasAvaliacao(medidas)) { const v = s.obter(medidas[d], p, d); if (v != null) out.push([d, v]) }
  return out;
}
export interface LinhaEvolucao { rotulo: string; un: string; dec: number; valores: (number | null)[]; primeiro: Ponto | null; ultimo: Ponto | null; variacao: number | null }
/** Tabela de evolução: uma linha por série com valor, nas últimas `n` datas, e a variação do primeiro ao último registro de cada linha. */
export function tabelaEvolucao(medidas: Medidas, p: Perfil, n = 5): { datas: string[]; linhas: LinhaEvolucao[] } {
  const todas = datasAvaliacao(medidas), datas = todas.slice(-n), linhas: LinhaEvolucao[] = [];
  for (const m of METRICAS) for (const s of m.series) {
    const pts = pontosDaSerie(medidas, p, s);
    if (!pts.length) continue;
    const primeiro = pts[0] ?? null, ultimo = pts[pts.length - 1] ?? null;
    const rotulo = m.series.length > 1 ? `${m.rotulo} ${s.rotulo}` : m.rotulo;
    linhas.push({ rotulo, un: m.un, dec: m.dec, valores: datas.map(d => s.obter(medidas[d], p, d)), primeiro, ultimo, variacao: pts.length > 1 && primeiro && ultimo ? ultimo[1] - primeiro[1] : null });
  }
  return { datas, linhas };
}

/* ---------- Indicadores da avaliação mais recente ---------- */
export interface Indicadores {
  gordura: { g: Gordura; data: string; peso: number | null; gorda: number | null; magra: number | null } | null;
  imc: { v: number; faixa: Faixa; peso: number; data: string } | null;
  rcq: { v: number; faixa: Faixa | null; data: string } | null;
  rce: { v: number; faixa: Faixa; data: string } | null;
  cintura: { cm: number; faixa: Faixa | null; data: string } | null;
  simetrias: { rotulo: string; d: number; e: number; dif: number; pct: number; maior: 'D' | 'E' | '='; data: string }[];
  dicas: string[];
}
/** A avaliação mais recente em que todas as chaves têm valor. */
export function ultimoCom(medidas: Medidas, ks: CampoMedida[]): { data: string; m: Medida } | null {
  const ds = datasAvaliacao(medidas);
  for (let i = ds.length - 1; i >= 0; i--) {
    const d = ds[i] as string, m = medidas[d] as Medida;
    if (ks.every(k => valor(m, k) != null)) return { data: d, m };
  }
  return null;
}
export function indicadores(medidas: Medidas, p: Perfil): Indicadores {
  const ds = datasAvaliacao(medidas), out: Indicadores = { gordura: null, imc: null, rcq: null, rce: null, cintura: null, simetrias: [], dicas: [] };
  if (!ds.length) { out.dicas.push('Registre a primeira avaliação para ver os indicadores.'); return out }
  const h = alturaCm(p), pesoUlt = ultimoCom(medidas, ['peso']), cintUlt = ultimoCom(medidas, ['cint']);
  for (let i = ds.length - 1; i >= 0 && !out.gordura; i--) {
    const d = ds[i] as string, m = medidas[d] as Medida, g = gordura(m, p, d);
    if (!g) continue;
    const pe = valor(m, 'peso') ?? (pesoUlt ? valor(pesoUlt.m, 'peso') : null), mm = valor(m, 'mmag');
    let gorda: number | null = null, magra: number | null = null;
    if (pe != null) { if (mm != null && mm < pe) { magra = mm; gorda = pe - mm } else { const c = composicao(pe, g.pct); gorda = c.gorda; magra = c.magra } }
    out.gordura = { g, data: d, peso: pe, gorda, magra };
  }
  if (pesoUlt && h != null) { const pe = valor(pesoUlt.m, 'peso') as number, v = imc(pe, h); out.imc = { v, faixa: classeImc(v), peso: pe, data: pesoUlt.data } }
  const cq = ultimoCom(medidas, ['cint', 'quad']);
  if (cq) { const v = rcq(valor(cq.m, 'cint') as number, valor(cq.m, 'quad') as number); out.rcq = { v, faixa: classeRcq(v, p.sexo), data: cq.data } }
  if (cintUlt) {
    const cm = valor(cintUlt.m, 'cint') as number;
    out.cintura = { cm, faixa: classeCintura(cm, p.sexo), data: cintUlt.data };
    if (h != null) { const v = rce(cm, h); out.rce = { v, faixa: classeRce(v), data: cintUlt.data } }
  }
  for (const par of PARES) {
    const u = ultimoCom(medidas, [par.d, par.e]);
    if (u) { const d = valor(u.m, par.d) as number, e = valor(u.m, par.e) as number; out.simetrias.push({ rotulo: par.rotulo, d, e, ...simetria(d, e), data: u.data }) }
  }
  if (h == null) out.dicas.push('Informe a altura no perfil para ver o IMC e a relação cintura-estatura.');
  if (!p.sexo || idadeEm(p.nasc, ds[ds.length - 1] as string) == null) out.dicas.push('Informe o sexo e a data de nascimento no perfil para as faixas de referência e para o cálculo pelas dobras.');
  if (!cintUlt) out.dicas.push('Meça a cintura para a relação cintura-estatura e a faixa de risco.');
  else if (!cq) out.dicas.push('Meça também o quadril para a relação cintura-quadril.');
  if (!out.gordura) out.dicas.push('Para estimar o % de gordura: 7 ou 3 dobras cutâneas, ou pescoço e cintura (mais quadril, nas mulheres) com a altura no perfil.');
  return out;
}
