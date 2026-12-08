/* Interpreta uma ficha de treino a partir de textos com posição (do PDF ou colados).
   Sem DOM: roda no app e nos testes (node --test).
   Item: {str, x, y, w, h}, com y crescendo para baixo. */
export const Leitor=(()=>{
 const REP="(?:\\d{1,3}(?:\\s*(?:min(?:utos?)?|seg(?:undos?)?|s(?![\\p{L}])|''|\"|”|″|'|′))?|falha|m[aá]x(?:imo)?\\.?)";
 const JUNTA="(?:\\/|\\+|\\.(?=\\d)|-|–|a(?![\\p{L}])|à|até)";
 const SERIE=new RegExp("(?<![\\d,.])(\\d{1,2})\\s*(?:[x×]|s[ée]ries?(?:\\s*(?:de|x|-|–|:))?)\\s*("+REP+"(?:\\s*"+JUNTA+"\\s*"+REP+")*)(?:\\s*(?:repeti[çc][õo]es|reps?\\.?)(?![\\p{L}]))?",'giu');
 const SO_REPS=new RegExp('^'+REP+'(?:\\s*'+JUNTA+'\\s*'+REP+')*(?:\\s*(?:repeti[çc][õo]es|reps?\\.?))?$','iu');
 const DESCANSO=/^(?:(?:desc(?:anso|\.)?|intervalo|int\.|pausa|rest)\s*:?\s*)?(\d{1,3})\s*(?:(?:a|-|–|\/)\s*\d{1,3}\s*)?(segundos?|seg|s|''|"|”|″|minutos?|min|m|'|′|:)\s*(\d{2})?\s*(?:(?:de\s+)?(?:desc(?:anso|\.)?|intervalo|pausa))?$/i;

 const TITULOS={serie:/^(s[ée]ries?\.?|sets?)$/i,reps:/^(reps?\.?|repeti[çc][õo]es)$/i,desc:/^(desc\.?|descanso|intervalo|pausa)$/i,
  outro:/^(exerc[íi]cios?|movimentos?|equipamentos?|obs\.?|observa[çc](?:ão|ões)|m[ée]todo|carga|kg|n[ºo°]?\.?)$/i};
 const tipoTitulo=t=>Object.keys(TITULOS).find(k=>TITULOS[k].test(t.trim()))||'';

 const DIAS=/^(segunda|ter[çc]a|quarta|quinta|sexta|s[áa]bado|domingo)(?:\s*-?\s*feira)?(?![\p{L}])\s*(?:[-–—:|(·•]\s*)?(.*)$/iu;
 const TREINO=/^(treino|ficha|s[ée]rie|dia|workout)\s*[-–—:]?\s*([a-h]|[1-7])(?![\p{L}\d])\s*(?:[-–—:|(·•]\s*)?(.*)$/iu;
 const GRUPO='(?:peit(?:o|oral)|costas|dorsais|pernas?|ombros?|delt[óo]ides?|bra[çc]os?|b[íi]ceps|tr[íi]ceps|gl[úu]teos?|abd[ôo]men|abdominais|quadr[íi]ceps|posterior(?:es)?(?: de coxa)?|panturrilhas?|adutores|inferiores|superiores|empurrar|puxar|full ?body|corpo todo)';
 const GRUPOS=new RegExp('^(?:treino\\s+(?:de\\s+)?)?'+GRUPO+'(?:\\s*(?:e|\\+|,|\\/|&|-|–)\\s*'+GRUPO+')*(?:\\s+[a-d])?$','i');
 const LETRA=new RegExp('^([a-g])\\s*[-–:)]\\s*('+GRUPO+'.*)$','i');
 const SEMANA={segunda:'SEG',terça:'TER',terca:'TER',quarta:'QUA',quinta:'QUI',sexta:'SEX',sábado:'SÁB',sabado:'SÁB',domingo:'DOM'};

 const META=[
  ['nome',/^(?:alun[oa]|nome(?:\s+d[oa]\s+alun[oa])?|cliente|atleta)\s*:\s*(.*)$/i],
  ['al',/^alongamentos?\s*:\s*(.*)$/i],
  ['aq',/^aquecimento\s*:\s*(.*)$/i],
  ['cardio',/^(?:cardio|aer[óo]bico)s?(?![\p{L}])\s*(?::\s*(.*)|[-–]?\s*(\d.*min.*))$/iu],
  ['obs',/^(dor(?:es)?\s*(?:\/|ou|e)\s*les(?:ão|ões)|les(?:ão|ões)|patologias?|restri[çc](?:ão|ões)|objetivo|observa[çc](?:ão|ões)|obs\.?)\s*:\s*(.*)$/i],
  ['validade',/^(?:validade(?:\s+do\s+treino)?|v[áa]lid[oa]\s+at[ée]|vencimento)\s*:?\s*(.*)$/i],
  ['ignora',/^(?:data(?:\s+d[ae]\s+[\p{L}]+)?|professor(?:a)?(?:\s+[\p{L}]+)?|personal|instrutor(?:a)?|idade|peso|altura|cref|in[íi]cio)\s*:.*$/iu]];
 const RODAPE=/@|www\.|https?:|\(\d{2}\)\s*\d{4,5}[-\s]?\d{4}|\bcref\b/i;
 /* Contador de página ("4 / 5"), resumo do dia ("6 exercícios · 19 séries", "cerca de 52 min") e títulos de coluna: não são conteúdo. */
 const CONTADOR=/^\d{1,3}\s*\/\s*\d{1,3}$/;
 const RUIDO=/^(?:\d+\s+exerc[íi]cios?\s*[·•|\-–]\s*\d+\s+s[ée]ries?|cerca de \d+\s*min.*|\d{1,3}\s*\/\s*\d{1,3}|(?:(?:exerc[íi]cios?|s[ée]ries?\s*[×x]\s*reps?|descanso|carga\s*\(kg\))\s*)+)$/i;
 /* Seções com título próprio e sem dois-pontos: o texto abaixo delas não são exercícios. */
 const SECOES=[['aq',/^aquecimentos?(?:\s*\([^)]*\))?\s*:?$/i],
  ['al',/^alongamentos?(?:\s+e\s+mobilidade)?(?:\s*\([^)]*\))?\s*:?$/i],
  ['cardio',/^(?:cardio|aer[óo]bicos?)(?:\s*\([^)]*\))?\s*:?$/i],
  ['dor',/^(?:dor(?:es)?|les(?:ão|ões)|cuidados?)(?:\s+(?:n[oa]s?|d[oa]s?|com)\s+[\p{L} ]{2,25})?(?:\s*:\s*[\p{L} ]{0,30})?\s*:?$/iu]];
 const tipoSecao=t=>{const s=SECOES.find(([,re])=>re.test(t.trim()));return s?s[0]:''};
 const ROTULO=/^(pernas?|inferiores?|membros inferiores|superiores?|membros superiores|bra[çc]os?|tronco)\s*:\s*(.*)$/i;
 const INFERIOR=/inferior|pern|quadr|gl[úu]te|posterior|coxa|panturr/i,SUPERIOR=/superior|costas|peit|ombr|bra[çc]|b[íi]ceps|tr[íi]ceps|empurr|puxar|dors/i;

 const letras=s=>(s.match(/\p{L}/gu)||[]).length;
 const soNumero=s=>/^\d{1,2}[.)º°]?$/.test(s.trim());
 const achaSeries=s=>[...s.matchAll(SERIE)];
 const maiuscula=s=>s.charAt(0).toUpperCase()+s.slice(1).toLowerCase();
 /* "INFERIOR A" vira "Inferior A" (letra solta fica maiúscula); texto em caixa mista só ganha a primeira maiúscula. */
 const tituloCaso=s=>{const t=s.trim();if(t!==t.toUpperCase()||!/\p{L}/u.test(t))return t.charAt(0).toUpperCase()+t.slice(1);
  return t.toLowerCase().split(' ').map((p,i)=>/^[a-h1-7]$/.test(p)?p.toUpperCase():i?p:p.charAt(0).toUpperCase()+p.slice(1)).join(' ')};
 /* Corta na última frase inteira que couber (ou na última palavra, com reticências). */
 const cortaFrase=(t,max)=>{t=t.replace(/\s+/g,' ').trim();if(t.length<=max)return t;const c=t.slice(0,max),i=Math.max(c.lastIndexOf('. '),c.lastIndexOf('! '),c.lastIndexOf('? '));
  if(i>=max*.3)return c.slice(0,i+1);const j=c.lastIndexOf(' ');return(j>0?c.slice(0,j):c).replace(/[,;:\s]+$/,'')+'…'};
 /* Junta frases sem repetir o ponto final. */
 const juntaFrases=l=>l.filter(Boolean).reduce((a,x)=>a?a+(/[.!?]$/.test(a)?' ':'. ')+x:x,'');
 const meio=c=>c.x+c.w/2;

 function segundos(t){const m=String(t).trim().match(DESCANSO);if(!m)return null;
  const n=+m[1],min=/^(m|min|minutos?|'|′|:)$/i.test(m[2]);return Math.min(600,min?n*60+(m[3]?+m[3]:0):n)}

 /* "8-12" vira faixa; "12/10/8" e "1 min" também guardam o texto original (rt). */
 function lerReps(texto){const t=String(texto||'').trim().replace(/\s+/g,' ');
  const lim=n=>Math.min(100,Math.max(1,n)),nums=(t.match(/\d+/g)||[]).map(Number);
  if(!t)return{r:[10,12],rt:''};
  if(nums.length&&/\d\s*(?:min|seg|s(?![\p{L}])|''|"|”|″|'|′)/iu.test(t)){
   const rt=t.replace(/(\d)\s*(?:minutos?|min|'(?!')|′)(?![\p{L}])/giu,'$1 min').replace(/(\d)\s*(?:segundos?|seg|s(?![\p{L}])|''|"|”|″)/giu,'$1 s');
   const v=[lim(nums[0]),lim(nums[nums.length-1])].sort((a,b)=>a-b);return{r:v,rt:rt.slice(0,24)}}
  if(!nums.length)return{r:[8,12],rt:/falha|m[aá]x/i.test(t)?'até a falha':t.slice(0,24)};
  const r=[lim(Math.min(...nums)),lim(Math.max(...nums))];
  if(/^\d+$/.test(t)||/^\d+\s*(?:-|–|a|à|até)\s*\d+$/i.test(t))return{r,rt:''};
  return{r,rt:t.slice(0,24)}}

 /* Título de um treino: "Treino A", "Segunda-feira: Peito" ou, sem esses, um grupo muscular. */
 function cabecalho(texto,grupos){
  const t=texto.trim().replace(/(\s+(?:s[ée]ries?|reps?\.?|repeti[çc][õo]es))+$/i,'').trim();
  if(!t||t.length>60||achaSeries(t).length)return null;
  let m;
  if((m=t.match(TREINO))){const letra=m[2].toUpperCase();
   return{dia:letra,nome:(/^s[ée]rie$/i.test(m[1])?'Série':maiuscula(m[1]))+' '+letra,foco:m[3].replace(/[)\s]+$/,'')}}
  /* "Segunda · Inferior A": o rótulo já é o dia (SEG), então o nome é o texto que vem depois. Sem texto, o nome é o dia da semana. */
  if((m=t.match(DIAS))){const k=m[1].toLowerCase(),resto=m[2].replace(/[)\s]+$/,'');return{dia:SEMANA[k],nome:resto?tituloCaso(resto):maiuscula(k),foco:''}}
  if(!grupos)return null;
  if((m=t.match(LETRA)))return{dia:m[1].toUpperCase(),nome:'Treino '+m[1].toUpperCase(),foco:m[2]};
  if(GRUPOS.test(t))return{dia:'',nome:maiuscula(t.replace(/^treino\s+(de\s+)?/i,'')),foco:''};
  return null}

 /* Junta os itens em linhas e, em cada linha, em células separadas por espaços largos. */
 function emLinhas(itens){const ord=itens.filter(i=>i&&String(i.str).trim()).map(i=>({str:String(i.str),x:+i.x,y:+i.y,w:+i.w||0,h:+i.h||10}))
   .sort((a,b)=>a.y-b.y||a.x-b.x),grupos=[];
  ord.forEach(i=>{const l=grupos[grupos.length-1];if(l&&Math.abs(i.y-l.y)<=Math.max(i.h,l.h)*.5)l.itens.push(i);else grupos.push({y:i.y,h:i.h,itens:[i]})});
  return grupos.map(l=>{const cel=[];
   l.itens.sort((a,b)=>a.x-b.x).forEach(i=>{const c=cel[cel.length-1],vao=c?i.x-(c.x+c.w):0;
    if(c&&vao<=i.h*.9){c.t+=(vao>i.h*.15&&!/\s$/.test(c.t)&&!/^\s/.test(i.str)?' ':'')+i.str;c.w=Math.max(c.w,i.x+i.w-c.x)}
    else cel.push({t:i.str,x:i.x,w:i.w,y:l.y,h:i.h})});
   const celulas=[];
   cel.forEach(c=>{c.t=c.t.replace(/\s+/g,' ').trim();
    /* "TREINO A SERIE TREINO B SERIE" numa célula só: separa por cabeçalho. Títulos juntos ("Séries Reps") também. */
    const marcas=[...c.t.matchAll(/(?<![\p{L}])treino\s+(?:[a-h]|[1-7])(?![\p{L}\d])/giu)].map(m=>m.index);
    const palavras=c.t.split(' ');
    const parte=(de,ate)=>({t:c.t.slice(de,ate).trim(),x:c.x+c.w*de/c.t.length,w:c.w*(ate-de)/c.t.length,y:c.y,h:c.h});
    if(marcas.length>1)marcas.forEach((m,i)=>celulas.push(parte(i?m:0,i+1<marcas.length?marcas[i+1]:c.t.length)));
    else if(palavras.length>1&&palavras.every(p=>tipoTitulo(p))){let pos=0;palavras.forEach(p=>{celulas.push(parte(pos,pos+p.length));pos+=p.length+1})}
    else celulas.push(c)});
   return{y:l.y,h:l.h,celulas}})}

 function limpaNome(s){let n=s.replace(/\s+/g,' ').trim();
  n=n.replace(/^(?:\d{1,2}\s*[.)\-–º°:]\s*|\d{1,2}\s+(?=\p{L})|[A-H]\d\s*[.)\-–:]?\s+|[•·▪●*]\s*|[-–]\s+)/u,'');
  const notas=[];
  n=n.replace(/\s*\(([^()]*(?:progress|carga|cada|lado|drop|pir[âa]mide|falha|isometria|segur|devagar|lent|cad[êe]ncia|descans)[^()]*)\)/gi,(_,x)=>{notas.push(x.trim());return''});
  return{n:n.replace(/[\s\-–:|.…,;=]+$/,'').trim(),notas}}

 /* "A + B" com "12+12" vira dois exercícios em bi-set, cada um com a própria carga. */
 function separaCombinado(ex){const partes=ex.n.replace(/^(?:bi|tri)[-\s]?set\s*[:–-]\s*/i,'').split(/\s+\+\s+/);
  if(partes.length<2||partes.length>3||partes.some(p=>letras(p)<3))return[ex];
  const reps=ex.reps.split(/\s*\+\s*/),nome=partes.length===2?'Bi-set':'Tri-set';
  return partes.map((p,i)=>{const fim=i===partes.length-1,aviso=fim?nome+': descanse depois dele e repita':nome+': emende no próximo, sem pausa';
   return{n:p,a:juntaFrases([aviso,ex.a]),s:ex.s,reps:reps.length===partes.length?reps[i]:ex.reps,p:fim?ex.p:0,nv:ex.nv}})}

 /* Tabela com colunas "Séries" e "Reps" separadas. */
 function tabelasDe(linha){const tit=linha.celulas.map(c=>({c,k:tipoTitulo(c.t)})).filter(x=>x.k),tabelas=[];
  let esq=-Infinity;
  tit.forEach((x,i)=>{if(x.k!=='serie')return;const resto=tit.slice(i+1),fim=resto.findIndex(y=>y.k==='serie'),daqui=fim<0?resto:resto.slice(0,fim);
   const reps=daqui.find(y=>y.k==='reps');if(!reps)return;const desc=daqui.find(y=>y.k==='desc');
   tabelas.push({esq,sx:meio(x.c),rx:meio(reps.c),dx:desc?meio(desc.c):null,tol:Math.max(x.c.h,Math.abs(meio(reps.c)-meio(x.c))/2)});
   const ult=desc||reps;esq=ult.c.x+ult.c.w});
  return tabelas}

 function linhaDeTabela(t,celulas){
  const perto=(x,teste,fora)=>celulas.filter(c=>!c.usada&&c!==fora&&Math.abs(meio(c)-x)<=t.tol&&teste(c.t)).sort((a,b)=>Math.abs(meio(a)-x)-Math.abs(meio(b)-x))[0];
  const s=perto(t.sx,v=>/^\d{1,2}$/.test(v)&&+v>0&&+v<=20);if(!s)return null;
  const reps=perto(t.rx,v=>SO_REPS.test(v),s);if(!reps)return null;
  const nomes=celulas.filter(c=>!c.usada&&c!==s&&c!==reps&&c.x>=t.esq&&c.x<s.x&&letras(c.t)>=2);if(!nomes.length)return null;
  let p=null,d=null;
  if(t.dx!=null){d=perto(t.dx,v=>DESCANSO.test(v)||/^\d{1,3}$/.test(v),reps);
   if(d){const seg=segundos(d.t);p=seg!=null?seg:+d.t<=5?+d.t*60:Math.min(600,+d.t)}}
  [s,reps,d,...nomes].forEach(c=>{if(c)c.usada=true});
  return{nome:nomes[0].t,extra:nomes.slice(1).map(c=>c.t),s:+s.t,reps:reps.t.replace(/\s*(?:repeti[çc][õo]es|reps?\.?)$/i,''),p,x0:nomes[0].x,x1:(d||reps).x+(d||reps).w,y:s.y,h:s.h}}

 /* Linhas com "3x12": o nome é o que vem antes (ou depois, se a linha começa pela série). */
 function linhasComSerie(celulas){const pecas=[];
  celulas.forEach(c=>{if(c.usada)return;const ms=achaSeries(c.t);if(!ms.length){pecas.push({t:c.t,x:c.x,w:c.w,cel:c});return}
   const px=i=>c.x+c.w*i/c.t.length;let pos=0;
   const texto=(de,ate)=>{const t=c.t.slice(de,ate).trim();if(t)pecas.push({t,x:px(de),w:px(ate)-px(de),cel:c})};
   ms.forEach(m=>{texto(pos,m.index);pecas.push({serie:m,t:m[0],x:px(m.index),w:px(m.index+m[0].length)-px(m.index),cel:c});pos=m.index+m[0].length});
   texto(pos,c.t.length)});
  if(!pecas.some(p=>p.serie))return[];
  const primeira=pecas.find(p=>!soNumero(p.t)),serieAntes=!!primeira.serie,saida=[];
  let buffer=[];
  /* Guarda no exercício o que sobrou em volta dele: descanso ou observação. */
  const anexa=(linha,lista)=>lista.forEach(p=>{if(soNumero(p.t))return;const seg=segundos(p.t);
   if(seg!=null){if(linha.p==null)linha.p=seg}
   else if(letras(p.t)>=3&&!tipoTitulo(p.t))linha.extra.push(p.t.replace(/^[\s\-–:|]+/,''));
   else return;
   p.cel.usada=true});
  pecas.forEach(p=>{if(!p.serie){buffer.push(p);return}
   let reps=p.serie[2],desc=null;
   const traco=reps.match(/^(.+?)\s+[-–]\s+(\d+\s*(?:s|seg|segundos|min|"|”|'')\.?)$/i);
   if(traco){reps=traco[1];desc=segundos(traco[2])}
   const linha={nome:'',extra:[],s:+p.serie[1],reps,p:desc,x0:p.x,x1:p.x+p.w,y:p.cel.y,h:p.cel.h};
   p.cel.usada=true;
   if(!serieAntes){
    /* Um número solto marca o começo da próxima linha: o que vem antes dele é da anterior. */
    let corte=-1;buffer.forEach((q,i)=>{if(soNumero(q.t))corte=i});
    const anterior=saida[saida.length-1],meus=buffer.slice(corte+1);
    if(anterior){if(corte>=0)anexa(anterior,buffer.slice(0,corte));else while(meus.length&&segundos(meus[0].t)!=null)anexa(anterior,[meus.shift()])}
    if(corte>=0)buffer[corte].cel.usada=true;
    const textos=meus.filter(q=>letras(q.t)>=2&&!tipoTitulo(q.t)&&segundos(q.t)==null);
    if(textos.length){linha.nome=textos[0].t;linha.x0=textos[0].x;textos[0].cel.usada=true;anexa(linha,meus.filter(q=>q!==textos[0]))}
   }else if(saida.length)anexa(saida[saida.length-1],buffer);
   buffer=[];saida.push(linha)});
  if(saida.length)anexa(saida[saida.length-1],buffer);
  if(serieAntes)saida.forEach(l=>{if(!l.nome&&l.extra.length)l.nome=l.extra.shift()});
  return saida}

 function dataISO(t){const m=String(t).match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4}|\d{2})/);if(!m)return'';
  const a=m[3].length===2?'20'+m[3]:m[3],p=n=>String(n).padStart(2,'0');
  return +m[2]>=1&&+m[2]<=12&&+m[1]>=1&&+m[1]<=31?a+'-'+p(m[2])+'-'+p(m[1]):''}

 /* Dados do aluno, cardio, alongamento, restrições e validade. */
 function lerDados(linha,info){linha.celulas.forEach((c,i)=>{if(c.usada)return;
  for(const[campo,re]of META){const m=c.t.match(re);if(!m)continue;
   let v=(campo==='obs'?m[2]:m[1]||m[2]||'').trim();c.usada=true;
   if(campo==='ignora')break;
   if(!v)for(let j=i+1;j<linha.celulas.length;j++){const o=linha.celulas[j];if(/:/.test(o.t)||achaSeries(o.t).length)break;v+=(v?' ':'')+o.t;o.usada=true}
   if(!v)break;
   if(campo==='nome')info.nome=info.nome||v;
   else if(campo==='al'||campo==='aq')info[campo].push(...v.split(/\s*;\s*/));
   else if(campo==='obs')info.obs.push(m[1].replace(/\.$/,'')+': '+v);
   else if(campo==='validade')info.validade=info.validade||dataISO(v);
   else{info.cardioTxt=v;const n=v.match(/(\d{1,3})(?:\s*(?:a|-|–)\s*(\d{1,3}))?\s*(?:min|'|′)/i);if(n)info.cardio=[+n[1],+(n[2]||n[1])]}
   break}})}

 function lerFicha(paginas){
  const info={nome:'',al:[],aq:[],obs:[],validade:'',cardio:[0,0],cardioTxt:'',aqG:[],alG:[],dor:''},cabs=[],linhasEx=[],soltas=[];
  const pgs=paginas.map(emLinhas);
  /* Grupo muscular só vale como título quando a ficha não tem "Treino A" nem dias da semana. */
  const temExplicito=pgs.some(ls=>ls.some(l=>l.celulas.some(c=>cabecalho(c.t,false))));
  pgs.forEach((linhas,pg)=>{let tabelas=[],secao=null;
   /* Fim de uma seção: o texto vira parágrafos. Linha com rótulo ("Pernas:") abre um parágrafo; linha colada na anterior continua o dela. */
   const fechaSecao=()=>{if(!secao)return;const s=secao;secao=null;const pars=[];
    s.linhas.forEach(l=>{const ant=pars[pars.length-1];if(ROTULO.test(l.t)||!ant||l.y-ant.y>l.h*1.45)pars.push({t:l.t,y:l.y});else{ant.t+=' '+l.t;ant.y=l.y}});
    if(!pars.length)return;
    if(s.tipo==='cardio'){info.cardioTxt=cortaFrase(pars.map(p=>p.t).join(' '),200);
     const n=info.cardioTxt.match(/(\d{1,3})(?:\s*(?:a|-|–)\s*(\d{1,3}))?\s*(?:min|'|′)/i);if(n)info.cardio=[+n[1],+(n[2]||n[1])]}
    else if(s.tipo==='dor')info.dor=s.titulo.split(':')[0].trim()+': '+pars.map(p=>p.t).join(' ');
    else pars.forEach(p=>{const m=p.t.match(ROTULO),rot=m?m[1]:'',tipo=!rot?'':/^(pern|inferior|membros inferiores)/i.test(rot)?'inferior':'superior';
     const itens=(m?m[2]:p.t).split(/\s+[·•]\s+|\s*;\s+/).map(x=>x.trim().slice(0,160)).filter(Boolean);
     if(itens.length)(s.tipo==='aq'?info.aqG:info.alG).push({tipo,rot,itens})})};
   linhas.forEach(l=>{
    /* Rodapé com o contador da página ("4 / 5"). */
    if(l.celulas.some(c=>CONTADOR.test(c.t))){fechaSecao();l.celulas.forEach(c=>{c.usada=true});return}
    if(secao){const ult=secao.linhas[secao.linhas.length-1]||{y:secao.y,h:secao.h},c0=l.celulas[0];
     const fim=l.y-ult.y>2.2*Math.max(l.h,ult.h)||(secao.h>=12&&c0.h>=secao.h*.9&&c0.x<=secao.x+2)
      ||l.celulas.some(c=>tipoSecao(c.t)||RODAPE.test(c.t)||cabecalho(c.t,!temExplicito))||tabelasDe(l).length>0;
     if(!fim){secao.linhas.push({t:l.celulas.map(c=>c.t).join(' '),y:l.y,h:l.h});l.celulas.forEach(c=>{c.usada=true});return}
     fechaSecao()}
    const ts=l.celulas.length===1?tipoSecao(l.celulas[0].t):'';
    if(ts){const c=l.celulas[0];c.usada=true;secao={tipo:ts,titulo:c.t,x:c.x,h:c.h,y:l.y,linhas:[]};return}
    lerDados(l,info);
    l.celulas.forEach(c=>{if(c.usada)return;const h=cabecalho(c.t,!temExplicito);if(h){c.usada=true;cabs.push(Object.assign(h,{pg,x:c.x,w:c.w,y:c.y,h:c.h}))}});
    const novas=tabelasDe(l);if(novas.length){tabelas=novas;l.celulas.forEach(c=>{if(tipoTitulo(c.t))c.usada=true});return}
    tabelas.forEach(t=>{const r=linhaDeTabela(t,l.celulas);if(r)linhasEx.push(Object.assign(r,{pg}))});
    linhasComSerie(l.celulas).forEach(r=>linhasEx.push(Object.assign(r,{pg})))});
   fechaSecao();
   soltas[pg]=linhas.flatMap(l=>l.celulas).filter(c=>!c.usada&&letras(c.t)>=3&&!tipoTitulo(c.t)&&!RODAPE.test(c.t)&&!RUIDO.test(c.t))});

  /* Nome que ficou na linha de cima ou de baixo (células com duas linhas). */
  linhasEx.forEach(r=>{const livres=soltas[r.pg].filter(c=>!c.usada);
   if(!r.nome){const perto=livres.filter(c=>Math.abs(c.y-r.y)<=r.h*1.6&&c.x<r.x0).sort((a,b)=>a.y-b.y);
    if(perto.length){r.nome=perto.map(c=>c.t).join(' ');r.x0=Math.min(...perto.map(c=>c.x));perto.forEach(c=>c.usada=true)}}
   else{const cont=livres.find(c=>c.y>r.y&&c.y-r.y<=r.h*1.5&&Math.abs(c.x-r.x0)<=r.h&&/^[(\p{Ll}]/u.test(c.t)&&!(c.h<r.h-.5));
    if(cont){r.nome+=' '+cont.t;cont.usada=true}}});

  /* Descrição do exercício: linhas logo abaixo do nome, no mesmo x e com letra menor que a do nome, até o próximo exercício da coluna. */
  linhasEx.forEach(r=>{const livres=soltas[r.pg].filter(c=>!c.usada&&c.h<r.h-.5&&c.y>r.y&&Math.abs(c.x-r.x0)<=3).sort((a,b)=>a.y-b.y);
   const proxima=Math.min(Infinity,...linhasEx.filter(o=>o.pg===r.pg&&o.y>r.y&&Math.abs(o.x0-r.x0)<=3).map(o=>o.y)),partes=[];
   let ult=r.y,uh=r.h;
   for(const c of livres){if(c.y>=proxima-1||c.y-ult>Math.max(uh,c.h)*1.8)break;partes.push(c.t);c.usada=true;ult=c.y;uh=c.h}
   if(partes.length)r.desc=partes.join(' ')});

  /* Cada exercício pertence ao título acima dele na mesma coluna (tabelas lado a lado). */
  const donoDe=r=>{const acima=cabs.filter(c=>c.pg===r.pg&&c.y<=r.y+r.h*.3);
   if(!acima.length)return cabs.filter(c=>c.pg<r.pg).sort((a,b)=>b.pg-a.pg||b.y-a.y||b.x-a.x)[0]||null;
   const dist=c=>Math.abs(meio(c)-(r.x0+r.x1)/2),tol=r.h*2;
   const naColuna=acima.filter(c=>c.x<=r.x1+tol&&c.x+c.w>=r.x0-tol);
   return naColuna.length?naColuna.sort((a,b)=>Math.abs(a.y-b.y)>a.h?b.y-a.y:dist(a)-dist(b))[0]:acima.sort((a,b)=>dist(a)-dist(b)||b.y-a.y)[0]};

  const mapa=new Map(),semDono={dia:'A',nome:'Treino A',foco:'',pg:-1,y:0,x:0,h:10};
  linhasEx.forEach(r=>{const{n,notas}=limpaNome(r.nome),s=Math.min(10,r.s);
   if(letras(n)<2||!s){soltas[r.pg].push({t:(r.nome?r.nome+' ':'')+r.s+'x'+r.reps,y:r.y,x:r.x0});return}
   const dono=donoDe(r)||semDono,chave=(dono.dia+'|'+dono.nome).toLowerCase();
   if(!mapa.has(chave))mapa.set(chave,{cab:dono,ex:[]});
   /* O selo "NOVO" ao lado do nome vira a marca de exercício novo, e a descrição abaixo dele vira a observação. */
   const nv=r.extra.some(x=>/^novo$/i.test(x.trim())),extras=r.extra.filter(x=>!/^novo$/i.test(x.trim()));if(r.desc)extras.push(r.desc);
   const base={n,a:juntaFrases([...notas,...extras]),s,reps:r.reps.trim(),p:r.p,nv:nv?1:0};
   mapa.get(chave).ex.push(...separaCombinado(base).map(e=>{const l=limpaNome(e.n);return Object.assign(e,{n:l.n,a:juntaFrases([e.a,...l.notas])})}))});

  /* Subtítulo logo abaixo do título do dia ("Glúteo e posterior de coxa") vira o foco do treino. */
  cabs.forEach(c=>{if(c.foco)return;
   const sub=(soltas[c.pg]||[]).filter(s=>!s.usada&&s.h&&s.y>c.y&&s.y-c.y<=Math.max(c.h,s.h)*3&&Math.abs(s.x-c.x)<=4&&!achaSeries(s.t).length).sort((a,b)=>a.y-b.y)[0];
   if(sub){c.foco=sub.t;sub.usada=true}});

  const ordenados=[...mapa.values()].sort((a,b)=>a.cab.pg-b.cab.pg||(Math.abs(a.cab.y-b.cab.y)>a.cab.h?a.cab.y-b.cab.y:a.cab.x-b.cab.x));
  let proxima=0;const usadas=new Set(ordenados.map(t=>t.cab.dia));
  /* Aquecimento e alongamento com rótulo ("Pernas:", "Superiores:") vão só para os treinos do mesmo tipo; sem rótulo, para todos.
     Se o tipo do treino não dá para saber, entram todos, com o rótulo na frente. */
  const tipoTreino=(nome,foco)=>{const s=nome+' '+foco,i=INFERIOR.test(s),u=SUPERIOR.test(s);return i&&!u?'inferior':u&&!i?'superior':''};
  const itensDe=(grupos,tipo)=>grupos.flatMap(g=>!g.tipo||!tipo||g.tipo===tipo
   ?g.itens.map((x,i)=>g.tipo&&!tipo&&i===0?maiuscula(g.rot)+': '+x:x):[]).map(x=>x.slice(0,160));
  const treinos=ordenados.map(({cab,ex})=>{let dia=cab.dia;
   if(!dia){do{dia=String.fromCharCode(65+proxima++)}while(usadas.has(dia))}
   const tipo=tipoTreino(cab.nome,cab.foco);
   return{dia,nome:cab.nome,foco:cab.foco,cardio:info.cardio.slice(),aq:[...info.aq,...itensDe(info.aqG,tipo)],al:[...info.al,...itensDe(info.alG,tipo)],ex}});

  /* Linhas que sobraram depois do primeiro título: a pessoa decide se são exercícios. */
  const comEx=[...new Set(linhasEx.map(r=>r.pg))].sort((a,b)=>a-b);
  const sobras=comEx.flatMap(pg=>{const topo=Math.min(...cabs.filter(c=>c.pg===pg).map(c=>c.y),...linhasEx.filter(r=>r.pg===pg).map(r=>r.y));
   return soltas[pg].filter(c=>!c.usada&&c.y>=topo).sort((a,b)=>a.y-b.y||a.x-b.x).map(c=>c.t)}).slice(0,30);
  /* Sem "Aluno:", o nome é o texto em destaque do começo da ficha. */
  if(!info.nome)info.nome=nomeEmDestaque(pgs[0]||[]);
  /* Regra de dor ou lesão (seção própria): entra nos avisos, cortada na última frase inteira que couber nos 400 caracteres. */
  let obs=info.obs.join(' · ');
  if(info.dor){const sobra=395-obs.length-(obs?3:0),c=sobra>=60?cortaFrase(info.dor,sobra):'';if(c)obs+=(obs?' · ':'')+c}
  return{nome:info.nome.replace(/[.\s]+$/,''),obs,validade:info.validade,cardioTxt:info.cardioTxt,treinos,sobras}}

 /* Nome da pessoa em fonte grande, sem rótulo, na primeira página: 2 a 6 palavras, só letras, em uma ou duas linhas. */
 function nomeEmDestaque(linhas){
  const hs=linhas.flatMap(l=>l.celulas.map(c=>c.h)).sort((a,b)=>a-b),med=hs[Math.floor(hs.length/2)]||10;
  const texto=l=>l.celulas.map(c=>c.t).join(' ');
  const grandes=linhas.filter(l=>l.h>=24&&l.h>=med*1.4&&/^[\p{L}'’. -]+$/u.test(texto(l))&&!/ficha|treino|academia|personal|plano|programa/i.test(texto(l)));
  if(!grandes.length)return'';
  /* O sobrenome pode vir na linha de baixo, com letra menor (mas ainda maior que a do texto), no mesmo x. */
  const pegas=[grandes[0]],ini=linhas.indexOf(grandes[0]),soLetras=s=>/^[\p{L}'’. -]+$/u.test(s);
  for(let k=ini+1;k<linhas.length&&pegas.length<3;k++){const l=linhas[k],ult=pegas[pegas.length-1];
   if(l.y-ult.y<=grandes[0].h*.9&&l.h>=med*1.2&&l.h<=grandes[0].h+1&&Math.abs(l.celulas[0].x-grandes[0].celulas[0].x)<=4&&soLetras(texto(l))&&texto(l).split(' ').length<=3)pegas.push(l);else break}
  const nome=pegas.map(texto).join(' ').replace(/\s+/g,' ').trim(),n=nome.split(' ').length;
  return n>=2&&n<=6?nome:''}

 /* Texto colado: transforma em itens, dando uma "coluna" a cada tabela lado a lado. */
 function itensDeTexto(texto){const SEP=/\t|\s*\|\s*| {2,}/;
  return[String(texto).split(/\r?\n/).flatMap((bruta,i)=>{
   /* "Nome | 3 | 12" vira "Nome  3x12". */
   const linha=bruta.replace(/(\p{L}[^\t|]*?)(?:\t|\s*\|\s*| {2,})(\d{1,2})(?:\t|\s*\|\s*| {2,})(\d{1,3}(?:\s*(?:-|–|\/|a)\s*\d{1,3})*)(?=\t|\s*\|| {2,}|\s*$)/gu,'$1  $2x$3');
   const itens=[];let col=0,desl=0,temTitulo=false;
   linha.split(SEP).forEach(parte=>{
    const pedacos=[];let pos=0;
    achaSeries(parte).forEach(m=>{pedacos.push(parte.slice(pos,m.index+m[0].length));pos=m.index+m[0].length});
    pedacos.push(parte.slice(pos));
    pedacos.flatMap(p=>p.split(/(?<=\S)\s+(?=treino\s+(?:[a-h]|[1-7])(?![\p{L}\d]))/iu)).map(p=>p.trim()).filter(Boolean).forEach(p=>{
     if(cabecalho(p,false)){if(temTitulo){col++;desl=0}temTitulo=true}
     itens.push({str:p,x:col*1000+desl*5,y:i*20,w:Math.min(p.length*5,900),h:10});desl+=p.length+3;
     const ms=achaSeries(p);if(!temTitulo&&ms.length&&p.endsWith(ms[ms.length-1][0].trim())){col++;desl=0}})});
   return itens})]}

 return{lerFicha,lerReps,itensDeTexto,segundos,cabecalho}})();
