import { MAX_EX } from '../model/plano.ts';
import { S, ui } from '../estado.ts';
import { figura } from '../view/componentes.ts';
import { avisos } from '../view/treino.ts';
import { CORES, MAX_TREINOS, int, linhas, porTempo } from '../model/plano.ts';
import { Fichas } from '../model/fichas.ts';
import { Desenhos } from '../model/desenhos.ts';
import { Leitor } from '../model/leitor.ts';
import { avisa } from './treino.ts';
import { abrirFigura, descarta } from './imagens.ts';
import { render } from './render.ts';
import { app } from './ponte-android.ts';
import { adicionaFicha, confirmado, troca } from './editor.ts';
import { texto } from '../view/editor.ts';

/* Importação da ficha: lê o PDF (ou texto colado), mostra para conferir e só então troca a ficha.
   Estado em ui.importar: {estado: 'escolher'|'lendo'|'erro'|'revisar', texto, msg, f, destino} */
export const MAX_PDF=15*1024*1024,MAX_PAGINAS=20;
export let pdfjsPronto=null,leitura=0;

export const script=src=>new Promise((ok,erro)=>{const s=document.createElement('script');s.src=src;s.onload=ok;
 s.onerror=()=>{s.remove();erro(new Error('Não foi possível carregar o leitor de PDF.'))};document.head.appendChild(s)});
/* O pdf.js só é carregado na primeira importação. Com o "worker" carregado como script comum,
   ele roda dentro da própria página, o que funciona abrindo por file:// (como no app). */
export function carregaPdfjs(){
 if(!pdfjsPronto)pdfjsPronto=script('vendor/pdf.worker.min.js').then(()=>script('vendor/pdf.min.js'))
  .then(()=>{pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.worker.min.js';return pdfjsLib}).catch(e=>{pdfjsPronto=null;throw e});
 return pdfjsPronto}
/* Textos de cada página com a posição, no formato que o Leitor espera. */
export async function textosDoPdf(arq){const lib=await carregaPdfjs();
 /* isEvalSupported:false impede que um PDF malicioso execute código (CVE-2024-4367). Não remova. */
 /* verbosity:0: só erros; avisos de fonte não afetam a leitura do texto. */
 const tarefa=lib.getDocument({data:new Uint8Array(await arq.arrayBuffer()),isEvalSupported:false,disableFontFace:true,verbosity:0});
 try{const doc=await tarefa.promise,paginas=[];
  for(let i=1;i<=Math.min(doc.numPages,MAX_PAGINAS);i++){const pg=await doc.getPage(i),vista=pg.getViewport({scale:1}),conteudo=await pg.getTextContent();
   paginas.push(conteudo.items.filter(it=>it.str).map(it=>{const[x,y]=vista.convertToViewportPoint(it.transform[4],it.transform[5]);
    return{str:it.str,x,y,w:it.width,h:it.height||Math.hypot(it.transform[2],it.transform[3])}}))}
  return paginas}
 finally{tarefa.destroy()}}
/* O texto do PDF em linhas, para a pessoa corrigir quando o reconhecimento falhar. */
export function textoCorrido(paginas){return paginas.map(itens=>{const linhasPdf=[];
 itens.filter(i=>i.str.trim()).sort((a,b)=>a.y-b.y||a.x-b.x).forEach(i=>{const l=linhasPdf[linhasPdf.length-1];
  if(l&&Math.abs(i.y-l.y)<=i.h*.5)l.itens.push(i);else linhasPdf.push({y:i.y,itens:[i]})});
 return linhasPdf.map(l=>l.itens.sort((a,b)=>a.x-b.x).map(i=>i.str.trim()).join('  ')).join('\n')}).join('\n')}

/* ---------- Revisão ---------- */
export const repsDe=x=>Leitor.lerReps(x.reps);
/* Músculo e tipo (quanto subir a carga) saem do desenho reconhecido. */
export function classifica(e){const c=Desenhos.item(Desenhos.idDe(e)),tempo=porTempo({rt:repsDe(e).rt});
 return{m:c.m,tipo:tempo?'corpo':c.tipo==='isolado'&&/halter/i.test(e.n)?'halter':c.tipo}}
export const descansoPadrao=e=>{const t=classifica(e).tipo;return t==='tronco'||t==='perna'?90:t==='corpo'?45:60};
export function itemRevisao(x,antigos){const velho=antigos.get(Desenhos.normaliza(x.n));
 const e={n:x.n,a:x.a||'',s:x.s||3,reps:x.reps||'12',p:x.p,nv:x.nv?1:0,img:velho?velho.img:'',foto:velho?velho.foto:''};
 if(e.p==null)e.p=descansoPadrao(e);return e}
/* Imagens já escolhidas continuam nos exercícios de mesmo nome. */
export function imagensAntigas(){const mapa=new Map();
 Fichas.todas(S).slice().reverse().forEach(p=>p.treinos.forEach(t=>t.ex.forEach(e=>{if(e.img||e.foto)mapa.set(Desenhos.normaliza(e.n),e)})));
 return mapa}
export function preparaRevisao(f){const antigos=imagensAntigas(),cortes=[];
 if(f.treinos.length>MAX_TREINOS)cortes.push('Só os '+MAX_TREINOS+' primeiros treinos entram.');
 if(f.treinos.some(t=>t.ex.length>MAX_EX))cortes.push('Cada treino aceita até '+MAX_EX+' exercícios.');
 return{nome:f.nome.slice(0,60),obs:f.obs.slice(0,400),validade:f.validade,cardioTxt:f.cardioTxt.slice(0,200),sobras:f.sobras,cortes:cortes.join(' '),
  treinos:f.treinos.slice(0,MAX_TREINOS).map(t=>Object.assign({},t,{ex:t.ex.slice(0,MAX_EX).map(x=>itemRevisao(x,antigos))}))}}

export const focaTitulo=()=>{const h=document.querySelector('#view h1');if(h)h.focus({preventScroll:true})};
export function mostra(estado){if(!ui.importar)return;ui.importar=estado;render();if(ui.tab==='treino'){scrollTo(0,0);focaTitulo()}}
export function analisa(paginas,textoLido){const f=Leitor.lerFicha(paginas);
 if(f.treinos.length){mostra({estado:'revisar',f:preparaRevisao(f),destino:0});return}
 mostra({estado:'erro',texto:textoLido,msg:textoLido.trim()?'Li a ficha, mas não reconheci exercícios. Ajuste o texto abaixo, um exercício por linha, como “Supino reto 3x12”, e toque em “Ler texto”.':'Esse PDF não tem texto: parece uma foto ou um documento escaneado. Digite ou cole os exercícios abaixo.'})}
/* O nome do arquivo (sem ".pdf") vira o nome sugerido da ficha. */
export let nomeArquivo='';
export async function lePdf(arq){const vez=++leitura;nomeArquivo=arq.name.replace(/\.pdf$/i,'').replace(/[_\s]+/g,' ').trim().slice(0,40);
 if(arq.size>MAX_PDF){mostra({estado:'erro',texto:'',msg:'Esse PDF é grande demais. O limite é 15 MB.'});return}
 mostra({estado:'lendo'});
 try{const paginas=await textosDoPdf(arq);if(vez===leitura&&ui.importar)analisa(paginas,textoCorrido(paginas))}
 catch(e){if(vez!==leitura||!ui.importar)return;
  const msg=e.name==='PasswordException'?'Esse PDF tem senha. Salve uma cópia sem senha ou cole o texto abaixo.'
   :e.name==='InvalidPDFException'?'Esse arquivo não parece ser um PDF válido. Escolha outro ou cole o texto abaixo.'
   :'Não consegui ler esse PDF. Tente outro arquivo ou cole o texto abaixo.';
  console.warn('Falha ao ler o PDF:',e);mostra({estado:'erro',texto:'',msg})}}

export function abrirImportacao(){if(!ui.importar){ui.importar={estado:'escolher',texto:''};nomeArquivo=''}ui.tab='treino';ui.edit=false;render();scrollTo(0,0);focaTitulo()}
export const fotosDaRevisao=()=>ui.importar&&ui.importar.f?ui.importar.f.treinos.flatMap(t=>t.ex.map(e=>e.foto)):[];
/* Fecha sem aplicar. Quem chama redesenha a tela. */
export function fecharImportacao(){const fotos=fotosDaRevisao();leitura++;ui.importar=null;descarta(fotos)}

/* ---------- Aplicar ---------- */
export const focoDe=ex=>{const v={};ex.forEach(e=>{if(e.m!=='Outro')v[e.m]=(v[e.m]||0)+e.s});
 return Object.entries(v).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]).join(' + ')};
/* Exercícios que continuam com o mesmo nome mantêm o id, e com ele o histórico de cargas. */
export function montaFicha(f){const norm=Desenhos.normaliza,usados=new Set(),idsUsados=new Set();
 const treinos=f.treinos.map(t=>Object.assign({},t,{ex:t.ex.filter(e=>e.n.trim())})).filter(t=>t.ex.length).map((t,i)=>{
  const nomes=new Set(t.ex.map(e=>norm(e.n)));
  let antes=null,pontos=0;
  /* Procura em todas as fichas (a em uso primeiro): o treino com mais exercícios de mesmo nome mantém o id e as cargas. */
  Fichas.treinosDeTodas(S).forEach(v=>{const iguais=v.ex.filter(e=>nomes.has(norm(e.n))).length,p=iguais?iguais+(v.dia===t.dia?.5:0):0;
   if(!usados.has(v)&&!idsUsados.has(v.id)&&p>pontos){antes=v;pontos=p}});
  if(antes){usados.add(antes);idsUsados.add(antes.id)}
  const livres=antes?antes.ex.slice():[];
  const ex=t.ex.map(e=>{const k=livres.findIndex(v=>norm(v.n)===norm(e.n)),v=k>=0?livres.splice(k,1)[0]:null,reps=repsDe(e),c=classifica(e);
   return{id:v?v.id:'',n:e.n.trim(),eq:v?v.eq:'',a:e.a,s:int(e.s,1,10,3),r:reps.r,rt:reps.rt,p:int(e.p,0,600,60),nv:e.nv?1:0,img:e.img,foto:e.foto,
    m:v?v.m:c.m,tipo:v&&!porTempo(reps)?v.tipo:c.tipo,uni:v?v.uni:/unilateral|cada (?:lado|perna)|b[úu]lgar|afundo/i.test(e.n+' '+e.a)?1:0}});
  return{id:antes?antes.id:'',dia:t.dia,nome:t.nome,foco:t.foco||focoDe(ex),c:CORES[i%CORES.length][0],cardio:t.cardio,aq:t.aq,al:t.al,ex}});
 return treinos.length?{titulo:nomeArquivo,nome:f.nome.trim(),obs:f.obs,validade:f.validade,cardioTxt:f.cardioTxt,treinos}:null}

export const itemDe=el=>{const f=ui.importar.f;return el.dataset.j!=null?f.treinos[+el.dataset.t].ex[+el.dataset.j]:el.dataset.t!=null?f.treinos[+el.dataset.t]:f};
export const dentro=el=>ui.importar&&el.closest&&el.closest('.imp');
document.addEventListener('input',ev=>{const el=ev.target;if(!dentro(el))return;
 if(el.id==='colado'){ui.importar.texto=el.value;return}
 const r=el.dataset.r;if(!r||!ui.importar.f)return;const o=itemDe(el);o[r]=el.value;ui.importar.sair=false;
 if(r==='n'&&el.dataset.j!=null)el.closest('li').querySelector('.thumb').innerHTML=figura(o);
 else if(r==='nome'&&el.dataset.t!=null)el.closest('.timp').querySelector('h2').firstChild.textContent=el.value||'Treino'});
document.addEventListener('change',ev=>{const el=ev.target;if(!dentro(el))return;
 if(el.id==='pdfin'&&el.files[0])lePdf(el.files[0]);
 else if(el.id==='destino')ui.importar.destino=+el.value});
document.addEventListener('click',ev=>{const b=ev.target.closest('button[data-imp]');if(!b||!ui.importar)return;
 const acao=b.dataset.imp,i=ui.importar,t=+b.dataset.t,j=+b.dataset.j,f=i.f;
 const foca=seletor=>{const el=document.querySelector(seletor);if(el)el.focus({preventScroll:true})};
 if(acao==='cancelar'){if(i.estado==='revisar'&&!confirmado(b))return;fecharImportacao();render();scrollTo(0,0)}
 else if(acao==='ler-texto'){const texto=i.texto.trim();
  if(!texto){document.getElementById('textomsg').textContent='Cole ou digite a ficha primeiro.';return}
  analisa(Leitor.itensDeTexto(texto),i.texto)}
 else if(acao==='figura'){const e=f.treinos[t].ex[j];abrirFigura(e,()=>f.treinos.flatMap(x=>x.ex),render,`[data-imp="figura"][data-t="${t}"][data-j="${j}"]`)}
 else if(acao==='del-ex'){const[fora]=f.treinos[t].ex.splice(j,1);render();descarta([fora.foto]);foca(`[data-imp="add-ex"][data-t="${t}"]`)}
 else if(acao==='add-ex'){f.treinos[t].ex.push({n:'',a:'',s:3,reps:'12',p:60,img:'',foto:''});render();
  const novo=document.querySelector(`[data-r="n"][data-t="${t}"][data-j="${f.treinos[t].ex.length-1}"]`);novo.focus()}
 else if(acao==='del-t'){if(!confirmado(b))return;const[fora]=f.treinos.splice(t,1);i.destino=0;render();descarta(fora.ex.map(e=>e.foto));focaTitulo()}
 else if(acao==='sobra'){const alvo=f.treinos[i.destino]||f.treinos[0];if(!alvo||alvo.ex.length>=MAX_EX)return;
  const[texto]=f.sobras.splice(j,1);alvo.ex.push(itemRevisao({n:texto.replace(/^\s*\d{1,2}\s*[.)\-]?\s+/,'').slice(0,80),s:3,reps:'12'},imagensAntigas()));render();
  document.querySelector(`[data-r="n"][data-t="${f.treinos.indexOf(alvo)}"][data-j="${alvo.ex.length-1}"]`).focus()}
 else if(acao==='usar'){const nova=montaFicha(f);
  if(!nova){document.getElementById('impmsg').textContent='A ficha precisa de pelo menos um exercício com nome.';return}
  if(Fichas.total(S)>=Fichas.MAX&&Fichas.comExercicios(S.plano)){document.getElementById('impmsg').textContent='Você já tem '+Fichas.MAX+' fichas. Exclua uma em Minhas fichas para importar outra.';return}
  const fotos=fotosDaRevisao();leitura++;ui.importar=null;adicionaFicha(nova);descarta(fotos);avisa('Ficha importada e adicionada em Minhas fichas. Confira os pesos no primeiro treino.')}});
