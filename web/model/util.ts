import { isObj } from './plano.ts';

export const NOME_APP='Sua Ficha Digital';
export const fmtT=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
export const num=v=>{const x=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(x)?x:null};
export const fm=x=>x.toLocaleString('pt-BR',{maximumFractionDigits:1});
export const has=o=>o&&typeof o==='object'&&(String(o.kg||'').trim()||String(o.r||'').trim()||o.f||o.d);
/* Série feita: marcada no botão de séries, ou com reps anotadas (registros de antes da v1.6). */
export const feita=o=>!!(isObj(o)&&(o.f||String(o.r||'').trim()));
/* Série marcada na rodada atual. c='1': é de um treino já concluído (fica no histórico, mas a tela reabre); c='r': marcada de novo no mesmo dia. */
export const marcada=o=>feita(o)&&o.c!=='1';
/* Exercício unilateral com o lado direito feito e o esquerdo por fazer (d="1"). A série só conta como marcada depois do segundo lado. */
export const meia=o=>!!(isObj(o)&&o.d&&!marcada(o));
export const temKg=o=>!!(isObj(o)&&String(o.kg||'').trim());
export const mins=d=>Math.round(d.ex.reduce((t,e)=>t+e.s*((e.uni?80:40)+e.p*(e.uni?2:1)),0)/60+7+(d.cardio[0]+d.cardio[1])/2+5);

/* O dia de treino vira às 4h, para um treino depois da meia-noite não se dividir em dois. */
export const pad=n=>String(n).padStart(2,'0');
export const dayKey=t=>{const x=new Date((t==null?Date.now():t)-4*36e5);return x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate())};
/* Registros do backup antigo não têm data: entram como 0000-00-0N e ficam antes de qualquer data real. */
export const OLD='0000-00-0';
export const isDate=k=>/^\d{4}-\d{2}-\d{2}$/.test(k);
export const isOld=k=>k.startsWith(OLD);
export const fmtD=k=>isOld(k)?'Antigo '+k.slice(-1):k.slice(8)+'/'+k.slice(5,7)+(k.slice(0,4)===dayKey().slice(0,4)?'':'/'+k.slice(2,4));
export const dataBR=k=>k.split('-').reverse().join('/');
