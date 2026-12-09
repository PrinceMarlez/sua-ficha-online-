import { dataBR, dayKey, marcada, meia, temKg } from '../model/util.ts';
import { S, TABS, armazenamentoOk, save, ui } from '../estado.ts';
import { Fichas } from '../model/fichas.ts';
import { Historico } from '../model/historico.ts';
import { Desenhos } from '../model/desenhos.ts';
import { exDe, ladoAtual, resumo, serieAtual, setK, setsOf, sugestao } from '../model/registros.ts';
import { avisa, concluirTreino, derive, deriveMed, fill, reabertos } from './treino.ts';
import { abrirFigura, dlg, fotosProntas, janela, todosDaFicha } from './imagens.ts';
import { render, retomar } from './render.ts';
import { app } from './ponte-android.ts';
import { maisTempo, startT, stopT } from './cronometro.ts';
import { backup, bkmsg, restaurar } from './backup.ts';
import { confirmado, redesenhaTopo } from './editor.ts';
import { alternaTema } from '../model/tema.ts';
import { campo, texto } from '../view/editor.ts';
import { fecharImportacao } from './importar.ts';
import { gerarPDF } from './pdf.ts';

document.addEventListener('input',ev=>{const el=ev.target;if(!el.dataset||!el.dataset.k||el.type==='checkbox')return;setK(el.dataset.k,el.value.trim());derive()});
document.addEventListener('change',ev=>{const el=ev.target;if(el.type==='checkbox'&&el.dataset.k)setK(el.dataset.k,el.checked)});
/* Outra data de avaliação: abre os campos daquele dia. */
document.addEventListener('change',ev=>{const el=ev.target;if(el.id!=='meddata')return;ui.dataMed=/^\d{4}-\d{2}-\d{2}$/.test(el.value)&&el.value<=ui.hoje&&el.value!==ui.hoje?el.value:'';render()});
document.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b||dlg.contains(b))return;
 if(b.dataset.met){ui.metrica=b.dataset.met;deriveMed();const nb=document.querySelector(`[data-met="${b.dataset.met}"]`);if(nb)nb.focus();return}
 if(b.dataset.medIr!=null){ui.dataMed=b.dataset.medIr;render();return}
 if(b.dataset.mes){ui.mes=Historico.somaMes(ui.mes||ui.hoje.slice(0,7),+b.dataset.mes);render();const nb=document.querySelector(`[data-mes="${b.dataset.mes}"]:not(:disabled)`)||document.querySelector('[data-mes]:not(:disabled)');if(nb)nb.focus()}
 else if(b.dataset.d){ui.d=+b.dataset.d;render();scrollTo(0,0)}
 /* Uma importação em andamento continua lá ao voltar para a aba Treino. */
 else if(b.dataset.tab){ui.tab=b.dataset.tab;ui.edit=false;try{history.replaceState(null,'','#'+ui.tab)}catch(e){}render();scrollTo(0,0)}
 else if(b.dataset.fig){const key=b.dataset.fig,e=exDe(key);if(e)abrirFigura(e,todosDaFicha,()=>{save();render()},`[data-fig="${key}"]`)}
 else if(b.dataset.rest)startT(+b.dataset.rest);
 else if(b.dataset.serie){const key=b.dataset.serie,e=exDe(key),j=e?serieAtual(e,key):-1;if(j<0)return;
  /* Sem carga digitada, grava a que o campo está mostrando. */
  const o=setsOf(ui.hoje,key)[j]||{},s='s|'+ui.hoje+'|'+key+'|'+j+'|',kg=temKg(o)?'':sugestao(key,j);if(kg)setK(s+'kg',kg);
  /* Unilateral: o 1º toque fecha o lado direito (d) e já inicia o descanso dele; a série só é marcada (f) no 2º toque, o esquerdo. */
  const lado=ladoAtual(e,key);
  if(lado==='D'){setK(s+'d','1');try{navigator.vibrate&&navigator.vibrate(30)}catch(x){}fill();derive();if(e.p>0)startT(e.p,'Descanso · direito');return}
  if(o.c==='1')setK(s+'c','r');
  setK(s+'f','1');try{navigator.vibrate&&navigator.vibrate(30)}catch(x){}fill();derive();if(e.p>0)startT(e.p,lado==='E'?'Descanso · esquerdo':undefined)}
 else if(b.dataset.desfaz){const key=b.dataset.desfaz,e=exDe(key),cur=setsOf(ui.hoje,key);let j=-1;cur.forEach((o,i)=>{if(marcada(o)||meia(o))j=i});if(j<0)return;
  const s='s|'+ui.hoje+'|'+key+'|'+j+'|',o=cur[j];
  /* Unilateral desfaz um lado por vez: série completa volta para o esquerdo; só com o direito feito, volta para o direito. */
  if(e&&e.uni&&o.d&&marcada(o)){if(o.c==='r')setK(s+'c','1');else{setK(s+'f','');setK(s+'r','')}}
  else if(!marcada(o)){setK(s+'d','');if(o.c!=='1'&&o.kg===sugestao(key,j))setK(s+'kg','')}
  /* Série que já era de um treino concluído volta para o histórico, sem ser apagada. */
  else if(o.c==='r')setK(s+'c','1');else{setK(s+'f','');setK(s+'r','');
   /* A carga que só repetia o preenchimento sai junto, para um toque errado não entrar no histórico. */
   if(o.kg===sugestao(key,j))setK(s+'kg','')}
  fill();derive()}
 else if(b.id==='fim')concluirTreino(b);
 else if(b.dataset.abre){const k=b.dataset.abre;if(reabertos.has(k))reabertos.delete(k);else reabertos.add(k);derive()}
 else if(b.dataset.tema!=null){alternaTema();redesenhaTopo()}
 else if(b.id==='tplus')maisTempo()
 else if(b.id==='tstop')stopT();
 else if(b.id==='bkp')backup();
 else if(b.id==='relpdf')gerarPDF(true);
 else if(b.id==='rstbtn'){if(confirmado(b))document.getElementById('rst').click()}
 else if(b.id==='copy'){const t=resumo(),out=document.getElementById('copyout');
  try{if(app)app.copy(t);else await navigator.clipboard.writeText(t);b.textContent='Copiado. Cole no WhatsApp do professor'}catch(e){out.innerHTML='<p class="text-[14px] text-mut">Não deu para copiar direto. Selecione o texto abaixo:</p><textarea class="w-full min-h-[180px] mt-2.5 p-2.5 border border-line bg-field text-ink rounded-r1 font-mono text-[14px] leading-[1.4]" readonly></textarea>';out.querySelector('textarea').value=t}}});
document.addEventListener('change',ev=>{const inp=ev.target;if(inp.id!=='rst'||!inp.files[0])return;const fr=new FileReader();
 fr.onload=()=>{restaurar(fr.result).catch(()=>bkmsg('Esse arquivo não é um backup válido.'));inp.value=''};fr.readAsText(inp.files[0])});
/* Minhas fichas: opção de abrir direto na ficha em uso e nome de cada ficha (sem redesenhar, para não perder o foco). */
document.addEventListener('change',ev=>{const el=ev.target;if(el.id==='abrirNaFicha'){S.abrirNaFicha=el.checked;save()}});
document.addEventListener('input',ev=>{const el=ev.target,id=el.dataset&&el.dataset.ficha;if(!id)return;
 const p=id===S.fichaId?S.plano:(S.fichas.find(f=>f.id===id)||{}).plano;if(!p)return;
 p.titulo=el.value.slice(0,40);save();const h=document.getElementById('ft-'+id);if(h)h.textContent=Fichas.tituloDe(p)});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(TABS.includes(h)&&h!==ui.tab){ui.tab=h;render()}});
document.addEventListener('focusout',()=>setTimeout(derive,0));
/* Tocar no campo seleciona a carga preenchida, para digitar a nova por cima. */
document.addEventListener('focusin',ev=>{const el=ev.target;if(el.dataset&&String(el.dataset.k).startsWith('s|'))setTimeout(()=>{if(el===document.activeElement)el.select()},0)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)retomar()});
window.retomar=retomar;
/* Botão Voltar do Android: fecha a janela, volta para a aba Treino, sai da importação ou do editor; só então fecha o app. */
window.voltar=()=>{if(dlg.open){dlg.close();return true}
 if(ui.tab!=='treino'){ui.tab='treino';try{history.replaceState(null,'','#treino')}catch(e){}}
 else if(ui.importar){
  /* Para não perder uma revisão por engano, o primeiro toque só avisa. */
  if(ui.importar.estado==='revisar'&&!ui.importar.sair){ui.importar.sair=true;
   const m=document.getElementById('impmsg');m.textContent='Toque em Voltar de novo para descartar a importação.';m.scrollIntoView({block:'center'});return true}
  fecharImportacao()}
 else if(ui.edit)ui.edit=false;else return false;
 render();scrollTo(0,0);return true};
window.backupSalvo=(ok,msg)=>{if(ok){S.ultimoBackup=dayKey();save();const u=document.getElementById('bkultimo');if(u)u.textContent='Último backup: '+dataBR(S.ultimoBackup)+'.'}
 bkmsg(ok?msg||'Backup salvo.':'Não deu para salvar o backup.')};

document.head.insertAdjacentHTML('beforeend','<style>'+Desenhos.css+'</style>');
render();
fotosProntas.then(n=>{if(n>0&&!ui.edit)render()});

if(!armazenamentoOk()){const el=document.getElementById('st');if(el){el.textContent='Atenção: não está salvando.';el.setAttribute('data-erro','')}}
