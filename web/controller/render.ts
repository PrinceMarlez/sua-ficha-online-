import { dayKey } from '../model/util.ts';
import { T, showStatus, treinoDeHoje, ui } from '../estado.ts';
import { head, telaInicial } from '../view/cabecalho.ts';
import { vFichas } from '../view/fichas.ts';
import { vTreino } from '../view/treino.ts';
import { vMedidas } from '../view/medidas.ts';
import { vGuia } from '../view/guia.ts';
import { corTexto } from '../model/plano.ts';
import { derive, fill, reabertos } from './treino.ts';
import { app } from './ponte-android.ts';
import { vEditor } from '../view/editor.ts';
import { vImportar } from '../view/importar.ts';

/* ---------- Telas ---------- */

export function render(){ui.d=Math.min(ui.d,T().length-1);const d=T()[ui.d],t=ui.tab==='treino',dia=t&&!ui.importar&&!telaInicial();
 document.body.style.setProperty('--ac',dia?d.c:'#e6261f');document.body.style.setProperty('--on',dia?corTexto(d.c):'#fff');
 document.getElementById('top').innerHTML=head();
 document.getElementById('view').innerHTML=!t?(ui.tab==='medidas'?vMedidas():vGuia()):ui.importar?vImportar():ui.edit?vEditor():telaInicial()?vFichas():vTreino();
 document.querySelectorAll('nav [data-tab]').forEach(b=>{if(b.dataset.tab===ui.tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 fill();derive();showStatus()}
/* Ao voltar para o app em outro dia, abre o treino do novo dia. */
export function retomar(){const k=dayKey();if(k===ui.hoje)return;ui.hoje=k;reabertos.clear();if(!ui.edit)ui.d=treinoDeHoje();render()}
