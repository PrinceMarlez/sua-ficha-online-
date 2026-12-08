const test=require('node:test');
const assert=require('node:assert/strict');
const D=require('../web/model/desenhos.ts').Desenhos;

test('nomes comuns de ficha levam ao desenho certo',()=>{
 const casos={
  'Cálice com calcanhar na anilha':'agachamento_calice','Afundo':'afundo','Leg 45':'leg_press','Cadeira extensora':'cadeira_extensora',
  'Cadeira adutora':'cadeira_adutora','Panturrilha livre':'panturrilha_em_pe','Prancha':'prancha','Abs. Remador':'abdominal_remador',
  'Supino reto':'supino','Supino inclinado':'supino_inclinado','Pulldown':'puxada','Puxador triângulo':'puxada','Elevação lateral':'elevacao_lateral',
  'Desenv. com barra':'desenvolvimento','Rosca martelo':'rosca_martelo','Tríceps corda':'triceps_polia','Abs. Infra':'abdominal_infra','Abs. Supra':'abdominal_supra',
  'Abdutora':'cadeira_abdutora','Mesa flexora':'mesa_flexora','Hack invertido':'hack','Elevação pélvica':'elevacao_pelvica','Bom dia':'bom_dia',
  'Panturrilha 3 ângulos':'panturrilha_em_pe','Abs. Bicicleta':'abdominal_bicicleta',
  'Crucifixo inverso na máquina':'crucifixo_inverso','Pulldown com braço estendido':'pulldown_braco_reto','Afundo búlgaro':'afundo_bulgaro',
  'Cadeira flexora':'cadeira_flexora','Panturrilha sentado na máquina':'panturrilha_sentado','Remada curvada':'remada_curvada','Remada baixa':'remada_baixa',
  'Rosca Scott':'rosca_scott','Rosca direta':'rosca_direta','Tríceps francês':'triceps_frances','Levantamento terra':'terra','Stiff':'stiff',
  'Bicicleta ergométrica':'bicicleta','Exercício que não existe':'generico'};
 Object.entries(casos).forEach(([nome,id])=>assert.equal(D.reconhece(nome),id,nome));
});

test('o equipamento ajuda quando o nome não diz nada',()=>{
 assert.equal(D.reconhece('Exercício 1','Leg press'),'leg_press');
 assert.equal(D.idDe({n:'Supino reto',eq:'',img:'prancha'}),'prancha');
 assert.equal(D.idDe({n:'Supino reto',eq:'',img:'nao_existe'}),'supino');
});

test('todos os desenhos geram SVG sem coordenadas inválidas',()=>{
 D.lista().forEach(c=>[0,.5,1].forEach(t=>{const s=D.svg(c.id,t);assert.match(s,/^<svg.*<\/svg>$/,c.id);assert.doesNotMatch(s,/NaN|undefined/,c.id)}));
 assert.ok(D.lista().length>=45);
});

test('todo id serve como campo img da ficha',()=>{
 D.lista().forEach(c=>assert.match(c.id,/^[a-z_]{1,24}$/));
});
