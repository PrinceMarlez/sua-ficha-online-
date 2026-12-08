import { MAX_EX } from '../model/plano.ts';
import { fmtD } from '../model/util.ts';
import { S, T, save, showStatus, treinoDeHoje, ui } from '../estado.ts';
import { figura } from '../view/componentes.ts';
import { head } from '../view/cabecalho.ts';
import { CORES, MAX_TREINOS, dataValida, faixa, int, linhas, nomeEx, normEx, normPlano, normTreino, novoId, planoExemplo, planoVazio } from '../model/plano.ts';
import { Fichas } from '../model/fichas.ts';
import { resumo } from '../model/registros.ts';
import { reabertos } from './treino.ts';
import { abrirFigura, descarta, todosDaFicha } from './imagens.ts';
import { render } from './render.ts';
import { NUMERICOS, campo, texto } from '../view/editor.ts';
import { abrirImportacao } from './importar.ts';
import { gerarPDF } from './pdf.ts';

/* Tela de edição da ficha. Cada mudança é salva na hora. */


export const exDoCartao=el=>{const c=el.closest('details[data-id]');return c?T()[ui.d].ex.find(e=>e.id===c.dataset.id):null};
export function redesenhaTopo(){document.getElementById('top').innerHTML=head();showStatus()}
/* Atualiza as imagens do cartão sem redesenhar a tela (o desenho automático segue o nome). */
export function redesenhaFigura(cartao,e){cartao.querySelectorAll('.mini,.thumb').forEach(el=>el.innerHTML=figura(e))}

export function mudaTexto(el){const [alvo,f]=el.dataset.f.split('.'),t=T()[ui.d];
 if(alvo==='p')S.plano[f]=f==='validade'?dataValida(el.value):el.value;
 else if(alvo==='t')t[f]=f==='aq'||f==='al'?linhas(el.value.split('\n')):el.value;
 else{const e=exDoCartao(el);if(!e)return;e[f]=el.value;const c=el.closest('details');
  if(f==='n')c.querySelector('summary .nm').textContent=nomeEx(e);
  if(f==='n'||f==='eq')redesenhaFigura(c,e)}
 save();redesenhaTopo()}

/* Números são conferidos só ao sair do campo, para não atrapalhar a digitação. */
export function mudaNumero(el){const f=el.dataset.f,t=T()[ui.d],e=exDoCartao(el);
 const par=(lim,i,min,max)=>{lim[i]=int(el.value,min,max,lim[i]);if(lim[0]>lim[1])lim[1-i]=lim[i];return lim[i]};
 let v;
 if(f==='t.cmin'||f==='t.cmax')v=par(t.cardio,f==='t.cmin'?0:1,0,120);
 else if(!e)return;
 else if(f==='e.rmin'||f==='e.rmax'){const antes=e.r.join();v=par(e.r,f==='e.rmin'?0:1,1,100);
  /* Mudou a faixa: o texto original da ficha deixa de valer. */
  if(antes!==e.r.join()){e.rt='';el.closest('details').querySelector('[data-f="e.rt"]').value=''}}
 else if(f==='e.s')v=e.s=int(el.value,1,10,e.s);
 else v=e.p=int(el.value,0,600,e.p);
 el.value=v;
 const outro={'t.cmin':['t.cmax',1],'t.cmax':['t.cmin',0],'e.rmin':['e.rmax',1],'e.rmax':['e.rmin',0]}[f];
 if(outro){const lim=f[0]==='t'?t.cardio:e.r;(el.closest('details')||el.closest('.card')).querySelector(`[data-f="${outro[0]}"]`).value=lim[outro[1]]}
 save()}

document.addEventListener('input',ev=>{const el=ev.target,f=el.dataset&&el.dataset.f;
 if(f&&!NUMERICOS.includes(f)&&el.type!=='checkbox'&&el.tagName!=='SELECT')mudaTexto(el)});
document.addEventListener('change',ev=>{const el=ev.target,f=el.dataset&&el.dataset.f;if(!f)return;
 if(NUMERICOS.includes(f))mudaNumero(el);
 else if(el.type==='checkbox'||el.tagName==='SELECT'){const e=exDoCartao(el);if(!e)return;e[f.slice(2)]=el.type==='checkbox'?(el.checked?1:0):el.value;save()}});
document.addEventListener('toggle',ev=>{const d=ev.target;if(d.dataset&&d.dataset.id){if(d.open)ui.aberto=d.dataset.id;else if(ui.aberto===d.dataset.id)ui.aberto=null}},true);

/* Ações que apagam pedem um segundo toque. */
export function confirmado(b){if(b.dataset.ok)return true;const antes=b.textContent;b.dataset.ok='1';b.textContent='Toque de novo para confirmar';
 setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;b.textContent=antes}},3000);return false}
/* Guarda o nome para o resumo continuar mostrando as cargas de exercícios removidos. */
export const arquivar=(t,e)=>{S.arquivo[t.id+'-'+e.id]=nomeEx(e)};
export const troca=(lista,a,b)=>{[lista[a],lista[b]]=[lista[b],lista[a]]};
export const salvaERedesenha=()=>{save();render()};
/* Adiciona uma ficha e passa a usá-la. A que estava em uso continua em Minhas fichas, com as cargas. */
export function adicionaFicha(nova){const copia=normPlano(JSON.parse(JSON.stringify(nova)));if(!copia)return false;
 if(!copia.nome)copia.nome=S.plano.nome;
 if(!copia.titulo.trim())copia.titulo='Ficha de '+fmtD(ui.hoje);
 if(Fichas.adiciona(S,copia,novoId)==null)return false;
 S.escolheu=true;ui.home=false;ui.d=treinoDeHoje();ui.edit=false;ui.tab='treino';ui.aberto=null;reabertos.clear();
 salvaERedesenha();scrollTo(0,0);return true}

export const ACOES={
 editar(){ui.edit=true;ui.home=false;S.escolheu=true;ui.aberto=null;save();render();scrollTo(0,0)},
 concluir(){ui.edit=false;render();scrollTo(0,0)},
 pdf(){gerarPDF()},
 importar(){abrirImportacao()},
 figura(b){const e=exDoCartao(b);if(!e)return;abrirFigura(e,todosDaFicha,salvaERedesenha,`details[data-id="${e.id}"] .thumb`)},
 exemplo(){adicionaFicha(planoExemplo())},
 /* Minhas fichas */
 fichas(){ui.home=true;ui.edit=false;ui.tab='treino';render();scrollTo(0,0)},
 abrirFicha(b){if(!Fichas.ativa(S,b.dataset.id))return;S.escolheu=true;ui.home=false;ui.tab='treino';ui.edit=false;ui.d=treinoDeHoje();ui.aberto=null;reabertos.clear();salvaERedesenha();scrollTo(0,0)},
 novaFicha(){const p=planoVazio();p.titulo='Nova ficha';p.nome=S.plano.nome;if(Fichas.adiciona(S,p,novoId)==null)return;
  S.escolheu=true;ui.home=false;ui.tab='treino';ui.edit=true;ui.d=0;ui.aberto=null;reabertos.clear();salvaERedesenha();scrollTo(0,0)},
 dupFicha(b){if(Fichas.duplica(S,b.dataset.id,novoId))salvaERedesenha()},
 delFicha(b){if(!confirmado(b))return;const r=Fichas.exclui(S,b.dataset.id,planoVazio,novoId);if(!r)return;
  /* Guarda o nome dos exercícios que só essa ficha tinha, para o resumo seguir mostrando as cargas. */
  const vivos=Fichas.nomesDeTodas(S);r.removida.treinos.forEach(t=>t.ex.forEach(e=>{if(!((t.id+'-'+e.id) in vivos))arquivar(t,e)}));
  if(r.eraAtiva){ui.d=treinoDeHoje();reabertos.clear();ui.aberto=null}
  ui.home=true;ui.edit=false;salvaERedesenha();descarta(r.removida.treinos.flatMap(t=>t.ex.map(e=>e.foto)));scrollTo(0,0)},
 cor(b){T()[ui.d].c=CORES[+b.dataset.v][0];salvaERedesenha()},
 addEx(){const t=T()[ui.d];if(t.ex.length>=MAX_EX)return;
  const e=normEx({n:'Novo exercício',s:3,r:[10,12],p:60},new Set(t.ex.map(x=>x.id)));t.ex.push(e);ui.aberto=e.id;salvaERedesenha();
  document.querySelector(`details[data-id="${e.id}"]`).scrollIntoView({block:'center'})},
 sobe(b){const l=T()[ui.d].ex,i=l.indexOf(exDoCartao(b));if(i>0){troca(l,i,i-1);salvaERedesenha()}},
 desce(b){const l=T()[ui.d].ex,i=l.indexOf(exDoCartao(b));if(i>=0&&i<l.length-1){troca(l,i,i+1);salvaERedesenha()}},
 delEx(b){const t=T()[ui.d],e=exDoCartao(b);if(!e||!confirmado(b))return;arquivar(t,e);t.ex.splice(t.ex.indexOf(e),1);salvaERedesenha()},
 esq(){if(ui.d>0){troca(T(),ui.d,ui.d-1);ui.d--;salvaERedesenha()}},
 dir(){if(ui.d<T().length-1){troca(T(),ui.d,ui.d+1);ui.d++;salvaERedesenha()}},
 addT(){const l=T();if(l.length>=MAX_TREINOS)return;
  l.push(normTreino({dia:String.fromCharCode(65+l.length),nome:'Novo treino',c:CORES[l.length%CORES.length][0],cardio:[10,15]},new Set(l.map(x=>x.id))));
  ui.d=l.length-1;salvaERedesenha();scrollTo(0,0)},
 delT(b){const l=T();if(l.length<=1||!confirmado(b))return;const t=l[ui.d];t.ex.forEach(e=>arquivar(t,e));l.splice(ui.d,1);ui.d=Math.max(0,ui.d-1);salvaERedesenha();scrollTo(0,0)}
};
document.addEventListener('click',ev=>{const b=ev.target.closest('button[data-act]');if(b&&Object.prototype.hasOwnProperty.call(ACOES,b.dataset.act))ACOES[b.dataset.act](b)});
