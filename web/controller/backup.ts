import { dayKey } from '../model/util.ts';
import { S, parse, save, treinoDeHoje, ui } from '../estado.ts';
import { novoId, planoExemplo, semExercicios } from '../model/plano.ts';
import { Fichas } from '../model/fichas.ts';
import { Fotos } from '../model/fotos.ts';
import { fotosEmUso, fotosProntas } from './imagens.ts';
import { render } from './render.ts';
import { app } from './ponte-android.ts';
import { texto } from '../view/editor.ts';

export function bkmsg(t){const m=document.getElementById('bkmsg');if(m)m.textContent=t}
/* "fotos" fica fora de "data" para versões antigas continuarem lendo o resto. */
export function backup(){const name='treino-backup-'+dayKey()+'.json',json=JSON.stringify({app:'ficha-prince',v:3,data:S,fotos:Fotos.exportar(fotosEmUso())});
 if(app){app.saveBackup(name,json);return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);backupSalvo(true,'Backup salvo na pasta Downloads.')}
export async function restaurar(texto){const j=JSON.parse(texto),c=parse(j&&j.data);if(!c)throw new Error('inválido');
 if(!c.plano&&semExercicios(S.plano))c.plano=planoExemplo();
 /* Backup com ficha substitui todas as fichas; um backup antigo sem ficha mantém as atuais. */
 if(c.plano)Fichas.migra(c,novoId);
 await fotosProntas;const falhas=await Fotos.importar(j.fotos);
 delete c.ultimoBackup;Object.assign(S,c);ui.d=treinoDeHoje();ui.home=!(S.abrirNaFicha&&S.escolheu);save();render();
 bkmsg(falhas?'Backup restaurado, mas nem todas as imagens puderam ser guardadas ('+falhas+').':'Backup restaurado.')}
