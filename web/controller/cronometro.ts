import { fmtT } from '../model/util.ts';
import { app } from './ponte-android.ts';

export let tEnd=0,tInt=null,actx=null;
export const tbox=document.getElementById('timer'),tnum=document.getElementById('tnum'),tlabel=document.getElementById('tlabel');
export function beep(){try{if(!actx)return;[0,.35].forEach(dl=>{const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=880;g.gain.setValueAtTime(.25,actx.currentTime+dl);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+dl+.25);o.connect(g).connect(actx.destination);o.start(actx.currentTime+dl);o.stop(actx.currentTime+dl+.26)})}catch(e){}}
export function stopT(){clearInterval(tInt);tInt=null;tbox.hidden=true;tlabel.textContent='Descanso';document.body.removeAttribute('data-tm');if(app)app.screenOn(false)}
export function tick(){const left=Math.max(0,Math.ceil((tEnd-Date.now())/1000));tnum.textContent=fmtT(left);
 if(left<=0){clearInterval(tInt);tInt=null;tnum.textContent='Vai!';beep();try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}setTimeout(()=>{if(!tInt)stopT()},4000)}}
/* rotulo: "Descanso · direito" / "Descanso · esquerdo" nos exercícios unilaterais. */
export function startT(sec,rotulo='Descanso'){tlabel.textContent=rotulo;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();actx.resume&&actx.resume()}catch(e){}
 tEnd=Date.now()+sec*1000;tbox.hidden=false;document.body.setAttribute('data-tm','');if(app)app.screenOn(true);clearInterval(tInt);tInt=setInterval(tick,250);tick()}
/* +15 s no descanso em andamento. */
export function maisTempo(){tEnd=Math.max(tEnd,Date.now())+15000;if(app)app.screenOn(true);if(!tInt)tInt=setInterval(tick,250);tick()}
