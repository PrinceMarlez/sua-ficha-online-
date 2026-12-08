import { Fichas } from '../model/fichas.ts';
import { S, T, ui } from '../estado.ts';
import { esc, nomeEx } from '../model/plano.ts';
import { Desenhos } from '../model/desenhos.ts';
import { Fotos } from '../model/fotos.ts';
import { anterior } from '../model/registros.ts';
import { acoes, btn, btnP, btnPerigo, entrada, nota, rotuloCampo, rotuloTexto } from '../view/componentes.ts';

const FECHAR='shrink-0 min-h-12 px-4 py-1.5 border border-line bg-field rounded-full font-semibold active:bg-press';
const CABECA='sticky top-0 z-2 flex gap-2.5 items-center justify-between bg-card pt-3 pb-2',TITULO='font-cond text-[24px] leading-[1.1] font-bold [overflow-wrap:anywhere]';
const PALCO='grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] h-[min(300px,42dvh)] bg-palco rounded-r2 overflow-hidden';
const ARQ=btnP.replace('block ','relative grid place-items-center cursor-pointer ');

/* ---------- Imagem do exercício ---------- */
export const todosDaFicha=()=>T().flatMap(t=>t.ex);
/* Ids de imagem ainda usados na ficha atual, na anterior ou na importação em revisão. */
export const fotosEmUso=()=>[...Fichas.todas(S),ui.importar&&ui.importar.f].filter(Boolean).flatMap(p=>p.treinos.flatMap(t=>t.ex.map(e=>e.foto))).filter(Boolean);
export const descarta=ids=>{const uso=new Set(fotosEmUso());[...new Set(ids)].filter(id=>id&&!uso.has(id)).forEach(id=>Fotos.apagar(id))};

export const dlg=document.getElementById('dlg');
export const semMovimento=matchMedia('(prefers-reduced-motion: reduce)');
export let janela=null; // {e, lista, mudou, volta, escolhendo, pausado}
export let quadro=0;
export const paraAnimacao=()=>{cancelAnimationFrame(quadro);quadro=0};
/* O boneco vai do início ao fim do movimento e volta, a cada 2,6 s. */
export function anima(){paraAnimacao();const alvo=dlg.querySelector('[data-anima]');if(!alvo)return;const id=alvo.dataset.anima;let antes=0,tempo=0;
 const passo=agora=>{if(!alvo.isConnected||!dlg.open)return;
  if(!janela.pausado){tempo+=antes?agora-antes:0;alvo.innerHTML=Desenhos.svg(id,(1-Math.cos(tempo/2600*2*Math.PI))/2)}
  antes=agora;quadro=requestAnimationFrame(passo)};
 quadro=requestAnimationFrame(passo)}

/* Mesma imagem para todos os exercícios com o mesmo nome (ex.: "Prancha" em dois treinos). */
export function aplicaImagem(campos){const{e,lista}=janela,nome=Desenhos.normaliza(e.n),antigas=[];
 lista().filter(x=>x===e||(nome&&Desenhos.normaliza(x.n)===nome)).forEach(x=>{antigas.push(x.foto);Object.assign(x,campos)});
 janela.mudou();descarta(antigas)}

export function desenhaJanela(msg=''){const{e,escolhendo}=janela,id=Desenhos.idDe(e),url=e.foto&&Fotos.url(e.foto),nome=nomeEx(e);
 if(escolhendo){dlg.innerHTML=`<div class="${CABECA}"><h2 class="${TITULO}" id="dlgt">Escolher desenho</h2><button type="button" class="${FECHAR}" data-fig-acao="voltar">Voltar</button></div>
  <label class="${rotuloCampo}"><span class="${rotuloTexto}">Procurar</span><input class="${entrada}" type="search" id="busca" placeholder="Ex.: supino, rosca, leg" autocomplete="off"></label>
  <button type="button" class="${btn}" data-pick="">Automático (pelo nome)</button>
  <div class="grade grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2 mt-2.5">${Desenhos.lista().map(c=>`<button type="button" class="grid grid-rows-[76px_auto] gap-1 justify-items-center content-start px-1 py-1.5 border-2 border-line bg-palco rounded-xl aria-pressed:border-ac [&_svg]:w-[76px]! active:bg-press" data-pick="${c.id}" data-nome="${esc(Desenhos.normaliza(c.nome+' '+c.m))}" aria-pressed="${!url&&e.img===c.id}">${Desenhos.svg(c.id)}<span class="font-sans text-[12px] leading-[1.2] font-medium">${esc(c.nome)}</span></button>`).join('')}</div><p class="${nota} mt-2.5" id="buscamsg" role="status"></p>`;
  return}
 const parado=semMovimento.matches,move=!url&&Desenhos.anima(id),c=Desenhos.item(id);
 const palco=url?`<div class="${PALCO}"><img class="block size-full object-contain" src="${url}" alt="Sua imagem para ${esc(nome)}"></div>`
  :move&&parado?`<div class="grid grid-cols-2 gap-0 p-2 bg-palco rounded-r2 overflow-hidden">${[[0,'Início'],[1,'Fim']].map(([k,t])=>`<figure class="text-center text-[14px] text-mut [&_svg]:h-auto! [&_svg]:aspect-square">${Desenhos.svg(id,k)}<figcaption>${t}</figcaption></figure>`).join('')}</div>`
  :`<div class="${PALCO}" role="img" aria-label="Desenho do movimento: ${esc(c.nome)}"><div class="size-full" ${move?`data-anima="${id}"`:''}>${Desenhos.svg(id)}</div></div>`;
 dlg.innerHTML=`<div class="${CABECA}"><h2 class="${TITULO}" id="dlgt">${esc(nome)}</h2><button type="button" class="${FECHAR}" data-fig-acao="fechar">Fechar</button></div>${palco}
  <p class="${nota} mt-2.5">${url?'Imagem escolhida por você.':id==='generico'?'Ainda não há desenho para este nome. Escolha um ou use a sua imagem.':esc(c.nome)+(c.m!=='Outro'?' · '+esc(c.m):'')+'. Desenho ilustrativo: o aparelho da sua academia pode ser diferente.'}</p>
  ${move&&!parado?`<button type="button" class="${btn}" data-fig-acao="pausa">${janela.pausado?'Continuar movimento':'Pausar movimento'}</button>`:''}
  <div class="${acoes}"><label class="${ARQ}">Usar minha imagem<input class="absolute inset-0 size-full opacity-0 cursor-pointer text-[0px]" type="file" id="fotoin" accept="image/*"></label>
  <button type="button" class="${btn}" data-fig-acao="escolher">Escolher desenho</button></div>
  ${e.foto?'<button type="button" class="${btnPerigo}" data-fig-acao="remover">Remover minha imagem</button>':''}
  <p class="${nota} mt-2.5" id="figmsg" role="status">${esc(msg)}</p>`;
 anima()}

/* mudou() salva e redesenha a tela de trás; volta é o seletor do botão que abriu a janela. */
export function abrirFigura(e,lista,mudou,volta){janela={e,lista,mudou,volta};desenhaJanela();if(!dlg.open)dlg.showModal();anima()}
/* O aviso de fechamento chega com atraso: se a janela já foi reaberta, não mexe nela. */
dlg.addEventListener('close',()=>{if(dlg.open)return;paraAnimacao();const volta=janela&&janela.volta;janela=null;dlg.innerHTML='';const b=volta&&document.querySelector(volta);if(b)b.focus({preventScroll:true})});
dlg.addEventListener('click',ev=>{if(ev.target===dlg){dlg.close();return}const b=ev.target.closest('button');if(!b||!janela)return;const acao=b.dataset.figAcao;
 if(b.dataset.pick!=null){aplicaImagem({img:b.dataset.pick,foto:''});janela.escolhendo=false;desenhaJanela('Desenho trocado.');dlg.querySelector('[data-fig-acao="escolher"]').focus()}
 else if(acao==='fechar')dlg.close();
 else if(acao==='escolher'){janela.escolhendo=true;paraAnimacao();desenhaJanela();dlg.scrollTop=0;dlg.querySelector('[data-fig-acao="voltar"]').focus()}
 else if(acao==='voltar'){janela.escolhendo=false;desenhaJanela();dlg.querySelector('[data-fig-acao="escolher"]').focus()}
 else if(acao==='pausa'){janela.pausado=!janela.pausado;b.textContent=janela.pausado?'Continuar movimento':'Pausar movimento'}
 else if(acao==='remover'){aplicaImagem({foto:''});desenhaJanela('Imagem removida.');dlg.querySelector('#fotoin').focus()}});
dlg.addEventListener('input',ev=>{if(ev.target.id!=='busca')return;const q=Desenhos.normaliza(ev.target.value);let n=0;
 dlg.querySelectorAll('.grade button').forEach(b=>{b.hidden=!b.dataset.nome.includes(q);if(!b.hidden)n++});
 dlg.querySelector('#buscamsg').textContent=n?'':'Nenhum desenho com esse nome.'});
dlg.addEventListener('change',async ev=>{const inp=ev.target;if(inp.id!=='fotoin'||!inp.files[0]||!janela)return;const atual=janela,msg=dlg.querySelector('#figmsg');
 msg.textContent='Preparando a imagem…';
 try{await fotosProntas;const foto=await Fotos.adicionar(inp.files[0]);
  if(janela!==atual){descarta([foto]);return}
  aplicaImagem({foto});desenhaJanela('Imagem salva.')}
 catch(e){if(janela===atual)msg.textContent=e.message}
 inp.value=''});
/* As imagens da pessoa chegam depois do primeiro desenho da tela. */
export const fotosProntas=Fotos.abrir();
