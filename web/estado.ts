import { OLD, dayKey, has, isDate } from './model/util.ts';
import { arr, isObj, normPlano, novoId, planoExemplo, planoVazio, txt } from './model/plano.ts';
import { Fichas } from './model/fichas.ts';
import { limpaMedida, limpaPerfil, perfilVazio, temValor } from './model/avaliacao.ts';

export const KEY='pm-ficha2';
/* plano é a ficha em uso; fichas guarda as outras. escolheu: já escolheu uma ficha. abrirNaFicha: abre direto na ficha em uso (senão, em Minhas fichas). */
export const S={plano:planoVazio(),fichaId:novoId(),fichas:[],escolheu:false,abrirNaFicha:true,ultimoBackup:'',arquivo:{},logs:{},medidas:{},perfil:perfilVazio(),config:{check:{}}};
export const T=()=>S.plano.treinos;
/* Só devolve plano e arquivo se o backup os tiver, para um backup antigo não apagar a ficha atual. */
export function parse(c){if(!isObj(c))return null;const out={logs:{},medidas:{},config:{check:{}}};
 if(isObj(c.logs)){const m=isObj(c.medidas)?c.medidas:{};
  Object.keys(c.logs).forEach(k=>{if(isDate(k)&&isObj(c.logs[k]))out.logs[k]=c.logs[k]});
  Object.keys(m).forEach(k=>{const x=isDate(k)?limpaMedida(m[k]):null;if(x&&temValor(x))out.medidas[k]=x})}
 else if(isObj(c.weeks)){for(let i=1;i<=8;i++){const s=c.weeks[i]&&c.weeks[i].sets,m=c.medidas&&c.medidas.w&&c.medidas.w[i];
   if(isObj(s)&&Object.values(s).some(a=>arr(a).some(has)))out.logs[OLD+i]=s;
   if(isObj(m)&&(m.peso||m.cint))out.medidas[OLD+i]=limpaMedida(m)}}
 else return null;
 if(isObj(c.perfil))out.perfil=limpaPerfil(c.perfil);
 if(isObj(c.config)&&isObj(c.config.check))out.config.check=c.config.check;
 const p=normPlano(c.plano);if(p)out.plano=p;
 const a=normPlano(c.planoAnterior);if(a)out.planoAnterior=a;
 const ok=id=>typeof id==='string'&&/^[a-z0-9]{1,24}$/.test(id);
 if(Array.isArray(c.fichas)){const ids=new Set();out.fichas=c.fichas.slice(0,Fichas.MAX-1).map(f=>{const p=isObj(f)&&ok(f.id)&&!ids.has(f.id)?normPlano(f.plano):null;if(p)ids.add(f.id);return p?{id:f.id,plano:p}:null}).filter(Boolean)}
 if(ok(c.fichaId))out.fichaId=c.fichaId;
 if(typeof c.escolheu==='boolean')out.escolheu=c.escolheu;
 if(typeof c.abrirNaFicha==='boolean')out.abrirNaFicha=c.abrirNaFicha;
 if(typeof c.ultimoBackup==='string'&&isDate(c.ultimoBackup))out.ultimoBackup=c.ultimoBackup;
 if(isObj(c.arquivo)){out.arquivo={};Object.keys(c.arquivo).forEach(k=>{if(/^[a-z0-9]+-[a-z0-9]+$/.test(k))out.arquivo[k]=txt(c.arquivo[k],80)})}
 return out}
/* Dados salvos sem ficha são de versões antigas, que usavam a ficha de exemplo. */
try{const c=parse(JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('pm-ficha')||'null'));if(c){if(!c.plano)c.plano=planoExemplo();Fichas.migra(c,novoId);Object.assign(S,c)}}catch(e){}

/* Abre o treino cujo rótulo é o dia de hoje; se não houver, o primeiro. */
export const treinoDeHoje=()=>{const hoje=['DOM','SEG','TER','QUA','QUI','SEX','SÁB'][new Date(Date.now()-4*36e5).getDay()];
 return Math.max(0,T().findIndex(t=>t.dia.trim().toUpperCase().replace('SAB','SÁB')===hoje))};
export const TABS=['treino','medidas','guia'];
/* home: tela Minhas fichas. Abre nela na primeira vez, ou sempre se a pessoa desligou "abrir direto na ficha". */
export const ui={tab:'treino',d:treinoDeHoje(),hoje:dayKey(),edit:false,importar:null,home:!(S.abrirNaFicha&&S.escolheu),aberto:null,dataMed:'',metrica:'peso'};
if(TABS.includes(location.hash.slice(1)))ui.tab=location.hash.slice(1);

let storeOk=false;try{localStorage.setItem('pm-t','1');storeOk=localStorage.getItem('pm-t')==='1'}catch(e){}
export function showStatus(){const el=document.getElementById('st');if(el){el.textContent=storeOk?'Salvo neste celular':'Não está salvando';el.toggleAttribute('data-erro',!storeOk)}}
export function save(){try{localStorage.setItem(KEY,JSON.stringify(S));storeOk=true}catch(e){storeOk=false}showStatus()}
/* O app.js (ainda global) precisa saber se o armazenamento funciona; storeOk fica privado ao módulo. */
export const armazenamentoOk=()=>storeOk;
