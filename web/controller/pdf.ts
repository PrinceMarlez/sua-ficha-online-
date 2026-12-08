import { dayKey } from '../model/util.ts';
import { app } from './ponte-android.ts';
import { fichaHTML, folha } from '../view/pdf-impressao.ts';
import { relatorioHTML } from '../view/relatorio.ts';

export function gerarPDF(relatorio=false){const html=relatorio?relatorioHTML():fichaHTML(),nome=(relatorio?'Avaliação física ':'Ficha de treino ')+dayKey();
 if(app&&app.printSheet){app.printSheet(html,nome);return}
 const antigo=document.getElementById('folha');if(antigo)antigo.remove();
 const f=document.createElement('iframe');f.id='folha';f.title='Ficha para impressão';f.style.cssText='position:fixed;width:0;height:0;border:0';
 f.onload=()=>{f.contentWindow.focus();f.contentWindow.print()};f.srcdoc=html;document.body.appendChild(f)}
