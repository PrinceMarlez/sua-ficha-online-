const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../web/model/avaliacao.ts');
const H = require('../web/model/historico.ts').Historico;

const perto = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} != ${b}`);
const PM = { sexo: 'm', nasc: '1996-06-15', altura: '180' };   // 30 anos em 2026-12-06
const PF = { sexo: 'f', nasc: '1996-06-15', altura: '165' };

test('idadeEm: aniversário ainda não chegou ou já passou', () => {
  assert.equal(A.idadeEm('1990-06-15', '2026-06-14'), 35);
  assert.equal(A.idadeEm('1990-06-15', '2026-06-15'), 36);
  assert.equal(A.idadeEm('', '2026-06-15'), null);
  assert.equal(A.idadeEm('2030-01-01', '2026-06-15'), null);
});

test('valor: vírgula decimal, vazio e não positivo', () => {
  assert.equal(A.valor({ peso: '80,5' }, 'peso'), 80.5);
  assert.equal(A.valor({ peso: '' }, 'peso'), null);
  assert.equal(A.valor({ peso: '0' }, 'peso'), null);
  assert.equal(A.valor({ peso: 'abc' }, 'peso'), null);
  assert.equal(A.valor(undefined, 'peso'), null);
  assert.equal(A.temValor({ peso: '' }), false);
  assert.equal(A.temValor({ pesc: '38' }), true);
});

test('IMC, RCQ, RCE e faixas da OMS', () => {
  perto(A.imc(80, 180), 24.691358024691358);
  assert.equal(A.classeImc(18.4).alerta, true);
  assert.equal(A.classeImc(24.9).texto, 'faixa normal');
  assert.equal(A.classeImc(25).texto, 'sobrepeso');
  assert.equal(A.classeImc(30).texto, 'obesidade grau I');
  assert.equal(A.classeImc(40).texto, 'obesidade grau III');
  perto(A.rcq(90, 100), 0.9);
  assert.equal(A.classeRcq(0.9, 'm').alerta, true);
  assert.equal(A.classeRcq(0.89, 'm').alerta, false);
  assert.equal(A.classeRcq(0.85, 'f').alerta, true);
  assert.equal(A.classeRcq(0.84, 'f').alerta, false);
  assert.equal(A.classeRcq(0.9, ''), null);
  perto(A.rce(90, 180), 0.5);
  assert.equal(A.classeRce(0.5).alerta, true);
  assert.equal(A.classeRce(0.49).alerta, false);
  assert.equal(A.classeCintura(93.9, 'm').alerta, false);
  assert.equal(A.classeCintura(94, 'm').texto, 'risco aumentado (OMS)');
  assert.equal(A.classeCintura(102, 'm').texto, 'risco muito aumentado (OMS)');
  assert.equal(A.classeCintura(80, 'f').texto, 'risco aumentado (OMS)');
  assert.equal(A.classeCintura(88, 'f').texto, 'risco muito aumentado (OMS)');
  assert.equal(A.classeCintura(90, ''), null);
});

test('simetria direito x esquerdo', () => {
  const s = A.simetria(40, 38);
  perto(s.dif, 2); perto(s.pct, 5); assert.equal(s.maior, 'D');
  assert.equal(A.simetria(30, 30).maior, '=');
  assert.equal(A.simetria(30, 33).maior, 'E');
});

/* Valores esperados calculados à parte, com as mesmas equações publicadas. */
test('Jackson & Pollock 7 dobras + Siri', () => {
  perto(A.densidadeJP7('m', 30, 100), 1.0653532);
  perto(A.siri(A.densidadeJP7('m', 30, 100)), 14.63463947918865, 1e-6);
  perto(A.densidadeJP7('f', 30, 100), 1.0517806);
  perto(A.siri(A.densidadeJP7('f', 30, 100)), 20.63047179231114, 1e-6);
});
test('Jackson & Pollock 3 dobras + Siri', () => {
  perto(A.siri(A.densidadeJP3('m', 30, 60)), 17.945275927004275, 1e-6);
  perto(A.siri(A.densidadeJP3('f', 30, 60)), 24.127894419093195, 1e-6);
});
test('método da Marinha (cm)', () => {
  perto(A.gorduraMarinha('m', 180, 38, 90, null), 19.811988411785478, 1e-6);
  perto(A.gorduraMarinha('f', 165, 32, 75, 100), 29.930133752743814, 1e-6);
  assert.equal(A.gorduraMarinha('f', 165, 32, 75, null), null);   // mulher precisa do quadril
  assert.equal(A.gorduraMarinha('m', 180, 95, 90, null), null);   // cintura menor que pescoço
});

test('gordura(): escolhe o melhor método disponível e diz qual', () => {
  const d7 = { dpeit: '10', daxil: '12', dtric: '14', dsub: '15', dabd: '20', dsup: '14', dcoxa: '15' };  // soma 100
  assert.equal(A.somaDe7(d7), 100);
  assert.equal(A.gordura(d7, PM, '2026-12-06').metodo, 'jp7');
  perto(A.gordura(d7, PM, '2026-12-06').pct, 14.63463947918865, 1e-6);
  // 3 dobras do homem: peitoral, abdominal, coxa
  assert.equal(A.gordura({ dpeit: '15', dabd: '30', dcoxa: '15' }, PM, '2026-12-06').metodo, 'jp3');
  // mulher: tríceps, suprailíaca, coxa
  assert.equal(A.gordura({ dtric: '15', dsup: '30', dcoxa: '15' }, PF, '2026-12-06').metodo, 'jp3');
  // só fita
  assert.equal(A.gordura({ pesc: '38', cint: '90' }, PM, '2026-12-06').metodo, 'marinha');
  // valor informado vale mais que qualquer cálculo
  const inf = A.gordura({ gord: '18,5', ...d7 }, PM, '2026-12-06');
  assert.equal(inf.metodo, 'informado'); assert.equal(inf.pct, 18.5);
  // sem perfil: dobras e Marinha não se aplicam
  assert.equal(A.gordura(d7, A.perfilVazio(), '2026-12-06'), null);
  assert.equal(A.gordura({}, PM, '2026-12-06'), null);
  // dobra faltando: cai para outro método (3 dobras do homem)
  const falta = { ...d7 }; delete falta.daxil;
  assert.equal(A.gordura(falta, PM, '2026-12-06').metodo, 'jp3');
});

test('composição: massa gorda e magra', () => {
  const c = A.composicao(80, 20);
  perto(c.gorda, 16); perto(c.magra, 64);
});

test('limpaMedida e limpaPerfil só aceitam o conhecido', () => {
  assert.deepEqual(A.limpaMedida({ peso: '80', cint: 90, lixo: 'x', pesc: '', braRD: ' 35,5 ' }), { peso: '80', cint: '90', braRD: '35,5' });
  assert.deepEqual(A.limpaMedida(null), {});
  assert.deepEqual(A.limpaPerfil({ sexo: 'x', nasc: '1990', altura: 178 }), { sexo: '', nasc: '', altura: '178' });
  assert.deepEqual(A.limpaPerfil({ sexo: 'f', nasc: '1990-01-02', altura: '165' }), { sexo: 'f', nasc: '1990-01-02', altura: '165' });
  assert.deepEqual(A.limpaPerfil(undefined), A.perfilVazio());
});

test('foraDaFaixa só avisa', () => {
  assert.equal(A.foraDaFaixa('pesc', 380), true);
  assert.equal(A.foraDaFaixa('pesc', 38), false);
  assert.equal(A.foraDaFaixa('pesc', null), false);
});

const MED = {
  '0000-00-01': { peso: '90' },                                  // registro antigo: fica fora
  '2026-10-01': { peso: '84', cint: '92', quad: '102', braRD: '34', braRE: '33' },
  '2026-11-01': { peso: '82', cint: '90', quad: '102', braRD: '35', braRE: '33,5' },
  '2026-12-01': { peso: '80', cint: '88', quad: '101', braRD: '36', braRE: '34' },
};
test('tabelaEvolucao: colunas, variação e linhas só com dado', () => {
  const t = A.tabelaEvolucao(MED, PM, 2);
  assert.deepEqual(t.datas, ['2026-11-01', '2026-12-01']);
  const peso = t.linhas.find(l => l.rotulo === 'Peso');
  assert.deepEqual(peso.valores, [82, 80]);
  assert.deepEqual(peso.primeiro, ['2026-10-01', 84]);     // o registro antigo não conta
  assert.equal(peso.variacao, -4);
  const bd = t.linhas.find(l => l.rotulo === 'Braço relaxado D'), be = t.linhas.find(l => l.rotulo === 'Braço relaxado E');
  assert.equal(bd.variacao, 2); assert.equal(be.variacao, 1);
  assert.ok(t.linhas.some(l => l.rotulo === 'Relação cintura-quadril'));
  assert.ok(t.linhas.some(l => l.rotulo === 'IMC'));
  assert.equal(t.linhas.find(l => l.rotulo === 'Tórax'), undefined);      // sem dado: sem linha
  assert.equal(t.linhas.find(l => l.rotulo === '% de gordura'), undefined);
  const sem = A.tabelaEvolucao(MED, A.perfilVazio(), 5);
  assert.equal(sem.linhas.find(l => l.rotulo === 'IMC'), undefined);      // sem altura não há IMC
});

test('pontosDaSerie ordena por data e usa a mesma regra do histórico', () => {
  const pts = A.pontosDaSerie(MED, PM, A.METRICA_POR_ID.get('cint').series[0]);
  assert.deepEqual(pts, [['2026-10-01', 92], ['2026-11-01', 90], ['2026-12-01', 88]]);
  const st = H.statsMedida(MED, 'cint');
  assert.equal(st.ultimo, 88); assert.equal(st.pontos.length, 3);
});

test('massa magra: informada vale mais que a calculada', () => {
  const m = { peso: '80', gord: '20' };
  const mm = A.METRICA_POR_ID.get('mmag').series[0], mg = A.METRICA_POR_ID.get('mgor').series[0];
  perto(mm.obter(m, PM, '2026-12-06'), 64); perto(mg.obter(m, PM, '2026-12-06'), 16);
  assert.equal(mm.obter({ ...m, mmag: '65' }, PM, '2026-12-06'), 65);
  assert.equal(mm.obter({ peso: '80' }, PM, '2026-12-06'), null);
});

test('indicadores: usa a avaliação mais recente de cada medida e explica o que falta', () => {
  const vazio = A.indicadores({}, PM);
  assert.equal(vazio.gordura, null); assert.deepEqual(vazio.dicas, ['Registre a primeira avaliação para ver os indicadores.']);
  const m = {
    '2026-11-01': { peso: '82', cint: '90', quad: '102', pesc: '38', braRD: '35', braRE: '33,5' },
    '2026-12-01': { peso: '80', cint: '88' },                                   // sem quadril neste dia
  };
  const r = A.indicadores(m, PM);
  assert.equal(r.imc.data, '2026-12-01'); perto(r.imc.v, 80 / 1.8 ** 2);
  assert.equal(r.rcq.data, '2026-11-01'); perto(r.rcq.v, 90 / 102);
  assert.equal(r.rcq.faixa.alerta, false);
  assert.equal(r.rce.data, '2026-12-01'); perto(r.rce.v, 88 / 180);
  assert.equal(r.cintura.faixa.texto, 'sem risco aumentado (OMS)');
  assert.equal(r.simetrias.length, 1); assert.equal(r.simetrias[0].rotulo, 'Braço relaxado'); assert.equal(r.simetrias[0].maior, 'D');
  // gordura pela fita no dia 01/11 (único com pescoço), usando o peso desse dia
  assert.equal(r.gordura.data, '2026-11-01'); assert.equal(r.gordura.g.metodo, 'marinha');
  perto(r.gordura.gorda + r.gordura.magra, 82);
  // sem perfil: sem IMC e sem gordura, com dicas específicas
  const sp = A.indicadores(m, A.perfilVazio());
  assert.equal(sp.imc, null); assert.equal(sp.gordura, null); assert.equal(sp.rcq.faixa, null);
  assert.ok(sp.dicas.some(d => d.includes('altura')));
  assert.ok(sp.dicas.some(d => d.includes('sexo')));
});

test('indicadores: massa magra informada fecha a conta com o peso', () => {
  const r = A.indicadores({ '2026-12-01': { peso: '80', gord: '20', mmag: '66' } }, PM);
  assert.equal(r.gordura.g.metodo, 'informado'); assert.equal(r.gordura.magra, 66); assert.equal(r.gordura.gorda, 14);
});
