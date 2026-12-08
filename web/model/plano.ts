/* Ficha de exemplo, regras da ficha editável e validação. */
import type { Cru, Exercicio, Plano, Treino, TipoExercicio } from './tipos.ts';

export const UPD='1 a 2 kg em cada halter',UPL='5 a 10 kg',UPU='2,5 a 5 kg',UPI='1 pino (1 a 2,5 kg)';
/* Os ids não mudam: registros antigos sem ficha própria apontam para eles. */
const BASE:Cru[]=[
{id:'seg',dia:'SEG',nome:'Empurrar',foco:'Peito + Ombros + Tríceps',c:'#e6261f',o:'#fff',cardio:[10,15],
aq:['5 min de bike leve','Rotação externa na polia (manguito): 2 × 15','Círculos de braço: 10 ×','1 série leve do supino: 15 reps'],
al:['Peitoral no espaldar','Ombro (braço cruzado)','Tríceps (cotovelo para cima)','Dorsal no espaldar'],
ex:[{id:'supr',n:'Supino reto na máquina',a:'Articulado ou convergente',s:4,r:[6,10],p:120,m:'Peito',up:UPU,big:1},
{id:'supi',n:'Supino inclinado na máquina',a:'Ou no Smith',s:3,r:[8,10],p:90,m:'Peito',up:UPU,big:1},
{id:'desv',n:'Desenvolvimento na máquina',a:'Pegada pronada',s:3,r:[8,10],p:90,m:'Ombro anterior',up:UPU,big:1},
{id:'peck',n:'Crucifixo na máquina',a:'Peck deck',s:2,r:[10,15],p:60,m:'Peito',up:UPI},
{id:'elat',n:'Elevação lateral na máquina',a:'Ou polia unilateral',s:4,r:[12,15],p:45,m:'Ombro lateral',up:UPI},
{id:'tric',n:'Tríceps na polia',a:'Barra W',s:3,r:[10,12],p:60,m:'Tríceps',up:UPI},
{id:'tfra',n:'Tríceps francês unilateral na polia',a:'Cotovelo apontado para cima',s:3,r:[10,12],p:45,m:'Tríceps',up:UPI}]},
{id:'ter',dia:'TER',nome:'Pernas A',foco:'Quadríceps + Adutores + Panturrilha',c:'#0a5cff',o:'#fff',cardio:[10,15],
aq:['5 min de bike leve','Mobilidade de tornozelo semiajoelhado: 2 × 12 por lado','Agachamento sem carga: 15 ×','1 série leve do agachamento: 15 reps'],
al:['Quadríceps em pé','Posterior de coxa sentado','Adutores (posição de borboleta)','Panturrilha na parede'],
ex:[{id:'agac',n:'Agachamento no Smith',a:'Ou hack machine',s:4,r:[6,10],p:150,m:'Quadríceps',up:UPL,big:1},
{id:'legp',n:'Leg press 45°',a:'Pés na largura dos ombros',s:3,r:[10,12],p:120,m:'Quadríceps',up:UPL,big:1},
{id:'exte',n:'Cadeira extensora',a:'Segure 1 s no alto',s:3,r:[12,15],p:60,m:'Quadríceps',up:UPI},
{id:'flex',n:'Cadeira flexora',a:'',s:3,r:[10,12],p:60,m:'Posterior de coxa',up:UPI},
{id:'adut',n:'Cadeira adutora',a:'',s:2,r:[12,15],p:60,m:'Adutores',up:UPI},
{id:'pant',n:'Panturrilha em pé na máquina',a:'Pausa de 1 s embaixo',s:4,r:[10,15],p:45,m:'Panturrilha',up:UPI},
{id:'abpo',n:'Abdominal na polia',a:'Ajoelhado, com corda',s:3,r:[10,15],p:45,m:'Abdômen',up:UPI}]},
{id:'qua',dia:'QUA',nome:'Puxar',foco:'Costas + Bíceps + Ombro posterior',c:'#ffb400',o:'#141518',cardio:[15,20],
aq:['5 min de bike leve','Gato-vaca: 10 ×','Pulldown com braço estendido, leve: 15 ×','1 série leve da puxada: 15 reps'],
al:['Dorsal no espaldar','Bíceps na parede','Ombro posterior (braço cruzado)','Lombar (joelhos no peito)'],
ex:[{id:'pux',n:'Puxada frontal aberta',a:'Pulldown, puxe até o peito',s:4,r:[8,10],p:120,m:'Costas',up:UPU,big:1},
{id:'remb',n:'Remada baixa',a:'Triângulo',s:3,r:[8,10],p:90,m:'Costas',up:UPU,big:1},
{id:'rema',n:'Remada articulada na máquina',a:'Pegada aberta, cotovelos afastados',s:3,r:[10,12],p:60,m:'Costas',up:UPU,big:1},
{id:'cinv',n:'Crucifixo inverso na máquina',a:'Peck deck invertido',s:4,r:[12,15],p:45,m:'Ombro posterior',up:UPI},
{id:'elpo',n:'Elevação lateral unilateral na polia',a:'',s:3,r:[12,15],p:45,m:'Ombro lateral',up:UPI},
{id:'scot',n:'Rosca Scott na máquina',a:'',s:3,r:[10,12],p:60,m:'Bíceps',up:UPI},
{id:'mart',n:'Rosca martelo na polia',a:'Corda',s:3,r:[10,12],p:45,m:'Bíceps',up:UPI}]},
{id:'qui',dia:'QUI',nome:'Pernas B',foco:'Posterior + Glúteo + Quadríceps',c:'#00a05a',o:'#fff',cardio:[10,15],
aq:['5 min de bike leve','Mobilidade de quadril 90/90: 8 por lado','Ponte de glúteo sem carga: 15 ×','1 série leve do stiff: 12 reps'],
al:['Posterior de coxa sentado','Glúteo deitado (perna em “4”)','Flexor do quadril em passada','Panturrilha na parede'],
ex:[{id:'stif',n:'Stiff no Smith',a:'Quadril para trás, coluna neutra',s:4,r:[8,10],p:120,m:'Posterior de coxa',up:UPL,big:1},
{id:'cadf',n:'Cadeira flexora',a:'3 s na descida',s:3,r:[8,10],p:90,m:'Posterior de coxa',up:UPI},
{id:'elqu',n:'Elevação de quadril na máquina',a:'Segure 1 s no alto',s:3,r:[8,12],p:90,m:'Glúteo',up:UPL,big:1},
{id:'legq',n:'Leg press 45°',a:'Pés no meio da plataforma',s:3,r:[10,12],p:90,m:'Quadríceps',up:UPL,big:1},
{id:'bulg',n:'Afundo búlgaro',a:'Ou passada no Smith. Faça as repetições com cada perna e anote a carga de um halter',s:2,r:[8,12],p:90,m:'Quadríceps',up:UPD,big:1,uni:1},
{id:'abdu',n:'Cadeira abdutora',a:'',s:2,r:[12,15],p:60,m:'Glúteo',up:UPI},
{id:'pans',n:'Panturrilha sentado na máquina',a:'',s:4,r:[12,15],p:45,m:'Panturrilha',up:UPI}]},
{id:'sex',dia:'SEX',nome:'Superior',foco:'Peito + Costas + Ombros + Braços',c:'#4f5864',o:'#fff',cardio:[10,15],
aq:['5 min de bike leve','Rotação externa na polia (manguito): 2 × 15','Círculos de braço: 10 ×','1 série leve do supino inclinado: 15 reps'],
al:['Peitoral no espaldar','Dorsal no espaldar','Bíceps na parede','Tríceps (cotovelo para cima)'],
ex:[{id:'sism',n:'Supino inclinado no Smith',a:'Ou convergente',s:3,r:[8,10],p:90,m:'Peito',up:UPU,big:1},
{id:'pneu',n:'Puxada neutra',a:'Triângulo',s:3,r:[8,10],p:90,m:'Costas',up:UPU,big:1},
{id:'reun',n:'Remada unilateral na máquina',a:'Ou na polia baixa',s:3,r:[10,12],p:60,m:'Costas',up:UPU,big:1},
{id:'cros',n:'Crossover na polia',a:'Cabos na altura do ombro',s:2,r:[12,15],p:60,m:'Peito',up:UPI},
{id:'elsx',n:'Bi-set 1A: elevação lateral na máquina',a:'Ou polia unilateral, pegada neutra. Emende direto no face pull, sem pausa',s:3,r:[12,15],p:0,m:'Ombro lateral',up:UPI},
{id:'face',n:'Bi-set 1B: face pull na polia',a:'Corda, puxe na altura da testa. Depois dele, descanse 60 s e volte para a elevação',s:3,r:[12,15],p:60,m:'Ombro posterior',up:UPI},
{id:'bros',n:'Bi-set 2A: rosca na polia',a:'Emende direto no tríceps corda, sem pausa',s:3,r:[10,12],p:0,m:'Bíceps',up:UPI},
{id:'btri',n:'Bi-set 2B: tríceps corda',a:'Depois dele, descanse 60 s e volte para a rosca',s:3,r:[10,12],p:60,m:'Tríceps',up:UPI},
{id:'infr',n:'Abdominal infra nas paralelas',a:'Pernas flexionadas. Peso corporal: anote só as repetições',s:3,r:[12,15],p:45,m:'Abdômen',up:'',pc:1}]}];

export const CORES:[string,string,string][]=[['#e6261f','#fff','vermelha'],['#0a5cff','#fff','azul'],['#ffb400','#141518','amarela'],['#00a05a','#fff','verde'],['#4f5864','#fff','grafite'],['#7b3fe4','#fff','roxa'],['#e8590c','#fff','laranja'],['#d6247a','#fff','rosa']];
export const TIPOS:Record<TipoExercicio,[string,string]>={tronco:['Tronco (composto)',UPU],perna:['Perna (composto)',UPL],isolado:['Isolado',UPI],halter:['Halter',UPD],corpo:['Peso corporal','']};
export const MUSCULOS:string[]=['Peito','Costas','Ombro anterior','Ombro lateral','Ombro posterior','Bíceps','Tríceps','Quadríceps','Posterior de coxa','Glúteo','Adutores','Panturrilha','Abdômen','Outro'];
export const MAX_TREINOS=7,MAX_EX=30;

export const isObj=(v:Cru):v is Record<string,Cru>=>!!v&&typeof v==='object'&&!Array.isArray(v);
export const arr=(v:Cru):Cru[]=>Array.isArray(v)?v:[];
/* Todo texto digitado ou importado passa por aqui antes de virar HTML. */
export const esc=(v:Cru):string=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c as '&']));
export const txt=(v:Cru,max:number):string=>typeof v==='string'?v.slice(0,max):'';
export const int=(v:Cru,min:number,max:number,def:number):number=>{const x=Math.round(Number(v));return v!==''&&v!=null&&Number.isFinite(x)?Math.min(max,Math.max(min,x)):def};
export const linhas=(v:Cru):string[]=>arr(v).filter(x=>typeof x==='string'&&x.trim()).slice(0,20).map(x=>x.slice(0,160));
export const novoId=():string=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
export const idUnico=(id:Cru,usados:Set<string>):string=>{const ok=typeof id==='string'&&/^[a-z0-9]{1,24}$/.test(id)&&!usados.has(id)?id:novoId();usados.add(ok);return ok};
export const dataValida=(v:Cru):string=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v:'';

/* img: id do desenho ('' = escolhido pelo nome). foto: id da imagem da própria pessoa, guardada em fotos.js.
   rt: repetições como estão na ficha ("12/10/8", "1 min"). */
export const ID_FOTO=/^f[a-z0-9]{1,32}$/;
export function normEx(e:Cru,usados:Set<string>):Exercicio{const min=int(e.r&&e.r[0],1,100,10);
 return{id:idUnico(e.id,usados),n:txt(e.n,80),eq:txt(e.eq,80),a:txt(e.a,240),s:int(e.s,1,10,3),r:[min,int(e.r&&e.r[1],min,100,Math.max(min,12))],rt:txt(e.rt,24),p:int(e.p,0,600,60),
  m:MUSCULOS.includes(e.m)?e.m:'Outro',tipo:Object.prototype.hasOwnProperty.call(TIPOS,e.tipo)?e.tipo:'isolado',uni:e.uni?1:0,nv:e.nv?1:0,
  img:typeof e.img==='string'&&/^[a-z_]{1,24}$/.test(e.img)?e.img:'',foto:typeof e.foto==='string'&&ID_FOTO.test(e.foto)?e.foto:''}}
export function normTreino(t:Cru,usados:Set<string>):Treino{const min=int(t.cardio&&t.cardio[0],0,120,0),ids=new Set<string>();
 return{id:idUnico(t.id,usados),dia:txt(t.dia,4),nome:txt(t.nome,40),foco:txt(t.foco,100),c:CORES.some(x=>x[0]===t.c)?t.c:CORES[0]![0],
  cardio:[min,int(t.cardio&&t.cardio[1],min,120,min)],aq:linhas(t.aq),al:linhas(t.al),ex:arr(t.ex).filter(isObj).slice(0,MAX_EX).map(e=>normEx(e,ids))}}
/* Devolve uma ficha válida, ou null se não der para aproveitar. */
export function normPlano(p:Cru):Plano|null{if(!isObj(p))return null;const usados=new Set<string>(),treinos=arr(p.treinos).filter(isObj).slice(0,MAX_TREINOS).map(t=>normTreino(t,usados));
 return treinos.length?{titulo:txt(p.titulo,40),nome:txt(p.nome,60),obs:txt(p.obs,400),validade:dataValida(p.validade),cardioTxt:txt(p.cardioTxt,200),treinos}:null}
const tipoDe=(e:Cru):TipoExercicio=>e.pc?'corpo':e.up===UPL?'perna':e.up===UPU?'tronco':e.up===UPD?'halter':'isolado';
export const planoExemplo=():Plano=>normPlano({titulo:'Treino padrão',treinos:BASE.map(t=>Object.assign({},t,{ex:t.ex.map((e:Cru)=>Object.assign({},e,{tipo:tipoDe(e)}))}))})!;
/* Ficha de quem acabou de instalar: um treino sem exercícios (a tela inicial aparece). */
export const planoVazio=():Plano=>normPlano({treinos:[{dia:'A',nome:'Meu treino',c:CORES[0]![0]}]})!;
export const semExercicios=(p:Plano):boolean=>p.treinos.every(t=>!t.ex.length);
export const corTexto=(c:string):string=>(CORES.find(x=>x[0]===c)||CORES[0]!)[1];
export const nomeEx=(e:Exercicio):string=>e.n.trim()||'Exercício sem nome';
export const nomeTreino=(t:Treino):string=>t.nome.trim()||'Treino sem nome';
export const rotulo=(t:Treino,i:number):string=>t.dia.trim()||String(i+1);
/* "8–12", "12" ou o texto original da ficha. */
export const faixa=(a:number,b:number):string=>a===b?String(a):a+'–'+b;
export const repsTxt=(e:Exercicio):string=>e.rt.trim()||faixa(e.r[0],e.r[1]);
export const porTempo=(e:Exercicio):boolean=>/\d\s*(min|seg|s\b|'|")/i.test(e.rt);
